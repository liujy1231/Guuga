// Keyboard handlers for table cells and selected atomic blocks (table / image / code / hr).
import { t } from '../state.js';
import { syncImageBlockLayout } from './images.js';
import { syncTableHandles, serializeTableBlockToMarkdown } from './tables.js';
import {
  isAtomicBlock,
  createBlockElementsFromMarkdown,
  serializeLineToMarkdown,
  placeCaretInside,
} from './blocks.js';
import { writePlainTextToClipboard } from './selection-ops.js';

export function handleAtomicBlockKeydown(e, {
  nb,
  st,
  mod,
  kLow,
  isImeEvent,
  getShadowSelection,
  selectAllEditorContents,
  pushHistory,
  persist,
  ensureTrailingEditableLine,
  clearAtomicSelections,
  recordCaretLine,
  focusTableCell,
  addTableRow,
  selectWholeTableBlock,
  cutWholeTableBlock,
  moveAtomicBlockVertically,
  focusEditableLineAfter,
  focusEditableLineBefore,
  copyImageBlockToClipboard,
  copyTableBlockToClipboard,
  showToast,
}) {
  // 0b. Active Table Cell Navigation & Keyboard Actions
  const activeCell = e.target?.closest ? e.target.closest('.wn-tbl th, .wn-tbl td') : null;
  if (activeCell && !isImeEvent(e)) {
    const tblBlock = activeCell.closest('.wn-table-block');
    if (e.key === 'Tab') {
      e.preventDefault();
      e.stopPropagation();
      const allCells = Array.from(tblBlock.querySelectorAll('th, td'));
      const ci = allCells.indexOf(activeCell);
      if (e.shiftKey) {
        if (ci > 0) focusTableCell(allCells[ci - 1], true);
        else focusEditableLineBefore(tblBlock);
      } else {
        if (ci >= 0 && ci + 1 < allCells.length) focusTableCell(allCells[ci + 1], true);
        else {
          pushHistory(true);
          addTableRow(tblBlock, 0);
          persist(true);
        }
      }
      return true;
    }
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      e.stopPropagation();
      const tr = activeCell.closest('tr');
      const colIdx = tr ? Array.prototype.indexOf.call(tr.children, activeCell) : 0;
      const allRows = Array.from(tblBlock.querySelectorAll('tr'));
      const rIdx = allRows.indexOf(tr);
      if (rIdx >= 0 && rIdx + 1 < allRows.length) {
        const nextCell = allRows[rIdx + 1].children[Math.max(0, colIdx)];
        if (nextCell) focusTableCell(nextCell, true);
      } else {
        pushHistory(true);
        addTableRow(tblBlock, Math.max(0, colIdx));
        persist(true);
      }
      return true;
    }
    if (mod && !e.altKey && !e.shiftKey && kLow === 'a') {
      e.preventDefault();
      e.stopPropagation();
      const cellClean = activeCell.textContent.replace(/\u200B/g, '');
      const cSel = getShadowSelection();
      const cRange = (cSel && cSel.rangeCount > 0 && activeCell.contains(cSel.getRangeAt(0).commonAncestorContainer))
        ? cSel.getRangeAt(0)
        : null;
      const selClean = cRange ? cRange.toString().replace(/\u200B/g, '') : '';
      if (!cellClean || (cRange && !cRange.collapsed && selClean.length >= cellClean.length)) {
        selectWholeTableBlock(tblBlock);
      } else if (cSel) {
        const rAll = document.createRange();
        rAll.selectNodeContents(activeCell);
        cSel.removeAllRanges();
        cSel.addRange(rAll);
      }
      return true;
    }
    if (e.altKey && !mod && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault();
      e.stopPropagation();
      moveAtomicBlockVertically(tblBlock, e.key === 'ArrowUp' ? -1 : 1, { keepActiveCell: activeCell });
      return true;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      selectWholeTableBlock(tblBlock);
      return true;
    }
    return true;
  }

  // 0c. Selected Atomic Image / Table Block keyboard actions (Copy / Cut / Move / Delete / Navigation)
  const selTbl = nb.querySelector('.wn-table-block.is-selected');
  if (selTbl) {
    if (mod && !e.altKey && !e.shiftKey && kLow === 'a') {
      e.preventDefault();
      e.stopPropagation();
      selectAllEditorContents();
      return true;
    }
    if (e.altKey && !mod && !e.isComposing && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault();
      e.stopPropagation();
      if (e.shiftKey) {
        const dupBlocks = createBlockElementsFromMarkdown(serializeTableBlockToMarkdown(selTbl));
        const dupTbl = dupBlocks?.find((b) => b.getAttribute?.('data-block') === 'table');
        if (dupTbl) {
          pushHistory(true);
          if (e.key === 'ArrowUp') selTbl.before(dupTbl);
          else selTbl.after(dupTbl);
          ensureTrailingEditableLine();
          selectWholeTableBlock(dupTbl);
          requestAnimationFrame(() => syncTableHandles(dupTbl));
          persist(true);
        }
      } else {
        moveAtomicBlockVertically(selTbl, e.key === 'ArrowUp' ? -1 : 1, { keepSelected: true });
      }
      return true;
    }
    if (mod && !e.altKey && kLow === 'c') {
      e.preventDefault();
      e.stopPropagation();
      st.lastShadowCopySeq += 1;
      copyTableBlockToClipboard(selTbl);
      return true;
    }
    if (mod && !e.altKey && kLow === 'x') {
      e.preventDefault();
      e.stopPropagation();
      st.lastShadowCutSeq += 1;
      cutWholeTableBlock(selTbl);
      return true;
    }
    if (e.key === 'Backspace' || e.key === 'Delete') {
      e.preventDefault();
      pushHistory(true);
      const target = selTbl.previousElementSibling || selTbl.nextElementSibling;
      selTbl.remove();
      const fallback = ensureTrailingEditableLine();
      const focusEl = (target && target.parentNode === nb && !isAtomicBlock(target)) ? target : fallback;
      if (focusEl && !isAtomicBlock(focusEl)) { recordCaretLine(focusEl); placeCaretInside(focusEl, true); }
      persist(true);
      return true;
    }
    if (!mod && !e.altKey && (e.key === 'Enter' || e.key === 'ArrowDown' || e.key === 'ArrowRight')) {
      e.preventDefault();
      if (e.key === 'Enter') {
        const firstCell = selTbl.querySelector('th, td');
        if (firstCell) { focusTableCell(firstCell, false); return true; }
      }
      focusEditableLineAfter(selTbl);
      return true;
    }
    if (!mod && !e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowLeft')) {
      e.preventDefault();
      focusEditableLineBefore(selTbl);
      return true;
    }
    if (e.key === 'Escape') {
      selTbl.classList.remove('is-selected');
      return true;
    }
    if (!mod && !e.altKey && !e.isComposing && e.key.length === 1) {
      focusEditableLineAfter(selTbl);
    }
  }

  // 0d. Selected Atomic Image Item / Block keyboard actions (Copy / Cut / Delete / Backspace / Enter / Arrows / Typing)
  const selImg = nb.querySelector('.wn-img-item.is-selected') || nb.querySelector('.wn-img-block.is-selected');
  if (selImg) {
    if (mod && !e.altKey && !e.shiftKey && kLow === 'a') {
      e.preventDefault();
      e.stopPropagation();
      selectAllEditorContents();
      return true;
    }
    const selItem = selImg.classList.contains('wn-img-item') ? selImg : (selImg.querySelector('.wn-img-item') || selImg);
    const selBlock = selItem.closest('.wn-img-block') || selImg;
    if (e.altKey && !mod && !e.shiftKey && !isImeEvent(e) && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault();
      e.stopPropagation();
      moveAtomicBlockVertically(selBlock, e.key === 'ArrowUp' ? -1 : 1, { keepSelected: selItem });
      return true;
    }
    if (mod && !e.altKey && kLow === 'c') {
      e.preventDefault();
      e.stopPropagation();
      st.lastShadowCopySeq += 1;
      copyImageBlockToClipboard(selItem);
      return true;
    }
    if (mod && !e.altKey && kLow === 'x') {
      e.preventDefault();
      e.stopPropagation();
      st.lastShadowCutSeq += 1;
      pushHistory(true);
      copyImageBlockToClipboard(selItem);
      const target = selBlock.nextElementSibling || selBlock.previousElementSibling;
      if (selItem.classList.contains('wn-img-item')) {
        selItem.remove();
        syncImageBlockLayout(selBlock);
      } else {
        selImg.remove();
      }
      const fallback = ensureTrailingEditableLine();
      const focusEl = (target && target.parentNode === nb) ? target : fallback;
      if (!selBlock.isConnected && focusEl && focusEl.getAttribute('data-block') !== 'image') {
        recordCaretLine(focusEl);
        placeCaretInside(focusEl.getAttribute('data-block') === 'todo' ? (focusEl.querySelector('.wn-todo-text') || focusEl) : focusEl, false);
      }
      persist(true);
      showToast(t('editor.cutImg'));
      return true;
    }
    if (e.key === 'Backspace' || e.key === 'Delete') {
      e.preventDefault();
      pushHistory(true);
      const target = selBlock.previousElementSibling || selBlock.nextElementSibling;
      if (selItem.classList.contains('wn-img-item')) {
        selItem.remove();
        syncImageBlockLayout(selBlock);
      } else {
        selImg.remove();
      }
      const fallback = ensureTrailingEditableLine();
      const focusEl = (target && target.parentNode === nb) ? target : fallback;
      if (!selBlock.isConnected && focusEl) {
        recordCaretLine(focusEl);
        if (focusEl.getAttribute('data-block') !== 'image') placeCaretInside(focusEl, true);
      }
      persist(true);
      return true;
    }
    if (e.key === 'Enter' || e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      focusEditableLineAfter(selBlock);
      if (e.key === 'Enter') persist(true);
      return true;
    }
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      focusEditableLineBefore(selBlock);
      return true;
    }
    if (e.key === 'Escape') {
      selImg.classList.remove('is-selected');
      return true;
    }
    if (!mod && !e.altKey && !e.isComposing && e.key.length === 1) {
      // Typing directly while image is selected -> seamlessly start typing on the line after the image
      focusEditableLineAfter(selBlock);
    }
  }

  // 0e. Selected Code Block / HR Block keyboard actions
  const selAtomicOther = nb.querySelector('.wn-code-block.is-selected, .wn-line[data-block="hr"].is-selected');
  if (selAtomicOther) {
    const isCode = selAtomicOther.getAttribute('data-block') === 'code';
    if (mod && !e.altKey && !e.shiftKey && kLow === 'a') {
      e.preventDefault();
      e.stopPropagation();
      selectAllEditorContents();
      return true;
    }
    if (mod && !e.altKey && kLow === 'c') {
      e.preventDefault();
      e.stopPropagation();
      st.lastShadowCopySeq += 1;
      writePlainTextToClipboard(serializeLineToMarkdown(selAtomicOther), { shadowRoot: st.shadow });
      return true;
    }
    if (mod && !e.altKey && kLow === 'x') {
      e.preventDefault();
      e.stopPropagation();
      st.lastShadowCutSeq += 1;
      writePlainTextToClipboard(serializeLineToMarkdown(selAtomicOther), { shadowRoot: st.shadow });
      pushHistory(true);
      const nxt = selAtomicOther.nextElementSibling || selAtomicOther.previousElementSibling;
      selAtomicOther.remove();
      const fb = (nxt && nxt.parentNode === nb && !isAtomicBlock(nxt)) ? nxt : ensureTrailingEditableLine();
      if (fb && !isAtomicBlock(fb)) { recordCaretLine(fb); placeCaretInside(fb, false); }
      persist(true);
      return true;
    }
    if (e.altKey && !mod && !e.shiftKey && !isImeEvent(e) && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault();
      e.stopPropagation();
      moveAtomicBlockVertically(selAtomicOther, e.key === 'ArrowUp' ? -1 : 1, { keepSelected: true });
      return true;
    }
    if (e.key === 'Backspace' || e.key === 'Delete') {
      e.preventDefault();
      pushHistory(true);
      const nxt = selAtomicOther.previousElementSibling || selAtomicOther.nextElementSibling;
      selAtomicOther.remove();
      const fb = (nxt && nxt.parentNode === nb && !isAtomicBlock(nxt)) ? nxt : ensureTrailingEditableLine();
      if (fb && !isAtomicBlock(fb)) { recordCaretLine(fb); placeCaretInside(fb, true); }
      persist(true);
      return true;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      if (isCode) { clearAtomicSelections(); selAtomicOther._wnFocusInput?.(); }
      else focusEditableLineAfter(selAtomicOther);
      return true;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); focusEditableLineAfter(selAtomicOther); return true; }
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); focusEditableLineBefore(selAtomicOther); return true; }
    if (e.key === 'Escape') { selAtomicOther.classList.remove('is-selected'); focusEditableLineAfter(selAtomicOther); return true; }
    if (!mod && !e.altKey && !isImeEvent(e) && e.key.length === 1) focusEditableLineAfter(selAtomicOther);
  }

  return false;
}
