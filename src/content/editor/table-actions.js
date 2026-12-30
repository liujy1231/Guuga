// Pure table row/column editing, reordering, alignment, duplication, deletion & sorting actions.
import {
  renderTableCellContent, getTableAlignsArray, readTableCellMd, syncTableHandles,
} from './tables.js';

export function getCtxTableCellCoords(cellEl) {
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

export function makeCtxTableCell(tagName, align = 'left', mdVal = '') {
  const cell = document.createElement(tagName);
  cell.setAttribute('contenteditable', 'true');
  cell.setAttribute('spellcheck', 'false');
  cell.setAttribute('data-align', align || 'left');
  renderTableCellContent(cell, mdVal);
  return cell;
}

export function insertTableRowAt(cellEl, position, ctx) {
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

export function moveTableRow(cellEl, dir, ctx) {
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

export function moveTableRowTo(tblBlock, fromIdx, toIdx, ctx) {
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

export function duplicateTableRow(cellEl, ctx) {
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

export function deleteTableRow(cellEl, ctx) {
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

export function insertTableColAt(cellEl, side, ctx) {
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

export function moveTableCol(cellEl, dir, ctx) {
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

export function moveTableColTo(tblBlock, fromIdx, toIdx, ctx) {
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

export function setTableColAlign(cellEl, align, ctx) {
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

export function duplicateTableCol(cellEl, ctx) {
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

export function deleteTableCol(cellEl, ctx) {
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

export function sortTableByCol(cellEl, dir, ctx) {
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
