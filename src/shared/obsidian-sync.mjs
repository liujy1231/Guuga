// Pure zero-DOM Obsidian bidirectional sync core (L0 single source of truth).
// Strictly browser-free: no window, document, chrome, crypto, TextEncoder, or Buffer globals.

import { normalizeMarkdownMathForObsidian } from './obsidian-math.mjs';

const WINDOWS_RESERVED_NAME_RE = /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;
export const CONFLICT_FILE_RE = /\.conflict-\d{8}-\d{6}(?:-\d+)?\.md$/i;
export const MANAGED_FRONTMATTER_KEYS = new Set([
  'guuga_id',
  'guuga_scope',
  'title',
  'source',
  'tags',
  'created',
]);

export function sanitizeFileName(name, maxLen = 60) {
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

export function allocateUniqueFileBaseName(rawTitle, usedLowerNames, maxLen = 60) {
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

export function escapeYamlDoubleQuoted(value) {
  return String(value ?? '')
    .replace(/\r\n|\r|\n/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"');
}

function unescapeYamlScalar(raw) {
  const s = String(raw ?? '').trim();
  if (s.length >= 2 && s.startsWith('"') && s.endsWith('"')) {
    return s.slice(1, -1).replace(/\\(["\\])/g, '$1');
  }
  if (s.length >= 2 && s.startsWith("'") && s.endsWith("'")) {
    return s.slice(1, -1).replace(/''/g, "'");
  }
  return s;
}

export function buildConflictFileName(fileBaseName, ts = Date.now()) {
  const d = new Date(Number.isFinite(Number(ts)) ? Number(ts) : Date.now());
  const pad = (n) => String(n).padStart(2, '0');
  const stamp = `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}-${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}`;
  const cleanBase = sanitizeFileName(String(fileBaseName || 'Untitled').replace(/\.md$/i, ''), 60);
  const suffix = `.conflict-${stamp}`;
  const prefixMax = Math.max(1, 80 - suffix.length);
  const prefix = sanitizeFileName(cleanBase, prefixMax);
  return `${prefix}${suffix}.md`;
}

// Pure synchronous UTF-8 encoder + SHA-256 (FIPS 180-4) for deterministic cross-env hashing.
function utf8Bytes(str) {
  const out = [];
  for (let i = 0; i < str.length; i++) {
    let code = str.charCodeAt(i);
    if (code >= 0xd800 && code <= 0xdbff && i + 1 < str.length) {
      const next = str.charCodeAt(i + 1);
      if (next >= 0xdc00 && next <= 0xdfff) {
        code = 0x10000 + ((code - 0xd800) << 10) + (next - 0xdc00);
        i++;
      }
    }
    if (code < 0x80) out.push(code);
    else if (code < 0x800) out.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
    else if (code < 0x10000) out.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
    else out.push(0xf0 | (code >> 18), 0x80 | ((code >> 12) & 0x3f), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
  }
  return out;
}

const SHA256_K = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];

function rotr(x, n) {
  return (x >>> n) | (x << (32 - n));
}

export function hashCanonicalText(text) {
  const normalized = String(text ?? '').replace(/\r\n?/g, '\n');
  const bytes = utf8Bytes(normalized);
  const bitLen = bytes.length * 8;
  bytes.push(0x80);
  while ((bytes.length % 64) !== 56) bytes.push(0);
  const hi = Math.floor(bitLen / 0x100000000);
  const lo = bitLen >>> 0;
  bytes.push((hi >>> 24) & 0xff, (hi >>> 16) & 0xff, (hi >>> 8) & 0xff, hi & 0xff);
  bytes.push((lo >>> 24) & 0xff, (lo >>> 16) & 0xff, (lo >>> 8) & 0xff, lo & 0xff);

  let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
  let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
  const w = new Array(64);

  for (let i = 0; i < bytes.length; i += 64) {
    for (let j = 0; j < 16; j++) {
      w[j] = (bytes[i + j * 4] << 24) | (bytes[i + j * 4 + 1] << 16) | (bytes[i + j * 4 + 2] << 8) | bytes[i + j * 4 + 3];
    }
    for (let j = 16; j < 64; j++) {
      const s0 = rotr(w[j - 15], 7) ^ rotr(w[j - 15], 18) ^ (w[j - 15] >>> 3);
      const s1 = rotr(w[j - 2], 17) ^ rotr(w[j - 2], 19) ^ (w[j - 2] >>> 10);
      w[j] = (w[j - 16] + s0 + w[j - 7] + s1) | 0;
    }
    let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
    for (let j = 0; j < 64; j++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + SHA256_K[j] + w[j]) | 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0;
      d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    h0 = (h0 + a) | 0; h1 = (h1 + b) | 0; h2 = (h2 + c) | 0; h3 = (h3 + d) | 0;
    h4 = (h4 + e) | 0; h5 = (h5 + f) | 0; h6 = (h6 + g) | 0; h7 = (h7 + h) | 0;
  }
  const hex = [h0, h1, h2, h3, h4, h5, h6, h7].map((n) => (n >>> 0).toString(16).padStart(8, '0')).join('');
  return `sha256:${hex}`;
}

function parseInlineYamlArray(raw) {
  const inner = String(raw || '').trim().slice(1, -1).trim();
  if (!inner) return [];
  const items = [];
  let cur = '';
  let quote = '';
  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i];
    if (quote) {
      if (ch === '\\' && quote === '"' && i + 1 < inner.length) {
        cur += ch + inner[++i];
      } else if (ch === quote) {
        cur += ch;
        quote = '';
      } else {
        cur += ch;
      }
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      cur += ch;
    } else if (ch === ',') {
      const val = unescapeYamlScalar(cur);
      if (val) items.push(val);
      cur = '';
    } else {
      cur += ch;
    }
  }
  const last = unescapeYamlScalar(cur);
  if (last) items.push(last);
  return items;
}

function filterExtraFrontmatterLines(lines) {
  if (!Array.isArray(lines) || !lines.length) return [];
  const out = [];
  let skipBlock = false;
  for (const rawLine of lines) {
    const line = String(rawLine ?? '').replace(/\r\n?/g, '');
    const keyM = line.match(/^([A-Za-z0-9_-]+)\s*:/);
    if (keyM) {
      skipBlock = MANAGED_FRONTMATTER_KEYS.has(keyM[1].toLowerCase());
      if (!skipBlock) out.push(line);
    } else if (!skipBlock && line.length > 0) {
      out.push(line);
    }
  }
  return out;
}

export function parseObsidianMarkdownDocument(rawText) {
  const norm = String(rawText ?? '').replace(/\r\n?/g, '\n');
  const empty = {
    hasFrontmatter: false,
    guugaId: '',
    guugaScope: '',
    title: '',
    source: '',
    tags: [],
    created: '',
    extraFrontmatterLines: [],
    body: norm.replace(/\n+$/, ''),
  };
  if (!norm.startsWith('---\n')) return empty;
  const endIdx = norm.indexOf('\n---', 4);
  if (endIdx === -1) return empty;
  const afterClose = endIdx + 4;
  if (afterClose < norm.length && norm[afterClose] !== '\n') return empty;

  const fmLines = norm.slice(4, endIdx).split('\n');
  const body = (norm.slice(afterClose + (norm[afterClose] === '\n' ? 1 : 0)) || '')
    .replace(/^\n/, '')
    .replace(/\n+$/, '');

  const parsed = { ...empty, hasFrontmatter: true, body, tags: [], extraFrontmatterLines: [] };
  let activeKey = '';
  let inExtraBlock = false;

  for (const line of fmLines) {
    const topM = line.match(/^([A-Za-z0-9_-]+)\s*:\s*(.*)$/);
    if (topM) {
      const key = topM[1];
      const lowerKey = key.toLowerCase();
      const val = topM[2];
      activeKey = lowerKey;
      if (MANAGED_FRONTMATTER_KEYS.has(lowerKey)) {
        inExtraBlock = false;
        if (lowerKey === 'guuga_id') parsed.guugaId = unescapeYamlScalar(val);
        else if (lowerKey === 'guuga_scope') parsed.guugaScope = unescapeYamlScalar(val);
        else if (lowerKey === 'title') parsed.title = unescapeYamlScalar(val);
        else if (lowerKey === 'source') parsed.source = unescapeYamlScalar(val);
        else if (lowerKey === 'created') parsed.created = unescapeYamlScalar(val);
        else if (lowerKey === 'tags') {
          const trimmed = val.trim();
          if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
            parsed.tags = parseInlineYamlArray(trimmed);
          } else if (trimmed) {
            parsed.tags = [unescapeYamlScalar(trimmed)].filter(Boolean);
          }
        }
      } else {
        inExtraBlock = true;
        parsed.extraFrontmatterLines.push(line);
      }
      continue;
    }
    if (activeKey === 'tags') {
      const itemM = line.match(/^\s*-\s+(.*)$/);
      if (itemM) {
        const tag = unescapeYamlScalar(itemM[1]);
        if (tag) parsed.tags.push(tag);
        continue;
      }
    }
    if (inExtraBlock && (line.startsWith(' ') || line.startsWith('\t') || line.trim().startsWith('-'))) {
      parsed.extraFrontmatterLines.push(line);
    }
  }
  return parsed;
}

export function buildNoteMarkdownDocument(note, bodyMdOverride, options = {}) {
  const safeNote = note && typeof note === 'object' ? note : {};
  const bodyMd = bodyMdOverride !== undefined
    ? String(bodyMdOverride).replace(/\r\n?/g, '\n').replace(/\n+$/, '')
    : normalizeMarkdownMathForObsidian(safeNote.content || '').replace(/\n+$/, '');
  const isGlobal = safeNote.scope === 'global' || safeNote.url === 'global://';
  const guugaScope = isGlobal ? 'global' : 'page';
  const tagsYaml = (Array.isArray(safeNote.tags) && safeNote.tags.length)
    ? `[${safeNote.tags.map((t) => `"${escapeYamlDoubleQuoted(t)}"`).join(', ')}]`
    : '[]';
  const rawId = safeNote.id;
  const parsedTs = (rawId !== undefined && rawId !== null && rawId !== '') ? Number(rawId) : NaN;
  const parsedDate = Number.isFinite(parsedTs) ? new Date(parsedTs) : null;
  const created = (parsedDate && !Number.isNaN(parsedDate.getTime()))
    ? parsedDate.toISOString().slice(0, 10)
    : new Date().toISOString().slice(0, 10);
  const extraLines = filterExtraFrontmatterLines(options.extraFrontmatterLines);

  return [
    '---',
    `guuga_id: "${escapeYamlDoubleQuoted(rawId ?? '')}"`,
    `guuga_scope: "${guugaScope}"`,
    `title: "${escapeYamlDoubleQuoted(safeNote.title || 'Untitled')}"`,
    `source: "${escapeYamlDoubleQuoted(safeNote.url || '')}"`,
    `tags: ${tagsYaml}`,
    `created: ${created}`,
    ...extraLines,
    '---',
    '',
    bodyMd,
    '',
  ].join('\n');
}

function normalizeTagsList(tags) {
  if (!Array.isArray(tags)) return [];
  return tags.map((t) => String(t ?? '').trim()).filter(Boolean);
}

export function normalizeComparableNote(note, bodyMdOverride) {
  const safeNote = note && typeof note === 'object' ? note : {};
  const isGlobal = safeNote.scope === 'global' || safeNote.url === 'global://';
  const scope = isGlobal ? 'global' : 'page';
  const title = String(safeNote.title || 'Untitled').replace(/\r\n?/g, ' ').trim();
  const source = String(safeNote.url || '').trim();
  const tags = normalizeTagsList(safeNote.tags);
  const body = (bodyMdOverride !== undefined
    ? String(bodyMdOverride).replace(/\r\n?/g, '\n')
    : normalizeMarkdownMathForObsidian(safeNote.content || '')
  ).replace(/\n+$/, '');
  const hash = hashCanonicalText(JSON.stringify({ title, source, tags, body }));
  return { scope, title, source, tags, body, hash };
}

export function normalizeComparableDiskDoc(parsedDoc) {
  const doc = parsedDoc && typeof parsedDoc === 'object' ? parsedDoc : {};
  const title = String(doc.title || 'Untitled').replace(/\r\n?/g, ' ').trim();
  const source = String(doc.source || '').trim();
  const tags = normalizeTagsList(doc.tags);
  const body = String(doc.body || '').replace(/\r\n?/g, '\n').replace(/\n+$/, '');
  const hash = hashCanonicalText(JSON.stringify({ title, source, tags, body }));
  return { title, source, tags, body, extraFrontmatterLines: doc.extraFrontmatterLines || [], hash };
}

function toMetaLookup(syncMetaMap) {
  if (syncMetaMap instanceof Map) return syncMetaMap;
  const map = new Map();
  if (Array.isArray(syncMetaMap)) {
    for (const rec of syncMetaMap) {
      if (rec && rec.noteId !== undefined) map.set(String(rec.noteId), rec);
    }
  } else if (syncMetaMap && typeof syncMetaMap === 'object') {
    for (const [k, v] of Object.entries(syncMetaMap)) {
      if (v) map.set(String(k), v);
    }
  }
  return map;
}

export function planObsidianSync({
  notes = [],
  diskFiles = [],
  syncMetaMap = new Map(),
  noteBodies = new Map(),
  autoClaimLegacy = true,
} = {}) {
  const metaById = toMetaLookup(syncMetaMap);
  const bodyById = noteBodies instanceof Map ? noteBodies : new Map(Object.entries(noteBodies || {}));
  const managedDisk = [];
  const diskByGuugaId = new Map();
  const diskByNameLower = new Map();

  for (const raw of diskFiles) {
    if (!raw || !raw.fileName || CONFLICT_FILE_RE.test(raw.fileName)) continue;
    const parsed = raw.parsed || parseObsidianMarkdownDocument(raw.rawText || '');
    const rawHash = raw.rawHash || hashCanonicalText(raw.rawText || '');
    const entry = {
      fileName: raw.fileName,
      rawText: raw.rawText || '',
      rawHash,
      parsed,
      mtime: raw.mtime ?? 0,
      size: raw.size ?? (raw.rawText ? raw.rawText.length : 0),
    };
    managedDisk.push(entry);
    diskByNameLower.set(entry.fileName.toLowerCase(), entry);
    if (parsed.guugaId && !diskByGuugaId.has(parsed.guugaId)) {
      diskByGuugaId.set(parsed.guugaId, entry);
    }
  }

  const usedDiskNames = new Set(managedDisk.map((d) => d.fileName.toLowerCase()));
  const allocatedBaseNames = new Set(managedDisk.map((d) => d.fileName.replace(/\.md$/i, '').toLowerCase()));
  const claimedDiskFiles = new Set();
  const actions = [];

  for (const note of notes) {
    const noteId = String(note.id);
    const meta = metaById.get(noteId) || null;
    const overrideBody = bodyById.has(noteId) ? bodyById.get(noteId) : undefined;
    const pluginComp = normalizeComparableNote(note, overrideBody);

    let disk = null;
    let claimLegacy = false;

    const byId = diskByGuugaId.get(noteId);
    if (byId && !claimedDiskFiles.has(byId.fileName)) {
      disk = byId;
    } else if (meta?.fileName) {
      const byMetaName = diskByNameLower.get(meta.fileName.toLowerCase());
      if (byMetaName && !claimedDiskFiles.has(byMetaName.fileName) && (!byMetaName.parsed.guugaId || byMetaName.parsed.guugaId === noteId)) {
        disk = byMetaName;
      }
    }

    if (!disk && !meta && autoClaimLegacy) {
      const expectedLower = `${sanitizeFileName(note.title || 'Untitled').toLowerCase()}.md`;
      const candidates = managedDisk.filter((d) => {
        if (claimedDiskFiles.has(d.fileName) || d.parsed.guugaId) return false;
        if (d.fileName.toLowerCase() === expectedLower) return true;
        if (pluginComp.source && d.parsed.source === pluginComp.source && d.parsed.title === pluginComp.title) return true;
        return false;
      });
      if (candidates.length === 1) {
        disk = candidates[0];
        claimLegacy = true;
      }
    }

    if (!disk) {
      if (!meta) {
        const baseName = allocateUniqueFileBaseName(note.title || 'Untitled', allocatedBaseNames);
        const fileName = `${baseName}.md`;
        usedDiskNames.add(fileName.toLowerCase());
        actions.push({ type: 'push', noteId, note, fileName, pluginComp, meta: null, disk: null, extraFrontmatterLines: [] });
      } else if (meta.status === 'ignored-missing') {
        actions.push({ type: 'skip', noteId, note, fileName: meta.fileName, pluginComp, meta, disk: null });
      } else {
        actions.push({ type: 'disk-missing', noteId, note, fileName: meta.fileName, pluginComp, meta, disk: null });
      }
      continue;
    }

    claimedDiskFiles.add(disk.fileName);
    const diskComp = normalizeComparableDiskDoc(disk.parsed);
    const renamed = !!(meta?.fileName && meta.fileName !== disk.fileName);
    const extraFrontmatterLines = disk.parsed.extraFrontmatterLines || [];

    if (!meta) {
      if (pluginComp.hash === diskComp.hash) {
        actions.push({
          type: claimLegacy || !disk.parsed.guugaId ? 'claim-legacy' : 'rebase',
          noteId, note, fileName: disk.fileName, pluginComp, diskComp, meta: null, disk, extraFrontmatterLines, renamed,
        });
      } else {
        actions.push({
          type: 'conflict',
          noteId, note, fileName: disk.fileName, pluginComp, diskComp, meta: null, disk, extraFrontmatterLines, renamed,
        });
      }
      continue;
    }

    const pluginChanged = pluginComp.hash !== meta.basePluginHash;
    const diskChanged = disk.rawHash !== meta.baseDiskHash;

    if (!pluginChanged && !diskChanged) {
      actions.push({ type: 'skip', noteId, note, fileName: disk.fileName, pluginComp, diskComp, meta, disk, extraFrontmatterLines, renamed });
    } else if (pluginChanged && !diskChanged) {
      actions.push({ type: 'push', noteId, note, fileName: disk.fileName, pluginComp, diskComp, meta, disk, extraFrontmatterLines, renamed });
    } else if (!pluginChanged && diskChanged) {
      if (diskComp.hash === pluginComp.hash) {
        actions.push({ type: 'rebase', noteId, note, fileName: disk.fileName, pluginComp, diskComp, meta, disk, extraFrontmatterLines, renamed });
      } else {
        actions.push({ type: 'pull', noteId, note, fileName: disk.fileName, pluginComp, diskComp, meta, disk, extraFrontmatterLines, renamed });
      }
    } else if (pluginComp.hash === diskComp.hash) {
      actions.push({ type: 'rebase', noteId, note, fileName: disk.fileName, pluginComp, diskComp, meta, disk, extraFrontmatterLines, renamed });
    } else {
      actions.push({ type: 'conflict', noteId, note, fileName: disk.fileName, pluginComp, diskComp, meta, disk, extraFrontmatterLines, renamed });
    }
  }

  const unmatchedDiskFiles = managedDisk.filter((d) => !claimedDiskFiles.has(d.fileName));
  return { actions, unmatchedDiskFiles };
}
