// Obsidian-style cascading right-click context menu & table handle menu.
import { ICONS } from '../icons.js';
import { t } from '../state.js';
import { storeImageDataUrl } from '../asset-client.js';
import {
  escapeHtml, escapeTableCellMd, alignToSep,
} from '../parsers.js';
import {
  TOKEN_SPEC, createRenderedToken, createActiveEditableToken,
  syncMathBlockLivePreview, collapseTokenEl,
} from './inline-tokens.js';
import { createCodeBlockElement } from './code-blocks.js';
import {
  renderTableCellContent, getTableAlignsArray, readTableCellMd,
  createTableBlockElement, syncTableHandles, clearTableSelectionHighlights,
  serializeTableBlockToMarkdown, serializeTableBlockToHtml,
} from './tables.js';
import {
  isAtomicBlock, createLineElement, serializeInlineNodes,
  getLineOfNode, placeCaretInside, unwrapInlineToken,
} from './blocks.js';

export function createContextMenuModule(deps) {
  const {
    state: st,
    clipFromClipboardToActiveNote,
    closeDropdowns,
    compressImageBlob,
    getShadowSelection,
    showToast,
  } = deps;

function toggleInlineToken(nb, kind, persist, savedRange = null) {
  const spec = TOKEN_SPEC[kind];
  if (!spec) return;
  const sel = getShadowSelection();
  const range = savedRange || (sel && sel.rangeCount > 0 ? sel.getRangeAt(0) : null);
  if (!range || (!nb.contains(range.commonAncestorContainer) && nb !== range.commonAncestorContainer)) return;

  // If already inside a token of the same kind -> unwrap cleanly
  const curTok = (range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement)?.closest?.('.wn-lp-token');
  if (curTok && curTok.getAttribute('data-kind') === kind) {
    const inner = (curTok.querySelector('.wn-tok-body')?.textContent || curTok.textContent || '').replace(/\u200B/g, '');
    const tn = document.createTextNode(inner);
    curTok.replaceWith(tn);
    if (sel) {
      const r = document.createRange();
      r.selectNodeContents(tn);
      r.collapse(false);
      sel.removeAllRanges();
      sel.addRange(r);
    }
    persist();
    return;
  }

  const selectedText = range.toString().replace(/\u200B/g, '');
  if (selectedText) {
    range.deleteContents();
    const tok = createRenderedToken(spec.open + selectedText + spec.close);
    range.insertNode(tok);
    const exit = document.createTextNode('\u200B');
    tok.after(exit);
    if (sel) {
      const r = document.createRange();
      r.setStart(exit, 1);
      r.collapse(true);
      sel.removeAllRanges();
      sel.addRange(r);
    }
  } else {
    // Collapsed cursor: create active live-styled token with caret inside body!
    const tok = createActiveEditableToken(kind, '');
    range.insertNode(tok);
    placeCaretInside(tok.querySelector('.wn-tok-body'), true);
  }
  persist();
}

function clearSelectionInEditor(nb, persist, savedRange = null) {
  const sel = getShadowSelection();
  const range = savedRange || (sel && sel.rangeCount > 0 ? sel.getRangeAt(0) : null);
  if (!range) return;
  const curTok = (range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement)?.closest?.('.wn-lp-token');
  if (curTok && range.collapsed) {
    unwrapInlineToken(curTok, false, persist);
    return;
  }
  if (curTok && !range.collapsed && curTok.contains(range.endContainer)) {
    unwrapInlineToken(curTok, false, persist);
    return;
  }
  if (!range.collapsed) {
    const plain = range.toString().replace(/\u200B/g, '').replace(/(\*\*|~~|==|`|%%|\$|\*)/g, '');
    range.deleteContents();
    const tn = document.createTextNode(plain);
    range.insertNode(tn);
    if (sel) {
      const nr = document.createRange();
      nr.setStartAfter(tn);
      nr.collapse(true);
      sel.removeAllRanges();
      sel.addRange(nr);
    }
    persist(true);
  }
}

// ── Table & Block Editing Helpers for Cascading Context Menu ─────────────────
function getCtxTableCellCoords(cellEl) {
  const tblBlock = cellEl?.closest?.('.wn-table-block');
  const tr = cellEl?.closest?.('tr');
  if (!tblBlock || !tr) return null;
  const isHeader = cellEl.tagName === 'TH' || !!tr.closest('thead');
  const colIdx = Array.prototype.indexOf.call(tr.children, cellEl);
  const bodyRows = Array.from(tblBlock.querySelectorAll('tbody tr'));
  const rowIdx = isHeader ? -1 : bodyRows.indexOf(tr);
  const colCount = Math.max(1, tblBlock.querySelectorAll('thead tr th').length);
  return { tblBlock, tr, isHeader, rowIdx, colIdx, bodyRows, colCount };
}

function makeCtxTableCell(tagName, align = 'left', mdVal = '') {
  const cell = document.createElement(tagName);
  cell.setAttribute('contenteditable', 'true');
  cell.setAttribute('spellcheck', 'false');
  cell.setAttribute('data-align', align || 'left');
  renderTableCellContent(cell, mdVal);
  return cell;
}

function insertTableRowAt(cellEl, position, ctx) {
  const info = getCtxTableCellCoords(cellEl);
  if (!info) return;
  const { tblBlock, tr, isHeader, colIdx, colCount } = info;
  const aligns = getTableAlignsArray(tblBlock, colCount);
  const tbody = tblBlock.querySelector('tbody');
  if (!tbody) return;
  ctx.pushHistory(true);
  const newTr = document.createElement('tr');
  for (let i = 0; i < colCount; i++) newTr.appendChild(makeCtxTableCell('td', aligns[i], ''));
  if (isHeader || position === 'below') {
    if (isHeader) tbody.prepend(newTr);
    else tr.after(newTr);
  } else {
    tr.before(newTr);
  }
  const target = newTr.children[Math.max(0, Math.min(colIdx, colCount - 1))];
  requestAnimationFrame(() => syncTableHandles(tblBlock));
  if (target) ctx.focusTableCell(target, false);
  ctx.persist(true);
}

function moveTableRow(cellEl, dir, ctx) {
  const info = getCtxTableCellCoords(cellEl);
  if (!info || info.isHeader) return;
  const { tblBlock, tr, rowIdx, colIdx, bodyRows } = info;
  const targetIdx = rowIdx + dir;
  if (targetIdx < 0 || targetIdx >= bodyRows.length) return;
  ctx.pushHistory(true);
  if (dir < 0) bodyRows[targetIdx].before(tr);
  else bodyRows[targetIdx].after(tr);
  requestAnimationFrame(() => syncTableHandles(tblBlock));
  const focusCell = tr.children[Math.max(0, colIdx)];
  if (focusCell) ctx.focusTableCell(focusCell, true);
  ctx.persist(true);
}

function moveTableRowTo(tblBlock, fromIdx, toIdx, ctx) {
  const bodyRows = Array.from(tblBlock?.querySelectorAll('tbody tr') || []);
  if (fromIdx < 0 || fromIdx >= bodyRows.length || toIdx < 0 || toIdx >= bodyRows.length || fromIdx === toIdx) return;
  const moving = bodyRows[fromIdx];
  const ref = bodyRows[toIdx];
  ctx.pushHistory(true);
  if (toIdx < fromIdx) ref.before(moving);
  else ref.after(moving);
  requestAnimationFrame(() => syncTableHandles(tblBlock));
  const focusCell = moving.children[0];
  if (focusCell) ctx.focusTableCell(focusCell, true);
  ctx.persist(true);
}

function duplicateTableRow(cellEl, ctx) {
  const info = getCtxTableCellCoords(cellEl);
  if (!info || info.isHeader) return;
  const { tblBlock, tr, colIdx, colCount } = info;
  const aligns = getTableAlignsArray(tblBlock, colCount);
  ctx.pushHistory(true);
  const newTr = document.createElement('tr');
  Array.from(tr.children).forEach((c, i) => {
    newTr.appendChild(makeCtxTableCell('td', aligns[i] || 'left', readTableCellMd(c)));
  });
  tr.after(newTr);
  requestAnimationFrame(() => syncTableHandles(tblBlock));
  const target = newTr.children[Math.max(0, Math.min(colIdx, colCount - 1))];
  if (target) ctx.focusTableCell(target, true);
  ctx.persist(true);
}

function deleteTableRow(cellEl, ctx) {
  const info = getCtxTableCellCoords(cellEl);
  if (!info || info.isHeader || info.bodyRows.length <= 1) return;
  const { tblBlock, tr, rowIdx, colIdx, bodyRows } = info;
  ctx.pushHistory(true);
  const nextRow = bodyRows[rowIdx + 1] || bodyRows[rowIdx - 1];
  tr.remove();
  requestAnimationFrame(() => syncTableHandles(tblBlock));
  const target = nextRow?.children?.[Math.max(0, colIdx)];
  if (target) ctx.focusTableCell(target, true);
  ctx.persist(true);
}

function insertTableColAt(cellEl, side, ctx) {
  const info = getCtxTableCellCoords(cellEl);
  if (!info) return;
  const { tblBlock, rowIdx, colIdx, colCount } = info;
  const at = side === 'left' ? colIdx : colIdx + 1;
  const aligns = getTableAlignsArray(tblBlock, colCount);
  aligns.splice(at, 0, 'left');
  ctx.pushHistory(true);
  tblBlock.setAttribute('data-aligns', JSON.stringify(aligns));
  const hTr = tblBlock.querySelector('thead tr');
  const newTh = makeCtxTableCell('th', 'left', '');
  if (hTr) {
    if (at >= hTr.children.length) hTr.appendChild(newTh);
    else hTr.children[at].before(newTh);
  }
  tblBlock.querySelectorAll('tbody tr').forEach((r) => {
    const newTd = makeCtxTableCell('td', 'left', '');
    if (at >= r.children.length) r.appendChild(newTd);
    else r.children[at].before(newTd);
  });
  requestAnimationFrame(() => syncTableHandles(tblBlock));
  const targetRow = rowIdx < 0 ? hTr : tblBlock.querySelectorAll('tbody tr')[rowIdx];
  const target = targetRow?.children?.[at] || newTh;
  if (target) ctx.focusTableCell(target, true);
  ctx.persist(true);
}

function moveTableCol(cellEl, dir, ctx) {
  const info = getCtxTableCellCoords(cellEl);
  if (!info) return;
  const { tblBlock, rowIdx, colIdx, colCount } = info;
  const targetIdx = colIdx + dir;
  if (targetIdx < 0 || targetIdx >= colCount) return;
  const aligns = getTableAlignsArray(tblBlock, colCount);
  [aligns[colIdx], aligns[targetIdx]] = [aligns[targetIdx], aligns[colIdx]];
  ctx.pushHistory(true);
  tblBlock.setAttribute('data-aligns', JSON.stringify(aligns));
  tblBlock.querySelectorAll('tr').forEach((tr) => {
    const cells = tr.children;
    if (colIdx >= cells.length || targetIdx >= cells.length) return;
    const moving = cells[colIdx];
    const ref = cells[targetIdx];
    if (dir < 0) ref.before(moving);
    else ref.after(moving);
  });
  requestAnimationFrame(() => syncTableHandles(tblBlock));
  const targetTr = rowIdx < 0 ? tblBlock.querySelector('thead tr') : tblBlock.querySelectorAll('tbody tr')[rowIdx];
  const focusCell = targetTr?.children?.[targetIdx];
  if (focusCell) ctx.focusTableCell(focusCell, true);
  ctx.persist(true);
}

function moveTableColTo(tblBlock, fromIdx, toIdx, ctx) {
  const hTr = tblBlock?.querySelector('thead tr');
  const colCount = hTr ? hTr.children.length : 0;
  if (fromIdx < 0 || fromIdx >= colCount || toIdx < 0 || toIdx >= colCount || fromIdx === toIdx) return;
  const aligns = getTableAlignsArray(tblBlock, colCount);
  const [movedAlign] = aligns.splice(fromIdx, 1);
  aligns.splice(toIdx, 0, movedAlign);
  ctx.pushHistory(true);
  tblBlock.setAttribute('data-aligns', JSON.stringify(aligns));
  tblBlock.querySelectorAll('tr').forEach((tr) => {
    const cells = tr.children;
    if (fromIdx >= cells.length || toIdx >= cells.length) return;
    const moving = cells[fromIdx];
    const ref = cells[toIdx];
    if (toIdx < fromIdx) ref.before(moving);
    else ref.after(moving);
  });
  requestAnimationFrame(() => syncTableHandles(tblBlock));
  const focusCell = tblBlock.querySelectorAll('thead tr th')[toIdx];
  if (focusCell) ctx.focusTableCell(focusCell, true);
  ctx.persist(true);
}

function setTableColAlign(cellEl, align, ctx) {
  const info = getCtxTableCellCoords(cellEl);
  if (!info) return;
  const { tblBlock, colIdx, colCount } = info;
  const aligns = getTableAlignsArray(tblBlock, colCount);
  aligns[colIdx] = align;
  ctx.pushHistory(true);
  tblBlock.setAttribute('data-aligns', JSON.stringify(aligns));
  tblBlock.querySelectorAll('tr').forEach((tr) => {
    const c = tr.children[colIdx];
    if (c) c.setAttribute('data-align', align);
  });
  ctx.persist(true);
}

function duplicateTableCol(cellEl, ctx) {
  const info = getCtxTableCellCoords(cellEl);
  if (!info) return;
  const { tblBlock, rowIdx, colIdx, colCount } = info;
  const aligns = getTableAlignsArray(tblBlock, colCount);
  const colAlign = aligns[colIdx] || 'left';
  aligns.splice(colIdx + 1, 0, colAlign);
  ctx.pushHistory(true);
  tblBlock.setAttribute('data-aligns', JSON.stringify(aligns));
  const hTr = tblBlock.querySelector('thead tr');
  if (hTr && hTr.children[colIdx]) {
    const hVal = readTableCellMd(hTr.children[colIdx]);
    hTr.children[colIdx].after(makeCtxTableCell('th', colAlign, hVal));
  }
  tblBlock.querySelectorAll('tbody tr').forEach((r) => {
    if (r.children[colIdx]) {
      r.children[colIdx].after(makeCtxTableCell('td', colAlign, readTableCellMd(r.children[colIdx])));
    }
  });
  requestAnimationFrame(() => syncTableHandles(tblBlock));
  const targetTr = rowIdx < 0 ? hTr : tblBlock.querySelectorAll('tbody tr')[rowIdx];
  const focusCell = targetTr?.children?.[colIdx + 1];
  if (focusCell) ctx.focusTableCell(focusCell, true);
  ctx.persist(true);
}

function deleteTableCol(cellEl, ctx) {
  const info = getCtxTableCellCoords(cellEl);
  if (!info || info.colCount <= 1) return;
  const { tblBlock, rowIdx, colIdx, colCount } = info;
  const aligns = getTableAlignsArray(tblBlock, colCount);
  aligns.splice(colIdx, 1);
  ctx.pushHistory(true);
  tblBlock.setAttribute('data-aligns', JSON.stringify(aligns));
  tblBlock.querySelectorAll('tr').forEach((r) => {
    if (r.children[colIdx]) r.children[colIdx].remove();
  });
  requestAnimationFrame(() => syncTableHandles(tblBlock));
  const nextCol = Math.min(colIdx, colCount - 2);
  const targetTr = rowIdx < 0 ? tblBlock.querySelector('thead tr') : tblBlock.querySelectorAll('tbody tr')[rowIdx];
  const focusCell = targetTr?.children?.[nextCol];
  if (focusCell) ctx.focusTableCell(focusCell, true);
  ctx.persist(true);
}

function sortTableByCol(cellEl, dir, ctx) {
  const info = getCtxTableCellCoords(cellEl);
  if (!info || info.bodyRows.length < 2) return;
  const { tblBlock, colIdx, bodyRows } = info;
  const tbody = tblBlock.querySelector('tbody');
  if (!tbody) return;
  ctx.pushHistory(true);
  const sorted = [...bodyRows].sort((trA, trB) => {
    const a = readTableCellMd(trA.children[colIdx]);
    const b = readTableCellMd(trB.children[colIdx]);
    const aTrim = a.trim();
    const bTrim = b.trim();
    if (!aTrim && !bTrim) return 0;
    if (!aTrim) return 1;
    if (!bTrim) return -1;
    const numRe = /^[+-]?(?:\d+\.?\d*|\.\d+)$/;
    if (numRe.test(aTrim) && numRe.test(bTrim)) {
      const diff = Number(aTrim) - Number(bTrim);
      if (diff !== 0) return diff * dir;
    }
    return a.localeCompare(b, 'zh-Hans-CN', { numeric: true, sensitivity: 'base' }) * dir;
  });
  sorted.forEach(tr => tbody.appendChild(tr));
  requestAnimationFrame(() => syncTableHandles(tblBlock));
  ctx.persist(true);
}

function setLineBlockType(nb, lineEl, targetType, persist, pushHistory) {
  const line = lineEl && lineEl.parentNode === nb && !isAtomicBlock(lineEl) ? lineEl : null;
  if (!line) return;
  const curBlk = line.getAttribute('data-block') || 'p';
  const curRoot = curBlk === 'todo' ? (line.querySelector('.wn-todo-text') || line) : line;
  const innerMd = serializeInlineNodes(curRoot);
  pushHistory(true);
  let nextMd = innerMd;
  if (/^h[1-6]$/.test(targetType)) nextMd = `${'#'.repeat(Number(targetType[1]))} ${innerMd}`;
  else if (targetType === 'ul') nextMd = `- ${innerMd}`;
  else if (targetType === 'ol') nextMd = `1. ${innerMd}`;
  else if (targetType === 'todo') nextMd = `- [ ] ${innerMd}`;
  else if (targetType === 'quote') nextMd = `> ${innerMd}`;
  const newEl = createLineElement(nextMd);
  newEl.classList.add('is-active');
  line.replaceWith(newEl);
  const focusTarget = targetType === 'todo' ? (newEl.querySelector('.wn-todo-text') || newEl) : newEl;
  placeCaretInside(focusTarget, true);
  persist(true);
}

// ── Obsidian-Style Cascading Right-Click Context Menu ────────────────────────
function closeRichContextMenu() {
  const menu = st.shadow?.querySelector('#wn-ctx-menu');
  const sub = st.shadow?.querySelector('#wn-ctx-submenu');
  if (menu) menu.classList.add('hidden');
  if (sub) sub.classList.add('hidden');
  st.shadow?.querySelectorAll('.wn-ctx-cell').forEach(c => c.classList.remove('wn-ctx-cell'));
  clearTableSelectionHighlights();
}

function ensureRichContextMenuContainers() {
  if (!st.shadow) return null;
  let menu = st.shadow.querySelector('#wn-ctx-menu');
  let sub = st.shadow.querySelector('#wn-ctx-submenu');
  if (!menu) {
    menu = document.createElement('div');
    menu.id = 'wn-ctx-menu';
    menu.className = 'wn-ctx-menu hidden';
    st.shadow.appendChild(menu);

    sub = document.createElement('div');
    sub.id = 'wn-ctx-submenu';
    sub.className = 'wn-ctx-submenu hidden';
    st.shadow.appendChild(sub);

    if (!st.shadow._wnCtxListenersBound) {
      st.shadow._wnCtxListenersBound = true;
      st.shadow.addEventListener('mousedown', (ev) => {
        const m = st.shadow?.querySelector('#wn-ctx-menu');
        const s = st.shadow?.querySelector('#wn-ctx-submenu');
        if (m && s && !m.contains(ev.target) && !s.contains(ev.target)) closeRichContextMenu();
      });
      document.addEventListener('mousedown', (ev) => {
        const host = document.querySelector('#webnote-shadow-host');
        if (!host || !host.contains(ev.target)) closeRichContextMenu();
      });
      document.addEventListener('keydown', (ev) => {
        if (ev.key !== 'Escape') return;
        const m = st.shadow?.querySelector('#wn-ctx-menu');
        const s = st.shadow?.querySelector('#wn-ctx-submenu');
        if ((m && !m.classList.contains('hidden')) || (s && !s.classList.contains('hidden'))) {
          closeRichContextMenu();
        }
      }, true);
    }
  }
  return { menu, sub };
}

function openTableHandleMenu(kind, anchorEl, cellEl, ctx) {
  if (!st.shadow || !anchorEl || !cellEl) return;
  closeDropdowns();
  closeRichContextMenu();

  const containers = ensureRichContextMenuContainers();
  if (!containers) return;
  const { menu, sub } = containers;
  sub.classList.add('hidden');

  const coords = getCtxTableCellCoords(cellEl);
  if (!coords) return;
  const { tblBlock, tr, isHeader, rowIdx, colIdx, bodyRows, colCount } = coords;
  const curColAlign = getTableAlignsArray(tblBlock, colCount)[colIdx] || 'left';

  anchorEl.classList.add('is-active');
  if (kind === 'col') {
    tblBlock.querySelectorAll('tr').forEach((r) => r.children[colIdx]?.classList.add('wn-col-selected'));
  } else if (kind === 'row') {
    tr.classList.add('wn-row-selected');
  } else if (kind === 'table') {
    tblBlock.classList.add('is-selected');
  }

  const prevSib = tblBlock.previousElementSibling;
  const nextSib = tblBlock.nextElementSibling;
  const nextIsTrailingEmptyGuard = !!(nextSib && !nextSib.nextElementSibling && !isAtomicBlock(nextSib) &&
    (nextSib.getAttribute('data-block') || 'p') === 'p' && !nextSib.textContent.replace(/\u200B/g, '').trim() && !nextSib.querySelector('img'));

  const items = kind === 'table'
    ? [
        { cmd: 'tbl-copy', ic: ICONS.ctxCopy, label: t('ctx.tblCopyFull') },
        { cmd: 'tbl-cut', ic: ICONS.ctxCut, label: t('ctx.tblCutFull') },
        { sep: true },
        { cmd: 'tbl-block-up', ic: ICONS.ctxArrowUp, label: t('ctx.tblBlockUp'), disabled: !prevSib },
        { cmd: 'tbl-block-down', ic: ICONS.ctxArrowDown, label: t('ctx.tblBlockDown'), disabled: !nextSib || nextIsTrailingEmptyGuard },
        { sep: true },
        { cmd: 'tbl-del', ic: ICONS.ctxTrash, label: t('ctx.tblDel') },
      ]
    : (kind === 'col'
    ? [
        { cmd: 'tbl-sort-asc', ic: ICONS.ctxSortAsc, label: t('ctx.tblSortAsc'), disabled: bodyRows.length < 2 },
        { cmd: 'tbl-sort-desc', ic: ICONS.ctxSortDesc, label: t('ctx.tblSortDesc'), disabled: bodyRows.length < 2 },
        { sep: true },
        { cmd: 'tbl-col-left', ic: ICONS.ctxColLeft, label: t('ctx.tblColLeft') },
        { cmd: 'tbl-col-right', ic: ICONS.ctxColRight, label: t('ctx.tblColRight') },
        { sep: true },
        { cmd: 'tbl-col-move-left', ic: ICONS.ctxArrowLeft, label: t('ctx.tblColMoveLeft'), disabled: colIdx <= 0 },
        { cmd: 'tbl-col-move-right', ic: ICONS.ctxArrowRight, label: t('ctx.tblColMoveRight'), disabled: colIdx >= colCount - 1 },
        { sep: true },
        { cmd: 'tbl-align-left', ic: ICONS.ctxAlignLeft, label: t('ctx.tblAlignLeft'), checked: curColAlign === 'left' },
        { cmd: 'tbl-align-center', ic: ICONS.ctxAlignCenter, label: t('ctx.tblAlignCenter'), checked: curColAlign === 'center' },
        { cmd: 'tbl-align-right', ic: ICONS.ctxAlignRight, label: t('ctx.tblAlignRight'), checked: curColAlign === 'right' },
        { sep: true },
        { cmd: 'tbl-col-dup', ic: ICONS.ctxCopy, label: t('ctx.tblColDup') },
        { cmd: 'tbl-col-del', ic: ICONS.ctxTrash, label: t('ctx.tblColDel'), disabled: colCount <= 1 },
      ]
    : [
        { cmd: 'tbl-row-above', ic: ICONS.ctxRowAbove, label: t('ctx.tblRowAbove'), disabled: isHeader },
        { cmd: 'tbl-row-below', ic: ICONS.ctxRowBelow, label: t('ctx.tblRowBelow') },
        { sep: true },
        { cmd: 'tbl-row-up', ic: ICONS.ctxArrowUp, label: t('ctx.tblRowUp'), disabled: isHeader || rowIdx <= 0 },
        { cmd: 'tbl-row-down', ic: ICONS.ctxArrowDown, label: t('ctx.tblRowDown'), disabled: isHeader || rowIdx >= bodyRows.length - 1 },
        { sep: true },
        { cmd: 'tbl-row-dup', ic: ICONS.ctxCopy, label: t('ctx.tblRowDup'), disabled: isHeader },
        { cmd: 'tbl-row-del', ic: ICONS.ctxTrash, label: t('ctx.tblRowDel'), disabled: isHeader || bodyRows.length <= 1 },
      ]);

  menu.innerHTML = items.map((it) => {
    if (it.sep) return '<div class="wn-ctx-sep"></div>';
    const rightIcon = it.checked ? `<span class="wn-ctx-check">${ICONS.ctxCheck}</span>` : '';
    return `<button type="button" class="wn-ctx-item" data-cmd="${it.cmd}" ${it.disabled ? 'disabled' : ''}>
      <span class="wn-ctx-item-left"><span class="wn-ctx-ic">${it.ic || ''}</span><span>${escapeHtml(it.label)}</span></span>
      ${rightIcon}
    </button>`;
  }).join('');

  menu.classList.remove('hidden');
  const pillEl = anchorEl.querySelector('.wn-tbl-grip-pill') || anchorEl;
  const ar = pillEl.getBoundingClientRect();
  const menuW = menu.offsetWidth || 204;
  const menuH = menu.offsetHeight || 280;
  const rawLeft = kind === 'col' ? (ar.left + ar.width / 2 - menuW / 2) : (ar.right + 6);
  const rawTop = kind === 'col' ? (ar.bottom + 6) : ar.top;
  const left = Math.max(8, Math.min(rawLeft, Math.max(8, window.innerWidth - menuW - 8)));
  const top = Math.max(8, Math.min(rawTop, Math.max(8, window.innerHeight - menuH - 8)));
  menu.style.left = `${Math.round(left)}px`;
  menu.style.top = `${Math.round(top)}px`;

  menu.querySelectorAll('[data-cmd]').forEach((btn) => {
    btn.onmousedown = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const cmd = btn.dataset.cmd;
      closeRichContextMenu();
      if (cmd === 'tbl-row-above') insertTableRowAt(cellEl, 'above', ctx);
      else if (cmd === 'tbl-row-below') insertTableRowAt(cellEl, 'below', ctx);
      else if (cmd === 'tbl-row-up') moveTableRow(cellEl, -1, ctx);
      else if (cmd === 'tbl-row-down') moveTableRow(cellEl, 1, ctx);
      else if (cmd === 'tbl-row-dup') duplicateTableRow(cellEl, ctx);
      else if (cmd === 'tbl-row-del') deleteTableRow(cellEl, ctx);
      else if (cmd === 'tbl-col-left') insertTableColAt(cellEl, 'left', ctx);
      else if (cmd === 'tbl-col-right') insertTableColAt(cellEl, 'right', ctx);
      else if (cmd === 'tbl-col-move-left') moveTableCol(cellEl, -1, ctx);
      else if (cmd === 'tbl-col-move-right') moveTableCol(cellEl, 1, ctx);
      else if (cmd.startsWith('tbl-align-')) setTableColAlign(cellEl, cmd.slice(10), ctx);
      else if (cmd === 'tbl-col-dup') duplicateTableCol(cellEl, ctx);
      else if (cmd === 'tbl-col-del') deleteTableCol(cellEl, ctx);
      else if (cmd === 'tbl-sort-asc') sortTableByCol(cellEl, 1, ctx);
      else if (cmd === 'tbl-sort-desc') sortTableByCol(cellEl, -1, ctx);
      else if (cmd === 'tbl-copy') ctx.copyTableBlockToClipboard?.(tblBlock);
      else if (cmd === 'tbl-cut') ctx.cutWholeTableBlock?.(tblBlock);
      else if (cmd === 'tbl-block-up') ctx.moveAtomicBlockVertically?.(tblBlock, -1, { keepSelected: true });
      else if (cmd === 'tbl-block-down') ctx.moveAtomicBlockVertically?.(tblBlock, 1, { keepSelected: true });
      else if (cmd === 'tbl-del') {
        ctx.pushHistory(true);
        const nextFocus = tblBlock.nextElementSibling || tblBlock.previousElementSibling;
        tblBlock.remove();
        const fallback = ctx.ensureTrailingEditableLine();
        const focusEl = (nextFocus && nextFocus.parentNode === ctx.nb && !isAtomicBlock(nextFocus)) ? nextFocus : fallback;
        if (focusEl && !isAtomicBlock(focusEl)) {
          ctx.recordCaretLine(focusEl);
          placeCaretInside(focusEl, false);
        }
        ctx.persist(true);
      }
    };
  });
}

function openRichContextMenu(clientX, clientY, ctx) {
  if (!st.shadow) return;
  closeDropdowns();
  closeRichContextMenu();

  const containers = ensureRichContextMenuContainers();
  if (!containers) return;
  const { menu, sub } = containers;

  const { nb, savedRange, persist, pushHistory, noteEl, note, cellEl, lineEl } = ctx;
  if (cellEl) cellEl.classList.add('wn-ctx-cell');

  const hasRangeSel = !!(savedRange && !savedRange.collapsed && savedRange.toString().replace(/\u200B/g, '').length > 0);
  const selAtomic = nb.querySelector('.wn-img-item.is-selected, .wn-img-block.is-selected, .wn-table-block.is-selected');
  const canCopyCut = hasRangeSel || !!selAtomic;
  const curBlockType = (lineEl && !isAtomicBlock(lineEl)) ? (lineEl.getAttribute('data-block') || 'p') : null;
  const tblCoords = cellEl ? getCtxTableCellCoords(cellEl) : null;
  const curColAlign = tblCoords ? (getTableAlignsArray(tblCoords.tblBlock, tblCoords.colCount)[tblCoords.colIdx] || 'left') : 'left';

  const subMenus = {
    format: [
      { cmd: 'bold', ic: ICONS.ctxBold, label: t('ctx.bold') },
      { cmd: 'italic', ic: ICONS.ctxItalic, label: t('ctx.italic') },
      { cmd: 'strike', ic: ICONS.ctxStrike, label: t('ctx.strike') },
      { cmd: 'highlight', ic: ICONS.ctxHighlight, label: t('ctx.highlight') },
      { sep: true },
      { cmd: 'code', ic: ICONS.ctxCode, label: t('ctx.code') },
      { cmd: 'math', ic: ICONS.ctxMath, label: t('ctx.math') },
      { cmd: 'comment', ic: ICONS.ctxComment, label: t('ctx.comment') },
      { sep: true },
      { cmd: 'clear', ic: ICONS.ctxClear, label: t('ctx.clear') },
    ],
    paragraph: [
      { cmd: 'blk-ul', ic: ICONS.ctxUl, label: t('ctx.ul'), checked: curBlockType === 'ul' },
      { cmd: 'blk-ol', ic: ICONS.ctxOl, label: t('ctx.ol'), checked: curBlockType === 'ol' },
      { cmd: 'blk-todo', ic: ICONS.ctxTodo, label: t('ctx.todo'), checked: curBlockType === 'todo' },
      { sep: true },
      { cmd: 'blk-h1', ic: ICONS.ctxH1, label: t('ctx.h1'), checked: curBlockType === 'h1' },
      { cmd: 'blk-h2', ic: ICONS.ctxH2, label: t('ctx.h2'), checked: curBlockType === 'h2' },
      { cmd: 'blk-h3', ic: ICONS.ctxH3, label: t('ctx.h3'), checked: curBlockType === 'h3' },
      { cmd: 'blk-h4', ic: ICONS.ctxH4, label: t('ctx.h4'), checked: curBlockType === 'h4' },
      { cmd: 'blk-h5', ic: ICONS.ctxH5, label: t('ctx.h5'), checked: curBlockType === 'h5' },
      { cmd: 'blk-h6', ic: ICONS.ctxH6, label: t('ctx.h6'), checked: curBlockType === 'h6' },
      { cmd: 'blk-p', ic: ICONS.ctxBody, label: t('ctx.body'), checked: curBlockType === 'p' },
      { sep: true },
      { cmd: 'blk-quote', ic: ICONS.ctxQuote, label: t('ctx.quote'), checked: curBlockType === 'quote' },
    ],
    insert: [
      { cmd: 'ins-footnote', ic: ICONS.ctxFootnote, label: t('ctx.footnote') },
      { cmd: 'insert-table', ic: ICONS.ctxTable, label: t('ctx.table') },
      { cmd: 'ins-callout', ic: ICONS.ctxQuote, label: t('ctx.callout') },
      { cmd: 'ins-hr', ic: ICONS.ctxHr, label: t('ctx.hr') },
      { sep: true },
      { cmd: 'ins-codeblk', ic: ICONS.ctxCode, label: t('ctx.codeblk') },
      { cmd: 'ins-mathblk', ic: ICONS.ctxMathBlock, label: t('ctx.mathblk') },
      { sep: true },
      { cmd: 'paste-img', ic: ICONS.ctxImage, label: t('ctx.pasteImg') },
      { cmd: 'paste-clip', ic: ICONS.clipboard, label: t('ctx.pasteClip') },
    ],
  };

  if (tblCoords) {
    subMenus.row = [
      { cmd: 'tbl-row-above', ic: ICONS.ctxRowAbove, label: t('ctx.tblRowAbove'), disabled: tblCoords.isHeader },
      { cmd: 'tbl-row-below', ic: ICONS.ctxRowBelow, label: t('ctx.tblRowBelow') },
      { sep: true },
      { cmd: 'tbl-row-up', ic: ICONS.ctxArrowUp, label: t('ctx.tblRowUp'), disabled: tblCoords.isHeader || tblCoords.rowIdx <= 0 },
      { cmd: 'tbl-row-down', ic: ICONS.ctxArrowDown, label: t('ctx.tblRowDown'), disabled: tblCoords.isHeader || tblCoords.rowIdx >= tblCoords.bodyRows.length - 1 },
      { sep: true },
      { cmd: 'tbl-row-dup', ic: ICONS.ctxCopy, label: t('ctx.tblRowDup'), disabled: tblCoords.isHeader },
      { cmd: 'tbl-row-del', ic: ICONS.ctxTrash, label: t('ctx.tblRowDel'), disabled: tblCoords.isHeader || tblCoords.bodyRows.length <= 1 },
    ];
    subMenus.col = [
      { cmd: 'tbl-col-left', ic: ICONS.ctxColLeft, label: t('ctx.tblColLeft') },
      { cmd: 'tbl-col-right', ic: ICONS.ctxColRight, label: t('ctx.tblColRight') },
      { sep: true },
      { cmd: 'tbl-col-move-left', ic: ICONS.ctxArrowLeft, label: t('ctx.tblColMoveLeft'), disabled: tblCoords.colIdx <= 0 },
      { cmd: 'tbl-col-move-right', ic: ICONS.ctxArrowRight, label: t('ctx.tblColMoveRight'), disabled: tblCoords.colIdx >= tblCoords.colCount - 1 },
      { sep: true },
      { cmd: 'tbl-align-left', ic: ICONS.ctxAlignLeft, label: t('ctx.tblAlignLeft'), checked: curColAlign === 'left' },
      { cmd: 'tbl-align-center', ic: ICONS.ctxAlignCenter, label: t('ctx.tblAlignCenter'), checked: curColAlign === 'center' },
      { cmd: 'tbl-align-right', ic: ICONS.ctxAlignRight, label: t('ctx.tblAlignRight'), checked: curColAlign === 'right' },
      { sep: true },
      { cmd: 'tbl-col-dup', ic: ICONS.ctxCopy, label: t('ctx.tblColDup') },
      { cmd: 'tbl-col-del', ic: ICONS.ctxTrash, label: t('ctx.tblColDel'), disabled: tblCoords.colCount <= 1 },
    ];
  }

  const mainItems = [
    { cmd: 'link-internal', ic: ICONS.ctxLink, label: t('ctx.linkInternal') },
    { cmd: 'link-external', ic: ICONS.ctxExtLink, label: t('ctx.linkExternal') },
    { sep: true },
    { sub: 'format', ic: ICONS.ctxFormat, label: t('ctx.subFormat') },
    { sub: 'paragraph', ic: ICONS.ctxParagraph, label: t('ctx.subParagraph'), disabled: !!tblCoords },
    { sub: 'insert', ic: ICONS.ctxInsert, label: t('ctx.subInsert'), disabled: !!tblCoords },
    { sep: true },
    { cmd: 'edit-cut', ic: ICONS.ctxCut, label: t('ctx.cut'), disabled: !canCopyCut },
    { cmd: 'edit-copy', ic: ICONS.ctxCopy, label: t('ctx.copy'), disabled: !canCopyCut },
    { cmd: 'edit-paste', ic: ICONS.ctxPaste, label: t('ctx.paste') },
    { cmd: 'edit-paste-plain', ic: ICONS.ctxPastePlain, label: t('ctx.pastePlain') },
    { cmd: 'edit-select-all', ic: ICONS.ctxSelectAll, label: t('ctx.selectAll') },
  ];

  if (tblCoords) {
    const tb = tblCoords.tblBlock;
    const nextSib = tb.nextElementSibling;
    const nextIsGuard = !!(nextSib && !nextSib.nextElementSibling && !isAtomicBlock(nextSib) &&
      (nextSib.getAttribute('data-block') || 'p') === 'p' && !nextSib.textContent.replace(/\u200B/g, '').trim() && !nextSib.querySelector('img'));
    mainItems.push(
      { sep: true },
      { sub: 'row', ic: ICONS.ctxTable, label: t('ctx.rowSub') },
      { sub: 'col', ic: ICONS.ctxTable, label: t('ctx.colSub') },
      { sep: true },
      { cmd: 'tbl-sort-asc', ic: ICONS.ctxSortAsc, label: t('ctx.tblSortAsc'), disabled: tblCoords.bodyRows.length < 2 },
      { cmd: 'tbl-sort-desc', ic: ICONS.ctxSortDesc, label: t('ctx.tblSortDesc'), disabled: tblCoords.bodyRows.length < 2 },
      { sep: true },
      { cmd: 'tbl-select', ic: ICONS.ctxSelectAll, label: t('ctx.tblSelect') },
      { cmd: 'tbl-block-up', ic: ICONS.ctxArrowUp, label: t('ctx.tblBlockUp'), disabled: !tb.previousElementSibling },
      { cmd: 'tbl-block-down', ic: ICONS.ctxArrowDown, label: t('ctx.tblBlockDown'), disabled: !nextSib || nextIsGuard },
      { cmd: 'tbl-copy', ic: ICONS.ctxCopy, label: t('ctx.tblCopy') },
      { cmd: 'tbl-cut', ic: ICONS.ctxCut, label: t('ctx.tblCut') },
      { cmd: 'tbl-del', ic: ICONS.ctxTrash, label: t('ctx.tblDel') }
    );
  }

  const renderMenuItems = (items, isSub) => items.map((it) => {
    if (it.sep) return '<div class="wn-ctx-sep"></div>';
    const rightIcon = it.sub
      ? `<span class="wn-ctx-arrow">${ICONS.ctxChevron}</span>`
      : (it.checked ? `<span class="wn-ctx-check">${ICONS.ctxCheck}</span>` : '');
    const attr = it.sub ? `data-sub="${it.sub}"` : `data-cmd="${it.cmd}"`;
    return `<button type="button" class="wn-ctx-item" ${attr} ${it.disabled ? 'disabled' : ''}>
      <span class="wn-ctx-item-left"><span class="wn-ctx-ic">${it.ic || ''}</span><span>${escapeHtml(it.label)}</span></span>
      ${rightIcon}
    </button>`;
  }).join('');

  const insertBlockAtCaret = (elOrLines) => {
    const arr = Array.isArray(elOrLines) ? elOrLines : [elOrLines];
    pushHistory(true);
    const refNode = cellEl ? cellEl.closest('.wn-table-block') : (lineEl && lineEl.parentNode === nb ? lineEl : (savedRange ? getLineOfNode(nb, savedRange.startContainer) : null));
    const isRefEmpty = refNode && !isAtomicBlock(refNode) &&
      !refNode.textContent.replace(/\u200B/g, '').trim() && !refNode.querySelector('img');
    if (isRefEmpty) {
      const frag = document.createDocumentFragment();
      arr.forEach(x => frag.appendChild(x));
      refNode.replaceWith(frag);
    } else if (refNode && refNode.parentNode === nb) {
      let anchor = refNode;
      arr.forEach(x => { anchor.after(x); anchor = x; });
    } else {
      arr.forEach(x => nb.appendChild(x));
    }
    const tail = ctx.ensureTrailingEditableLine();
    persist(true);
    return tail;
  };

  const insertInlineLink = (isExternal) => {
    const url = isExternal ? (prompt(t('ctx.promptLinkUrl'), t('ctx.promptLinkUrlDefault')) || '').trim() : (typeof location !== 'undefined' ? location.href : '');
    if (!url) return;
    if (!/^https?:\/\/[^\s<>]+$/i.test(url)) {
      showToast(t('ctx.invalidLinkScheme'));
      return;
    }
    const sel = getShadowSelection();
    const r = savedRange || (sel && sel.rangeCount > 0 ? sel.getRangeAt(0) : null);
    const selTxt = (r && !r.collapsed) ? r.toString().replace(/\u200B/g, '').trim() : '';
    const rawLabel = selTxt || (isExternal ? (prompt(t('ctx.promptLinkText'), t('ctx.promptLinkTextDefault')) || '').trim() || url : (document.title || t('ctx.currentPageLink')).slice(0, 30));
    const label = rawLabel.replace(/[\r\n]+/g, ' ').replace(/\]/g, '');
    const mdLink = `[${label || url}](${url})`;
    pushHistory(true);
    if (cellEl) {
      const prevMd = readTableCellMd(cellEl);
      renderTableCellContent(cellEl, prevMd ? `${prevMd} ${mdLink}` : mdLink);
      persist(true);
      return;
    }
    if (r && nb.contains(r.startContainer)) {
      if (!r.collapsed) r.deleteContents();
      const tok = createRenderedToken(mdLink);
      r.insertNode(tok);
      const exit = document.createTextNode('\u200B');
      tok.after(exit);
      if (sel) {
        const nr = document.createRange();
        nr.setStart(exit, 1);
        nr.collapse(true);
        sel.removeAllRanges();
        sel.addRange(nr);
      }
      persist(true);
    } else {
      noteEl._wnAppendMarkdown?.(mdLink);
    }
  };

  const runCmd = async (cmd) => {
    closeRichContextMenu();
    if (!cmd) return;

    if (TOKEN_SPEC[cmd]) {
      toggleInlineToken(nb, cmd, persist, savedRange);
      return;
    }
    if (cmd === 'clear') {
      clearSelectionInEditor(nb, persist, savedRange);
      return;
    }
    if (cmd === 'link-internal' || cmd === 'link-external') {
      insertInlineLink(cmd === 'link-external');
      return;
    }
    if (cmd.startsWith('blk-')) {
      setLineBlockType(nb, lineEl, cmd.slice(4), persist, pushHistory);
      return;
    }
    if (cmd === 'insert-table') {
      const tblEl = createTableBlockElement({ headers: ['', ''], rows: [['', '']] });
      insertBlockAtCaret(tblEl);
      const firstCell = tblEl.querySelector('th, td');
      if (firstCell) ctx.focusTableCell(firstCell, false);
      return;
    }
    if (cmd === 'ins-hr') {
      const hrEl = createLineElement('---');
      const tail = insertBlockAtCaret(hrEl);
      if (tail && !isAtomicBlock(tail)) placeCaretInside(tail, false);
      return;
    }
    if (cmd === 'ins-quote' || cmd === 'ins-callout') {
      const qEl = createLineElement('> ');
      insertBlockAtCaret(qEl);
      placeCaretInside(qEl, false);
      return;
    }
    if (cmd === 'ins-footnote') {
      const fnEl = createLineElement('[^1]: ');
      insertBlockAtCaret(fnEl);
      placeCaretInside(fnEl, true);
      return;
    }
    if (cmd === 'ins-codeblk') {
      const codeEl = createCodeBlockElement({ lang: '', code: '', autoFocus: true });
      insertBlockAtCaret(codeEl);
      ctx.wireCodeBlockCallbacks?.(codeEl);
      codeEl._wnFocusInput?.();
      return;
    }
    if (cmd === 'ins-mathblk') {
      const pEl = createLineElement('');
      insertBlockAtCaret(pEl);
      nb.focus();
      const tok = createActiveEditableToken('mathblk', '');
      pEl.innerHTML = '';
      pEl.appendChild(tok);
      syncMathBlockLivePreview(tok);
      placeCaretInside(tok.querySelector('.wn-tok-body'), true);
      return;
    }
    if (cmd === 'paste-clip') {
      await clipFromClipboardToActiveNote(note);
      return;
    }
    if (cmd === 'paste-img') {
      try {
        const clipItems = await navigator.clipboard.read();
        let found = false;
        for (const ci of clipItems) {
          const imgType = ci.types.find(t => t.startsWith('image/'));
          if (imgType) {
            const dataUrl = await compressImageBlob(await ci.getType(imgType));
            const assetSrc = await storeImageDataUrl(dataUrl);
            const imgEl = createLineElement(`![image](${assetSrc})`);
            const tail = insertBlockAtCaret(imgEl);
            if (tail && !isAtomicBlock(tail)) placeCaretInside(tail, false);
            found = true;
            break;
          }
        }
        if (!found) showToast(t('ctx.noClipboardImage'));
      } catch (_) {
        showToast(t('ctx.pasteImageHint'));
      }
      return;
    }
    if (cmd === 'edit-copy' || cmd === 'edit-cut') {
      const sel = getShadowSelection();
      if (savedRange && sel) {
        sel.removeAllRanges();
        sel.addRange(savedRange);
      }
      nb.focus();
      document.execCommand(cmd === 'edit-cut' ? 'cut' : 'copy');
      return;
    }
    if (cmd === 'edit-paste' || cmd === 'edit-paste-plain') {
      if (noteEl && typeof noteEl._wnPasteFromClipboard === 'function') {
        await noteEl._wnPasteFromClipboard({
          plainOnly: cmd === 'edit-paste-plain',
          targetRange: savedRange,
          targetCell: cellEl,
          targetLine: lineEl,
        });
      } else {
        await clipFromClipboardToActiveNote(note);
      }
      return;
    }
    if (cmd === 'edit-select-all') {
      nb.focus();
      const sel = getShadowSelection();
      if (sel) {
        const r = document.createRange();
        r.selectNodeContents(nb);
        sel.removeAllRanges();
        sel.addRange(r);
      }
      return;
    }

    // Table operations (Fig 3)
    if (!cellEl) return;
    if (cmd === 'tbl-row-above') insertTableRowAt(cellEl, 'above', ctx);
    else if (cmd === 'tbl-row-below') insertTableRowAt(cellEl, 'below', ctx);
    else if (cmd === 'tbl-row-up') moveTableRow(cellEl, -1, ctx);
    else if (cmd === 'tbl-row-down') moveTableRow(cellEl, 1, ctx);
    else if (cmd === 'tbl-row-dup') duplicateTableRow(cellEl, ctx);
    else if (cmd === 'tbl-row-del') deleteTableRow(cellEl, ctx);
    else if (cmd === 'tbl-col-left') insertTableColAt(cellEl, 'left', ctx);
    else if (cmd === 'tbl-col-right') insertTableColAt(cellEl, 'right', ctx);
    else if (cmd === 'tbl-col-move-left') moveTableCol(cellEl, -1, ctx);
    else if (cmd === 'tbl-col-move-right') moveTableCol(cellEl, 1, ctx);
    else if (cmd.startsWith('tbl-align-')) setTableColAlign(cellEl, cmd.slice(10), ctx);
    else if (cmd === 'tbl-col-dup') duplicateTableCol(cellEl, ctx);
    else if (cmd === 'tbl-col-del') deleteTableCol(cellEl, ctx);
    else if (cmd === 'tbl-sort-asc') sortTableByCol(cellEl, 1, ctx);
    else if (cmd === 'tbl-sort-desc') sortTableByCol(cellEl, -1, ctx);
    else if (cmd === 'tbl-select') ctx.selectWholeTableBlock?.(cellEl.closest('.wn-table-block'));
    else if (cmd === 'tbl-block-up') ctx.moveAtomicBlockVertically?.(cellEl.closest('.wn-table-block'), -1, { keepSelected: true });
    else if (cmd === 'tbl-block-down') ctx.moveAtomicBlockVertically?.(cellEl.closest('.wn-table-block'), 1, { keepSelected: true });
    else if (cmd === 'tbl-copy') ctx.copyTableBlockToClipboard(cellEl.closest('.wn-table-block'));
    else if (cmd === 'tbl-cut') ctx.cutWholeTableBlock?.(cellEl.closest('.wn-table-block'));
    else if (cmd === 'tbl-del') {
      const tblBlock = cellEl.closest('.wn-table-block');
      if (!tblBlock) return;
      pushHistory(true);
      const nextFocus = tblBlock.nextElementSibling || tblBlock.previousElementSibling;
      tblBlock.remove();
      const fallback = ctx.ensureTrailingEditableLine();
      const focusEl = (nextFocus && nextFocus.parentNode === nb && !isAtomicBlock(nextFocus)) ? nextFocus : fallback;
      if (focusEl && !isAtomicBlock(focusEl)) {
        ctx.recordCaretLine(focusEl);
        placeCaretInside(focusEl, false);
      }
      persist(true);
    }
  };

  const openSubMenu = (anchorBtn, subKey) => {
    const items = subMenus[subKey];
    if (!items) return;
    menu.querySelectorAll('.wn-ctx-item.is-active').forEach(b => b.classList.remove('is-active'));
    anchorBtn.classList.add('is-active');
    sub.innerHTML = renderMenuItems(items, true);
    sub.classList.remove('hidden');
    const ar = anchorBtn.getBoundingClientRect();
    const subW = sub.offsetWidth || 176;
    const subH = sub.offsetHeight || 220;
    const rawLeft = (ar.right + subW + 8 <= window.innerWidth) ? (ar.right + 4) : (ar.left - subW - 4);
    const left = Math.max(8, Math.min(rawLeft, Math.max(8, window.innerWidth - subW - 8)));
    const top = Math.max(8, Math.min(ar.top, Math.max(8, window.innerHeight - subH - 8)));
    sub.style.left = `${left}px`;
    sub.style.top = `${top}px`;

    sub.querySelectorAll('[data-cmd]').forEach((b) => {
      b.onmousedown = (e) => {
        e.preventDefault();
        e.stopPropagation();
        runCmd(b.dataset.cmd);
      };
    });
  };

  menu.innerHTML = renderMenuItems(mainItems, false);
  menu.classList.remove('hidden');
  const menuW = menu.offsetWidth || 204;
  const menuH = menu.offsetHeight || 360;
  menu.style.left = `${Math.max(8, Math.min(clientX, Math.max(8, window.innerWidth - menuW - 8)))}px`;
  menu.style.top = `${Math.max(8, Math.min(clientY, Math.max(8, window.innerHeight - menuH - 8)))}px`;

  menu.querySelectorAll('[data-sub]').forEach((btn) => {
    btn.addEventListener('mouseenter', () => openSubMenu(btn, btn.dataset.sub));
    btn.onmousedown = (e) => {
      e.preventDefault();
      e.stopPropagation();
      openSubMenu(btn, btn.dataset.sub);
    };
  });

  menu.querySelectorAll('[data-cmd]').forEach((btn) => {
    btn.addEventListener('mouseenter', () => {
      menu.querySelectorAll('.wn-ctx-item.is-active').forEach(b => b.classList.remove('is-active'));
      sub.classList.add('hidden');
    });
    btn.onmousedown = (e) => {
      e.preventDefault();
      e.stopPropagation();
      runCmd(btn.dataset.cmd);
    };
  });
}


  return {
    toggleInlineToken,
    clearSelectionInEditor,
    getCtxTableCellCoords,
    makeCtxTableCell,
    insertTableRowAt,
    moveTableRow,
    moveTableRowTo,
    duplicateTableRow,
    deleteTableRow,
    insertTableColAt,
    moveTableCol,
    moveTableColTo,
    setTableColAlign,
    duplicateTableCol,
    deleteTableCol,
    sortTableByCol,
    setLineBlockType,
    closeRichContextMenu,
    ensureRichContextMenuContainers,
    openTableHandleMenu,
    openRichContextMenu,
  };
}
