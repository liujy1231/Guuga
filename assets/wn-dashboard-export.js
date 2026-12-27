// assets/wn-dashboard-export.js - VaultDB v2, Obsidian 3-way bidirectional sync, ZIP export, and asset hydration.
(() => {
  'use strict';

  const VAULT_DB_NAME = 'WebNoteObsidianVaultDB';
  const VAULT_DB_VERSION = 2;
  const HANDLE_STORE = 'handles';
  const SYNC_META_STORE = 'sync_meta';
  const IGNORED_SUBDIRS = new Set(['.obsidian', 'attachments', '.guuga-trash']);
  const DEFAULT_WRITE_RETRY_DELAYS_MS = [120, 300];
  const STALE_FS_STATE_MSG_RE = /state cached in an interface object|changed since it was read from disk/i;
  const CONFLICT_FILE_RE = /\.conflict-\d{8}-\d{6}(?:-\d+)?\.md$/i;
  const WN_HASH_ASSET_RE = /^wn_[a-zA-Z0-9_-]+\.[a-zA-Z0-9]{2,5}$/;

  const blobUrlCache = new Map();
  const suppressEchoHashes = new Map();
  let vaultDbPromise = null;
  let syncLockChain = Promise.resolve();
  let activeSyncCount = 0;

  const getCore = () => globalThis.WNCore || {};
  const getAssetDB = () => globalThis.WNAssetDB || null;
  const exportText = (key, fallback) => {
    const core = getCore();
    if (typeof globalThis.__WN_T === 'function') return globalThis.__WN_T(key);
    if (typeof core.t === 'function') return core.t(globalThis.__WN_LOCALE || 'zh-CN', key);
    return fallback;
  };

  // Delegate pure helpers to WNCore (L0 src/shared/obsidian-sync.mjs) for single source of truth.
  const sanitizeFileName = (name, maxLen = 60) => getCore().sanitizeFileName(name, maxLen);
  const allocateUniqueFileBaseName = (rawTitle, usedLowerNames, maxLen = 60) => getCore().allocateUniqueFileBaseName(rawTitle, usedLowerNames, maxLen);
  const buildNoteMarkdownDocument = (note, bodyMdOverride, options = {}) => getCore().buildNoteMarkdownDocument(note, bodyMdOverride, options);
  const hashCanonicalText = (text) => getCore().hashCanonicalText(text);
  const parseObsidianMarkdownDocument = (rawText) => getCore().parseObsidianMarkdownDocument(rawText);
  const buildConflictFileName = (fileBaseName, ts) => getCore().buildConflictFileName(fileBaseName, ts);

  function isTransientFsStateError(err) {
    if (!err) return false;
    const name = String(err.name || '');
    return name === 'InvalidStateError' || name === 'NoModificationAllowedError' || STALE_FS_STATE_MSG_RE.test(String(err.message || ''));
  }

  function isStaleVaultHandleError(err) {
    return !!err && (isTransientFsStateError(err) || String(err.name || '') === 'NotFoundError');
  }

  const defaultDelay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  function openVaultDB() {
    if (vaultDbPromise) return vaultDbPromise;
    vaultDbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(VAULT_DB_NAME, VAULT_DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(HANDLE_STORE)) db.createObjectStore(HANDLE_STORE);
        if (!db.objectStoreNames.contains(SYNC_META_STORE)) db.createObjectStore(SYNC_META_STORE, { keyPath: 'noteId' });
      };
      req.onsuccess = () => {
        const db = req.result;
        db.onversionchange = () => { try { db.close(); } catch (_) {} vaultDbPromise = null; };
        db.onclose = () => { vaultDbPromise = null; };
        resolve(db);
      };
      req.onerror = () => { vaultDbPromise = null; reject(req.error); };
    });
    return vaultDbPromise;
  }

  async function idbRequest(storeName, mode, op) {
    const db = await openVaultDB();
    if (db.objectStoreNames && typeof db.objectStoreNames.contains === 'function' && !db.objectStoreNames.contains(storeName)) {
      return mode === 'readonly' ? (storeName === SYNC_META_STORE ? [] : null) : undefined;
    }
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, mode);
      const req = op(tx.objectStore(storeName));
      if (!req) { resolve(); return; }
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  const saveVaultHandle = (handle) => idbRequest(HANDLE_STORE, 'readwrite', (s) => s.put(handle, 'vaultDir'));
  const loadVaultHandle = async () => { try { return (await idbRequest(HANDLE_STORE, 'readonly', (s) => s.get('vaultDir'))) || null; } catch (_) { return null; } };
  const getSyncMeta = async (noteId) => { try { return (await idbRequest(SYNC_META_STORE, 'readonly', (s) => s.get(String(noteId)))) || null; } catch (_) { return null; } };
  const getAllSyncMeta = async () => {
    try {
      const rows = await idbRequest(SYNC_META_STORE, 'readonly', (s) => (typeof s.getAll === 'function' ? s.getAll() : null));
      return Array.isArray(rows) ? rows : [];
    } catch (_) { return []; }
  };
  const putSyncMeta = async (record) => {
    if (!record || record.noteId === undefined) return;
    try { await idbRequest(SYNC_META_STORE, 'readwrite', (s) => s.put({ ...record, noteId: String(record.noteId) })); } catch (_) {}
  };
  const deleteSyncMeta = async (noteId) => {
    try { await idbRequest(SYNC_META_STORE, 'readwrite', (s) => (typeof s.delete === 'function' ? s.delete(String(noteId)) : null)); } catch (_) {}
  };

  async function queryVaultPermission(handle) {
    if (!handle || typeof handle.queryPermission !== 'function') return 'denied';
    try { return await handle.queryPermission({ mode: 'readwrite' }); } catch (_) { return 'denied'; }
  }

  async function ensureVaultPermission(handle, interactive = true) {
    if (!handle) return false;
    const opts = { mode: 'readwrite' };
    if ((await handle.queryPermission(opts)) === 'granted') return true;
    if (interactive && (await handle.requestPermission(opts)) === 'granted') return true;
    return false;
  }

  async function writeFileAtomically(dirHandle, fileName, payload, options = {}) {
    const delays = Array.isArray(options.retryDelaysMs) ? options.retryDelaysMs : DEFAULT_WRITE_RETRY_DELAYS_MS;
    const delayFn = typeof options.delayFn === 'function' ? options.delayFn : defaultDelay;
    for (let attempt = 0; attempt <= delays.length; attempt++) {
      let writable = null;
      try {
        const fileHandle = await dirHandle.getFileHandle(fileName, { create: true });
        writable = await fileHandle.createWritable();
        await writable.write(payload);
        await writable.close();
        return;
      } catch (err) {
        if (writable && typeof writable.abort === 'function') await writable.abort().catch(() => {});
        if (isTransientFsStateError(err) && attempt < delays.length) {
          await delayFn(delays[attempt]);
          continue;
        }
        throw err;
      }
    }
  }

  async function readFileMetaAndText(dirHandle, fileName, cachedMeta = null) {
    try {
      const handle = await dirHandle.getFileHandle(fileName, { create: false });
      if (!handle || typeof handle.getFile !== 'function') return null;
      const file = await handle.getFile();
      if (!file) return null;
      const mtime = Number(file.lastModified || 0);
      const size = Number(file.size ?? 0);
      if (cachedMeta && cachedMeta.lastDiskMtime && mtime && cachedMeta.lastDiskMtime === mtime && cachedMeta.lastDiskSize === size && cachedMeta.baseDiskHash && typeof file.text === 'function') {
        const rawText = await file.text();
        return { fileName, rawText, rawHash: hashCanonicalText(rawText), parsed: parseObsidianMarkdownDocument(rawText), mtime, size };
      }
      if (typeof file.text !== 'function') return null;
      const rawText = await file.text();
      return { fileName, rawText, rawHash: hashCanonicalText(rawText), parsed: parseObsidianMarkdownDocument(rawText), mtime, size };
    } catch (_) {
      return null;
    }
  }

  async function readExistingTextIfPresent(dirHandle, fileName) {
    const rec = await readFileMetaAndText(dirHandle, fileName);
    return rec ? rec.rawText : null;
  }

  async function scanObsidianDir(dirHandle, syncMetaMap = new Map()) {
    const diskFiles = [];
    const seen = new Set();
    if (dirHandle && typeof dirHandle.entries === 'function') {
      for await (const [name, handle] of dirHandle.entries()) {
        if (!name || seen.has(name.toLowerCase())) continue;
        if (handle && handle.kind === 'directory') {
          if (IGNORED_SUBDIRS.has(name.toLowerCase())) continue;
          continue;
        }
        if (!/\.md$/i.test(name) || CONFLICT_FILE_RE.test(name)) continue;
        seen.add(name.toLowerCase());
        const rec = await readFileMetaAndText(dirHandle, name, null);
        if (rec) diskFiles.push(rec);
      }
      return diskFiles;
    }
    // Fallback for lightweight mocks without directory entries() async iterator.
    for (const meta of (syncMetaMap instanceof Map ? syncMetaMap.values() : Object.values(syncMetaMap || {}))) {
      if (!meta?.fileName || seen.has(meta.fileName.toLowerCase())) continue;
      seen.add(meta.fileName.toLowerCase());
      const rec = await readFileMetaAndText(dirHandle, meta.fileName, meta);
      if (rec) diskFiles.push(rec);
    }
    return diskFiles;
  }

  function toObsidianBodySync(rawContent) {
    const core = getCore();
    let body = core.normalizeMarkdownMathForObsidian ? core.normalizeMarkdownMathForObsidian(rawContent || '') : (rawContent || '');
    if (core.replaceAssetUrisForObsidian && body.includes('wn-asset://')) {
      body = core.replaceAssetUrisForObsidian(body, { style: 'wikilink', attachDir: 'attachments' });
    }
    return body.replace(/\r\n?/g, '\n').replace(/\n+$/, '');
  }

  async function prepareNoteForObsidianExport(note, options = {}) {
    const core = getCore();
    const db = getAssetDB();
    let rawContent = note?.content || '';
    if (db && typeof db.migrateMarkdownDataUrls === 'function' && rawContent.includes('data:image/')) {
      const migrated = await db.migrateMarkdownDataUrls(rawContent);
      rawContent = migrated.content;
    }
    const bodyMd = toObsidianBodySync(rawContent);
    const assetIds = core.extractAssetIdsFromMarkdown ? core.extractAssetIdsFromMarkdown(rawContent) : new Set();
    const mdContent = buildNoteMarkdownDocument(note, bodyMd, { extraFrontmatterLines: options.extraFrontmatterLines });
    return { mdContent, bodyMd, assetIds };
  }

  async function readAssetBytes(db, id) {
    let payload = null;
    if (typeof db.getBytes === 'function') payload = await db.getBytes(id);
    if (!payload && typeof db.getBlob === 'function') {
      const blob = await db.getBlob(id);
      if (blob) payload = typeof blob.arrayBuffer === 'function' ? new Uint8Array(await blob.arrayBuffer()) : blob;
    }
    return payload;
  }

  async function writeFileIfNeeded(dirHandle, fileName, dataBytesOrBlob, options = {}) {
    const expectedSize = (dataBytesOrBlob && typeof dataBytesOrBlob.byteLength === 'number') ? dataBytesOrBlob.byteLength : dataBytesOrBlob.size;
    try {
      const existingHandle = await dirHandle.getFileHandle(fileName, { create: false });
      const existingFile = existingHandle && typeof existingHandle.getFile === 'function' ? await existingHandle.getFile() : null;
      if (existingFile && existingFile.size === expectedSize) return false;
    } catch (_) {}
    await writeFileAtomically(dirHandle, fileName, dataBytesOrBlob, options);
    return true;
  }

  async function writeNoteToObsidianDir(dirHandle, note, options = {}) {
    const db = getAssetDB();
    const baseName = sanitizeFileName(String(options.fileBaseName || note.title || 'Untitled').replace(/\.md$/i, ''));
    const { mdContent, assetIds } = await prepareNoteForObsidianExport(note, options);
    if (assetIds.size > 0 && db) {
      const attachDir = await dirHandle.getDirectoryHandle('attachments', { create: true });
      for (const id of assetIds) {
        const payload = await readAssetBytes(db, id);
        if (payload) await writeFileIfNeeded(attachDir, id, payload, options);
      }
    }
    const mdFileName = options.exactFileName || `${baseName}.md`;
    const existingText = await readExistingTextIfPresent(dirHandle, mdFileName);
    if (existingText !== mdContent) await writeFileAtomically(dirHandle, mdFileName, mdContent, options);
    return mdFileName;
  }

  async function readRelativeBinaryFile(dirHandle, relPath) {
    const parts = String(relPath || '').split('/').filter(Boolean);
    if (!parts.length || parts.some((p) => p === '..' || p === '.')) return null;
    let cur = dirHandle;
    for (let i = 0; i < parts.length - 1; i++) {
      cur = await cur.getDirectoryHandle(parts[i], { create: false });
      if (!cur) return null;
    }
    const fh = await cur.getFileHandle(parts[parts.length - 1], { create: false });
    if (!fh || typeof fh.getFile !== 'function') return null;
    const file = await fh.getFile();
    if (!file || typeof file.arrayBuffer !== 'function') return null;
    return { bytes: new Uint8Array(await file.arrayBuffer()), type: file.type || '' };
  }

  async function importObsidianImagesToAssetDb(dirHandle, mdBody) {
    const core = getCore();
    const db = getAssetDB();
    const warnings = [];
    if (!core.extractObsidianImageRefs || !core.replaceObsidianImagesWithAssets || typeof mdBody !== 'string') {
      return { content: mdBody || '', warnings };
    }
    const refs = core.extractObsidianImageRefs(mdBody);
    if (!refs.length) return { content: mdBody, warnings };
    const resolved = new Map();
    for (const ref of refs) {
      if (resolved.has(ref.relPath)) continue;
      if (ref.relPath.startsWith('/') || ref.relPath.split('/').includes('..')) {
        warnings.push(`Outside folder: ${ref.relPath}`);
        continue;
      }
      if (db && WN_HASH_ASSET_RE.test(ref.fileName) && typeof db.getRecord === 'function') {
        const existing = await db.getRecord(ref.fileName).catch(() => null);
        if (existing) {
          resolved.set(ref.relPath, core.buildAssetUri ? core.buildAssetUri(ref.fileName) : `wn-asset://${ref.fileName}`);
          continue;
        }
      }
      if (!db || typeof db.putBytes !== 'function') continue;
      try {
        const loaded = await readRelativeBinaryFile(dirHandle, ref.relPath);
        if (!loaded) { warnings.push(`Unreadable image: ${ref.relPath}`); continue; }
        const ext = ref.fileName.includes('.') ? ref.fileName.split('.').pop() : 'png';
        const mime = loaded.type || (core.extToMime ? core.extToMime(ext) : 'image/png');
        const saved = await db.putBytes(loaded.bytes, mime, WN_HASH_ASSET_RE.test(ref.fileName) ? ref.fileName : '');
        if (saved?.uri) resolved.set(ref.relPath, saved.uri);
      } catch (_) {
        warnings.push(`Unreadable image: ${ref.relPath}`);
      }
    }
    return { content: core.replaceObsidianImagesWithAssets(mdBody, resolved), warnings };
  }

  function runSerializedSync(task, onBusyChange) {
    activeSyncCount++;
    if (activeSyncCount === 1 && typeof onBusyChange === 'function') onBusyChange(true);
    const next = syncLockChain.then(task, task);
    syncLockChain = next.catch(() => {});
    return next.finally(() => {
      activeSyncCount = Math.max(0, activeSyncCount - 1);
      if (activeSyncCount === 0 && typeof onBusyChange === 'function') onBusyChange(false);
    });
  }

  function buildMetaMap(rows) {
    const map = new Map();
    for (const r of rows || []) if (r?.noteId !== undefined) map.set(String(r.noteId), r);
    return map;
  }

  function isEchoSuppressed(note) {
    const noteId = String(note?.id ?? '');
    const expected = suppressEchoHashes.get(noteId);
    if (!expected) return false;
    const comp = getCore().normalizeComparableNote(note, toObsidianBodySync(note?.content || ''));
    if (comp.hash === expected) {
      suppressEchoHashes.delete(noteId);
      return true;
    }
    suppressEchoHashes.delete(noteId);
    return false;
  }

  async function persistConflictCopy(dirHandle, fileName, note, extraFrontmatterLines, meta, disk, options = {}) {
    if (meta?.status === 'conflict' && meta.conflictFileName && meta.conflictDiskHash === disk?.rawHash) {
      return meta.conflictFileName;
    }
    const conflictFileName = buildConflictFileName(fileName, options.now);
    const { mdContent } = await prepareNoteForObsidianExport(note, { extraFrontmatterLines });
    await writeFileAtomically(dirHandle, conflictFileName, mdContent, options);
    return conflictFileName;
  }

  async function buildMetaFromDisk(note, fileName, disk, extraFrontmatterLines, status = 'synced', patch = {}) {
    const bodyMd = toObsidianBodySync(note.content || '');
    const pluginComp = getCore().normalizeComparableNote(note, bodyMd);
    const rawHash = disk?.rawHash || hashCanonicalText(buildNoteMarkdownDocument(note, bodyMd, { extraFrontmatterLines }));
    return {
      noteId: String(note.id),
      scope: pluginComp.scope,
      fileName,
      basePluginHash: pluginComp.hash,
      baseDiskHash: rawHash,
      extraFrontmatterLines: extraFrontmatterLines || [],
      lastDiskMtime: disk?.mtime || 0,
      lastDiskSize: disk?.size || 0,
      lastSyncedAt: Date.now(),
      status,
      conflictFileName: null,
      externalWarnings: [],
      ...patch,
    };
  }

  async function runObsidianSync(dirHandle, context = {}) {
    return runSerializedSync(async () => {
      const core = getCore();
      const notesList = Array.isArray(context.notes) ? context.notes : [];
      const metaMap = buildMetaMap(await getAllSyncMeta());
      const diskFiles = await scanObsidianDir(dirHandle, metaMap);
      const noteBodies = new Map();
      for (const n of notesList) noteBodies.set(String(n.id), toObsidianBodySync(n.content || ''));

      const { actions } = core.planObsidianSync({ notes: notesList, diskFiles, syncMetaMap: metaMap, noteBodies });
      const summary = { pushed: 0, pulled: 0, skipped: 0, rebased: 0, conflicts: 0, missing: 0, deferredEditing: 0, warnings: 0, issues: [] };
      const pulledUpdates = [];

      for (const act of actions) {
        const { type, noteId, note, fileName, extraFrontmatterLines, disk, meta, renamed } = act;
        if (type === 'skip') {
          if (renamed && meta) await putSyncMeta({ ...meta, fileName });
          if (meta && (meta.status === 'conflict' || meta.status === 'disk-missing')) {
            summary.issues.push({ ...meta, title: note.title || 'Untitled' });
          }
          summary.skipped++;
          continue;
        }
        if (type === 'push' || type === 'claim-legacy') {
          // Pre-write safety guard: never overwrite if disk mutated unexpectedly.
          const currentDisk = await readFileMetaAndText(dirHandle, fileName);
          if (type === 'push' && meta && currentDisk && meta.baseDiskHash && currentDisk.rawHash !== meta.baseDiskHash) {
            const conflictFileName = await persistConflictCopy(dirHandle, fileName, note, extraFrontmatterLines, meta, currentDisk, context);
            const nextMeta = { ...meta, fileName, status: 'conflict', conflictFileName, conflictDiskHash: currentDisk.rawHash };
            await putSyncMeta(nextMeta);
            summary.conflicts++;
            summary.issues.push({ ...nextMeta, title: note.title || 'Untitled' });
            continue;
          }
          const writtenName = await writeNoteToObsidianDir(dirHandle, note, { exactFileName: fileName, extraFrontmatterLines, ...context });
          const afterDisk = await readFileMetaAndText(dirHandle, writtenName);
          await putSyncMeta(await buildMetaFromDisk(note, writtenName, afterDisk, extraFrontmatterLines, 'synced'));
          summary.pushed++;
          continue;
        }
        if (type === 'rebase') {
          await putSyncMeta(await buildMetaFromDisk(note, fileName, disk, extraFrontmatterLines, 'synced'));
          summary.rebased++;
          continue;
        }
        if (type === 'pull') {
          if (typeof context.isNoteEditingFn === 'function' && context.isNoteEditingFn(noteId)) {
            summary.deferredEditing++;
            continue;
          }
          const imgRes = await importObsidianImagesToAssetDb(dirHandle, act.diskComp.body);
          summary.warnings += imgRes.warnings.length;
          const nextTitle = act.diskComp.title || note.title || 'Untitled';
          const nextTags = act.diskComp.tags;
          const updatedNote = { ...note, title: nextTitle, content: imgRes.content, tags: nextTags };
          const nextComp = core.normalizeComparableNote(updatedNote, toObsidianBodySync(imgRes.content));
          suppressEchoHashes.set(noteId, nextComp.hash);
          await putSyncMeta(await buildMetaFromDisk(updatedNote, fileName, disk, extraFrontmatterLines, 'synced', { externalWarnings: imgRes.warnings }));
          pulledUpdates.push({ noteId, title: nextTitle, content: imgRes.content, tags: nextTags, warnings: imgRes.warnings });
          summary.pulled++;
          continue;
        }
        if (type === 'conflict') {
          const conflictFileName = await persistConflictCopy(dirHandle, fileName, note, extraFrontmatterLines, meta, disk, context);
          const nextMeta = await buildMetaFromDisk(note, fileName, disk, extraFrontmatterLines, 'conflict', {
            basePluginHash: meta?.basePluginHash || '',
            baseDiskHash: meta?.baseDiskHash || '',
            conflictFileName,
            conflictDiskHash: disk?.rawHash || '',
          });
          await putSyncMeta(nextMeta);
          summary.conflicts++;
          summary.issues.push({ ...nextMeta, title: note.title || 'Untitled' });
          continue;
        }
        if (type === 'disk-missing') {
          const nextMeta = { ...meta, status: 'disk-missing' };
          await putSyncMeta(nextMeta);
          summary.missing++;
          summary.issues.push({ ...nextMeta, title: note.title || 'Untitled' });
        }
      }

      if (pulledUpdates.length && typeof context.applyPullUpdatesFn === 'function') {
        await context.applyPullUpdatesFn(pulledUpdates);
      }
      return summary;
    }, context.onBusyChange);
  }

  async function syncDirtyNotesToObsidian(dirHandle, notesList, context = {}) {
    return runSerializedSync(async () => {
      const core = getCore();
      const metaMap = buildMetaMap(await getAllSyncMeta());
      const usedBaseNames = new Set();
      for (const m of metaMap.values()) if (m?.fileName) usedBaseNames.add(m.fileName.replace(/\.md$/i, '').toLowerCase());
      const summary = { pushed: 0, pulled: 0, skipped: 0, rebased: 0, conflicts: 0, missing: 0, deferredEditing: 0, warnings: 0, issues: [] };

      for (const note of notesList || []) {
        const noteId = String(note.id);
        if (isEchoSuppressed(note)) { summary.skipped++; continue; }
        const meta = metaMap.get(noteId) || null;
        const bodyMd = toObsidianBodySync(note.content || '');
        const pluginComp = core.normalizeComparableNote(note, bodyMd);
        if (meta && meta.basePluginHash === pluginComp.hash) { summary.skipped++; continue; }

        const fileName = meta?.fileName || `${allocateUniqueFileBaseName(note.title || 'Untitled', usedBaseNames)}.md`;
        const currentDisk = await readFileMetaAndText(dirHandle, fileName);
        if (currentDisk && (!meta || (meta.baseDiskHash && currentDisk.rawHash !== meta.baseDiskHash))) {
          const extra = currentDisk.parsed?.extraFrontmatterLines || meta?.extraFrontmatterLines || [];
          const diskComp = core.normalizeComparableDiskDoc(currentDisk.parsed);
          if (diskComp.hash === pluginComp.hash) {
            await putSyncMeta(await buildMetaFromDisk(note, fileName, currentDisk, extra, 'synced'));
            summary.rebased++;
            continue;
          }
          const conflictFileName = await persistConflictCopy(dirHandle, fileName, note, extra, meta, currentDisk, context);
          const nextMeta = await buildMetaFromDisk(note, fileName, currentDisk, extra, 'conflict', {
            basePluginHash: meta?.basePluginHash || '',
            baseDiskHash: meta?.baseDiskHash || '',
            conflictFileName,
            conflictDiskHash: currentDisk.rawHash,
          });
          await putSyncMeta(nextMeta);
          summary.conflicts++;
          summary.issues.push({ ...nextMeta, title: note.title || 'Untitled' });
          continue;
        }
        const extra = meta?.extraFrontmatterLines || [];
        const writtenName = await writeNoteToObsidianDir(dirHandle, note, { exactFileName: fileName, extraFrontmatterLines: extra, ...context });
        const afterDisk = await readFileMetaAndText(dirHandle, writtenName);
        await putSyncMeta(await buildMetaFromDisk(note, writtenName, afterDisk, extra, 'synced'));
        summary.pushed++;
      }
      return summary;
    }, context.onBusyChange);
  }

  async function resolveConflictAction(dirHandle, noteId, choice, context = {}) {
    return runSerializedSync(async () => {
      const id = String(noteId);
      const meta = await getSyncMeta(id);
      const note = (context.notes || []).find((n) => String(n.id) === id);
      if (!meta || !note) return null;
      const fileName = meta.fileName || `${sanitizeFileName(note.title || 'Untitled')}.md`;
      const disk = await readFileMetaAndText(dirHandle, fileName);

      if (choice === 'use-plugin') {
        const extra = disk?.parsed?.extraFrontmatterLines || meta.extraFrontmatterLines || [];
        await writeNoteToObsidianDir(dirHandle, note, { exactFileName: fileName, extraFrontmatterLines: extra, ...context });
        const afterDisk = await readFileMetaAndText(dirHandle, fileName);
        await putSyncMeta(await buildMetaFromDisk(note, fileName, afterDisk, extra, 'synced'));
        return 'use-plugin';
      }
      if (choice === 'use-disk' && disk) {
        const diskComp = getCore().normalizeComparableDiskDoc(disk.parsed);
        const imgRes = await importObsidianImagesToAssetDb(dirHandle, diskComp.body);
        const updatedNote = { ...note, title: diskComp.title || note.title, content: imgRes.content, tags: diskComp.tags };
        const nextComp = getCore().normalizeComparableNote(updatedNote, toObsidianBodySync(imgRes.content));
        suppressEchoHashes.set(id, nextComp.hash);
        await putSyncMeta(await buildMetaFromDisk(updatedNote, fileName, disk, diskComp.extraFrontmatterLines, 'synced'));
        if (typeof context.applyPullUpdatesFn === 'function') {
          await context.applyPullUpdatesFn([{ noteId: id, title: updatedNote.title, content: updatedNote.content, tags: updatedNote.tags, warnings: imgRes.warnings }]);
        }
        return 'use-disk';
      }
      if (choice === 'keep-both') {
        await putSyncMeta(await buildMetaFromDisk(note, fileName, disk, meta.extraFrontmatterLines, 'synced'));
        return 'keep-both';
      }
      return null;
    }, context.onBusyChange);
  }

  async function resolveMissingFileAction(dirHandle, noteId, choice, context = {}) {
    return runSerializedSync(async () => {
      const id = String(noteId);
      const meta = await getSyncMeta(id);
      const note = (context.notes || []).find((n) => String(n.id) === id);
      if (choice === 'ignore' && meta) {
        await putSyncMeta({ ...meta, status: 'ignored-missing' });
        return 'ignore';
      }
      if (choice === 'delete-in-guuga') {
        await deleteSyncMeta(id);
        return 'delete-in-guuga';
      }
      if (choice === 're-export' && note) {
        const fileName = meta?.fileName || `${sanitizeFileName(note.title || 'Untitled')}.md`;
        const extra = meta?.extraFrontmatterLines || [];
        await writeNoteToObsidianDir(dirHandle, note, { exactFileName: fileName, extraFrontmatterLines: extra, ...context });
        const afterDisk = await readFileMetaAndText(dirHandle, fileName);
        await putSyncMeta(await buildMetaFromDisk(note, fileName, afterDisk, extra, 'synced'));
        return 're-export';
      }
      return null;
    }, context.onBusyChange);
  }

  async function resolveDashboardBlobUrl(assetUri) {
    const core = getCore();
    const db = getAssetDB();
    const id = core.parseAssetId ? core.parseAssetId(assetUri) : null;
    if (!id || !db) return '';
    if (blobUrlCache.has(id)) return blobUrlCache.get(id);
    const blob = await db.getBlob(id);
    if (!blob) return '';
    const url = URL.createObjectURL(blob);
    blobUrlCache.set(id, url);
    return url;
  }

  function hydrateDashboardAssets(rootEl) {
    if (!rootEl || !rootEl.querySelectorAll) return;
    rootEl.querySelectorAll('img[data-wn-asset]').forEach((img) => {
      const uri = img.getAttribute('data-wn-asset');
      if (!uri) return;
      resolveDashboardBlobUrl(uri).then((blobUrl) => {
        if (blobUrl && img.getAttribute('data-wn-asset') === uri) img.src = blobUrl;
      }).catch(() => {});
    });
  }

  function revokeAllDashboardBlobUrls() {
    for (const url of blobUrlCache.values()) { try { URL.revokeObjectURL(url); } catch (_) {} }
    blobUrlCache.clear();
  }

  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('pagehide', revokeAllDashboardBlobUrls);

  function triggerBlobDownload(blob, fileName) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function downloadSingleNotePortable(note) {
    const core = getCore();
    const db = getAssetDB();
    const baseName = sanitizeFileName(note.title || 'Untitled');
    const { mdContent, assetIds } = await prepareNoteForObsidianExport(note);
    if (assetIds.size === 0 || !db || !core.createZipBytes) {
      triggerBlobDownload(new Blob([mdContent], { type: 'text/markdown;charset=utf-8' }), `${baseName}.md`);
      return { format: 'md', assetCount: 0 };
    }
    const entries = [{ name: `${baseName}.md`, data: mdContent }];
    let bundled = 0;
    for (const id of assetIds) {
      const bytes = await db.getBytes(id);
      if (!bytes) continue;
      entries.push({ name: `attachments/${id}`, data: bytes });
      bundled++;
    }
    triggerBlobDownload(new Blob([core.createZipBytes(entries)], { type: 'application/zip' }), `${baseName}.zip`);
    return { format: 'zip', assetCount: bundled };
  }

  async function exportBackupArchive(payload) {
    const core = getCore();
    const db = getAssetDB();
    const dateStr = new Date().toISOString().slice(0, 10);
    const allNotes = [...(payload.notes || []), ...(payload.global_notes || [])];
    const assetIds = core.collectReferencedAssetIds ? core.collectReferencedAssetIds(allNotes) : new Set();
    const jsonText = JSON.stringify(payload, null, 2);
    if (assetIds.size === 0 || !db || !core.createZipBytes) {
      triggerBlobDownload(new Blob([jsonText], { type: 'application/json' }), `webnote-export-${dateStr}.json`);
      return { format: 'json', assetCount: 0 };
    }
    const entries = [{ name: 'data.json', data: jsonText }];
    let bundled = 0;
    for (const id of assetIds) {
      const bytes = await db.getBytes(id);
      if (!bytes) continue;
      entries.push({ name: `assets/${id}`, data: bytes });
      bundled++;
    }
    triggerBlobDownload(new Blob([core.createZipBytes(entries)], { type: 'application/zip' }), `webnote-backup-${dateStr}.zip`);
    return { format: 'zip', assetCount: bundled };
  }

  async function importBackupFile(file) {
    const core = getCore();
    const db = getAssetDB();
    const isZip = /\.zip$/i.test(file.name || '') || file.type === 'application/zip' || file.type === 'application/x-zip-compressed';
    let data = null;
    if (isZip) {
      if (!core.parseZipBytes) throw new Error(exportText('export.zipParserUnavailable', 'ZIP parser unavailable'));
      const entries = core.parseZipBytes(new Uint8Array(await file.arrayBuffer()));
      const jsonBytes = entries.get('data.json');
      if (!jsonBytes) throw new Error(exportText('export.zipMissingDataJson', 'ZIP 中缺少 data.json'));
      data = JSON.parse(new TextDecoder('utf-8').decode(jsonBytes));
      if (db) {
        for (const [name, bytes] of entries.entries()) {
          if (!name.startsWith('assets/')) continue;
          const id = name.slice('assets/'.length);
          const ext = id.includes('.') ? id.split('.').pop() : 'webp';
          await db.putBytes(bytes, core.extToMime ? core.extToMime(ext) : 'image/webp', id);
        }
      }
    } else {
      data = JSON.parse(await file.text());
    }
    if (db && data && typeof data === 'object') {
      if (Array.isArray(data.notes)) data.notes = (await db.migrateNotesList(data.notes)).notes;
      if (Array.isArray(data.global_notes)) data.global_notes = (await db.migrateNotesList(data.global_notes)).notes;
    }
    return data;
  }

  async function mergePulledNotesInStorage(storageApi, pulledItems, isEditingFn, fallback = {}) {
    if (!Array.isArray(pulledItems) || !pulledItems.length) return { changed: false, notes: fallback.notes || [], globalNotes: fallback.globalNotes || [] };
    const latest = await storageApi.get(['notes', 'global_notes']);
    const nextPage = Array.isArray(latest.notes) ? latest.notes : (fallback.notes || []);
    const nextGlobal = Array.isArray(latest.global_notes) ? latest.global_notes : (fallback.globalNotes || []);
    const pageById = new Map(nextPage.map((n) => [String(n.id), n]));
    const globalById = new Map(nextGlobal.map((n) => [String(n.id), n]));
    let pageChanged = false;
    let globalChanged = false;
    for (const item of pulledItems) {
      const id = String(item.noteId);
      if (typeof isEditingFn === 'function' && isEditingFn(id)) continue;
      const target = globalById.get(id) || pageById.get(id);
      if (!target) continue;
      Object.assign(target, { title: item.title, content: item.content, tags: item.tags });
      if (globalById.has(id)) globalChanged = true;
      else pageChanged = true;
    }
    const patch = {};
    if (globalChanged) patch.global_notes = nextGlobal;
    if (pageChanged) patch.notes = nextPage;
    if (Object.keys(patch).length) await storageApi.set(patch);
    return { changed: pageChanged || globalChanged, notes: nextPage, globalNotes: nextGlobal, pageChanged, globalChanged };
  }

  function escapeIssueHtml(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function renderObsidianIssuesPanel({ card, list, issues, translate, onResolve }) {
    if (!card || !list) return;
    if (!issues || !issues.length) {
      card.classList.add('hidden');
      list.innerHTML = '';
      return;
    }
    card.classList.remove('hidden');
    list.innerHTML = '';
    issues.forEach((issue) => {
      const row = document.createElement('div');
      row.className = 'ob-issue-row';
      const isConflict = issue.status === 'conflict';
      const badge = translate(isConflict ? 'dash.obIssueConflictBadge' : 'dash.obIssueMissingBadge');
      const detail = translate(isConflict ? 'dash.obIssueConflictDetail' : 'dash.obIssueMissingDetail', {
        file: issue.fileName || '',
        conflict: issue.conflictFileName || '',
      });
      const acts = isConflict
        ? [['use-plugin', 'dash.obActionUsePlugin'], ['use-disk', 'dash.obActionUseDisk'], ['keep-both', 'dash.obActionKeepBoth']]
        : [['re-export', 'dash.obActionReexport'], ['delete-in-guuga', 'dash.obActionDeleteNote'], ['ignore', 'dash.obActionIgnore']];
      row.innerHTML = `<div class="ob-issue-info"><div class="ob-issue-title-row"><span class="ob-issue-title">${escapeIssueHtml(issue.title || '')}</span><span class="ob-issue-badge ${isConflict ? 'is-conflict' : ''}">${escapeIssueHtml(badge)}</span></div><div class="ob-issue-detail">${escapeIssueHtml(detail)}</div></div><div class="ob-issue-actions">${acts.map(([c, k]) => `<button type="button" class="pill-btn" data-choice="${c}">${escapeIssueHtml(translate(k))}</button>`).join('')}</div>`;
      row.querySelectorAll('button[data-choice]').forEach((btn) => {
        btn.onclick = () => onResolve(issue, btn.dataset.choice);
      });
      list.appendChild(row);
    });
  }

  globalThis.WNDashboardExport = Object.freeze({
    sanitizeFileName,
    allocateUniqueFileBaseName,
    isTransientFsStateError,
    isStaleVaultHandleError,
    writeFileAtomically,
    buildNoteMarkdownDocument,
    prepareNoteForObsidianExport,
    writeNoteToObsidianDir,
    openVaultDB,
    saveVaultHandle,
    loadVaultHandle,
    queryVaultPermission,
    ensureVaultPermission,
    getSyncMeta,
    getAllSyncMeta,
    putSyncMeta,
    deleteSyncMeta,
    scanObsidianDir,
    importObsidianImagesToAssetDb,
    runObsidianSync,
    syncDirtyNotesToObsidian,
    resolveConflictAction,
    resolveMissingFileAction,
    mergePulledNotesInStorage,
    renderObsidianIssuesPanel,
    isEchoSuppressed,
    downloadSingleNotePortable,
    exportBackupArchive,
    importBackupFile,
    hydrateDashboardAssets,
    revokeAllDashboardBlobUrls,
  });
})();
