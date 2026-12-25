// assets/wn-dashboard-export.js - Modular Obsidian incremental sync, ZIP single-note/backup export, and Dashboard asset hydration.
(() => {
  'use strict';

  const blobUrlCache = new Map();

  function getCore() {
    return globalThis.WNCore || {};
  }

  function exportText(key, fallback) {
    const core = getCore();
    if (typeof globalThis.__WN_T === 'function') return globalThis.__WN_T(key);
    if (typeof core.t === 'function') return core.t(globalThis.__WN_LOCALE || 'zh-CN', key);
    return fallback;
  }

  function getAssetDB() {
    return globalThis.WNAssetDB || null;
  }

  const DEFAULT_WRITE_RETRY_DELAYS_MS = [120, 300];
  const WINDOWS_RESERVED_NAME_RE = /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;
  const STALE_FS_STATE_MSG_RE = /state cached in an interface object|changed since it was read from disk/i;

  function sanitizeFileName(name, maxLen = 60) {
    const safeMax = Math.max(1, Number(maxLen) || 60);
    let cleaned = String(name || 'Untitled')
      .replace(/[\x00-\x1f\x7f]/g, '')
      .replace(/[\\/:*?"<>|]/g, '_')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/[. ]+$/g, '')
      .slice(0, safeMax)
      .replace(/[. ]+$/g, '')
      .trim();
    if (!cleaned) cleaned = 'Untitled';
    if (WINDOWS_RESERVED_NAME_RE.test(cleaned)) {
      cleaned = `_${cleaned}`.slice(0, safeMax);
    }
    return cleaned || 'Untitled';
  }

  function allocateUniqueFileBaseName(rawTitle, usedLowerNames, maxLen = 60) {
    const safeMax = Math.max(1, Number(maxLen) || 60);
    const used = usedLowerNames instanceof Set ? usedLowerNames : new Set();
    const base = sanitizeFileName(rawTitle, safeMax);
    if (!used.has(base.toLowerCase())) {
      used.add(base.toLowerCase());
      return base;
    }
    let idx = 2;
    while (true) {
      const suffix = ` (${idx})`;
      const prefixMax = Math.max(1, safeMax - suffix.length);
      const candidate = `${sanitizeFileName(base, prefixMax)}${suffix}`;
      const lower = candidate.toLowerCase();
      if (!used.has(lower)) {
        used.add(lower);
        return candidate;
      }
      idx++;
    }
  }

  function isTransientFsStateError(err) {
    if (!err) return false;
    const name = String(err.name || '');
    if (name === 'InvalidStateError' || name === 'NoModificationAllowedError') return true;
    return STALE_FS_STATE_MSG_RE.test(String(err.message || ''));
  }

  function isStaleVaultHandleError(err) {
    if (!err) return false;
    return isTransientFsStateError(err) || String(err.name || '') === 'NotFoundError';
  }

  function defaultDelay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function writeFileAtomically(dirHandle, fileName, payload, options = {}) {
    const delays = Array.isArray(options.retryDelaysMs) ? options.retryDelaysMs : DEFAULT_WRITE_RETRY_DELAYS_MS;
    const delayFn = typeof options.delayFn === 'function' ? options.delayFn : defaultDelay;
    const maxAttempts = delays.length + 1;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      let writable = null;
      try {
        const fileHandle = await dirHandle.getFileHandle(fileName, { create: true });
        writable = await fileHandle.createWritable();
        await writable.write(payload);
        await writable.close();
        return;
      } catch (err) {
        if (writable && typeof writable.abort === 'function') {
          await writable.abort().catch(() => {});
        }
        if (isTransientFsStateError(err) && attempt < delays.length) {
          await delayFn(delays[attempt]);
          continue;
        }
        throw err;
      }
    }
  }

  async function readExistingTextIfPresent(dirHandle, fileName) {
    try {
      const existingHandle = await dirHandle.getFileHandle(fileName, { create: false });
      if (!existingHandle || typeof existingHandle.getFile !== 'function') return null;
      const existingFile = await existingHandle.getFile();
      if (!existingFile || typeof existingFile.text !== 'function') return null;
      return await existingFile.text();
    } catch (_) {
      return null;
    }
  }

  function escapeYamlDoubleQuoted(value) {
    return String(value ?? '')
      .replace(/\r\n|\r|\n/g, ' ')
      .replace(/\\/g, '\\\\')
      .replace(/"/g, '\\"');
  }

  function buildNoteMarkdownDocument(note, bodyMdOverride) {
    const core = getCore();
    const safeNote = note && typeof note === 'object' ? note : {};
    const bodyMd = bodyMdOverride !== undefined
      ? String(bodyMdOverride).replace(/\r\n?/g, '\n')
      : (core.normalizeMarkdownMathForObsidian
        ? core.normalizeMarkdownMathForObsidian(safeNote.content || '')
        : (safeNote.content || ''));
    const tagsYaml = (Array.isArray(safeNote.tags) && safeNote.tags.length)
      ? `[${safeNote.tags.map(t => `"${escapeYamlDoubleQuoted(t)}"`).join(', ')}]`
      : '[]';
    const rawId = safeNote.id;
    const parsedTs = (rawId !== undefined && rawId !== null && rawId !== '') ? Number(rawId) : NaN;
    const parsedDate = Number.isFinite(parsedTs) ? new Date(parsedTs) : null;
    const created = (parsedDate && !Number.isNaN(parsedDate.getTime()))
      ? parsedDate.toISOString().slice(0, 10)
      : new Date().toISOString().slice(0, 10);
    return [
      '---',
      `title: "${escapeYamlDoubleQuoted(safeNote.title || 'Untitled')}"`,
      `source: "${escapeYamlDoubleQuoted(safeNote.url || '')}"`,
      `tags: ${tagsYaml}`,
      `created: ${created}`,
      '---',
      '',
      bodyMd,
      '',
    ].join('\n');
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
    const imgs = rootEl.querySelectorAll('img[data-wn-asset]');
    imgs.forEach((img) => {
      const uri = img.getAttribute('data-wn-asset');
      if (!uri) return;
      resolveDashboardBlobUrl(uri).then((blobUrl) => {
        if (blobUrl && img.getAttribute('data-wn-asset') === uri) {
          img.src = blobUrl;
        }
      }).catch(() => {});
    });
  }

  function revokeAllDashboardBlobUrls() {
    for (const url of blobUrlCache.values()) {
      try { URL.revokeObjectURL(url); } catch (_) {}
    }
    blobUrlCache.clear();
  }

  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('pagehide', revokeAllDashboardBlobUrls);
  }

  async function writeFileIfNeeded(dirHandle, fileName, dataBytesOrBlob, options = {}) {
    const expectedSize = (dataBytesOrBlob && typeof dataBytesOrBlob.byteLength === 'number')
      ? dataBytesOrBlob.byteLength
      : dataBytesOrBlob.size;
    try {
      const existingHandle = await dirHandle.getFileHandle(fileName, { create: false });
      if (existingHandle && typeof existingHandle.getFile === 'function') {
        const existingFile = await existingHandle.getFile();
        if (existingFile && existingFile.size === expectedSize) {
          return false; // Incremental skip: content-hashed asset already exists with identical size
        }
      }
    } catch (_) {
      // File does not exist yet
    }
    await writeFileAtomically(dirHandle, fileName, dataBytesOrBlob, options);
    return true;
  }

  /**
   * Prepare note body for Obsidian / portable Markdown export:
   * - Migrates any stray legacy data:image/... into WNAssetDB first
   * - Rewrites wn-asset://<id> to ![[attachments/<id>|width]]
   * - Returns { mdContent, assetIds }
   */
  async function prepareNoteForObsidianExport(note) {
    const core = getCore();
    const db = getAssetDB();
    let rawContent = note?.content || '';
    if (db && rawContent.includes('data:image/')) {
      const migrated = await db.migrateMarkdownDataUrls(rawContent);
      rawContent = migrated.content;
    }
    let bodyMd = core.normalizeMarkdownMathForObsidian
      ? core.normalizeMarkdownMathForObsidian(rawContent)
      : rawContent;
    const assetIds = core.extractAssetIdsFromMarkdown
      ? core.extractAssetIdsFromMarkdown(bodyMd)
      : new Set();
    if (assetIds.size > 0 && core.replaceAssetUrisForObsidian) {
      bodyMd = core.replaceAssetUrisForObsidian(bodyMd, { style: 'wikilink', attachDir: 'attachments' });
    }
    const mdContent = buildNoteMarkdownDocument(note, bodyMd);
    return { mdContent, assetIds };
  }

  async function writeNoteToObsidianDir(dirHandle, note, options = {}) {
    const db = getAssetDB();
    const baseName = sanitizeFileName(options.fileBaseName || note.title || 'Untitled');
    const { mdContent, assetIds } = await prepareNoteForObsidianExport(note);

    if (assetIds.size > 0 && db) {
      const attachDir = await dirHandle.getDirectoryHandle('attachments', { create: true });
      for (const id of assetIds) {
        let payload = null;
        if (typeof db.getBytes === 'function') {
          payload = await db.getBytes(id);
        }
        if (!payload && typeof db.getBlob === 'function') {
          const blob = await db.getBlob(id);
          if (blob) {
            payload = typeof blob.arrayBuffer === 'function'
              ? new Uint8Array(await blob.arrayBuffer())
              : blob;
          }
        }
        if (!payload) continue;
        await writeFileIfNeeded(attachDir, id, payload, options);
      }
    }

    const mdFileName = `${baseName}.md`;
    const existingText = await readExistingTextIfPresent(dirHandle, mdFileName);
    if (existingText === mdContent) {
      return mdFileName;
    }
    await writeFileAtomically(dirHandle, mdFileName, mdContent, options);
    return mdFileName;
  }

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
    const zipBytes = core.createZipBytes(entries);
    triggerBlobDownload(new Blob([zipBytes], { type: 'application/zip' }), `${baseName}.zip`);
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
    const zipBytes = core.createZipBytes(entries);
    triggerBlobDownload(new Blob([zipBytes], { type: 'application/zip' }), `webnote-backup-${dateStr}.zip`);
    return { format: 'zip', assetCount: bundled };
  }

  async function importBackupFile(file) {
    const core = getCore();
    const db = getAssetDB();
    const isZip = /\.zip$/i.test(file.name || '') || file.type === 'application/zip' || file.type === 'application/x-zip-compressed';
    let data = null;

    if (isZip) {
      if (!core.parseZipBytes) throw new Error(exportText('export.zipParserUnavailable', 'ZIP parser unavailable'));
      const buf = await file.arrayBuffer();
      const entries = core.parseZipBytes(new Uint8Array(buf));
      const jsonBytes = entries.get('data.json');
      if (!jsonBytes) throw new Error(exportText('export.zipMissingDataJson', 'ZIP 中缺少 data.json'));
      data = JSON.parse(new TextDecoder('utf-8').decode(jsonBytes));
      if (db) {
        for (const [name, bytes] of entries.entries()) {
          if (!name.startsWith('assets/')) continue;
          const id = name.slice('assets/'.length);
          const ext = id.includes('.') ? id.split('.').pop() : 'webp';
          const mime = core.extToMime ? core.extToMime(ext) : 'image/webp';
          await db.putBytes(bytes, mime, id);
        }
      }
    } else {
      const text = await file.text();
      data = JSON.parse(text);
    }

    // Automatically migrate any legacy inline base64 images inside imported notes
    if (db && data && typeof data === 'object') {
      if (Array.isArray(data.notes)) {
        const migrated = await db.migrateNotesList(data.notes);
        data.notes = migrated.notes;
      }
      if (Array.isArray(data.global_notes)) {
        const migrated = await db.migrateNotesList(data.global_notes);
        data.global_notes = migrated.notes;
      }
    }
    return data;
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
    downloadSingleNotePortable,
    exportBackupArchive,
    importBackupFile,
    hydrateDashboardAssets,
    revokeAllDashboardBlobUrls,
  });
})();
