// Content-script asset client: persists images to background IndexedDB (returning wn-asset://<id>)
// and hydrates wn-asset:// URIs into page-scoped blob: URLs with memory cache and CSP fallback.

import { isAssetUri, parseAssetId } from '../shared/asset-protocol.mjs';

const TRANSPARENT_PIXEL = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

const blobUrlCache = new Map();
const dataUrlCache = new Map();
const inFlightRequests = new Map();
let cleanupBound = false;

function ensureCleanupListener() {
  if (cleanupBound || typeof window === 'undefined' || !window.addEventListener) return;
  cleanupBound = true;
  window.addEventListener('pagehide', () => {
    for (const url of blobUrlCache.values()) {
      try { URL.revokeObjectURL(url); } catch (_) {}
    }
    blobUrlCache.clear();
    dataUrlCache.clear();
    inFlightRequests.clear();
  });
}

function base64ToBlob(base64, mime = 'image/webp') {
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

async function sendRuntimeMessage(payload) {
  try {
    if (typeof chrome === 'undefined' || !chrome?.runtime?.sendMessage) {
      return null;
    }
    const res = await chrome.runtime.sendMessage(payload);
    return res || null;
  } catch (_) {
    return null;
  }
}

/**
 * Persist a data:image/... URL into extension IndexedDB and return `wn-asset://wn_<hash>.<ext>`.
 * Falls back to the original dataUrl if the background service worker is unavailable (e.g., unit tests).
 */
export async function storeImageDataUrl(dataUrl) {
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) return dataUrl;
  const res = await sendRuntimeMessage({ action: 'WN_ASSET_PUT_DATA_URL', dataUrl });
  if (res?.ok && res.uri) {
    const id = parseAssetId(res.uri);
    if (id) dataUrlCache.set(id, dataUrl);
    return res.uri;
  }
  return dataUrl;
}

async function fetchAssetRecord(id) {
  if (inFlightRequests.has(id)) return inFlightRequests.get(id);
  const p = sendRuntimeMessage({ action: 'WN_ASSET_GET', id })
    .then((res) => (res?.ok && res.base64 ? { mime: res.mime || 'image/webp', base64: res.base64 } : null))
    .finally(() => { inFlightRequests.delete(id); });
  inFlightRequests.set(id, p);
  return p;
}

export async function resolveAssetBlobUrl(src) {
  const id = parseAssetId(src);
  if (!id) return src;
  if (blobUrlCache.has(id)) return blobUrlCache.get(id);

  ensureCleanupListener();
  const cachedDataUrl = dataUrlCache.get(id);
  if (cachedDataUrl) {
    const m = cachedDataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    if (m) {
      const url = URL.createObjectURL(base64ToBlob(m[2], m[1]));
      blobUrlCache.set(id, url);
      return url;
    }
  }

  const rec = await fetchAssetRecord(id);
  if (!rec) return '';
  const url = URL.createObjectURL(base64ToBlob(rec.base64, rec.mime));
  blobUrlCache.set(id, url);
  return url;
}

export async function resolveAssetToDataUrl(src) {
  const id = parseAssetId(src);
  if (!id) return src;
  if (dataUrlCache.has(id)) return dataUrlCache.get(id);
  const rec = await fetchAssetRecord(id);
  if (!rec) return '';
  const dataUrl = `data:${rec.mime};base64,${rec.base64}`;
  dataUrlCache.set(id, dataUrl);
  return dataUrl;
}

/**
 * Hydrate an <img> element whose logical source is `wn-asset://...`.
 * Keeps `data-wn-asset` intact, assigns a page-local blob: URL, and falls back to an
 * in-memory data: URL if host-page CSP blocks blob: images.
 */
export function hydrateAssetImage(imgEl, assetUri) {
  if (!imgEl || !isAssetUri(assetUri)) return;
  imgEl.setAttribute('data-wn-asset', assetUri);
  imgEl.src = TRANSPARENT_PIXEL;

  resolveAssetBlobUrl(assetUri).then((blobUrl) => {
    if (!blobUrl || imgEl.getAttribute('data-wn-asset') !== assetUri) return;
    let triedFallback = false;
    const onErr = () => {
      if (triedFallback || imgEl.getAttribute('data-wn-asset') !== assetUri) return;
      triedFallback = true;
      resolveAssetToDataUrl(assetUri).then((dataUrl) => {
        if (dataUrl && imgEl.getAttribute('data-wn-asset') === assetUri) {
          imgEl.src = dataUrl;
        }
      });
    };
    imgEl.addEventListener('error', onErr, { once: true });
    imgEl.src = blobUrl;
  });
}

export { isAssetUri, parseAssetId };
