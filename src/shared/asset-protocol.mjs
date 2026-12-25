// Pure zero-DOM protocol and Markdown asset-reference helpers for WebNote.
// Format: wn-asset://wn_<16-hex-sha256>.<ext>

export const WN_ASSET_SCHEME = 'wn-asset://';
export const WN_ASSET_ID_RE = /^[a-zA-Z0-9_-]+\.[a-zA-Z0-9]{2,5}$/;
export const WN_ASSET_URI_RE = /^wn-asset:\/\/([a-zA-Z0-9_-]+\.[a-zA-Z0-9]{2,5})$/i;

const MIME_TO_EXT = {
  'image/webp': 'webp',
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/gif': 'gif',
  'image/avif': 'avif',
  'image/bmp': 'bmp',
  'image/svg+xml': 'svg',
};

const EXT_TO_MIME = {
  webp: 'image/webp',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  avif: 'image/avif',
  bmp: 'image/bmp',
  svg: 'image/svg+xml',
};

export function mimeToExt(mime) {
  const key = String(mime || '').trim().toLowerCase().split(';')[0];
  return MIME_TO_EXT[key] || 'webp';
}

export function extToMime(ext) {
  const key = String(ext || '').trim().toLowerCase().replace(/^\./, '');
  return EXT_TO_MIME[key] || 'image/webp';
}

export function isAssetUri(src) {
  if (typeof src !== 'string') return false;
  return WN_ASSET_URI_RE.test(src.trim());
}

export function parseAssetId(src) {
  if (typeof src !== 'string') return null;
  const m = src.trim().match(WN_ASSET_URI_RE);
  return m ? m[1] : null;
}

export function buildAssetUri(id) {
  const clean = String(id || '').trim();
  if (!WN_ASSET_ID_RE.test(clean)) return '';
  return `${WN_ASSET_SCHEME}${clean}`;
}

export function extractAssetIdsFromMarkdown(md) {
  const ids = new Set();
  if (typeof md !== 'string' || !md.includes(WN_ASSET_SCHEME)) return ids;
  const re = /!\[[^\]]*\]\((wn-asset:\/\/([a-zA-Z0-9_-]+\.[a-zA-Z0-9]{2,5}))\)/gi;
  let m;
  while ((m = re.exec(md)) !== null) {
    ids.add(m[2]);
  }
  return ids;
}

export function collectReferencedAssetIds(notesList) {
  const ids = new Set();
  if (!Array.isArray(notesList)) return ids;
  for (const note of notesList) {
    if (!note || typeof note.content !== 'string') continue;
    for (const id of extractAssetIdsFromMarkdown(note.content)) {
      ids.add(id);
    }
  }
  return ids;
}

export function extractDataImagesFromMarkdown(md) {
  const results = [];
  if (typeof md !== 'string' || !md.includes('data:image/')) return results;
  const re = /!\[([^\]]*)\]\((data:image\/[^)\s]+)\)/g;
  let m;
  while ((m = re.exec(md)) !== null) {
    results.push({
      fullMatch: m[0],
      alt: m[1] || 'image',
      dataUrl: m[2],
    });
  }
  return results;
}

export function replaceAssetUrisForObsidian(md, options = {}) {
  if (typeof md !== 'string' || !md.includes(WN_ASSET_SCHEME)) return String(md ?? '');
  const style = options.style === 'markdown' ? 'markdown' : 'wikilink';
  const attachDir = String(options.attachDir || 'attachments').replace(/^\/+|\/+$/g, '');
  const re = /!\[([^\]]*)\]\((wn-asset:\/\/([a-zA-Z0-9_-]+\.[a-zA-Z0-9]{2,5}))\)/gi;
  return md.replace(re, (_, rawAlt, _uri, id) => {
    const relPath = attachDir ? `${attachDir}/${id}` : id;
    const altStr = String(rawAlt || '');
    const wm = altStr.match(/^(.*)\|(\d+)$/);
    const widthSuffix = wm ? `|${wm[2]}` : '';
    if (style === 'markdown') {
      const cleanAlt = wm ? (wm[1] || 'image') : (altStr || 'image');
      return `![${cleanAlt}](${relPath})`;
    }
    return `![[${relPath}${widthSuffix}]]`;
  });
}

export function rewriteAssetUrisForCopy(md, options = {}) {
  return replaceAssetUrisForObsidian(md, { style: 'wikilink', attachDir: 'attachments', ...options });
}
