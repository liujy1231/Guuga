// Editor copy/cut controller for images, tables, whole notes, and rich selections.
import { t } from '../state.js';
import { resolveAssetToDataUrl, isAssetUri } from '../asset-client.js';
import { serializeImageItemMarkdown, syncImageBlockLayout } from './images.js';
import { serializeTableBlockToMarkdown, serializeTableBlockToHtml } from './tables.js';
import { isAtomicBlock, createLineElement, placeCaretInside } from './blocks.js';
import { selectionTouchesUneditableOrMultiLine } from './source-markers.js';
import { writePlainTextToClipboard, resolveEditorCopyPayload } from './selection-ops.js';

export function createClipboardCopyController({
  noteEl,
  nb,
  st,
  allSel,
  clearAllNoteCtx,
  getShadowSelection,
  fetchImageAsCompressedDataUrl,
  showToast,
  pushHistory,
  persist,
  ensureTrailingEditableLine,
  deleteNonCollapsedSelectionSafely,
}) {
  async function copyImageBlockToClipboard(imgTarget) {
    const item = imgTarget?.classList?.contains('wn-img-item')
      ? imgTarget
      : (imgTarget?.querySelector?.('.wn-img-item') || imgTarget);
    const src = item?.getAttribute('data-src') || item?.querySelector('img')?.src || '';
    if (!src) return;
    const md = item?.classList?.contains('wn-img-item')
      ? serializeImageItemMarkdown(item, true)
      : `![${(item.getAttribute('data-width') ? (item.getAttribute('data-alt') || 'image') + '|' + item.getAttribute('data-width') : (item.getAttribute('data-alt') || 'image'))}](${src})`;
    try {
      const dataUrl = isAssetUri(src)
        ? await resolveAssetToDataUrl(src)
        : (src.startsWith('data:image/') ? src : await fetchImageAsCompressedDataUrl(src));
      const pngBlob = await new Promise((resolve, reject) => {
        const im = new Image();
        im.crossOrigin = 'anonymous';
        im.onload = () => {
          let c = null;
          try {
            c = document.createElement('canvas');
            c.width = im.naturalWidth || im.width || 1;
            c.height = im.naturalHeight || im.height || 1;
            c.getContext('2d').drawImage(im, 0, 0);
            c.toBlob((b) => {
              if (c) { c.width = 0; c.height = 0; }
              if (b) resolve(b);
              else reject(new Error('toBlob failed'));
            }, 'image/png');
          } catch (err) {
            if (c) { c.width = 0; c.height = 0; }
            reject(err);
          }
        };
        im.onerror = reject;
        im.src = dataUrl;
      });
      if (navigator.clipboard?.write && typeof ClipboardItem !== 'undefined') {
        await navigator.clipboard.write([
          new ClipboardItem({
            'image/png': pngBlob,
            'text/plain': new Blob([md], { type: 'text/plain' }),
          }),
        ]);
        showToast(t('editor.copyImg'));
        return;
      }
    } catch (_) {}
    const ok = await writePlainTextToClipboard(md, { shadowRoot: st.shadow });
    showToast(t(ok ? 'editor.copyImgLink' : 'editor.copyImgFail'));
  }

  async function copyTableBlockToClipboard(tblBlock, { silent = false } = {}) {
    if (!tblBlock) return;
    const md = serializeTableBlockToMarkdown(tblBlock);
    const html = serializeTableBlockToHtml(tblBlock);
    try {
      if (navigator.clipboard?.write && typeof ClipboardItem !== 'undefined') {
        await navigator.clipboard.write([
          new ClipboardItem({
            'text/plain': new Blob([md], { type: 'text/plain' }),
            'text/html': new Blob([html], { type: 'text/html' }),
          }),
        ]);
        if (!silent) showToast(t('editor.copyTable'));
        return;
      }
    } catch (_) {}
    const ok = await writePlainTextToClipboard(md, { shadowRoot: st.shadow, html });
    if (ok) {
      if (!silent) showToast(t('editor.copyTableMd'));
    } else {
      showToast(t('editor.copyTableFail'));
    }
  }

  const getCopyTarget = (e, targetRange = null, targetCell = null) => {
    const sel = getShadowSelection();
    const range = (targetRange && nb.contains(targetRange.commonAncestorContainer))
      ? targetRange
      : ((sel && sel.rangeCount > 0 && !sel.isCollapsed && nb.contains(sel.getRangeAt(0).commonAncestorContainer)) ? sel.getRangeAt(0) : null);
    const activeCell = targetCell || (e?.target?.closest ? e.target.closest('.wn-tbl th, .wn-tbl td') : null);
    return {
      range,
      payload: resolveEditorCopyPayload(nb, {
        allSel,
        activeCell,
        range,
        serializeTableBlockToMarkdown,
        serializeTableBlockToHtml,
        serializeImageItemMarkdown,
      }),
    };
  };

  const applyCutDeletion = (payload, range, activeCell) => {
    if (payload.kind === 'all') { allSel.clearAllContent(clearAllNoteCtx); return; }
    if (payload.kind === 'cell' && activeCell && range) {
      pushHistory(true);
      range.deleteContents();
      if (!activeCell.textContent.replace(/\u200B/g, '')) activeCell.innerHTML = '<br>';
      activeCell.dataset.md = activeCell.textContent.replace(/\u200B/g, '').trim();
      persist(true);
    } else if (payload.kind === 'image') {
      pushHistory(true);
      const item = payload.targetItem;
      const parentBlock = item.closest('.wn-img-block') || item;
      const nextFocus = parentBlock.nextElementSibling || parentBlock.previousElementSibling;
      if (item.classList.contains('wn-img-item')) { item.remove(); syncImageBlockLayout(parentBlock); } else item.remove();
      if (!nb.firstElementChild) nb.appendChild(createLineElement(''));
      if (!parentBlock.isConnected && nextFocus && !isAtomicBlock(nextFocus)) placeCaretInside(nextFocus, false);
      persist(true);
    } else if (payload.kind === 'table') {
      pushHistory(true);
      const nextFocus = payload.tblBlock.nextElementSibling || payload.tblBlock.previousElementSibling;
      payload.tblBlock.remove();
      const targetEl = (nextFocus && nextFocus.parentNode === nb && !isAtomicBlock(nextFocus)) ? nextFocus : ensureTrailingEditableLine();
      if (targetEl && !isAtomicBlock(targetEl)) placeCaretInside(targetEl, false);
      persist(true);
    } else if (payload.kind === 'range' && range) {
      if (selectionTouchesUneditableOrMultiLine(nb, range)) deleteNonCollapsedSelectionSafely(range);
      else { pushHistory(true); range.deleteContents(); ensureTrailingEditableLine(); persist(true); }
    }
  };

  const writeCopyPayloadAsync = async (payload) => {
    if (!payload) return false;
    if (payload.kind === 'image') { await copyImageBlockToClipboard(payload.targetItem); return true; }
    if (payload.kind === 'table') { await copyTableBlockToClipboard(payload.tblBlock); return true; }
    return writePlainTextToClipboard(payload.md, { shadowRoot: st.shadow, html: payload.html || '' });
  };

  function bindCopyCutListeners() {
    noteEl._wnCopySelection = async ({ targetRange = null, targetCell = null } = {}) => {
      const { payload } = getCopyTarget(null, targetRange, targetCell);
      return writeCopyPayloadAsync(payload);
    };
    noteEl._wnCutSelection = async ({ targetRange = null, targetCell = null } = {}) => {
      const activeCell = targetCell || (st.shadow?.activeElement?.closest ? st.shadow.activeElement.closest('.wn-tbl th, .wn-tbl td') : null);
      const { range, payload } = getCopyTarget(null, targetRange, activeCell);
      if (!payload) return false;
      const ok = await writeCopyPayloadAsync(payload);
      if (ok) applyCutDeletion(payload, range, activeCell);
      return ok;
    };
    nb.addEventListener('copy', (e) => {
      e.stopPropagation();
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) { st.lastShadowCopySeq += 1; return; }
      const { payload } = getCopyTarget(e);
      if (!payload) return;
      e.preventDefault();
      st.lastShadowCopySeq += 1;
      if (e.clipboardData) {
        e.clipboardData.setData('text/plain', payload.md);
        if (payload.html) e.clipboardData.setData('text/html', payload.html);
      }
      if (payload.kind === 'image') copyImageBlockToClipboard(payload.targetItem);
      else if (payload.kind === 'table') { copyTableBlockToClipboard(payload.tblBlock, { silent: true }); showToast(t('editor.copyTable')); }
    });
    nb.addEventListener('cut', (e) => {
      e.stopPropagation();
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) { st.lastShadowCutSeq += 1; return; }
      const activeCell = e.target?.closest ? e.target.closest('.wn-tbl th, .wn-tbl td') : null;
      const { range, payload } = getCopyTarget(e, null, activeCell);
      if (!payload) return;
      e.preventDefault();
      st.lastShadowCutSeq += 1;
      if (e.clipboardData) {
        e.clipboardData.setData('text/plain', payload.md);
        if (payload.html) e.clipboardData.setData('text/html', payload.html);
      }
      if (payload.kind === 'image') copyImageBlockToClipboard(payload.targetItem);
      else if (payload.kind === 'table') { copyTableBlockToClipboard(payload.tblBlock, { silent: true }); showToast(t('editor.cutTable')); }
      applyCutDeletion(payload, range, activeCell);
    });
  }

  return {
    copyImageBlockToClipboard,
    copyTableBlockToClipboard,
    bindCopyCutListeners,
  };
}
