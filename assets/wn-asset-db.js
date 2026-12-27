// assets/wn-asset-db.js - Extension-origin IndexedDB binary asset store (shared by background.js & dashboard.html)
(() => {
  'use strict';

  const DB_NAME = 'WebNoteAssetDB';
  const DB_VERSION = 1;
  const STORE_NAME = 'assets';
  const DEFAULT_GRACE_MS = 24 * 60 * 60 * 1000;

  let dbPromise = null;

  function getCore() {
    return globalThis.WNCore || {};
  }

  function openAssetDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        db.onversionchange = () => {
          try { db.close(); } catch (_) {}
          dbPromise = null;
        };
        db.onclose = () => { dbPromise = null; };
        resolve(db);
      };
      req.onerror = () => {
        dbPromise = null;
        reject(req.error);
      };
    });
    return dbPromise;
  }

  function bytesToHex(bytes, maxBytes = 8) {
    const len = Math.min(bytes.length, maxBytes);
    let out = '';
    for (let i = 0; i < len; i++) {
      out += bytes[i].toString(16).padStart(2, '0');
    }
    return out;
  }

  async function computeHashId(bytes, ext) {
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    const hex16 = bytesToHex(new Uint8Array(digest), 8);
    const cleanExt = String(ext || 'webp').toLowerCase().replace(/[^a-z0-9]/g, '') || 'webp';
    return `wn_${hex16}.${cleanExt}`;
  }

  function decodeDataUrl(dataUrl) {
    const m = String(dataUrl || '').match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=\s]+)$/);
    if (!m) return null;
    const mime = m[1].toLowerCase();
    const cleanB64 = m[2].replace(/\s+/g, '');
    const bin = atob(cleanB64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return { mime, bytes };
  }

  function uint8ArrayToBase64(bytes) {
    const chunk = 0x8000;
    let bin = '';
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(bin);
  }

  async function getRecord(id) {
    if (!id) return null;
    const db = await openAssetDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  async function putBytes(bytes, mime = 'image/webp', explicitId = '') {
    const core = getCore();
    const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    const safeMime = String(mime || 'image/webp').toLowerCase().split(';')[0];
    const ext = typeof core.mimeToExt === 'function' ? core.mimeToExt(safeMime) : 'webp';
    const id = explicitId || await computeHashId(u8, ext);
    const uri = typeof core.buildAssetUri === 'function' ? core.buildAssetUri(id) : `wn-asset://${id}`;

    const existing = await getRecord(id);
    if (existing && existing.blob) {
      return { id, uri, mime: existing.mime || safeMime, ext: existing.ext || ext, size: existing.size || u8.byteLength, deduplicated: true };
    }

    const blob = new Blob([u8], { type: safeMime });
    const record = {
      id,
      blob,
      mime: safeMime,
      ext,
      size: u8.byteLength,
      createdAt: Date.now(),
    };
    const db = await openAssetDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    return { id, uri, mime: safeMime, ext, size: u8.byteLength, deduplicated: false };
  }

  async function putBlob(blob, mimeOverride = '') {
    if (!(blob instanceof Blob)) throw new Error('putBlob expects a Blob');
    const mime = mimeOverride || blob.type || 'image/webp';
    const buf = await blob.arrayBuffer();
    return putBytes(new Uint8Array(buf), mime);
  }

  async function putDataUrl(dataUrl) {
    const decoded = decodeDataUrl(dataUrl);
    if (!decoded) throw new Error('Invalid image data URL');
    return putBytes(decoded.bytes, decoded.mime);
  }

  async function getBlob(id) {
    const rec = await getRecord(id);
    return rec?.blob || null;
  }

  async function getBytes(id) {
    const blob = await getBlob(id);
    if (!blob) return null;
    return new Uint8Array(await blob.arrayBuffer());
  }

  async function getBase64(id) {
    const rec = await getRecord(id);
    if (!rec?.blob) return null;
    const bytes = new Uint8Array(await rec.blob.arrayBuffer());
    return {
      id: rec.id,
      mime: rec.mime || rec.blob.type || 'image/webp',
      ext: rec.ext || 'webp',
      base64: uint8ArrayToBase64(bytes),
    };
  }

  async function listAllIds() {
    const db = await openAssetDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAllKeys();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  async function deleteAsset(id) {
    if (!id) return;
    const db = await openAssetDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function pruneUnused(referencedIds, graceMs = DEFAULT_GRACE_MS) {
    const refSet = referencedIds instanceof Set ? referencedIds : new Set(referencedIds || []);
    const db = await openAssetDB();
    const now = Date.now();
    const toDelete = [];
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).openCursor();
      req.onsuccess = () => {
        const cursor = req.result;
        if (!cursor) { resolve(); return; }
        const rec = cursor.value;
        if (rec && !refSet.has(rec.id) && (now - (rec.createdAt || 0) >= graceMs)) {
          toDelete.push(rec.id);
        }
        cursor.continue();
      };
      req.onerror = () => reject(req.error);
    });
    if (!toDelete.length) return 0;
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      for (const id of toDelete) store.delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    return toDelete.length;
  }

  async function migrateMarkdownDataUrls(md) {
    const core = getCore();
    if (typeof md !== 'string' || !md.includes('data:image/')) {
      return { changed: false, content: md || '' };
    }
    const matches = typeof core.extractDataImagesFromMarkdown === 'function'
      ? core.extractDataImagesFromMarkdown(md)
      : [];
    if (!matches.length) return { changed: false, content: md };

    let next = md;
    let changed = false;
    const cache = new Map();
    for (const item of matches) {
      let uri = cache.get(item.dataUrl);
      if (!uri) {
        try {
          const saved = await putDataUrl(item.dataUrl);
          uri = saved.uri;
          cache.set(item.dataUrl, uri);
        } catch (_) {
          continue;
        }
      }
      const replacement = `![${item.alt}](${uri})`;
      if (next.includes(item.fullMatch)) {
        next = next.split(item.fullMatch).join(replacement);
        changed = true;
      }
    }
    return { changed, content: next };
  }

  async function migrateNotesList(notesList) {
    if (!Array.isArray(notesList) || !notesList.length) return { changed: false, notes: notesList || [] };
    let anyChanged = false;
    const updated = [];
    for (const note of notesList) {
      if (note && typeof note.content === 'string' && note.content.includes('data:image/')) {
        const res = await migrateMarkdownDataUrls(note.content);
        if (res.changed) {
          anyChanged = true;
          updated.push({ ...note, content: res.content });
          continue;
        }
      }
      updated.push(note);
    }
    return { changed: anyChanged, notes: updated };
  }

  globalThis.WNAssetDB = Object.freeze({
    openAssetDB,
    computeHashId,
    decodeDataUrl,
    uint8ArrayToBase64,
    putBytes,
    putBlob,
    putDataUrl,
    getRecord,
    getBlob,
    getBytes,
    getBase64,
    listAllIds,
    deleteAsset,
    pruneUnused,
    migrateMarkdownDataUrls,
    migrateNotesList,
  });
})();
