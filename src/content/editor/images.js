import { parseTimestampSec } from '../parsers.js';
import { t } from '../state.js';
import { ICONS } from '../icons.js';
import { isAssetUri, hydrateAssetImage } from '../asset-client.js';

const SAFE_IMG_SRC_RE = /^(?:https?:\/\/|data:image\/|blob:|wn-asset:\/\/)/i;
const SAFE_HTTP_URL_RE = /^https?:\/\//i;

function sanitizeImageSrc(raw) {
  const s = String(raw || '').trim();
  return SAFE_IMG_SRC_RE.test(s) ? s : '';
}

function sanitizeHttpUrl(raw) {
  const s = String(raw || '').trim();
  return SAFE_HTTP_URL_RE.test(s) ? s : '';
}

function normalizeImageWidthPx(raw) {
  const m = String(raw ?? '').trim().match(/^(\d+)(?:px)?$/i);
  if (!m) return '';
  const n = Number(m[1]);
  return Number.isFinite(n) && n > 0 ? String(n) : '';
}

function sanitizeImageAlt(raw) {
  const s = String(raw ?? '').replace(/[\r\n]+/g, ' ').replace(/\]/g, '').trim();
  return s || t('image.alt');
}

export function createImageItemElement({ src, alt = t('image.alt'), widthPx = '', tsLabel = '', tsUrl = '' } = {}) {
  const safeSrc = sanitizeImageSrc(src);
  const safeAlt = sanitizeImageAlt(alt);
  const safeWidth = normalizeImageWidthPx(widthPx);
  const safeTsUrl = sanitizeHttpUrl(tsUrl);

  const item = document.createElement('div');
  item.className = 'wn-img-item';
  item.setAttribute('data-src', safeSrc);
  item.setAttribute('data-alt', safeAlt);
  if (safeWidth) {
    item.setAttribute('data-width', safeWidth);
    item.style.flex = '0 0 auto';
  }
  if (tsLabel && safeTsUrl) {
    item.setAttribute('data-ts-label', tsLabel);
    item.setAttribute('data-ts-url', safeTsUrl);
    const tsA = document.createElement('a');
    tsA.className = 'wn-link wn-ts-link wn-img-ts';
    tsA.setAttribute('data-ts-sec', String(parseTimestampSec(tsLabel)));
    tsA.href = safeTsUrl;
    tsA.target = '_blank';
    tsA.rel = 'noopener noreferrer';
    tsA.textContent = tsLabel;
    item.appendChild(tsA);
  }

  const frame = document.createElement('div');
  frame.className = 'wn-img-frame';
  if (safeWidth) frame.style.width = `${safeWidth}px`;

  const img = document.createElement('img');
  img.className = 'wn-img';
  if (isAssetUri(safeSrc)) {
    hydrateAssetImage(img, safeSrc);
  } else {
    img.src = safeSrc;
  }
  img.alt = safeAlt;
  img.draggable = false;

  const tools = document.createElement('div');
  tools.className = 'wn-img-tools';
  tools.innerHTML = `<button type="button" class="wn-img-btn copy" title="${t('image.copy')}" aria-label="${t('image.copy')}">${ICONS.ctxCopy}</button><span class="wn-img-sep" aria-hidden="true"></span><button type="button" class="wn-img-btn reset" title="${t('image.reset')}" aria-label="${t('image.reset')}">${ICONS.refresh}</button><span class="wn-img-sep" aria-hidden="true"></span><button type="button" class="wn-img-btn del" title="${t('image.delete')}" aria-label="${t('image.delete')}">${ICONS.ctxTrash}</button>`;

  const handle = document.createElement('div');
  handle.className = 'wn-img-resize';
  handle.title = t('image.resize');

  frame.append(img, tools, handle);
  item.appendChild(frame);
  return item;
}

export function syncImageBlockLayout(imgBlock) {
  if (!imgBlock) return;
  const items = Array.from(imgBlock.querySelectorAll(':scope > .wn-img-item'));
  if (items.length === 0) {
    imgBlock.remove();
    return;
  }
  imgBlock.classList.toggle('is-multi', items.length >= 2);
}

export function createImageRowBlock(items = []) {
  const div = document.createElement('div');
  div.className = 'wn-line wn-img-block';
  div.setAttribute('data-block', 'image');
  div.setAttribute('contenteditable', 'false');
  div.setAttribute('tabindex', '-1');
  items.forEach(it => div.appendChild(createImageItemElement(it)));
  syncImageBlockLayout(div);
  return div;
}

export function createAtomicImageLine(src, alt = t('image.alt'), widthPx = '', tsLabel = '', tsUrl = '') {
  return createImageRowBlock([{ src, alt, widthPx, tsLabel, tsUrl }]);
}

export function serializeImageItemMarkdown(item, singleInRow = true) {
  if (!item) return '';
  const src = sanitizeImageSrc(item.getAttribute('data-src') || item.querySelector('img')?.src || '');
  if (!src) return '';
  const alt = sanitizeImageAlt(item.getAttribute('data-alt') || t('image.alt'));
  const w = normalizeImageWidthPx(item.getAttribute('data-width') || '');
  const tsLabel = (item.getAttribute('data-ts-label') || '').trim();
  const tsUrl = sanitizeHttpUrl(item.getAttribute('data-ts-url') || '');
  const imgMd = `![${w ? alt + '|' + w : alt}](${src})`;
  if (tsLabel && tsUrl) {
    return singleInRow ? `[${tsLabel}](${tsUrl})\n${imgMd}` : `[${tsLabel}](${tsUrl}) ${imgMd}`;
  }
  return imgMd;
}
