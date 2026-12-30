// Standard Markdown live-preview editor mounter (composes caret, triggers, clipboard, paste, keyboard, find/replace).
import { t, normalizeShortcutKey } from '../state.js';
import { escapeTableCellMd } from '../parsers.js';
import { expandTokenEl, collapseTokenEl } from './inline-tokens.js';
import { renumberOrderedLists } from './code-blocks.js';
import { syncImageBlockLayout } from './images.js';
import {
  renderTableCellContent,
  getTableAlignsArray,
  readTableCellMd,
  syncTableHandles,
  showTableTooltip,
  hideTableTooltip,
} from './tables.js';
import { createFindReplaceController } from './find-replace.js';
import { bindEditorPointerGestures } from './pointer-gestures.js';
import {
  isAtomicBlock,
  createBlockElementsFromMarkdown,
  createLineElement,
  serializeEditorToMarkdown,
  getLineOfNode,
  placeCaretInside,
  syncBlockSourcePrefix,
} from './blocks.js';
import { deactivateInactiveLines, getLineText } from './source-markers.js';
import {
  deleteNonCollapsedSelectionSafely as deleteEditorSelectionSafely,
  createAllNoteSelectionState,
} from './selection-ops.js';
import { createEditorCaretHistory } from './caret-history.js';
import { createInputTriggerHandler } from './input-triggers.js';
import { createClipboardCopyController } from './clipboard-copy.js';
import { createPasteHandler } from './paste-ops.js';
import { handleAtomicBlockKeydown } from './keyboard-atomic.js';
import { createShortcutsAndTokenKeydownHandler } from './keyboard-shortcuts.js';
import { createDeleteKeyHandler } from './keyboard-delete.js';
import { handleLineNavigationKeydown, handleEnterKeydown } from './keyboard-line.js';
import { createAppendMarkdownHandler } from './append-markdown.js';

export function createEditorMounter(deps) {
  const {
    state: st,
    clearSelectionInEditor,
    closeRichContextMenu,
    compressImageBlob,
    extractMarkdownFromClipboardHtml,
    fetchImageAsCompressedDataUrl,
    getShadowSelection,
    handleTimestampLinkClick,
    insertPlainTextIntoControl,
    isSameVideoPageUrl,
    moveTableColTo,
    moveTableRowTo,
    openRichContextMenu,
    openTableHandleMenu,
    readRawClipboardPayload,
    saveNote,
    setLineBlockType,
    showToast,
    toggleInlineToken,
    updateSidebarList,
  } = deps;

  function mountStandardMarkdownEditor(noteEl, nb, note) {
    const editorAbort = new AbortController();
    const editorSignal = editorAbort.signal;
    let wrapRo = null;
    let isComposing = false;
    let awaitCompositionTrailingInput = false;
    let isPointerDragging = false;
    let syncLock = false;
    let findApi = null;

    const isImeEvent = (e) => !(e?.ctrlKey || e?.metaKey) && !!(isComposing || e?.isComposing || e?.keyCode === 229 || e?.key === 'Process');

    const allSel = createAllNoteSelectionState(nb, getShadowSelection);

    function ensureTrailingEditableLine() {
      const last = nb.lastElementChild;
      if (!last || isAtomicBlock(last)) {
        const pLine = createLineElement('');
        nb.appendChild(pLine);
        return pLine;
      }
      return last;
    }

    function clearAtomicSelections() {
      nb.querySelectorAll('.wn-img-item.is-selected, .wn-img-block.is-selected, .wn-table-block.is-selected, .wn-code-block.is-selected, .wn-line[data-block="hr"].is-selected')
        .forEach((b) => b.classList.remove('is-selected'));
    }

    function selectAllEditorContents() {
      clearAtomicSelections();
      nb.querySelectorAll('.wn-lp-token.is-src').forEach(collapseTokenEl);
      nb.querySelectorAll('.wn-line.is-active').forEach((l) => {
        l.classList.remove('is-active');
        syncBlockSourcePrefix(l, false);
      });
      nb.focus({ preventScroll: true });
      allSel.activate();
    }

    function cleanupZombieTokens(root = nb) {
      if (!root) return false;
      let fixed = false;
      root.querySelectorAll('.wn-lp-token.is-src').forEach((tok) => {
        if (!tok.querySelector('.wn-tok-body')) {
          const line = getLineOfNode(nb, tok);
          const prev = tok.previousSibling;
          const next = tok.nextSibling;
          tok.remove();
          fixed = true;
          if (line && !getLineText(line) && !line.querySelector('img, .wn-lp-token')) {
            line.innerHTML = '<br>';
            placeCaretInside(line, false);
          } else if (prev && prev.nodeType === 3) {
            const sel = getShadowSelection();
            if (sel) {
              const nr = document.createRange();
              nr.setStart(prev, prev.textContent.length);
              nr.collapse(true);
              sel.removeAllRanges();
              sel.addRange(nr);
            }
          } else if (next && next.nodeType === 3) {
            const sel = getShadowSelection();
            if (sel) {
              const nr = document.createRange();
              nr.setStart(next, 0);
              nr.collapse(true);
              sel.removeAllRanges();
              sel.addRange(nr);
            }
          }
        }
      });
      return fixed;
    }

    const wireAllCodeBlocks = () => {
      nb.querySelectorAll('.wn-code-block[data-block="code"]').forEach(wireCodeBlockCallbacks);
    };

    const caretHistory = createEditorCaretHistory({
      nb,
      note,
      allSel,
      getShadowSelection,
      ensureTrailingEditableLine,
      wireAllCodeBlocks,
      cleanupZombieTokens,
      saveNote,
      updateSidebarList,
    });
    const {
      captureCaretPosition,
      restoreCaretPosition,
      recordCaretLine,
      syncLastCaretFromSelection,
      buildRangeAtCaretPos,
      pushHistory,
      undoNote,
      redoNote,
      persist,
      getLastCaretLineIdx,
      getLastCaretPos,
      setLastCaret,
    } = caretHistory;

    const clearAllNoteCtx = { pushHistory, persist, ensureTrailingEditableLine, syncLastCaretFromSelection };

    const deleteNonCollapsedSelectionSafely = (range, opts) => deleteEditorSelectionSafely(nb, range, {
      pushHistory,
      persist,
      getShadowSelection,
      ensureTrailingEditableLine,
      syncLastCaretFromSelection,
    }, opts);

    const clipboardCopy = createClipboardCopyController({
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
    });
    const { copyImageBlockToClipboard, copyTableBlockToClipboard, bindCopyCutListeners } = clipboardCopy;

    function selectWholeTableBlock(tblBlock) {
      if (!tblBlock) return;
      const activeInTbl = st.shadow?.activeElement;
      if (activeInTbl && tblBlock.contains(activeInTbl) && typeof activeInTbl.blur === 'function') {
        activeInTbl.blur();
      }
      clearAtomicSelections();
      try { getShadowSelection()?.removeAllRanges(); } catch (_) {}
      tblBlock.classList.add('is-selected');
      recordCaretLine(tblBlock, { atEnd: true });
      nb.focus({ preventScroll: true });
    }

    function cutWholeTableBlock(tblBlock) {
      if (!tblBlock || tblBlock.parentNode !== nb) return;
      pushHistory(true);
      copyTableBlockToClipboard(tblBlock, { silent: true });
      const target = tblBlock.nextElementSibling || tblBlock.previousElementSibling;
      tblBlock.remove();
      const fallback = ensureTrailingEditableLine();
      const focusEl = (target && target.parentNode === nb && !isAtomicBlock(target)) ? target : fallback;
      if (focusEl && !isAtomicBlock(focusEl)) {
        recordCaretLine(focusEl);
        placeCaretInside(focusEl.getAttribute('data-block') === 'todo' ? (focusEl.querySelector('.wn-todo-text') || focusEl) : focusEl, false);
      }
      persist(true);
      showToast(t('editor.cutTable'));
    }

    function moveAtomicBlockVertically(blockEl, dir, { keepSelected = false, keepActiveCell = null } = {}) {
      if (!blockEl || blockEl.parentNode !== nb) return false;
      const sib = dir < 0 ? blockEl.previousElementSibling : blockEl.nextElementSibling;
      if (!sib) return false;
      // Avoid spawning infinite trailing guard blank lines when already at the bottom before the trailing empty guard line
      if (dir > 0 && !sib.nextElementSibling && !isAtomicBlock(sib) && (sib.getAttribute('data-block') || 'p') === 'p' &&
          !getLineText(sib).trim() && !sib.querySelector('img')) {
        return false;
      }
      pushHistory(true);
      if (dir < 0) sib.before(blockEl);
      else sib.after(blockEl);
      ensureTrailingEditableLine();
      renumberOrderedLists(nb);
      if (blockEl.getAttribute('data-block') === 'table') {
        requestAnimationFrame(() => syncTableHandles(blockEl));
      }
      if (keepActiveCell && keepActiveCell.isConnected) {
        recordCaretLine(blockEl);
        keepActiveCell.focus({ preventScroll: true });
      } else if (keepSelected) {
        if (blockEl.getAttribute('data-block') === 'table') selectWholeTableBlock(blockEl);
        else {
          clearAtomicSelections();
          try { getShadowSelection()?.removeAllRanges(); } catch (_) {}
          (keepSelected?.nodeType === 1 ? keepSelected : blockEl).classList.add('is-selected');
          recordCaretLine(blockEl, { atEnd: true });
          nb.focus({ preventScroll: true });
        }
      }
      persist(true);
      return true;
    }

    function focusEditableLineAfter(refEl) {
      clearAtomicSelections();
      let next = refEl?.nextElementSibling;
      if (!next || isAtomicBlock(next)) {
        next = createLineElement('');
        if (refEl && refEl.parentNode === nb) refEl.after(next);
        else nb.appendChild(next);
      }
      deactivateInactiveLines(nb, next);
      next.classList.add('is-active');
      recordCaretLine(next);
      nb.focus();
      const target = next.getAttribute('data-block') === 'todo' ? (next.querySelector('.wn-todo-text') || next) : next;
      placeCaretInside(target, false);
      return next;
    }

    function focusEditableLineBefore(refEl) {
      clearAtomicSelections();
      let prev = refEl?.previousElementSibling;
      if (!prev || isAtomicBlock(prev)) {
        prev = createLineElement('');
        if (refEl && refEl.parentNode === nb) refEl.before(prev);
        else nb.prepend(prev);
      }
      deactivateInactiveLines(nb, prev);
      prev.classList.add('is-active');
      recordCaretLine(prev);
      nb.focus();
      const target = prev.getAttribute('data-block') === 'todo' ? (prev.querySelector('.wn-todo-text') || prev) : prev;
      placeCaretInside(target, true);
      return prev;
    }

    function wireCodeBlockCallbacks(codeEl) {
      if (!codeEl || codeEl._wnWired) return;
      codeEl._wnWired = true;
      codeEl._wnOnChange = () => persist();
      codeEl._wnExitAfter = () => focusEditableLineAfter(codeEl);
      codeEl._wnExitBefore = () => focusEditableLineBefore(codeEl);
      codeEl._wnSelectAllNote = () => selectAllEditorContents();
      codeEl._wnDeleteToParagraph = () => {
        pushHistory(true);
        const pLine = createLineElement('');
        pLine.classList.add('is-active');
        codeEl.replaceWith(pLine);
        nb.focus({ preventScroll: true });
        placeCaretInside(pLine, false);
        persist(true);
      };
      codeEl._wnMoveVertically = (dir) => {
        moveAtomicBlockVertically(codeEl, dir);
        codeEl._wnFocusInput?.();
      };
    }

    function populateFromMarkdown(md) {
      nb.innerHTML = '';
      if (!md) {
        nb.appendChild(createLineElement(''));
        return;
      }
      const blocks = createBlockElementsFromMarkdown(md);
      if (blocks.length === 0) {
        nb.appendChild(createLineElement(''));
        return;
      }
      blocks.forEach((el) => nb.appendChild(el));
      ensureTrailingEditableLine();
      wireAllCodeBlocks();
      renumberOrderedLists(nb);
    }

    function updateActiveLineAndTokens() {
      if (syncLock || isComposing || isPointerDragging || allSel.syncOnSelectionChange()) return;
      const sel = getShadowSelection();
      if (!sel || sel.rangeCount === 0) {
        deactivateInactiveLines(nb);
        nb.querySelectorAll('.wn-lp-token.is-src').forEach(collapseTokenEl);
        return;
      }
      const range = sel.getRangeAt(0);
      if (!nb.contains(range.commonAncestorContainer) && nb !== range.commonAncestorContainer) {
        deactivateInactiveLines(nb);
        nb.querySelectorAll('.wn-lp-token.is-src').forEach(collapseTokenEl);
        return;
      }

      syncLock = true;
      try {
        const curLine = getLineOfNode(nb, range.startContainer);
        deactivateInactiveLines(nb, curLine);
        if (curLine) {
          curLine.classList.add('is-active');
          syncBlockSourcePrefix(curLine, true);
        }
        if (!syncLastCaretFromSelection() && curLine) recordCaretLine(curLine);
        if (curLine && curLine.getAttribute('data-block') === 'table') {
          nb.querySelectorAll('.wn-lp-token.is-src').forEach(collapseTokenEl);
          return;
        }

        const tokens = Array.from(nb.querySelectorAll('.wn-lp-token'));
        tokens.forEach((tok) => {
          const active = tok.contains(range.startContainer) ||
            tok.contains(range.endContainer) ||
            (!range.collapsed && range.intersectsNode(tok));

          if (range.collapsed && active && !tok.classList.contains('is-src')) {
            const expanded = expandTokenEl(tok);
            const body = expanded.querySelector('.wn-tok-body') || expanded;
            placeCaretInside(body, true);
          } else if (!active && tok.classList.contains('is-src')) {
            collapseTokenEl(tok);
          }
        });
      } finally {
        syncLock = false;
      }
    }

    function makeEditableTableCell(tagName, align = 'left', mdVal = '') {
      const cell = document.createElement(tagName);
      cell.setAttribute('contenteditable', 'true');
      cell.setAttribute('spellcheck', 'false');
      cell.setAttribute('data-align', align || 'left');
      renderTableCellContent(cell, mdVal);
      return cell;
    }

    function focusTableCell(cell, atEnd = true) {
      if (!cell) return;
      clearAtomicSelections();
      const tblBlock = cell.closest('.wn-table-block');
      if (tblBlock) recordCaretLine(tblBlock);
      cell.focus();
      placeCaretInside(cell, atEnd);
    }

    function addTableRow(tblBlock, focusCol = 0) {
      const hCells = tblBlock.querySelectorAll('thead tr th');
      const colCount = Math.max(1, hCells.length);
      const aligns = getTableAlignsArray(tblBlock, colCount);
      const tbody = tblBlock.querySelector('tbody');
      if (!tbody) return null;
      const tr = document.createElement('tr');
      for (let i = 0; i < colCount; i++) {
        tr.appendChild(makeEditableTableCell('td', aligns[i], ''));
      }
      tbody.appendChild(tr);
      requestAnimationFrame(() => syncTableHandles(tblBlock));
      const target = tr.children[Math.max(0, Math.min(focusCol, colCount - 1))];
      if (target) focusTableCell(target, false);
      return tr;
    }

    function addTableCol(tblBlock) {
      const hTr = tblBlock.querySelector('thead tr');
      if (!hTr) return;
      const colCount = hTr.children.length;
      const aligns = getTableAlignsArray(tblBlock, colCount);
      aligns.push('left');
      tblBlock.setAttribute('data-aligns', JSON.stringify(aligns));
      const newTh = makeEditableTableCell('th', 'left', '');
      hTr.appendChild(newTh);
      tblBlock.querySelectorAll('tbody tr').forEach((tr) => {
        tr.appendChild(makeEditableTableCell('td', 'left', ''));
      });
      requestAnimationFrame(() => syncTableHandles(tblBlock));
      focusTableCell(newTh, true);
    }

    const handleBlockAndInlineTriggers = createInputTriggerHandler({
      nb,
      getShadowSelection,
      recordCaretLine,
      syncLastCaretFromSelection,
      pushHistory,
      persist,
      ensureTrailingEditableLine,
      wireCodeBlockCallbacks,
    });

    const { consumePendingCloseChar, handleShortcutsAndTokenKeydown } = createShortcutsAndTokenKeydownHandler({
      nb,
      allSel,
      clearAllNoteCtx,
      getShadowSelection,
      getFindApi: () => findApi,
      selectAllEditorContents,
      clearSelectionInEditor,
      toggleInlineToken,
      setLineBlockType,
      pushHistory,
      persist,
      ensureTrailingEditableLine,
      recordCaretLine,
      syncLastCaretFromSelection,
      captureCaretPosition,
      restoreCaretPosition,
      cleanupZombieTokens,
      deleteNonCollapsedSelectionSafely,
    });

    const { handleCollapsedDeleteKeydown, runNativeOrManualDelete } = createDeleteKeyHandler({
      nb,
      getShadowSelection,
      pushHistory,
      persist,
      clearAtomicSelections,
      cleanupZombieTokens,
      handleBlockAndInlineTriggers,
    });

    const applyPastePayloadToEditor = createPasteHandler({
      nb,
      st,
      allSel,
      clearAllNoteCtx,
      getShadowSelection,
      compressImageBlob,
      extractMarkdownFromClipboardHtml,
      fetchImageAsCompressedDataUrl,
      showToast,
      pushHistory,
      persist,
      ensureTrailingEditableLine,
      clearAtomicSelections,
      recordCaretLine,
      syncLastCaretFromSelection,
      focusTableCell,
      focusEditableLineAfter,
      deleteNonCollapsedSelectionSafely,
      handleBlockAndInlineTriggers,
    });

    noteEl._wnSelectAll = () => selectAllEditorContents();
    noteEl._wnIsAllSelected = () => allSel.isActive();
    bindCopyCutListeners();

    const nbWrap = nb.closest('.nb-wrap');
    if (nbWrap) {
      const syncScrollPad = () => {
        const h = nbWrap.clientHeight;
        if (h > 0) {
          nb.style.setProperty('--wn-scroll-pad', `${Math.max(80, Math.round(h * 0.72))}px`);
        }
        if (findApi) findApi.redraw();
      };
      syncScrollPad();
      if (typeof ResizeObserver !== 'undefined') {
        wrapRo = new ResizeObserver(syncScrollPad);
        wrapRo.observe(nbWrap);
      }
      nbWrap.addEventListener('scroll', () => {
        if (findApi) findApi.redraw();
      }, { passive: true });
      nbWrap.addEventListener('wheel', (e) => {
        e.stopPropagation();
        if (e.defaultPrevented && Math.abs(e.deltaY) > 0) {
          const mult = e.deltaMode === 1 ? 28 : (e.deltaMode === 2 ? nbWrap.clientHeight : 1);
          nbWrap.scrollTop += e.deltaY * mult;
        }
      }, { passive: true });
      nbWrap.addEventListener('mousedown', (e) => {
        if (e.button !== 0) {
          if (e.button === 2 && allSel.isActive()) e.preventDefault();
          return;
        }
        const wr = nbWrap.getBoundingClientRect();
        if (e.clientX >= wr.left + nbWrap.clientWidth) return;
        if (e.target !== nbWrap && e.target !== nb) return;
        const last = nb.lastElementChild;
        const lastRect = last ? last.getBoundingClientRect() : null;
        if (!lastRect || e.clientY >= lastRect.bottom - 2) {
          e.preventDefault();
          clearAtomicSelections();
          const tail = ensureTrailingEditableLine();
          deactivateInactiveLines(nb, tail);
          tail.classList.add('is-active');
          recordCaretLine(tail, { atEnd: true });
          nb.focus({ preventScroll: true });
          const target = tail.getAttribute('data-block') === 'todo' ? (tail.querySelector('.wn-todo-text') || tail) : tail;
          placeCaretInside(target, true);
        }
      });
    }

    findApi = createFindReplaceController({
      noteEl,
      nb,
      nbWrap,
      getShadowSelection,
      pushHistory,
      persist,
      showToast,
    });

    nb.addEventListener('mouseover', (e) => {
      const addColBar = e.target.closest ? e.target.closest('.wn-tbl-add-col-bar') : null;
      if (addColBar) { showTableTooltip(addColBar, t('table.addColRight')); return; }
      const addRowBar = e.target.closest ? e.target.closest('.wn-tbl-add-row-bar') : null;
      if (addRowBar) showTableTooltip(addRowBar, t('table.addRowBelow'));
    });

    nb.addEventListener('mouseout', (e) => {
      const bar = e.target.closest ? e.target.closest('.wn-tbl-add-col-bar, .wn-tbl-add-row-bar') : null;
      if (bar && (!e.relatedTarget || !bar.contains(e.relatedTarget))) {
        hideTableTooltip();
      }
    });

    bindEditorPointerGestures(nb, {
      allSel,
      persist,
      pushHistory,
      focusTableCell,
      ensureTrailingEditableLine,
      recordCaretLine,
      copyTableBlockToClipboard,
      selectWholeTableBlock,
      cutWholeTableBlock,
      moveAtomicBlockVertically,
      clearAtomicSelections,
      closeRichContextMenu,
      openTableHandleMenu,
      moveTableColTo,
      moveTableRowTo,
    });

    nb.addEventListener('mousedown', (e) => {
      isComposing = false;
      if (e.button !== 0) {
        if (e.button === 2) {
          const s = getShadowSelection();
          if (allSel.isActive() || (s && s.rangeCount > 0 && !s.isCollapsed && nb.contains(s.getRangeAt(0).commonAncestorContainer))) {
            e.preventDefault();
          }
        }
        return;
      }
      if (e.target.closest && e.target.closest('.wn-img-resize')) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }

      const mathPreview = e.target.closest ? e.target.closest('.wn-mathblk-preview') : null;
      if (mathPreview) {
        e.preventDefault();
        e.stopPropagation();
        const parentTok = mathPreview.closest('.wn-lp-token.is-src');
        const tokBody = parentTok?.querySelector('.wn-tok-body');
        if (tokBody) {
          nb.focus();
          placeCaretInside(tokBody, true);
        }
        return;
      }

      // Handle timestamp click inside paired video screenshot items before image frame selection
      const tsLinkTop = e.target.closest ? e.target.closest('a.wn-link.wn-ts-link') : null;
      if (tsLinkTop) {
        if (e.button === 0 && handleTimestampLinkClick(tsLinkTop)) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        if (tsLinkTop.classList.contains('wn-img-ts')) {
          // Cross-episode/page or non-primary click: bypass .wn-img-block selection so native <a> navigation works.
          e.stopPropagation();
          return;
        }
      }

      // Handle Atomic Image Block buttons & selection (NEVER expand into raw base64!)
      const imgBtn = e.target.closest ? e.target.closest('.wn-img-btn') : null;
      if (imgBtn) {
        e.preventDefault();
        e.stopPropagation();
        const imgItem = imgBtn.closest('.wn-img-item') || imgBtn.closest('.wn-img-block');
        const imgBlock = imgBtn.closest('.wn-img-block');
        if (!imgItem) return;
        if (imgBtn.classList.contains('copy')) {
          copyImageBlockToClipboard(imgItem);
        } else if (imgBtn.classList.contains('del')) {
          pushHistory(true);
          const nextFocus = imgBlock ? (imgBlock.nextElementSibling || imgBlock.previousElementSibling) : null;
          if (imgItem.classList.contains('wn-img-item') && imgBlock) {
            imgItem.remove();
            syncImageBlockLayout(imgBlock);
          } else {
            imgItem.remove();
          }
          if (!nb.firstElementChild) nb.appendChild(createLineElement(''));
          if ((!imgBlock || !imgBlock.isConnected) && nextFocus) {
            recordCaretLine(nextFocus);
            if (nextFocus.getAttribute('data-block') !== 'image') placeCaretInside(nextFocus, false);
          }
          persist(true);
        } else if (imgBtn.classList.contains('reset')) {
          imgItem.removeAttribute('data-width');
          imgItem.style.flex = '';
          const frame = imgItem.querySelector('.wn-img-frame');
          if (frame) frame.style.width = '';
          persist(true);
        }
        return;
      }

      const addColBar = e.target.closest ? e.target.closest('.wn-tbl-add-col-bar') : null;
      if (addColBar) {
        e.preventDefault();
        e.stopPropagation();
        hideTableTooltip();
        const tblBlock = addColBar.closest('.wn-table-block');
        if (tblBlock) {
          pushHistory(true);
          addTableCol(tblBlock);
          persist(true);
        }
        return;
      }

      const addRowBar = e.target.closest ? e.target.closest('.wn-tbl-add-row-bar') : null;
      if (addRowBar) {
        e.preventDefault();
        e.stopPropagation();
        hideTableTooltip();
        const tblBlock = addRowBar.closest('.wn-table-block');
        if (tblBlock) {
          pushHistory(true);
          addTableRow(tblBlock, 0);
          persist(true);
        }
        return;
      }

      if (e.target.closest && e.target.closest('.wn-tbl-block-handle, .wn-tbl-col-handle, .wn-tbl-row-handle')) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }

      const tblCellClick = e.target.closest ? e.target.closest('.wn-tbl th, .wn-tbl td') : null;
      if (tblCellClick) {
        clearAtomicSelections();
        const tblBlock = tblCellClick.closest('.wn-table-block');
        if (tblBlock) recordCaretLine(tblBlock);
        return;
      }

      const tblBlock = e.target.closest ? e.target.closest('.wn-table-block') : null;
      if (tblBlock) {
        e.preventDefault();
        e.stopPropagation();
        selectWholeTableBlock(tblBlock);
        return;
      }

      const imgBlock = e.target.closest ? e.target.closest('.wn-img-block') : null;
      if (imgBlock) {
        e.preventDefault();
        e.stopPropagation();
        const clickedFrame = e.target.closest ? e.target.closest('.wn-img-frame') : null;
        if (!clickedFrame) {
          focusEditableLineAfter(imgBlock);
          return;
        }
        const clickedItem = clickedFrame.closest('.wn-img-item') || imgBlock;
        clearAtomicSelections();
        clickedItem.classList.add('is-selected');
        recordCaretLine(imgBlock, { atEnd: true });
        nb.focus();
        return;
      }

      clearAtomicSelections();

      const tsLink = e.target.closest ? e.target.closest('a.wn-link.wn-ts-link') : null;
      if (tsLink && e.button === 0 && handleTimestampLinkClick(tsLink)) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }

      const link = e.target.closest ? e.target.closest('a.wn-link') : null;
      if (link && (e.ctrlKey || e.metaKey)) return;

      const clickedLine = e.target?.closest ? e.target.closest('.wn-line') : null;
      if (clickedLine && !isAtomicBlock(clickedLine)) {
        recordCaretLine(clickedLine);
      }

      isPointerDragging = true;
      const tok = e.target.closest ? e.target.closest('.wn-lp-token') : null;
      if (tok && !tok.classList.contains('is-src')) {
        e.preventDefault();
        nb.focus();
        const expanded = expandTokenEl(tok);
        const body = expanded.querySelector('.wn-tok-body') || expanded;
        placeCaretInside(body, true);
        syncLastCaretFromSelection();
        isPointerDragging = false;
      }
    });

    const resetPointerDrag = () => {
      if (isPointerDragging) {
        isPointerDragging = false;
        setTimeout(() => {
          updateActiveLineAndTokens();
          syncLastCaretFromSelection();
        }, 0);
      }
    };
    document.addEventListener('mouseup', resetPointerDrag, { signal: editorSignal });
    document.addEventListener('pointercancel', resetPointerDrag, { signal: editorSignal });
    window.addEventListener('blur', () => {
      isPointerDragging = false;
      isComposing = false;
      awaitCompositionTrailingInput = false;
    }, { signal: editorSignal });

    nb.addEventListener('keyup', (e) => {
      if (e.key !== 'Escape') e.stopPropagation();
      if (!isComposing) syncLastCaretFromSelection();
    });
    nb.addEventListener('keypress', (e) => {
      e.stopPropagation();
    });

    document.addEventListener('selectionchange', () => {
      if (st.shadow?.activeElement === nb || nb.contains(getShadowSelection()?.anchorNode)) {
        updateActiveLineAndTokens();
      }
    }, { signal: editorSignal });

    nb.addEventListener('click', (e) => {
      const tsLink = e.target.closest ? e.target.closest('a.wn-link.wn-ts-link') : null;
      if (tsLink && isSameVideoPageUrl(tsLink.getAttribute('href') || '')) {
        e.preventDefault();
        e.stopPropagation();
      }
    });

    nb.addEventListener('focusin', (e) => {
      const cell = e.target?.closest ? e.target.closest('.wn-tbl th, .wn-tbl td') : null;
      if (!cell) return;
      nb.querySelectorAll('.wn-img-block.is-selected, .wn-table-block.is-selected').forEach((b) => b.classList.remove('is-selected'));
      const tblBlock = cell.closest('.wn-table-block');
      if (tblBlock) recordCaretLine(tblBlock);
      cell.classList.add('is-editing');
      const md = cell.dataset.md || '';
      const hasRenderedMarkup = cell.querySelector('.wn-lp-token, strong, b, em, i, code, s, del, mark, .wn-math-inline, .wn-link');
      if (hasRenderedMarkup) {
        cell.innerHTML = '';
        const segs = md.split(/<br\s*\/?>/i);
        segs.forEach((seg, idx) => {
          if (idx > 0) cell.appendChild(document.createElement('br'));
          if (seg) cell.appendChild(document.createTextNode(seg));
        });
        placeCaretInside(cell, true);
      }
    });

    nb.addEventListener('focusout', (e) => {
      const cell = e.target?.closest ? e.target.closest('.wn-tbl th, .wn-tbl td') : null;
      if (!cell) return;
      cell.classList.remove('is-editing');
      const clone = cell.cloneNode(true);
      clone.querySelectorAll('br').forEach((br) => br.replaceWith('\n'));
      const md = escapeTableCellMd(clone.textContent);
      renderTableCellContent(cell, md);
      persist();
    });

    nb.addEventListener('compositionstart', () => {
      if (allSel.isActive()) allSel.clearAllContent(clearAllNoteCtx);
      isComposing = true;
      awaitCompositionTrailingInput = false;
    });
    nb.addEventListener('compositionend', (e) => {
      isComposing = false;
      awaitCompositionTrailingInput = true;
      const cell = e.target?.closest ? e.target.closest('.wn-tbl th, .wn-tbl td') : null;
      if (cell) {
        cell.dataset.md = readTableCellMd(cell);
        persist();
        return;
      }
      handleBlockAndInlineTriggers(null);
      persist();
    });

    nb.addEventListener('input', (e) => {
      allSel.clear();
      if (isComposing) return;
      const isTrailingCompositionInput = e?.inputType === 'insertCompositionText' ||
        e?.inputType === 'insertFromComposition';
      if (awaitCompositionTrailingInput && isTrailingCompositionInput) {
        awaitCompositionTrailingInput = false;
        persist();
        if (findApi) findApi.refresh();
        return;
      }
      awaitCompositionTrailingInput = false;
      cleanupZombieTokens(nb);
      const cell = e.target?.closest ? e.target.closest('.wn-tbl th, .wn-tbl td') : null;
      if (cell) {
        cell.dataset.md = readTableCellMd(cell);
        const data = e?.data || '';
        const isWordBoundary = /[\s.,!?;:，。！？；：、]/.test(data);
        persist(isWordBoundary);
        return;
      }
      handleBlockAndInlineTriggers(e);
      if (findApi) findApi.refresh();
      const data = e?.data || '';
      const isWordBoundary = /[\s.,!?;:，。！？；：、]/.test(data);
      persist(isWordBoundary);
    });

    nb.addEventListener('change', (e) => {
      if (e.target && e.target.classList.contains('wn-todo-cb')) {
        const cb = e.target;
        const line = cb.closest('.wn-line');
        if (cb.checked) {
          cb.setAttribute('checked', 'checked');
          if (line) line.setAttribute('data-checked', 'true');
        } else {
          cb.removeAttribute('checked');
          if (line) line.setAttribute('data-checked', 'false');
        }
        persist(true);
      }
    });

    nb.addEventListener('keydown', (e) => {
      const hostPrevented = e.defaultPrevented;
      if (e.key !== 'Escape') e.stopPropagation();
      isPointerDragging = false;
      if (isImeEvent(e)) return;
      cleanupZombieTokens(nb);
      const mod = e.ctrlKey || e.metaKey;
      const kLow = normalizeShortcutKey(e);
      if (allSel.isActive()) {
        if (mod && !e.altKey && !e.shiftKey && kLow === 'a') { e.preventDefault(); e.stopPropagation(); selectAllEditorContents(); return; }
        if (mod && !e.altKey && !e.shiftKey && (kLow === 'c' || kLow === 'x')) {
          const curSel = getShadowSelection();
          const hasNativeRange = !hostPrevented && !!(curSel && curSel.rangeCount > 0 && !curSel.isCollapsed && nb.contains(curSel.getRangeAt(0).commonAncestorContainer));
          if (hasNativeRange) return;
          e.preventDefault(); e.stopPropagation();
          if (kLow === 'c') { st.lastShadowCopySeq += 1; noteEl._wnCopySelection(); }
          else { st.lastShadowCutSeq += 1; noteEl._wnCutSelection(); }
          return;
        }
        if (!mod && !e.altKey && !e.isComposing && (e.key === 'Backspace' || e.key === 'Delete' || e.key === 'Enter')) { e.preventDefault(); allSel.clearAllContent(clearAllNoteCtx); return; }
        if (!mod && !e.altKey && !e.isComposing && e.key.length === 1) allSel.clearAllContent(clearAllNoteCtx);
        else if (e.key === 'Escape' || e.key === 'Tab' || e.key.startsWith('Arrow') || e.key === 'Home' || e.key === 'End' || e.key === 'PageUp' || e.key === 'PageDown') allSel.clear();
      }

      if (consumePendingCloseChar(e, mod)) return;

      // 0. Per-Note Independent Undo / Redo (Ctrl+Z / Ctrl+Y / Cmd+Shift+Z)
      if (mod && !e.altKey && kLow === 'z') {
        e.preventDefault();
        e.stopPropagation();
        if (e.shiftKey) redoNote();
        else undoNote();
        return;
      }
      if (mod && !e.altKey && kLow === 'y') {
        e.preventDefault();
        e.stopPropagation();
        redoNote();
        return;
      }

      if (handleAtomicBlockKeydown(e, {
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
      })) return;

      if (hostPrevented && mod && !e.altKey && !e.shiftKey && (kLow === 'c' || kLow === 'x')
        && !(e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA'))) {
        if (kLow === 'x') { st.lastShadowCutSeq += 1; noteEl._wnCutSelection(); }
        else { st.lastShadowCopySeq += 1; noteEl._wnCopySelection(); }
        return;
      }

      let sel = getShadowSelection();
      let range = sel && sel.rangeCount > 0 ? sel.getRangeAt(0) : null;
      if (!range && (e.key === 'Backspace' || e.key === 'Delete') && !e.isComposing && nb.children.length > 0) {
        const lastIdx = getLastCaretLineIdx();
        const recIdx = Math.max(0, Math.min(lastIdx >= 0 ? lastIdx : nb.children.length - 1, nb.children.length - 1));
        const recLine = nb.children[recIdx];
        if (recLine && !isAtomicBlock(recLine)) {
          const recTarget = recLine.getAttribute('data-block') === 'todo' ? (recLine.querySelector('.wn-todo-text') || recLine) : recLine;
          placeCaretInside(recTarget, e.key === 'Backspace');
          sel = getShadowSelection();
          range = sel && sel.rangeCount > 0 ? sel.getRangeAt(0) : null;
        }
      }

      const tokenRes = handleShortcutsAndTokenKeydown(e, { mod, kLow, sel, range });
      if (tokenRes.handled) return;
      sel = tokenRes.sel;
      range = tokenRes.range;
      const activeTok = tokenRes.activeTok;

      const line = getLineOfNode(nb, range.startContainer);
      if (!line || e.isComposing) return;
      const blk = line.getAttribute('data-block') || 'p';

      if (handleLineNavigationKeydown(e, {
        nb,
        sel,
        range,
        line,
        blk,
        clearAtomicSelections,
        syncLastCaretFromSelection,
        persist,
      })) return;

      if (handleCollapsedDeleteKeydown(e, { sel, range, line, blk, activeTok })) return;

      if (handleEnterKeydown(e, {
        nb,
        range,
        line,
        blk,
        activeTok,
        pushHistory,
        persist,
        ensureTrailingEditableLine,
        wireCodeBlockCallbacks,
        focusTableCell,
        recordCaretLine,
      })) return;

      if (hostPrevented && !e.isComposing && (e.key === 'Backspace' || e.key === 'Delete')) {
        e.preventDefault();
        runNativeOrManualDelete(e.key === 'Backspace', range);
      }
    });

    nb.addEventListener('paste', (e) => {
      e.stopPropagation();
      const target = e.target;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        if (e.defaultPrevented && !target.readOnly && !target.disabled) {
          const plain = e.clipboardData?.getData('text/plain') || '';
          if (plain) insertPlainTextIntoControl(target, plain);
        }
        return;
      }
      const dt = e.clipboardData;
      if (!dt) return;
      const items = Array.from(dt.items || []);
      const imgItem = items.find((it) => it.type && it.type.startsWith('image/'));
      const imageFile = imgItem ? imgItem.getAsFile() : null;
      const rawHtml = dt.getData('text/html') || '';
      const rawText = dt.getData('text/plain') || '';
      const activeCell = e.target?.closest ? e.target.closest('.wn-tbl th, .wn-tbl td') : null;
      const handled = applyPastePayloadToEditor(
        { plain: rawText, html: rawHtml, imageFile },
        { plainOnly: false, targetCell: activeCell },
      );
      if (handled) e.preventDefault();
    });

    noteEl._wnPasteFromClipboard = async ({ plainOnly = false, targetRange = null, targetCell = null, targetLine = null } = {}) => {
      const payload = await readRawClipboardPayload();
      if (!payload.plain && !payload.html && !payload.imageFile) {
        showToast(t('editor.clipboardEmpty'));
        return false;
      }
      return applyPastePayloadToEditor(payload, { plainOnly, targetRange, targetCell, targetLine });
    };

    nb.addEventListener('blur', () => {
      isComposing = false;
      isPointerDragging = false;
      syncLastCaretFromSelection();
      setTimeout(() => {
        const menu = st.shadow?.querySelector('#wn-ctx-menu');
        if (menu && !menu.classList.contains('hidden')) return;
        if (st.shadow?.activeElement === nb || nb.contains(st.shadow?.activeElement)) return;
        allSel.clear();
        deactivateInactiveLines(nb);
        nb.querySelectorAll('.wn-lp-token.is-src').forEach(collapseTokenEl);
        if (serializeEditorToMarkdown(nb) !== (note.content || '')) {
          persist();
        }
      }, 60);
    });

    nb.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      e.stopPropagation();
      st.activeNoteId = note.id;
      const sel = getShadowSelection();
      const savedRange = (sel && sel.rangeCount > 0) ? sel.getRangeAt(0).cloneRange() : null;
      const clickedTblBlock = e.target?.closest ? e.target.closest('.wn-table-block') : null;
      const cellEl = (e.target?.closest ? e.target.closest('.wn-tbl th, .wn-tbl td') : null)
        || (clickedTblBlock ? clickedTblBlock.querySelector('th, td') : null);
      const codeInput = e.target?.closest ? e.target.closest('.wn-code-input, .wn-code-lang') : null;
      const lineEl = e.target?.closest ? e.target.closest('.wn-line') : (savedRange ? getLineOfNode(nb, savedRange.startContainer) : null);
      openRichContextMenu(e.clientX, e.clientY, {
        nb,
        savedRange,
        persist,
        pushHistory,
        noteEl,
        note,
        cellEl,
        codeInput,
        lineEl,
        focusTableCell,
        ensureTrailingEditableLine,
        recordCaretLine,
        copyTableBlockToClipboard,
        selectWholeTableBlock,
        cutWholeTableBlock,
        moveAtomicBlockVertically,
        wireCodeBlockCallbacks,
      });
    });

    noteEl._wnAppendMarkdown = createAppendMarkdownHandler({
      nb,
      pushHistory,
      persist,
      ensureTrailingEditableLine,
      recordCaretLine,
      buildRangeAtCaretPos,
      getLastCaretLineIdx,
      getLastCaretPos,
      setLastCaret,
    });

    noteEl._wnDestroy = () => {
      editorAbort.abort();
      caretHistory.dispose();
      if (wrapRo) {
        try { wrapRo.disconnect(); } catch (_) {}
        wrapRo = null;
      }
      nb.querySelectorAll('.wn-table-block').forEach((tbl) => {
        try { tbl._wnTblRO?.disconnect?.(); } catch (_) {}
        tbl._wnTblRO = null;
      });
    };

    noteEl._wnReloadContent = (md) => {
      if (serializeEditorToMarkdown(nb) !== (md || '')) populateFromMarkdown(md || '');
    };
    populateFromMarkdown(note.content || '');
  }

  return { mountStandardMarkdownEditor };
}
