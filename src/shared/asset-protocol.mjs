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

function safeDecodeUriPath(raw) {
  const clean = String(raw || '').trim().replace(/\\/g, '/').replace(/^\.\//, '');
  try {
    return decodeURIComponent(clean);
  } catch (_) {
    return clean;
  }
}

function isRemoteOrInternalSrc(src) {
  return /^(?:https?:|data:|blob:|wn-asset:|mailto:)/i.test(String(src || '').trim());
}

function splitMarkdownCodeSegments(md) {
  const lines = String(md ?? '').replace(/\r\n?/g, '\n').split('\n');
  const segments = [];
  let fenceChar = '';
  let fenceLen = 0;
  let buf = [];
  const flush = (isCode) => {
    if (!buf.length) return;
    segments.push({ isCode, text: buf.join('\n') });
    buf = [];
  };
  for (const line of lines) {
    if (fenceChar) {
      buf.push(line);
      const closeM = line.match(/^ {0,3}(`+|~+)[ \t]*$/);
      if (closeM && closeM[1][0] === fenceChar && closeM[1].length >= fenceLen) {
        flush(true);
        fenceChar = '';
        fenceLen = 0;
      }
      continue;
    }
    const openM = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (openM && (openM[1][0] === '~' || !openM[2].includes('`'))) {
      flush(false);
      fenceChar = openM[1][0];
      fenceLen = openM[1].length;
      buf.push(line);
    } else {
      buf.push(line);
    }
  }
  flush(!!fenceChar);
  return segments;
}

function transformProseSkippingInlineCode(chunk, fn) {
  const holders = [];
  const shielded = chunk.replace(/(?<!`)(`+)(?!`)([^\n]*?)(?<!`)\1(?!`)/g, (m) => {
    holders.push(m);
    return `\uE000IMG_CODE_${holders.length - 1}\uE001`;
  });
  return fn(shielded).replace(/\uE000IMG_CODE_(\d+)\uE001/g, (_, idx) => holders[Number(idx)] || '');
}

const OBSIDIAN_IMG_RE = /!\[\[([^\]|]+)(?:\|([^\]\n]*))?\]\]|!\[([^\]]*)\]\(([^)\s]+)\)/g;
const IMAGE_EXT_RE = /\.(?:webp|png|jpe?g|gif|avif|bmp|svg)$/i;

export function extractObsidianImageRefs(md) {
  const refs = [];
  if (typeof md !== 'string' || !md.includes('!')) return refs;
  for (const seg of splitMarkdownCodeSegments(md)) {
    if (seg.isCode) continue;
    transformProseSkippingInlineCode(seg.text, (prose) => {
      OBSIDIAN_IMG_RE.lastIndex = 0;
      let m;
      while ((m = OBSIDIAN_IMG_RE.exec(prose)) !== null) {
        if (m[1] !== undefined) {
          const relPath = safeDecodeUriPath(m[1]);
          if (!relPath || isRemoteOrInternalSrc(relPath) || !IMAGE_EXT_RE.test(relPath)) continue;
          const tail = String(m[2] || '').trim();
          const width = /^\d+$/.test(tail) ? tail : '';
          const fileName = relPath.split('/').pop();
          refs.push({ fullMatch: m[0], relPath, fileName, alt: width ? '' : tail, width, style: 'wikilink' });
        } else {
          const rawTarget = String(m[4] || '').trim();
          if (!rawTarget || isRemoteOrInternalSrc(rawTarget)) continue;
          const relPath = safeDecodeUriPath(rawTarget);
          if (!IMAGE_EXT_RE.test(relPath)) continue;
          const rawAlt = String(m[3] || '');
          const wm = rawAlt.match(/^(.*)\|(\d+)$/);
          const fileName = relPath.split('/').pop();
          refs.push({
            fullMatch: m[0],
            relPath,
            fileName,
            alt: wm ? wm[1] : rawAlt,
            width: wm ? wm[2] : '',
            style: 'markdown',
          });
        }
      }
      return prose;
    });
  }
  return refs;
}

export function replaceObsidianImagesWithAssets(md, resolvedMap) {
  if (typeof md !== 'string' || !md.includes('!')) return String(md ?? '');
  const lookup = (key) => {
    if (!resolvedMap) return '';
    if (resolvedMap instanceof Map) return resolvedMap.get(key) || '';
    return resolvedMap[key] || '';
  };
  return splitMarkdownCodeSegments(md).map((seg) => {
    if (seg.isCode) return seg.text;
    return transformProseSkippingInlineCode(seg.text, (prose) =>
      prose.replace(OBSIDIAN_IMG_RE, (full, wikiPath, wikiTail, mdAlt, mdTarget) => {
        const relPath = safeDecodeUriPath(wikiPath !== undefined ? wikiPath : mdTarget);
        if (!relPath || isRemoteOrInternalSrc(relPath) || !IMAGE_EXT_RE.test(relPath)) return full;
        const fileName = relPath.split('/').pop();
        const rawUri = lookup(relPath) || lookup(fileName);
        if (!rawUri || !isAssetUri(rawUri)) return full;
        if (wikiPath !== undefined) {
          const tail = String(wikiTail || '').trim();
          const width = /^\d+$/.test(tail) ? tail : '';
          const alt = width ? 'image' : (tail || 'image');
          return `![${width ? `${alt}|${width}` : alt}](${rawUri})`;
        }
        const alt = String(mdAlt || 'image');
        return `![${alt}](${rawUri})`;
      }),
    );
  }).join('\n');
}
