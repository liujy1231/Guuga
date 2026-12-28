// Standard Markdown live-preview editor mounter (IME, undo/redo, tables, codeblocks, paste, find/replace).
import { ICONS } from '../icons.js';
import { t } from '../state.js';
import {
  escapeHtml, escapeTableCellMd, isTableSeparatorLine, splitTableRow,
  parseTableAlign, convertTsvToGfmTable, parseImageRowLine,
  normalizeAiMarkdown, looksLikeRawMarkdownSource, cleanDomMarkdownOutput,
  parseTimestampSec, isTableOversized,
} from '../parsers.js';
import {
  convertEmbeddedTsvToGfmTables, matchFenceOpen, isFenceClose,
} from '../../shared/table-core.mjs';
import {
  TOKEN_SPEC, INLINE_TOKEN_RE, renderLatexToHtml, detectTokenKind,
  createRenderedToken, syncMathBlockLivePreview, createActiveEditableToken,
  expandTokenEl, collapseTokenEl, renderInlineTextToNodes,
} from './inline-tokens.js';
import { createCodeBlockElement, renumberOrderedLists } from './code-blocks.js';
import {
  createImageItemElement, syncImageBlockLayout, createImageRowBlock,
  serializeImageItemMarkdown,
} from './images.js';
import {
  storeImageDataUrl, resolveAssetToDataUrl, isAssetUri,
} from '../asset-client.js';
import {
  notifyOversizedTable, parseHtmlTablesToMarkdown,
  renderTableCellContent, getTableAlignsArray, readTableCellMd, createTableBlockElement,
  syncTableHandles, showTableTooltip, hideTableTooltip,
  showTableDropLine, hideTableDropLine, clearTableSelectionHighlights,
  serializeTableBlockToMarkdown, serializeTableBlockToHtml,
} from './tables.js';
import {
  isAtomicBlock, createBlockElementsFromMarkdown, createLineElement,
  serializeInlineNodes, serializeLineToMarkdown, serializeEditorToMarkdown,
  getLineOfNode, placeCaretInside, exitActiveToken, exitActiveTokenLeft,
  normalizeAdjacentTextNodes, tryJumpOverClosingPair, unwrapInlineToken,
  syncBlockSourcePrefix,
} from './blocks.js';
import {
  applyBlockPrefixEdit, deactivateInactiveLines, getFirstEditableContentNode,
  getLineText, handleInlineDelimiterEdit, parseListShortcut,
  selectionTouchesUneditableOrMultiLine,
  syncOrApplyBlockPrefix,
} from './source-markers.js';
import {
  serializeSelectionToMarkdown as serializeEditorSelectionToMarkdown,
  deleteNonCollapsedSelectionSafely as deleteEditorSelectionSafely,
} from './selection-ops.js';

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
    resize,
    saveNote,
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
  const isImeEvent = (e) => !!(isComposing || e?.isComposing || e?.keyCode === 229 || e?.key === 'Process');

  const selectAllEditorContents = () => {
    clearAtomicSelections();
    nb.querySelectorAll('.wn-lp-token.is-src').forEach(collapseTokenEl);
    nb.querySelectorAll('.wn-line.is-active').forEach((l) => {
      l.classList.remove('is-active');
      syncBlockSourcePrefix(l, false);
    });
    nb.focus({ preventScroll: true });
    const sAll = getShadowSelection();
    if (sAll) {
      const rAll = document.createRange();
      rAll.selectNodeContents(nb);
      sAll.removeAllRanges();
      sAll.addRange(rAll);
    }
  };

  const wireCodeBlockCallbacks = (codeEl) => {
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
  };

  const wireAllCodeBlocks = () => {
    nb.querySelectorAll('.wn-code-block[data-block="code"]').forEach(wireCodeBlockCallbacks);
  };
  let isPointerDragging = false;
  let syncLock = false;

  // ── Per-Note Independent Undo/Redo Stack (immune to contenteditable DOM rebuilds) ──
  let pendingCloseChars = null;
  let lastHistCommitTs = 0;

  function captureCaretPosition() {
    const sel = getShadowSelection();
    if (!sel || sel.rangeCount === 0) {
      return { lineIdx: Math.max(0, lastCaretLineIdx), offset: 0, atEnd: true };
    }
    const range = sel.getRangeAt(0);
    const line = getLineOfNode(nb, range.startContainer);
    if (!line) return { lineIdx: Math.max(0, lastCaretLineIdx), offset: 0, atEnd: true };
    const lineIdx = Array.prototype.indexOf.call(nb.children, line);
    const root = line.getAttribute('data-block') === 'todo' ? (line.querySelector('.wn-todo-text') || line) : line;
    try {
      const sourcePrefix = line.querySelector(':scope > .wn-block-prefix');
      if (sourcePrefix?.contains(range.startContainer)) {
        return { lineIdx: Math.max(0, lineIdx), offset: 0, atEnd: false };
      }
      const pre = document.createRange();
      pre.selectNodeContents(root);
      if (sourcePrefix && root === line) pre.setStartAfter(sourcePrefix);
      pre.setEnd(range.startContainer, range.startOffset);
      const offset = pre.toString().replace(/\u200B/g, '').length;
      return { lineIdx: Math.max(0, lineIdx), offset, atEnd: false };
    } catch (_) {
      return { lineIdx: Math.max(0, lineIdx), offset: 0, atEnd: true };
    }
  }

  function restoreCaretPosition(caret) {
    if (!nb.children.length) return;
    const idx = Math.max(0, Math.min(caret?.lineIdx ?? (nb.children.length - 1), nb.children.length - 1));
    const line = nb.children[idx];
    if (!line || isAtomicBlock(line)) {
      const fallback = nb.lastElementChild;
      if (fallback && !isAtomicBlock(fallback)) placeCaretInside(fallback, true);
      return;
    }
    deactivateInactiveLines(nb, line);
    line.classList.add('is-active');
    recordCaretLine(line);
    const root = line.getAttribute('data-block') === 'todo' ? (line.querySelector('.wn-todo-text') || line) : line;
    const sourcePrefix = line.querySelector(':scope > .wn-block-prefix');
    if (!caret || caret.atEnd) {
      placeCaretInside(root, true);
      return;
    }
    const sel = getShadowSelection();
    if (!sel) return;
    const target = Math.max(0, caret.offset || 0);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    let acc = 0;
    let node;
    while ((node = walker.nextNode())) {
      if (node.parentElement?.closest?.('.wn-block-prefix')) continue;
      const txt = node.textContent || '';
      let cleanLen = 0;
      for (let i = 0; i < txt.length; i++) {
        if (txt[i] !== '\u200B') cleanLen++;
      }
      if (acc + cleanLen >= target) {
        let need = target - acc;
        let domOff = 0;
        while (domOff < txt.length && need > 0) {
          if (txt[domOff] !== '\u200B') need--;
          domOff++;
        }
        const r = document.createRange();
        r.setStart(node, domOff);
        r.collapse(true);
        sel.removeAllRanges();
        sel.addRange(r);
        return;
      }
      acc += cleanLen;
    }
    if (sourcePrefix && root === line && target === 0) {
      const r = document.createRange();
      r.setStartAfter(sourcePrefix);
      r.collapse(true);
      sel.removeAllRanges();
      sel.addRange(r);
      return;
    }
    placeCaretInside(root, true);
  }

  const historyUndo = [{ md: note.content || '', caret: { lineIdx: 0, offset: 0, atEnd: true } }];
  const historyRedo = [];
  let histTimer = null;
  let lastCaretLineIdx = -1;
  let lastCaretPos = null;

  function recordCaretLine(lineEl, opts = null) {
    if (!lineEl || lineEl.parentNode !== nb) return;
    const idx = Array.prototype.indexOf.call(nb.children, lineEl);
    if (idx < 0) return;
    deactivateInactiveLines(nb, lineEl);
    lineEl.classList.add('is-active');
    lastCaretLineIdx = idx;
    syncBlockSourcePrefix(lineEl, true);
    if (opts && typeof opts.offset === 'number') {
      lastCaretPos = { lineIdx: idx, offset: Math.max(0, opts.offset), atEnd: !!opts.atEnd };
    } else {
      lastCaretPos = { lineIdx: idx, offset: 0, atEnd: opts ? !!opts.atEnd : true };
    }
  }

  function syncLastCaretFromSelection() {
    const sel = getShadowSelection();
    if (!sel || sel.rangeCount === 0) return false;
    const range = sel.getRangeAt(0);
    if (!nb.contains(range.startContainer) && nb !== range.startContainer) return false;
    const line = getLineOfNode(nb, range.startContainer);
    if (!line || line.parentNode !== nb) return false;
    const lineIdx = Array.prototype.indexOf.call(nb.children, line);
    if (lineIdx < 0) return false;
    lastCaretLineIdx = lineIdx;
    if (isAtomicBlock(line)) {
      lastCaretPos = { lineIdx, offset: 0, atEnd: true };
      return true;
    }
    const root = line.getAttribute('data-block') === 'todo' ? (line.querySelector('.wn-todo-text') || line) : line;
    try {
      const sourcePrefix = root === line ? line.querySelector(':scope > .wn-block-prefix') : null;
      if (sourcePrefix?.contains(range.startContainer)) {
        lastCaretPos = { lineIdx, offset: 0, atEnd: false };
        return true;
      }
      const pre = document.createRange();
      pre.selectNodeContents(root);
      if (sourcePrefix) pre.setStartAfter(sourcePrefix);
      pre.setEnd(range.startContainer, range.startOffset);
      const offset = pre.toString().replace(/\u200B/g, '').length;
      const totalLen = (root.textContent || '').replace(/\u200B/g, '').length - (sourcePrefix?.textContent.length || 0);
      lastCaretPos = { lineIdx, offset, atEnd: offset >= totalLen };
      return true;
    } catch (_) {
      lastCaretPos = { lineIdx, offset: 0, atEnd: true };
      return true;
    }
  }

  function buildRangeAtCaretPos(lineEl, caretPos) {
    const root = lineEl.getAttribute('data-block') === 'todo' ? (lineEl.querySelector('.wn-todo-text') || lineEl) : lineEl;
    const sourcePrefix = root === lineEl ? lineEl.querySelector(':scope > .wn-block-prefix') : null;
    const r = document.createRange();
    if (!caretPos || caretPos.atEnd) {
      r.selectNodeContents(root);
      r.collapse(false);
      return { range: r, root };
    }
    const target = Math.max(0, caretPos.offset || 0);
    if (target === 0) {
      if (sourcePrefix) r.setStartAfter(sourcePrefix);
      else {
        r.selectNodeContents(root);
        r.collapse(true);
      }
      return { range: r, root };
    }
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    let acc = 0;
    let node;
    while ((node = walker.nextNode())) {
      if (node.parentElement?.closest?.('.wn-block-prefix')) continue;
      const txt = node.textContent || '';
      let cleanLen = 0;
      for (let i = 0; i < txt.length; i++) {
        if (txt[i] !== '\u200B') cleanLen++;
      }
      if (acc + cleanLen >= target) {
        const collapsedTok = node.parentElement?.closest?.('.wn-lp-token:not(.is-src)');
        if (collapsedTok && root.contains(collapsedTok)) {
          if (target <= acc) r.setStartBefore(collapsedTok);
          else r.setStartAfter(collapsedTok);
          r.collapse(true);
          return { range: r, root };
        }
        let need = target - acc;
        let domOff = 0;
        while (domOff < txt.length && need > 0) {
          if (txt[domOff] !== '\u200B') need--;
          domOff++;
        }
        r.setStart(node, domOff);
        r.collapse(true);
        return { range: r, root };
      }
      acc += cleanLen;
    }
    r.selectNodeContents(root);
    r.collapse(false);
    return { range: r, root };
  }

  function pushHistory(immediate = false) {
    const md = serializeEditorToMarkdown(nb);
    const caret = captureCaretPosition();
    const commit = () => {
      const top = historyUndo[historyUndo.length - 1];
      if (!top || top.md !== md) {
        historyUndo.push({ md, caret });
        if (historyUndo.length > 80) historyUndo.shift();
        historyRedo.length = 0;
        lastHistCommitTs = Date.now();
      }
    };
    if (immediate) {
      clearTimeout(histTimer);
      commit();
    } else {
      clearTimeout(histTimer);
      if (Date.now() - lastHistCommitTs > 700) commit();
      else histTimer = setTimeout(commit, 180);
    }
  }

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
    nb.querySelectorAll('.wn-img-item.is-selected, .wn-img-block.is-selected, .wn-table-block.is-selected, .wn-code-block.is-selected').forEach(b => b.classList.remove('is-selected'));
  }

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
    if (blockEl.getAttribute('data-block') === 'table') {
      requestAnimationFrame(() => syncTableHandles(blockEl));
    }
    if (keepActiveCell && keepActiveCell.isConnected) {
      recordCaretLine(blockEl);
      keepActiveCell.focus({ preventScroll: true });
    } else if (keepSelected) {
      selectWholeTableBlock(blockEl);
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

  function restoreFromMarkdown(entry) {
    const md = typeof entry === 'string' ? entry : (entry?.md || '');
    const caret = typeof entry === 'object' ? entry?.caret : null;
    nb.innerHTML = '';
    const blocks = md ? createBlockElementsFromMarkdown(md) : [createLineElement('')];
    if (blocks.length === 0) nb.appendChild(createLineElement(''));
    else blocks.forEach(el => nb.appendChild(el));
    ensureTrailingEditableLine();
    wireAllCodeBlocks();
    renumberOrderedLists(nb);
    note.content = md;
    saveNote(note);
    updateSidebarList();
    cleanupZombieTokens(nb);
    restoreCaretPosition(caret);
  }

  function undoNote() {
    clearTimeout(histTimer);
    const cur = serializeEditorToMarkdown(nb);
    const top = historyUndo[historyUndo.length - 1];
    if (!top || top.md !== cur) {
      historyUndo.push({ md: cur, caret: captureCaretPosition() });
    }
    if (historyUndo.length <= 1) return false;
    const popped = historyUndo.pop();
    historyRedo.push(popped);
    restoreFromMarkdown(historyUndo[historyUndo.length - 1]);
    return true;
  }

  function redoNote() {
    if (historyRedo.length === 0) return false;
    const next = historyRedo.pop();
    historyUndo.push(next);
    restoreFromMarkdown(next);
    return true;
  }

  function persist(immediateHist = false) {
    wireAllCodeBlocks();
    const md = serializeEditorToMarkdown(nb);
    note.content = md;
    saveNote(note);
    updateSidebarList();
    pushHistory(immediateHist);
  }

  function normalizeStandaloneImages(rawMd) {
    const lines = String(rawMd || '').split('\n');
    const out = [];
    let activeFence = null;
    let prevWasBlank = false;
    for (const line of lines) {
      if (activeFence) {
        out.push(line);
        if (isFenceClose(line, activeFence.char, activeFence.len)) {
          activeFence = null;
          prevWasBlank = false;
        }
        continue;
      }
      const open = matchFenceOpen(line);
      if (open) {
        activeFence = open;
        out.push(line);
        prevWasBlank = false;
        continue;
      }
      const trimmed = line.trim();
      if (!trimmed) {
        if (!prevWasBlank) out.push('');
        prevWasBlank = true;
        continue;
      }
      prevWasBlank = false;
      if (parseImageRowLine(trimmed) || !trimmed.includes('![')) {
        out.push(line);
        continue;
      }
      const splitLines = trimmed
        .replace(/(!\[[^\]]*\]\((?:https?:\/\/|data:image\/|blob:|wn-asset:\/\/)[^)\s]+\))/g, '\n$1\n')
        .split('\n');
      for (const s of splitLines) {
        if (!s) {
          if (!prevWasBlank) out.push('');
          prevWasBlank = true;
        } else {
          out.push(s);
          prevWasBlank = false;
        }
      }
    }
    while (out.length > 0 && out[0] === '') out.shift();
    while (out.length > 0 && out[out.length - 1] === '') out.pop();
    return out.join('\n');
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
    blocks.forEach(el => nb.appendChild(el));
    ensureTrailingEditableLine();
    wireAllCodeBlocks();
    renumberOrderedLists(nb);
  }

  function updateActiveLineAndTokens() {
    if (syncLock || isComposing || isPointerDragging) return;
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
      // 1. Active line tracking (controls # heading prefix visibility)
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

      // 2. Token expansion/collapse based on caret/selection intersection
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
        // Keep caret intact when already inside an expanded token body (prevents IME/middle-edit jump)
      });
    } finally {
      syncLock = false;
    }
  }

  function handleBlockAndInlineTriggers(inputEvent) {
    const sel = getShadowSelection();
    if (!sel || sel.rangeCount === 0 || !sel.isCollapsed) return;
    const range = sel.getRangeAt(0);
    const line = getLineOfNode(nb, range.startContainer);
    if (!line) return;

    // Ensure line is marked active
    deactivateInactiveLines(nb, line);
    line.classList.add('is-active');
    if (!syncLastCaretFromSelection()) recordCaretLine(line);

    const rangeNode = range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement;
    const eventTarget = inputEvent?.target;
    if (syncOrApplyBlockPrefix(line, eventTarget, rangeNode, syncBlockSourcePrefix)) return;

    // If inside an active inline token body, keep data-md synced (don't run outer triggers)
    const activeTok = eventTarget?.closest?.('.wn-lp-token.is-src') || rangeNode?.closest?.('.wn-lp-token.is-src');
    if (activeTok) {
      const kind = activeTok.getAttribute('data-kind');
      const spec = kind ? TOKEN_SPEC[kind] : null;
      const body = activeTok.querySelector('.wn-tok-body');
      if (spec && body) {
        if (handleInlineDelimiterEdit(activeTok, eventTarget, rangeNode, spec, { getShadowSelection, persist })) return;
        const inner = body.textContent.replace(/\u200B/g, '');
        // Chinese IME support: typing ￥ or $ inside empty $|$ upgrades to $$|$$
        if (kind === 'math' && (inner === '￥' || inner === '$')) {
          activeTok.setAttribute('data-kind', 'mathblk');
          activeTok.setAttribute('data-md', '$$$$');
          const dOpen = activeTok.querySelector('.wn-d-open');
          const dClose = activeTok.querySelector('.wn-d-close');
          if (dOpen) dOpen.textContent = '$$';
          if (dClose) dClose.textContent = '$$';
          body.textContent = '\u200B';
          syncMathBlockLivePreview(activeTok);
          placeCaretInside(body, true);
          return;
        }
        // Chinese IME support: typing trailing ￥ at end of non-empty math/mathblk closes & exits
        if ((kind === 'math' || kind === 'mathblk') && inner.length > 1 && inner.endsWith('￥') && !inner.endsWith('\\￥')) {
          const cleanInner = inner.slice(0, -1);
          body.textContent = cleanInner;
          activeTok.setAttribute('data-md', spec.open + cleanInner + spec.close);
          exitActiveToken(activeTok, nb, () => persist(true));
          return;
        }
        activeTok.setAttribute('data-md', spec.open + inner + spec.close);
        if (kind === 'mathblk') syncMathBlockLivePreview(activeTok);
      }
      return;
    }

    normalizeAdjacentTextNodes(line);
    const rNow = sel.getRangeAt(0);
    const node = rNow.startContainer;
    if (node.nodeType !== 3) return;
    const offset = rNow.startOffset;
    const textBefore = node.textContent.slice(0, offset).replace(/\u00A0/g, ' ').replace(/\u200B/g, '');

    // 1. Block-level Markdown triggers at editable content start (owning line may already be a list)
    const curBlock = line.getAttribute('data-block') || 'p';
    const atContentStart = node === getFirstEditableContentNode(line);
    if (curBlock === 'ul' && atContentStart) {
      const todoM = textBefore.match(/^\[([ xX]?)\] $/);
      if (todoM) {
        const rest = node.textContent.slice(offset);
        const checkedMark = (todoM[1] && todoM[1].toLowerCase() === 'x') ? 'x' : ' ';
        const todoEl = createLineElement(`- [${checkedMark}] ${rest}`);
        todoEl.classList.add('is-active');
        line.replaceWith(todoEl);
        recordCaretLine(todoEl, { offset: 0, atEnd: false });
        placeCaretInside(todoEl.querySelector('.wn-todo-text'), false);
        pushHistory(true);
        return;
      }
    }
    const listShortcut = atContentStart ? parseListShortcut(textBefore) : null;
    if (listShortcut && ['p', 'ul', 'ol'].includes(curBlock)) {
      const rest = node.textContent.slice(offset);
      const { block: targetBlock, num } = listShortcut;
      line.setAttribute('data-block', targetBlock);
      if (curBlock === 'p') {
        line.setAttribute('data-indent', '0');
        line.style.setProperty('--indent', '0');
      }
      if (targetBlock === 'ol') line.setAttribute('data-ol-num', num);
      else line.removeAttribute('data-ol-num');
      // The editable UI prefix must never survive as literal content after conversion.
      syncBlockSourcePrefix(line, false);
      const hasSiblingContent = Array.from(line.childNodes).some((child) => {
        if (child === node) return false;
        if (child.nodeType === 3) return child.textContent.replace(/\u200B/g, '').length > 0;
        return child.nodeType === 1 && child.tagName !== 'BR';
      });
      if (!rest && !hasSiblingContent) {
        line.innerHTML = '<br>';
        placeCaretInside(line, false);
      } else {
        node.textContent = rest;
        const nr = document.createRange();
        nr.setStart(node, 0);
        nr.collapse(true);
        sel.removeAllRanges();
        sel.addRange(nr);
      }
      recordCaretLine(line, { offset: 0, atEnd: false });
      pushHistory(true);
      return;
    }
    if (curBlock === 'p' && atContentStart) {
      const rest = node.textContent.slice(offset);
      let newBlock = null, olNum = null, todoChecked = ' ';
      const codeTrig = (textBefore.endsWith(' ') || textBefore.endsWith('\u3000'))
        ? matchFenceOpen(textBefore.slice(0, -1))
        : null;
      if (codeTrig) {
        const codeEl = createCodeBlockElement({ lang: codeTrig.lang, code: '', autoFocus: true });
        line.replaceWith(codeEl);
        wireCodeBlockCallbacks(codeEl);
        ensureTrailingEditableLine();
        pushHistory(true);
        persist(true);
        return;
      }
      const hTrig = textBefore.match(/^(#{1,6}) $/);
      if (hTrig) newBlock = `h${hTrig[1].length}`;
      else if (textBefore === '---') {
        const hrEl = createLineElement('---');
        const nextP = createLineElement('');
        line.replaceWith(hrEl);
        hrEl.after(nextP);
        placeCaretInside(nextP, false);
        pushHistory(true);
        return;
      }
      else if (/^> $/.test(textBefore)) newBlock = 'quote';
      else {
        const todoM = textBefore.match(/^(?:- )?\[([ xX]?)\] $/);
        if (todoM) {
          newBlock = 'todo';
          todoChecked = (todoM[1] && todoM[1].toLowerCase() === 'x') ? 'x' : ' ';
        }
      }

      if (newBlock) {
        if (newBlock === 'todo') {
          const todoEl = createLineElement(`- [${todoChecked}] ${rest}`);
          todoEl.classList.add('is-active');
          line.replaceWith(todoEl);
          placeCaretInside(todoEl.querySelector('.wn-todo-text'), false);
        } else {
          line.setAttribute('data-block', newBlock);
          if (newBlock === 'ul' || newBlock === 'ol') {
            line.setAttribute('data-indent', '0');
            line.style.setProperty('--indent', '0');
          }
          if (olNum) line.setAttribute('data-ol-num', olNum);
          if (/^h[1-6]$/.test(newBlock)) {
            if (!rest && line.childNodes.length === 1) {
              const bodyNode = document.createTextNode('\u200B');
              node.replaceWith(bodyNode);
              line.appendChild(document.createElement('br'));
              syncBlockSourcePrefix(line, true);
              const nr = document.createRange();
              nr.setStart(bodyNode, 1);
              nr.collapse(true);
              sel.removeAllRanges();
              sel.addRange(nr);
            } else {
              node.textContent = rest;
              syncBlockSourcePrefix(line, true);
              const nr = document.createRange();
              nr.setStart(node, 0);
              nr.collapse(true);
              sel.removeAllRanges();
              sel.addRange(nr);
            }
          } else {
            node.textContent = rest;
            if (!rest && line.childNodes.length === 1) {
              line.innerHTML = '<br>';
              placeCaretInside(line, false);
            } else {
              const nr = document.createRange();
              nr.setStart(node, 0);
              nr.collapse(true);
              sel.removeAllRanges();
              sel.addRange(nr);
            }
          }
        }
        pushHistory(true);
        return;
      }
    }

    // 2. Inline Auto-Pairing triggers (ALL require trailing space to avoid colliding with literal symbols)
    const tail = node.textContent.slice(offset);
    const pairTriggers = [
      { pat: /\*\*[ \u3000]$/, kind: 'bold', len: 3 },
      { pat: /(?:\$\$|￥￥)[ \u3000]$/, kind: 'mathblk', len: 3 },
      { pat: /~~[ \u3000]$/, kind: 'strike', len: 3 },
      { pat: /==[ \u3000]$/, kind: 'highlight', len: 3 },
      { pat: /%%[ \u3000]$/, kind: 'comment', len: 3 },
      { pat: /`[ \u3000]$/, kind: 'code', len: 2 },
      { pat: /(?:^|[^$￥])[$￥][ \u3000]$/, kind: 'math', len: 2 },
      { pat: /(?:^|[^*])\*[ \u3000]$/, kind: 'italic', len: 2 },
    ];
    for (const trig of pairTriggers) {
      if (trig.pat.test(textBefore)) {
        const beforeSpace = textBefore.slice(0, textBefore.length - 1);
        const alreadyComplete = /(\*\*[^*\n]+\*\*|`[^`\n]+`|\$\$[^$\n]+\$\$|\$[^$\n]+\$|~~[^~\n]+~~|==[^=\n]+==)$/.test(beforeSpace);
        if (alreadyComplete) break;
        const headBefore = textBefore.slice(0, textBefore.length - trig.len);

        const tok = createActiveEditableToken(trig.kind, '');
        const frag = document.createDocumentFragment();
        if (headBefore) frag.appendChild(document.createTextNode(headBefore));
        frag.appendChild(tok);
        if (tail) frag.appendChild(document.createTextNode(tail));
        node.parentNode.replaceChild(frag, node);
        placeCaretInside(tok.querySelector('.wn-tok-body'), true);
        return;
      }
    }

    // 3. Complete inline markdown auto-render (e.g. **word**, *word*, `code`, $math$, [text](url))
    const re = /(\$\$[^$\n]+\$\$|\$[^$\n]+\$|\[[^\]\n]+\]\(https?:\/\/[^)\s]+\)|\*\*[^*\n]+\*\*|~~[^~\n]+~~|==[^=\n]+==|`[^`\n]+`|%%[^%\n]+%%|(?:^|[^*])\*[^*\n]+\*)$/;
    const m = textBefore.match(re);
    if (m) {
      let tokStr = m[1];
      let startIdx = textBefore.length - tokStr.length;
      if (tokStr.length > 1 && !'*$~=`%['.includes(tokStr[0])) {
        tokStr = tokStr.slice(1);
        startIdx += 1;
      }
      const head = node.textContent.slice(0, startIdx);
      const frag = document.createDocumentFragment();
      if (head) frag.appendChild(document.createTextNode(head));
      const tokEl = createRenderedToken(tokStr);
      frag.appendChild(tokEl);
      const exitNode = document.createTextNode('\u200B' + tail);
      frag.appendChild(exitNode);
      node.parentNode.replaceChild(frag, node);
      const nr = document.createRange();
      nr.setStart(exitNode, 1);
      nr.collapse(true);
      sel.removeAllRanges();
      sel.addRange(nr);
    }
  }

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
            c.toBlob(b => {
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
          })
        ]);
        showToast(t('editor.copyImg'));
        return;
      }
    } catch (_) {}
    try {
      await navigator.clipboard.writeText(md);
      showToast(t('editor.copyImgLink'));
    } catch (_) {
      showToast(t('editor.copyImgFail'));
    }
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
      } else {
        await navigator.clipboard.writeText(md);
      }
      if (!silent) showToast(t('editor.copyTable'));
    } catch (_) {
      try {
        await navigator.clipboard.writeText(md);
        if (!silent) showToast(t('editor.copyTableMd'));
      } catch (__) {
        showToast(t('editor.copyTableFail'));
      }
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

  const serializeSelectionToMarkdown = (range) => serializeEditorSelectionToMarkdown(nb, range);

  // Rich Markdown Copy & Cut (preserves headings, bold, formulas, lists, todos, tables, and images)
  nb.addEventListener('copy', (e) => {
    e.stopPropagation();
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    const activeCell = e.target?.closest ? e.target.closest('.wn-tbl th, .wn-tbl td') : null;
    const sel = getShadowSelection();
    const range = (sel && sel.rangeCount > 0 && !sel.isCollapsed && nb.contains(sel.getRangeAt(0).commonAncestorContainer))
      ? sel.getRangeAt(0)
      : null;

    if (activeCell && range && activeCell.contains(range.commonAncestorContainer)) {
      const txt = range.toString().replace(/\u200B/g, '');
      if (txt) {
        e.preventDefault();
        e.clipboardData?.setData('text/plain', txt);
      }
      return;
    }

    const selImg = nb.querySelector('.wn-img-item.is-selected') || nb.querySelector('.wn-img-block.is-selected');
    if (!range && selImg) {
      e.preventDefault();
      const targetItem = selImg.classList.contains('wn-img-item') ? selImg : (selImg.querySelector('.wn-img-item') || selImg);
      const md = targetItem.classList.contains('wn-img-item') ? serializeImageItemMarkdown(targetItem, true) : serializeLineToMarkdown(selImg);
      const src = targetItem.getAttribute('data-src') || '';
      if (e.clipboardData) {
        e.clipboardData.setData('text/plain', md);
        if (src) e.clipboardData.setData('text/html', `<img src="${src}">`);
      }
      copyImageBlockToClipboard(targetItem);
      return;
    }

    const selTbl = nb.querySelector('.wn-table-block.is-selected');
    if (!range && selTbl) {
      e.preventDefault();
      const md = serializeTableBlockToMarkdown(selTbl);
      const html = serializeTableBlockToHtml(selTbl);
      if (e.clipboardData) {
        e.clipboardData.setData('text/plain', md);
        e.clipboardData.setData('text/html', html);
      }
      copyTableBlockToClipboard(selTbl, { silent: true });
      showToast(t('editor.copyTable'));
      return;
    }

    if (range) {
      const md = serializeSelectionToMarkdown(range);
      if (md) {
        e.preventDefault();
        e.clipboardData?.setData('text/plain', md);
      }
    }
  });

  nb.addEventListener('cut', (e) => {
    e.stopPropagation();
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    const activeCell = e.target?.closest ? e.target.closest('.wn-tbl th, .wn-tbl td') : null;
    const sel = getShadowSelection();
    const range = (sel && sel.rangeCount > 0 && !sel.isCollapsed && nb.contains(sel.getRangeAt(0).commonAncestorContainer))
      ? sel.getRangeAt(0)
      : null;

    if (activeCell && range && activeCell.contains(range.commonAncestorContainer)) {
      const txt = range.toString().replace(/\u200B/g, '');
      if (txt) {
        e.preventDefault();
        pushHistory(true);
        e.clipboardData?.setData('text/plain', txt);
        range.deleteContents();
        if (!activeCell.textContent.replace(/\u200B/g, '')) activeCell.innerHTML = '<br>';
        activeCell.dataset.md = activeCell.textContent.replace(/\u200B/g, '').trim();
        persist(true);
      }
      return;
    }

    const selImg = nb.querySelector('.wn-img-item.is-selected') || nb.querySelector('.wn-img-block.is-selected');
    if (!range && selImg) {
      e.preventDefault();
      pushHistory(true);
      const targetItem = selImg.classList.contains('wn-img-item') ? selImg : (selImg.querySelector('.wn-img-item') || selImg);
      const parentBlock = targetItem.closest('.wn-img-block') || selImg;
      const md = targetItem.classList.contains('wn-img-item') ? serializeImageItemMarkdown(targetItem, true) : serializeLineToMarkdown(selImg);
      if (e.clipboardData) e.clipboardData.setData('text/plain', md);
      copyImageBlockToClipboard(targetItem);
      const nextFocus = parentBlock.nextElementSibling || parentBlock.previousElementSibling;
      if (targetItem.classList.contains('wn-img-item')) {
        targetItem.remove();
        syncImageBlockLayout(parentBlock);
      } else {
        selImg.remove();
      }
      if (!nb.firstElementChild) nb.appendChild(createLineElement(''));
      if (!parentBlock.isConnected && nextFocus && !isAtomicBlock(nextFocus)) placeCaretInside(nextFocus, false);
      persist(true);
      return;
    }

    const selTbl = nb.querySelector('.wn-table-block.is-selected');
    if (!range && selTbl) {
      e.preventDefault();
      pushHistory(true);
      const md = serializeTableBlockToMarkdown(selTbl);
      const html = serializeTableBlockToHtml(selTbl);
      if (e.clipboardData) {
        e.clipboardData.setData('text/plain', md);
        e.clipboardData.setData('text/html', html);
      }
      copyTableBlockToClipboard(selTbl, { silent: true });
      const nextFocus = selTbl.nextElementSibling || selTbl.previousElementSibling;
      selTbl.remove();
      const fallback = ensureTrailingEditableLine();
      const targetEl = (nextFocus && nextFocus.parentNode === nb && !isAtomicBlock(nextFocus)) ? nextFocus : fallback;
      if (targetEl && !isAtomicBlock(targetEl)) placeCaretInside(targetEl, false);
      persist(true);
      showToast(t('editor.cutTable'));
      return;
    }

    if (range) {
      const md = serializeSelectionToMarkdown(range);
      if (md) {
        e.preventDefault();
        e.clipboardData?.setData('text/plain', md);
        if (selectionTouchesUneditableOrMultiLine(nb, range)) {
          deleteNonCollapsedSelectionSafely(range);
        } else {
          pushHistory(true);
          range.deleteContents();
          ensureTrailingEditableLine();
          persist(true);
        }
      }
    }
  });

  // Clicking empty area below the last line (especially after an image/table) always creates/focuses a trailing editable line
  const nbWrap = nb.closest('.nb-wrap');
  let findApi = null;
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

  // ── Safe Non-Collapsed Selection Deletion & Zombie Token Cleanup ──
  function getMeaningfulBoundaryChild(root, fromEnd = false) {
    if (!root) return null;
    let cur = fromEnd ? root.lastChild : root.firstChild;
    while (cur) {
      if (cur.nodeType === 3) {
        if (cur.textContent.replace(/\u200B/g, '').length > 0) return cur;
      } else if (cur.nodeType === 1) {
        if (cur.tagName !== 'BR') return cur;
      }
      cur = fromEnd ? cur.previousSibling : cur.nextSibling;
    }
    return null;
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

  function runNativeOrManualDelete(isBackward, range) {
    const sel = getShadowSelection();
    const beforeHtml = nb.innerHTML;
    try {
      document.execCommand(isBackward ? 'delete' : 'forwardDelete');
    } catch (_) {}
    cleanupZombieTokens(nb);
    if (nb.innerHTML !== beforeHtml) return true;
    if (!range || !sel) return false;

    const curLine = getLineOfNode(nb, range.startContainer);
    if (!curLine || isAtomicBlock(curLine)) return false;

    if (!range.collapsed) {
      pushHistory(true);
      range.deleteContents();
      if (!getLineText(curLine) && !curLine.querySelector('img, .wn-lp-token')) {
        curLine.innerHTML = '<br>';
        placeCaretInside(curLine, false);
      }
      persist(true);
      return true;
    }

    if (range.startContainer.nodeType === 3) {
      const tn = range.startContainer;
      const txt = tn.textContent || '';
      const off = range.startOffset;
      if (isBackward && off > 0) {
        const delLen = (off >= 2 && txt.charCodeAt(off - 1) >= 0xDC00 && txt.charCodeAt(off - 1) <= 0xDFFF) ? 2 : 1;
        pushHistory(true);
        tn.textContent = txt.slice(0, off - delLen) + txt.slice(off);
        const nr = document.createRange();
        nr.setStart(tn, off - delLen);
        nr.collapse(true);
        sel.removeAllRanges();
        sel.addRange(nr);
        if (!getLineText(curLine) && !curLine.querySelector('img, .wn-lp-token')) {
          curLine.innerHTML = '<br>';
          placeCaretInside(curLine, false);
        } else {
          handleBlockAndInlineTriggers(null);
        }
        persist(true);
        return true;
      }
      if (!isBackward && off < txt.length) {
        const delLen = (off + 1 < txt.length && txt.charCodeAt(off) >= 0xD800 && txt.charCodeAt(off) <= 0xDBFF) ? 2 : 1;
        pushHistory(true);
        tn.textContent = txt.slice(0, off) + txt.slice(off + delLen);
        const nr = document.createRange();
        nr.setStart(tn, off);
        nr.collapse(true);
        sel.removeAllRanges();
        sel.addRange(nr);
        if (!getLineText(curLine) && !curLine.querySelector('img, .wn-lp-token')) {
          curLine.innerHTML = '<br>';
          placeCaretInside(curLine, false);
        } else {
          handleBlockAndInlineTriggers(null);
        }
        persist(true);
        return true;
      }
    }
    return false;
  }

  const deleteNonCollapsedSelectionSafely = (range, opts) => deleteEditorSelectionSafely(nb, range, {
    pushHistory,
    persist,
    getShadowSelection,
    ensureTrailingEditableLine,
    syncLastCaretFromSelection,
  }, opts);

  // ── In-Note Find & Batch Replace (Ctrl+F / Ctrl+H / Ctrl+D) ───────────────
  findApi = (() => {
    const bar = noteEl.querySelector('.wn-findbar');
    if (!bar) return null;
    const findInp = bar.querySelector('.wn-find-inp');
    const repRow = bar.querySelector('.wn-replace-row');
    const repInp = bar.querySelector('.wn-rep-inp');
    const countEl = bar.querySelector('.wn-find-count');
    const prevBtn = bar.querySelector('.wn-find-prev');
    const nextBtn = bar.querySelector('.wn-find-next');
    const toggleRepBtn = bar.querySelector('.wn-find-toggle-rep');
    const closeBtn = bar.querySelector('.wn-find-close');
    const repOneBtn = bar.querySelector('.wn-rep-one');
    const repAllBtn = bar.querySelector('.wn-rep-all');

    let hlLayer = nbWrap ? nbWrap.querySelector('.wn-find-highlights') : null;
    if (nbWrap && !hlLayer) {
      hlLayer = document.createElement('div');
      hlLayer.className = 'wn-find-highlights';
      hlLayer.setAttribute('aria-hidden', 'true');
      nbWrap.prepend(hlLayer);
    }

    let matches = [];
    let currentIdx = -1;
    let multiSelected = new Set();

    const clearHighlights = () => {
      if (hlLayer) hlLayer.innerHTML = '';
    };

    const collectMatches = (query) => {
      const out = [];
      if (!query) return out;
      const qLow = query.toLowerCase();
      const lines = Array.from(nb.children);
      for (const line of lines) {
        if (isAtomicBlock(line)) continue;
        const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT, null);
        let node;
        while ((node = walker.nextNode())) {
          const parent = node.parentElement;
          if (!parent) continue;
          if (parent.closest('.wn-d-open, .wn-d-close, .wn-block-prefix, .wn-mathblk-preview, .wn-math-inline, .wn-math-block, .wn-comment-pill, .wn-todo-cb')) continue;
          const txt = node.textContent || '';
          if (!txt || txt === '\u200B') continue;
          const low = txt.toLowerCase();
          let pos = 0;
          while (pos <= low.length - qLow.length) {
            const hit = low.indexOf(qLow, pos);
            if (hit === -1) break;
            const hitText = txt.slice(hit, hit + query.length);
            if (!hitText.includes('\u200B')) {
              out.push({ node, start: hit, end: hit + query.length, line, tok: parent.closest('.wn-lp-token') });
            }
            pos = hit + Math.max(1, query.length);
          }
        }
      }
      return out;
    };

    const redraw = () => {
      clearHighlights();
      if (!hlLayer || bar.classList.contains('hidden') || !matches.length || !nbWrap) return;
      const wrapRect = nbWrap.getBoundingClientRect();
      const sTop = nbWrap.scrollTop;
      const sLeft = nbWrap.scrollLeft;
      const frag = document.createDocumentFragment();
      matches.forEach((m, idx) => {
        if (!m.node.isConnected) return;
        try {
          const r = document.createRange();
          r.setStart(m.node, m.start);
          r.setEnd(m.node, m.end);
          const rects = r.getClientRects();
          for (const rc of rects) {
            if (rc.width <= 0 || rc.height <= 0) continue;
            const box = document.createElement('div');
            box.className = 'wn-find-hl';
            if (idx === currentIdx) box.classList.add('is-current');
            else if (multiSelected.has(idx)) box.classList.add('is-multi');
            box.style.top = `${rc.top - wrapRect.top + sTop}px`;
            box.style.left = `${rc.left - wrapRect.left + sLeft}px`;
            box.style.width = `${rc.width}px`;
            box.style.height = `${rc.height}px`;
            frag.appendChild(box);
          }
        } catch (_) {}
      });
      hlLayer.appendChild(frag);
    };

    const updateCountBadge = () => {
      if (!countEl) return;
      if (!findInp.value) {
        countEl.textContent = '0/0';
      } else if (multiSelected.size > 1) {
        countEl.textContent = t('editor.findSelectedCount', { selected: multiSelected.size, total: matches.length });
      } else {
        countEl.textContent = matches.length ? `${currentIdx + 1}/${matches.length}` : '0/0';
      }
      if (repOneBtn) {
        repOneBtn.textContent = multiSelected.size > 1 ? t('editor.findReplaceSelected', { count: multiSelected.size }) : t('editor.findReplaceOne');
      }
    };

    const scrollToMatch = (m) => {
      if (!m || !nbWrap || !m.node.isConnected) return;
      try {
        const r = document.createRange();
        r.setStart(m.node, m.start);
        r.setEnd(m.node, m.end);
        const rc = r.getBoundingClientRect();
        const wr = nbWrap.getBoundingClientRect();
        if (rc.top < wr.top + 16) nbWrap.scrollTop -= (wr.top - rc.top + 28);
        else if (rc.bottom > wr.bottom - 16) nbWrap.scrollTop += (rc.bottom - wr.bottom + 28);
      } catch (_) {}
    };

    const selectMatchInEditor = (m) => {
      if (!m || !m.node.isConnected) return;
      const sel = getShadowSelection();
      if (!sel) return;
      const r = document.createRange();
      r.setStart(m.node, m.start);
      r.setEnd(m.node, m.end);
      sel.removeAllRanges();
      sel.addRange(r);
    };

    const refresh = (keepSelection = false) => {
      const q = findInp.value || '';
      matches = collectMatches(q);
      if (!matches.length) {
        currentIdx = -1;
        multiSelected.clear();
      } else {
        if (!keepSelection || currentIdx < 0 || currentIdx >= matches.length) {
          currentIdx = 0;
          multiSelected.clear();
        }
      }
      updateCountBadge();
      redraw();
    };

    const syncTokenMdAfterEdit = (tok) => {
      if (!tok || !tok.isConnected) return;
      const kind = tok.getAttribute('data-kind');
      if (tok.classList.contains('is-src')) {
        const spec = kind ? TOKEN_SPEC[kind] : null;
        const body = tok.querySelector('.wn-tok-body');
        if (spec && body) {
          const inner = body.textContent.replace(/\u200B/g, '');
          if (!inner) { tok.remove(); return; }
          tok.setAttribute('data-md', spec.open + inner + spec.close);
          if (kind === 'mathblk') syncMathBlockLivePreview(tok);
        }
        return;
      }
      const txt = (tok.textContent || '').replace(/\u200B/g, '');
      if (!txt) { tok.remove(); return; }
      const spec = kind ? TOKEN_SPEC[kind] : null;
      if (spec) {
        tok.setAttribute('data-md', spec.open + txt + spec.close);
      } else if (kind === 'link') {
        const a = tok.querySelector('a');
        const href = a?.getAttribute('href') || '';
        if (href) tok.setAttribute('data-md', `[${txt}](${href})`);
      }
    };

    const replaceAtIndices = (indices, repText) => {
      if (!indices.length) return 0;
      pushHistory(true);
      const touchedTokens = new Set();
      const sorted = [...indices].sort((a, b) => b - a);
      let count = 0;
      for (const idx of sorted) {
        const m = matches[idx];
        if (!m || !m.node.isConnected) continue;
        const old = m.node.textContent || '';
        m.node.textContent = old.slice(0, m.start) + repText + old.slice(m.end);
        if (m.tok) touchedTokens.add(m.tok);
        count++;
      }
      touchedTokens.forEach(syncTokenMdAfterEdit);
      if (count > 0) persist(true);
      return count;
    };

    const open = ({ showReplace = false, prefill = '', focusFind = true } = {}) => {
      bar.classList.remove('hidden');
      if (showReplace) repRow.classList.remove('hidden');
      if (prefill) findInp.value = prefill;
      refresh(false);
      if (matches.length && currentIdx >= 0) scrollToMatch(matches[currentIdx]);
      if (focusFind) {
        findInp.focus();
        findInp.select();
      }
    };

    const close = () => {
      bar.classList.add('hidden');
      multiSelected.clear();
      clearHighlights();
      nb.focus({ preventScroll: true });
    };

    const step = (dir) => {
      if (!matches.length) return;
      multiSelected.clear();
      currentIdx = (currentIdx + dir + matches.length) % matches.length;
      updateCountBadge();
      redraw();
      scrollToMatch(matches[currentIdx]);
    };

    const handleCtrlD = () => {
      const sel = getShadowSelection();
      if (!sel || sel.rangeCount === 0) return false;
      const range = sel.getRangeAt(0);
      if (!nb.contains(range.startContainer)) return false;

      if (range.collapsed) {
        const sc = range.startContainer;
        if (sc.nodeType !== 3) return false;
        const txt = sc.textContent || '';
        const off = range.startOffset;
        let start = off;
        let end = off;
        const isWordCh = (c) => /[a-zA-Z0-9_\u4e00-\u9fff]/.test(c);
        while (start > 0 && isWordCh(txt[start - 1])) start--;
        while (end < txt.length && isWordCh(txt[end])) end++;
        if (start === end) return false;
        const nr = document.createRange();
        nr.setStart(sc, start);
        nr.setEnd(sc, end);
        sel.removeAllRanges();
        sel.addRange(nr);
        const word = nr.toString().replace(/\u200B/g, '');
        if (!word) return false;
        open({ showReplace: true, prefill: word, focusFind: false });
        const hitIdx = matches.findIndex(m => m.node === sc && m.start === start && m.end === end);
        currentIdx = hitIdx >= 0 ? hitIdx : 0;
        multiSelected = new Set(matches.length ? [currentIdx] : []);
        updateCountBadge();
        redraw();
        return true;
      }

      const selText = range.toString().replace(/\u200B/g, '').trim();
      if (!selText || selText.includes('\n')) return false;
      if (bar.classList.contains('hidden') || findInp.value !== selText) {
        open({ showReplace: true, prefill: selText, focusFind: false });
        const hitIdx = matches.findIndex(m => m.node === range.startContainer && m.start === range.startOffset);
        currentIdx = hitIdx >= 0 ? hitIdx : 0;
        multiSelected = new Set(matches.length ? [currentIdx] : []);
        updateCountBadge();
        redraw();
        return true;
      }

      if (!matches.length) return true;
      if (multiSelected.size === 0 && currentIdx >= 0) multiSelected.add(currentIdx);
      let nextIdx = -1;
      for (let stepOffset = 1; stepOffset <= matches.length; stepOffset++) {
        const cand = (Math.max(0, currentIdx) + stepOffset) % matches.length;
        if (!multiSelected.has(cand)) {
          nextIdx = cand;
          break;
        }
      }
      if (nextIdx >= 0) {
        currentIdx = nextIdx;
        multiSelected.add(nextIdx);
        selectMatchInEditor(matches[nextIdx]);
        scrollToMatch(matches[nextIdx]);
        updateCountBadge();
        redraw();
      } else {
        showToast(t('editor.findSelectAllToast', { count: multiSelected.size }));
      }
      return true;
    };

    bar.addEventListener('mousedown', (e) => { e.stopPropagation(); });
    findInp.addEventListener('input', () => refresh(false));
    findInp.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'Enter') { e.preventDefault(); step(e.shiftKey ? -1 : 1); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'h') {
        e.preventDefault();
        repRow.classList.remove('hidden');
        repInp.focus();
      }
    });
    repInp.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'Enter') { e.preventDefault(); repOneBtn.click(); }
    });
    prevBtn.addEventListener('click', () => step(-1));
    nextBtn.addEventListener('click', () => step(1));
    toggleRepBtn.addEventListener('click', () => {
      repRow.classList.toggle('hidden');
      if (!repRow.classList.contains('hidden')) repInp.focus();
    });
    closeBtn.addEventListener('click', close);
    repOneBtn.addEventListener('click', () => {
      if (!matches.length) return;
      const targets = multiSelected.size > 1
        ? Array.from(multiSelected)
        : (currentIdx >= 0 ? [currentIdx] : [0]);
      const replaced = replaceAtIndices(targets, repInp.value || '');
      multiSelected.clear();
      refresh(true);
      if (replaced > 1) showToast(t('editor.findReplacedCount', { count: replaced }));
    });
    repAllBtn.addEventListener('click', () => {
      if (!matches.length) return;
      const all = matches.map((_, i) => i);
      const replaced = replaceAtIndices(all, repInp.value || '');
      multiSelected.clear();
      refresh(false);
      if (replaced > 0) showToast(t('editor.findReplacedAllCount', { count: replaced }));
    });

    return {
      open,
      close,
      isOpen: () => !bar.classList.contains('hidden'),
      refresh: () => { if (!bar.classList.contains('hidden')) refresh(true); },
      redraw,
      handleCtrlD,
    };
  })();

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

  // Table Handle Click / Drag-Reorder + Atomic Image Block Resize & Drag-Reorder
  nb.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;

    // 0a. Whole-Table Corner Grip Handle (Click -> Select Whole Table / 2nd Click -> Quick Menu; Drag > 5px -> Vertical Block Reorder)
    const tblBlockHandle = e.target.closest ? e.target.closest('.wn-tbl-block-handle') : null;
    if (tblBlockHandle) {
      e.preventDefault();
      e.stopPropagation();
      hideTableTooltip();
      const tblBlock = tblBlockHandle.closest('.wn-table-block');
      const tableEl = tblBlock?.querySelector('table.wn-tbl');
      if (!tblBlock || !tableEl) return;

      const wasSelected = tblBlock.classList.contains('is-selected');
      const ctxPayload = {
        nb,
        persist,
        pushHistory,
        focusTableCell,
        ensureTrailingEditableLine,
        recordCaretLine,
        copyTableBlockToClipboard,
        selectWholeTableBlock,
        cutWholeTableBlock,
        moveAtomicBlockVertically,
      };
      const pid = e.pointerId;
      const startX = e.clientX;
      const startY = e.clientY;
      let dragging = false;
      let dropTarget = null;
      let dropPos = 'after';

      const clearTblBlockDropIndicators = () => {
        nb.querySelectorAll('.wn-drop-before, .wn-drop-after').forEach((el) => {
          el.classList.remove('wn-drop-before', 'wn-drop-after');
        });
      };

      const onMove = (me) => {
        if (me.pointerId !== pid) return;
        if (typeof me.buttons === 'number' && (me.buttons & 1) === 0) { onEnd(); return; }
        if (!dragging) {
          if (Math.hypot(me.clientX - startX, me.clientY - startY) < 5) return;
          dragging = true;
          closeRichContextMenu();
          selectWholeTableBlock(tblBlock);
          tblBlockHandle.classList.add('is-dragging');
          tblBlock.classList.add('is-dragging');
        }
        clearTblBlockDropIndicators();
        dropTarget = null;
        const lines = Array.from(nb.children).filter(c => c !== tblBlock);
        for (const ln of lines) {
          const r = ln.getBoundingClientRect();
          if (me.clientY <= r.bottom) {
            dropTarget = ln;
            dropPos = (me.clientY < r.top + r.height / 2) ? 'before' : 'after';
            ln.classList.add(dropPos === 'before' ? 'wn-drop-before' : 'wn-drop-after');
            break;
          }
        }
        if (!dropTarget && lines.length > 0) {
          dropTarget = lines[lines.length - 1];
          dropPos = 'after';
          dropTarget.classList.add('wn-drop-after');
        }
      };

      const onEnd = () => {
        window.removeEventListener('pointermove', onMove, true);
        window.removeEventListener('pointerup', onEnd, true);
        window.removeEventListener('pointercancel', onEnd, true);
        clearTblBlockDropIndicators();
        tblBlock.classList.remove('is-dragging');
        clearTableSelectionHighlights();
        if (dragging) {
          if (dropTarget && dropTarget.parentNode === nb && dropTarget !== tblBlock) {
            pushHistory(true);
            if (dropPos === 'before') dropTarget.before(tblBlock);
            else dropTarget.after(tblBlock);
            ensureTrailingEditableLine();
            selectWholeTableBlock(tblBlock);
            requestAnimationFrame(() => syncTableHandles(tblBlock));
            persist(true);
          } else {
            selectWholeTableBlock(tblBlock);
          }
        } else {
          selectWholeTableBlock(tblBlock);
          if (wasSelected) {
            const firstCell = tableEl.querySelector('th, td');
            if (firstCell) openTableHandleMenu('table', tblBlockHandle, firstCell, ctxPayload);
          }
        }
      };

      window.addEventListener('pointermove', onMove, true);
      window.addEventListener('pointerup', onEnd, true);
      window.addEventListener('pointercancel', onEnd, true);
      return;
    }

    // 0. Table Column / Row Grip Handle (Click -> Quick Menu; Drag > 5px -> Reorder)
    const tblColHandle = e.target.closest ? e.target.closest('.wn-tbl-col-handle') : null;
    const tblRowHandle = e.target.closest ? e.target.closest('.wn-tbl-row-handle') : null;
    if (tblColHandle || tblRowHandle) {
      e.preventDefault();
      e.stopPropagation();
      hideTableTooltip();
      const tblBlock = (tblColHandle || tblRowHandle).closest('.wn-table-block');
      const tableEl = tblBlock?.querySelector('table.wn-tbl');
      if (!tblBlock || !tableEl) return;

      const ctxPayload = {
        nb,
        persist,
        pushHistory,
        focusTableCell,
        ensureTrailingEditableLine,
        recordCaretLine,
        copyTableBlockToClipboard,
      };
      const pid = e.pointerId;
      const startX = e.clientX;
      const startY = e.clientY;
      let dragging = false;

      if (tblColHandle) {
        const srcCol = Number(tblColHandle.dataset.colIdx);
        const colCount = tableEl.querySelectorAll('thead tr th').length;
        let targetCol = srcCol;

        const onMove = (me) => {
          if (me.pointerId !== pid) return;
          if (typeof me.buttons === 'number' && (me.buttons & 1) === 0) { onEnd(); return; }
          if (!dragging) {
            if (Math.abs(me.clientX - startX) < 5) return;
            dragging = true;
            closeRichContextMenu();
            tblColHandle.classList.add('is-dragging');
            tableEl.querySelectorAll('tr').forEach((tr) => tr.children[srcCol]?.classList.add('wn-col-dragging'));
          }
          const ths = Array.from(tableEl.querySelectorAll('thead tr th'));
          const tblRect = tableEl.getBoundingClientRect();
          let ins = colCount - 1;
          let dropX = tblRect.right;
          for (let i = 0; i < ths.length; i++) {
            const r = ths[i].getBoundingClientRect();
            const mid = r.left + r.width / 2;
            if (me.clientX < mid) {
              ins = i > srcCol ? i - 1 : i;
              dropX = r.left;
              break;
            }
            if (i === ths.length - 1) {
              ins = colCount - 1;
              dropX = r.right;
            }
          }
          targetCol = Math.max(0, Math.min(colCount - 1, ins));
          showTableDropLine('vertical', dropX, tblRect.top, tblRect.height);
        };

        const onEnd = () => {
          window.removeEventListener('pointermove', onMove, true);
          window.removeEventListener('pointerup', onEnd, true);
          window.removeEventListener('pointercancel', onEnd, true);
          hideTableDropLine();
          clearTableSelectionHighlights();
          if (dragging) {
            if (targetCol !== srcCol) moveTableColTo(tblBlock, srcCol, targetCol, ctxPayload);
          } else {
            const thCell = tableEl.querySelectorAll('thead tr th')[srcCol];
            if (thCell) openTableHandleMenu('col', tblColHandle, thCell, ctxPayload);
          }
        };

        window.addEventListener('pointermove', onMove, true);
        window.addEventListener('pointerup', onEnd, true);
        window.addEventListener('pointercancel', onEnd, true);
        return;
      }

      if (tblRowHandle) {
        const rowType = tblRowHandle.dataset.rowType;
        const srcRow = Number(tblRowHandle.dataset.rowIdx);
        const bodyRows = Array.from(tableEl.querySelectorAll('tbody tr'));
        let targetRow = srcRow;

        const onMove = (me) => {
          if (me.pointerId !== pid || rowType !== 'body' || bodyRows.length < 2) return;
          if (typeof me.buttons === 'number' && (me.buttons & 1) === 0) { onEnd(); return; }
          if (!dragging) {
            if (Math.abs(me.clientY - startY) < 5) return;
            dragging = true;
            closeRichContextMenu();
            tblRowHandle.classList.add('is-dragging');
            bodyRows[srcRow]?.classList.add('wn-row-dragging');
          }
          const tbodyRect = tableEl.querySelector('tbody')?.getBoundingClientRect() || tableEl.getBoundingClientRect();
          let ins = bodyRows.length - 1;
          let dropY = tbodyRect.bottom;
          for (let i = 0; i < bodyRows.length; i++) {
            const r = bodyRows[i].getBoundingClientRect();
            const mid = r.top + r.height / 2;
            if (me.clientY < mid) {
              ins = i > srcRow ? i - 1 : i;
              dropY = r.top;
              break;
            }
            if (i === bodyRows.length - 1) {
              ins = bodyRows.length - 1;
              dropY = r.bottom;
            }
          }
          targetRow = Math.max(0, Math.min(bodyRows.length - 1, ins));
          showTableDropLine('horizontal', tbodyRect.left, dropY, tbodyRect.width);
        };

        const onEnd = () => {
          window.removeEventListener('pointermove', onMove, true);
          window.removeEventListener('pointerup', onEnd, true);
          window.removeEventListener('pointercancel', onEnd, true);
          hideTableDropLine();
          clearTableSelectionHighlights();
          if (dragging && rowType === 'body') {
            if (targetRow !== srcRow) moveTableRowTo(tblBlock, srcRow, targetRow, ctxPayload);
          } else {
            const rowTr = rowType === 'head' ? tableEl.querySelector('thead tr') : bodyRows[srcRow];
            const firstCell = rowTr?.querySelector('th, td');
            if (firstCell) openTableHandleMenu('row', tblRowHandle, firstCell, ctxPayload);
          }
        };

        window.addEventListener('pointermove', onMove, true);
        window.addEventListener('pointerup', onEnd, true);
        window.addEventListener('pointercancel', onEnd, true);
        return;
      }
    }

    // 1. Resize handle
    const handle = e.target.closest ? e.target.closest('.wn-img-resize') : null;
    if (handle) {
      e.preventDefault();
      e.stopPropagation();
      const imgItem = handle.closest('.wn-img-item') || handle.closest('.wn-img-block');
      const frame = imgItem?.querySelector('.wn-img-frame');
      if (!imgItem || !frame) return;

      clearAtomicSelections();
      imgItem.classList.add('is-selected');

      const startX = e.clientX;
      const startW = frame.getBoundingClientRect().width;
      const maxW = Math.max(120, nb.clientWidth - 16);
      const pid = e.pointerId;
      let active = true;
      try { handle.setPointerCapture(pid); } catch (_) {}

      const onMove = (me) => {
        if (!active || me.pointerId !== pid) return;
        if (typeof me.buttons === 'number' && (me.buttons & 1) === 0) { onEnd(); return; }
        const nw = Math.max(60, Math.min(maxW, Math.round(startW + (me.clientX - startX))));
        frame.style.width = `${nw}px`;
        imgItem.setAttribute('data-width', String(nw));
        if (imgItem.classList.contains('wn-img-item')) imgItem.style.flex = '0 0 auto';
      };
      const onEnd = () => {
        if (!active) return;
        active = false;
        try { if (handle.hasPointerCapture?.(pid)) handle.releasePointerCapture(pid); } catch (_) {}
        window.removeEventListener('pointermove', onMove, true);
        window.removeEventListener('pointerup', onEnd, true);
        window.removeEventListener('pointercancel', onEnd, true);
        persist(true);
      };
      window.addEventListener('pointermove', onMove, true);
      window.addEventListener('pointerup', onEnd, true);
      window.addEventListener('pointercancel', onEnd, true);
      return;
    }

    // 2. Drag image frame to reorder vertically OR dock side-by-side (carries paired timestamp!)
    if (e.target.closest && e.target.closest('.wn-img-btn')) return;
    const frame = e.target.closest ? e.target.closest('.wn-img-frame') : null;
    if (!frame) return;
    const imgItem = frame.closest('.wn-img-item') || frame.closest('.wn-img-block');
    const srcBlock = frame.closest('.wn-img-block');
    if (!imgItem || !srcBlock) return;

    const startX = e.clientX;
    const startY = e.clientY;
    const pid = e.pointerId;
    let dragging = false;
    let dropTarget = null;
    let dropTargetItem = null;
    let dropPos = 'after';

    const clearDropIndicators = () => {
      nb.querySelectorAll('.wn-drop-before, .wn-drop-after, .wn-drop-left, .wn-drop-right').forEach(el => {
        el.classList.remove('wn-drop-before', 'wn-drop-after', 'wn-drop-left', 'wn-drop-right');
      });
    };

    const onMove = (me) => {
      if (me.pointerId !== pid) return;
      if (typeof me.buttons === 'number' && (me.buttons & 1) === 0) { onEnd(); return; }
      if (!dragging) {
        if (Math.hypot(me.clientX - startX, me.clientY - startY) < 6) return;
        dragging = true;
        imgItem.classList.add('is-dragging');
      }
      clearDropIndicators();
      dropTarget = null;
      dropTargetItem = null;

      // Check horizontal side-by-side dock onto another image item
      const allItems = Array.from(nb.querySelectorAll('.wn-img-item')).filter(it => it !== imgItem);
      for (const candidate of allItems) {
        const candFrame = candidate.querySelector('.wn-img-frame') || candidate;
        const r = candFrame.getBoundingClientRect();
        if (me.clientY >= r.top + r.height * 0.14 && me.clientY <= r.bottom - r.height * 0.14 &&
            me.clientX >= r.left - 18 && me.clientX <= r.right + 18) {
          dropTargetItem = candidate;
          dropPos = (me.clientX < r.left + r.width / 2) ? 'left' : 'right';
          candidate.classList.add(dropPos === 'left' ? 'wn-drop-left' : 'wn-drop-right');
          return;
        }
      }

      // Otherwise vertical line reorder
      const srcSiblingsCount = srcBlock.querySelectorAll(':scope > .wn-img-item').length;
      const lines = Array.from(nb.children).filter(c => !(c === srcBlock && srcSiblingsCount <= 1));
      for (const ln of lines) {
        const r = ln.getBoundingClientRect();
        if (me.clientY <= r.bottom) {
          dropTarget = ln;
          dropPos = (me.clientY < r.top + r.height / 2) ? 'before' : 'after';
          ln.classList.add(dropPos === 'before' ? 'wn-drop-before' : 'wn-drop-after');
          break;
        }
      }
      if (!dropTarget && lines.length > 0) {
        dropTarget = lines[lines.length - 1];
        dropPos = 'after';
        dropTarget.classList.add('wn-drop-after');
      }
    };

    const onEnd = () => {
      window.removeEventListener('pointermove', onMove, true);
      window.removeEventListener('pointerup', onEnd, true);
      window.removeEventListener('pointercancel', onEnd, true);
      clearDropIndicators();
      if (dragging) {
        imgItem.classList.remove('is-dragging');
        if (dropTargetItem && dropTargetItem.isConnected) {
          const destBlock = dropTargetItem.closest('.wn-img-block');
          if (destBlock) {
            pushHistory(true);
            if (dropPos === 'left') dropTargetItem.before(imgItem);
            else dropTargetItem.after(imgItem);
            // Relax oversized fixed widths so side-by-side images fit cleanly together
            const halfMax = Math.max(120, Math.floor((nb.clientWidth - 24) * 0.55));
            destBlock.querySelectorAll(':scope > .wn-img-item').forEach((it) => {
              const wAttr = Number(it.getAttribute('data-width') || 0);
              if (wAttr > halfMax) {
                it.removeAttribute('data-width');
                it.style.flex = '';
                const fr = it.querySelector('.wn-img-frame');
                if (fr) fr.style.width = '';
              }
            });
            syncImageBlockLayout(destBlock);
            if (srcBlock !== destBlock) syncImageBlockLayout(srcBlock);
            ensureTrailingEditableLine();
            persist(true);
          }
        } else if (dropTarget && dropTarget.parentNode === nb) {
          pushHistory(true);
          const remaining = srcBlock.querySelectorAll(':scope > .wn-img-item').length;
          let movingEl = srcBlock;
          if (remaining > 1 && imgItem.classList.contains('wn-img-item')) {
            const newRow = document.createElement('div');
            newRow.className = 'wn-line wn-img-block';
            newRow.setAttribute('data-block', 'image');
            newRow.setAttribute('contenteditable', 'false');
            newRow.setAttribute('tabindex', '-1');
            newRow.appendChild(imgItem);
            syncImageBlockLayout(newRow);
            syncImageBlockLayout(srcBlock);
            movingEl = newRow;
          }
          if (movingEl !== dropTarget) {
            if (dropPos === 'before') dropTarget.before(movingEl);
            else dropTarget.after(movingEl);
          }
          ensureTrailingEditableLine();
          persist(true);
        }
      }
    };

    window.addEventListener('pointermove', onMove, true);
    window.addEventListener('pointerup', onEnd, true);
    window.addEventListener('pointercancel', onEnd, true);
  });

  nb.addEventListener('mousedown', (e) => {
    isComposing = false;
    // Do not steal focus / interrupt pointer tracking when dragging image resize handle
    if (e.target.closest && e.target.closest('.wn-img-resize')) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }

    // Clicking the live preview below an active $$...$$ block keeps caret in its source editor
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
        // Clicked blank space to the right of the image -> place caret right after image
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
    nb.querySelectorAll('.wn-img-block.is-selected, .wn-table-block.is-selected').forEach(b => b.classList.remove('is-selected'));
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
    clone.querySelectorAll('br').forEach(br => br.replaceWith('\n'));
    const md = escapeTableCellMd(clone.textContent);
    renderTableCellContent(cell, md);
    persist();
  });

  nb.addEventListener('compositionstart', () => {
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
    if (isComposing) {
      // Some IMEs report the final composition input before compositionend with isComposing=false.
      // It still belongs to the composition session: the compositionend listener owns state reset
      // and applies deferred structural triggers once.
      return;
    }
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
    if (isImeEvent(e)) {
      return;
    }
    cleanupZombieTokens(nb);
    const mod = e.ctrlKey || e.metaKey;
    const kLow = e.key.toLowerCase();

    // Swallow remaining closing delimiter char(s) right after auto-exiting a multi-char token (e.g. **bold**)
    if (pendingCloseChars && !e.isComposing) {
      const matchesPending = e.key === pendingCloseChars.ch || (pendingCloseChars.ch === '$' && e.key === '￥');
      if (!mod && !e.altKey && (Date.now() - pendingCloseChars.ts < 800) && matchesPending && pendingCloseChars.remaining > 0) {
        e.preventDefault();
        pendingCloseChars.remaining -= 1;
        if (pendingCloseChars.remaining <= 0) pendingCloseChars = null;
        return;
      }
      if (e.key !== 'Shift' && e.key !== 'Control' && e.key !== 'Meta' && e.key !== 'Alt') {
        pendingCloseChars = null;
      }
    }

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

    // 0b. Active Table Cell Navigation & Keyboard Actions
    const activeCell = e.target?.closest ? e.target.closest('.wn-tbl th, .wn-tbl td') : null;
    if (activeCell && !e.isComposing) {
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
        return;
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
        return;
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
        return;
      }
      if (e.altKey && !mod && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
        e.preventDefault();
        e.stopPropagation();
        moveAtomicBlockVertically(tblBlock, e.key === 'ArrowUp' ? -1 : 1, { keepActiveCell: activeCell });
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        selectWholeTableBlock(tblBlock);
        return;
      }
      return;
    }

    // 0c. Selected Atomic Image / Table Block keyboard actions (Copy / Cut / Move / Delete / Navigation)
    const selTbl = nb.querySelector('.wn-table-block.is-selected');
    if (selTbl) {
      if (mod && !e.altKey && !e.shiftKey && kLow === 'a') {
        e.preventDefault();
        e.stopPropagation();
        selectAllEditorContents();
        return;
      }
      if (e.altKey && !mod && !e.isComposing && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
        e.preventDefault();
        e.stopPropagation();
        if (e.shiftKey) {
          const dupBlocks = createBlockElementsFromMarkdown(serializeTableBlockToMarkdown(selTbl));
          const dupTbl = dupBlocks?.find(b => b.getAttribute?.('data-block') === 'table');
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
        return;
      }
      if (mod && !e.altKey && kLow === 'c') {
        e.preventDefault();
        e.stopPropagation();
        copyTableBlockToClipboard(selTbl);
        return;
      }
      if (mod && !e.altKey && kLow === 'x') {
        e.preventDefault();
        e.stopPropagation();
        cutWholeTableBlock(selTbl);
        return;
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
        return;
      }
      if (!mod && !e.altKey && (e.key === 'Enter' || e.key === 'ArrowDown' || e.key === 'ArrowRight')) {
        e.preventDefault();
        if (e.key === 'Enter') {
          const firstCell = selTbl.querySelector('th, td');
          if (firstCell) { focusTableCell(firstCell, false); return; }
        }
        focusEditableLineAfter(selTbl);
        return;
      }
      if (!mod && !e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowLeft')) {
        e.preventDefault();
        focusEditableLineBefore(selTbl);
        return;
      }
      if (e.key === 'Escape') {
        selTbl.classList.remove('is-selected');
        return;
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
        return;
      }
      const selItem = selImg.classList.contains('wn-img-item') ? selImg : (selImg.querySelector('.wn-img-item') || selImg);
      const selBlock = selItem.closest('.wn-img-block') || selImg;
      if (mod && !e.altKey && kLow === 'c') {
        e.preventDefault();
        e.stopPropagation();
        copyImageBlockToClipboard(selItem);
        return;
      }
      if (mod && !e.altKey && kLow === 'x') {
        e.preventDefault();
        e.stopPropagation();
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
        return;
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
        if (!selBlock.isConnected && focusEl) { recordCaretLine(focusEl); if (focusEl.getAttribute('data-block') !== 'image') placeCaretInside(focusEl, true); }
        persist(true);
        return;
      }
      if (e.key === 'Enter' || e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        focusEditableLineAfter(selBlock);
        if (e.key === 'Enter') persist(true);
        return;
      }
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        focusEditableLineBefore(selBlock);
        return;
      }
      if (e.key === 'Escape') {
        selImg.classList.remove('is-selected');
        return;
      }
      if (!mod && !e.altKey && !e.isComposing && e.key.length === 1) {
        // Typing directly while image is selected -> seamlessly start typing on the line after the image
        focusEditableLineAfter(selBlock);
      }
    }

    let sel = getShadowSelection();
    let range = sel && sel.rangeCount > 0 ? sel.getRangeAt(0) : null;
    if (!range && (e.key === 'Backspace' || e.key === 'Delete') && !e.isComposing && nb.children.length > 0) {
      const recIdx = Math.max(0, Math.min(lastCaretLineIdx >= 0 ? lastCaretLineIdx : nb.children.length - 1, nb.children.length - 1));
      const recLine = nb.children[recIdx];
      if (recLine && !isAtomicBlock(recLine)) {
        const recTarget = recLine.getAttribute('data-block') === 'todo' ? (recLine.querySelector('.wn-todo-text') || recLine) : recLine;
        placeCaretInside(recTarget, e.key === 'Backspace');
        sel = getShadowSelection();
        range = sel && sel.rangeCount > 0 ? sel.getRangeAt(0) : null;
      }
    }

    // 1. Standard Markdown & IDE Shortcuts
    if (mod && !e.altKey) {
      const k = e.key.toLowerCase();
      if (k === 'a' && !e.shiftKey) {
        e.preventDefault();
        e.stopPropagation();
        selectAllEditorContents();
        return;
      }
      if (k === 'f') {
        e.preventDefault();
        e.stopPropagation();
        const pre = (range && !range.collapsed) ? range.toString().replace(/\u200B/g, '').split('\n')[0].trim() : '';
        findApi?.open({ showReplace: false, prefill: pre });
        return;
      }
      if (k === 'h' && !e.shiftKey) {
        e.preventDefault();
        e.stopPropagation();
        const pre = (range && !range.collapsed) ? range.toString().replace(/\u200B/g, '').split('\n')[0].trim() : '';
        findApi?.open({ showReplace: true, prefill: pre });
        return;
      }
      if (k === 'd' && !e.shiftKey) {
        e.preventDefault();
        e.stopPropagation();
        findApi?.handleCtrlD();
        return;
      }
      if (e.key === '\\' || e.code === 'Backslash') {
        e.preventDefault();
        e.stopPropagation();
        pushHistory(true);
        clearSelectionInEditor(nb, persist);
        return;
      }
      if (k === 'k' && e.shiftKey && range) {
        const curLine = getLineOfNode(nb, range.startContainer);
        if (curLine) {
          e.preventDefault();
          e.stopPropagation();
          pushHistory(true);
          if (nb.children.length <= 1) {
            const fresh = createLineElement('');
            curLine.replaceWith(fresh);
            placeCaretInside(fresh, false);
          } else {
            const nextFocus = curLine.nextElementSibling || curLine.previousElementSibling;
            curLine.remove();
            if (nextFocus && !isAtomicBlock(nextFocus)) {
              placeCaretInside(nextFocus.getAttribute('data-block') === 'todo' ? (nextFocus.querySelector('.wn-todo-text') || nextFocus) : nextFocus, false);
            } else {
              const tail = ensureTrailingEditableLine();
              placeCaretInside(tail, false);
            }
          }
          persist(true);
          return;
        }
      }
      if (e.key === 'Enter' && !e.shiftKey && range) {
        const curLine = getLineOfNode(nb, range.startContainer);
        if (curLine) {
          e.preventDefault();
          e.stopPropagation();
          const curTok = (range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement)?.closest?.('.wn-lp-token.is-src');
          if (curTok) collapseTokenEl(curTok);
          pushHistory(true);
          const blank = createLineElement('');
          curLine.after(blank);
          deactivateInactiveLines(nb, blank);
          blank.classList.add('is-active');
          recordCaretLine(blank, { offset: 0, atEnd: false });
          placeCaretInside(blank, false);
          persist(true);
          return;
        }
      }
      if (k === 'b') { e.preventDefault(); toggleInlineToken(nb, 'bold', persist); return; }
      if (k === 'i') { e.preventDefault(); toggleInlineToken(nb, 'italic', persist); return; }
      if (k === 'e') { e.preventDefault(); toggleInlineToken(nb, 'code', persist); return; }
      if (k === 'm') { e.preventDefault(); toggleInlineToken(nb, 'math', persist); return; }
      if (k === 's' && e.shiftKey) { e.preventDefault(); toggleInlineToken(nb, 'strike', persist); return; }
      if (k === 'h' && e.shiftKey) { e.preventDefault(); toggleInlineToken(nb, 'highlight', persist); return; }
      if (['1', '2', '3', '0'].includes(k) && range) {
        const line = getLineOfNode(nb, range.startContainer);
        if (line) {
          e.preventDefault();
          line.setAttribute('data-block', k === '0' ? 'p' : `h${k}`);
          persist();
          return;
        }
      }
    }

    if (!range) return;

    if (!e.isComposing && (e.key === 'Backspace' || e.key === 'Delete')) {
      const startNode = range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement;
      const endNode = range.endContainer.nodeType === 1 ? range.endContainer : range.endContainer.parentElement;
      const startDelimiter = startNode?.closest?.('.wn-d-open, .wn-d-close');
      const endDelimiter = endNode?.closest?.('.wn-d-open, .wn-d-close');
      if (startDelimiter && startDelimiter === endDelimiter) {
        const token = startDelimiter.closest('.wn-lp-token.is-src');
        if (token) {
          e.preventDefault();
          e.stopPropagation();
          pushHistory(true);
          unwrapInlineToken(token, startDelimiter.classList.contains('wn-d-open'), persist);
          return;
        }
      }
      const startPrefix = startNode?.closest?.('.wn-block-prefix');
      const endPrefix = endNode?.closest?.('.wn-block-prefix');
      if (startPrefix && startPrefix === endPrefix && !range.collapsed &&
          range.toString() === startPrefix.textContent) {
        const line = getLineOfNode(nb, startPrefix);
        if (line) {
          e.preventDefault();
          e.stopPropagation();
          pushHistory(true);
          startPrefix.textContent = '';
          applyBlockPrefixEdit(line, startPrefix);
          persist(true);
          return;
        }
      }
    }

    // 1b. IDE Line Shortcuts: Alt+ArrowUp/Down (Move Line) & Shift+Alt+ArrowUp/Down (Duplicate Line)
    if (e.altKey && !mod && !e.isComposing && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      const curLine = getLineOfNode(nb, range.startContainer);
      if (curLine) {
        const curTok = (range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement)?.closest?.('.wn-lp-token.is-src');
        if (curTok) collapseTokenEl(curTok);
        const caretSnap = captureCaretPosition();
        if (e.shiftKey) {
          if (!isAtomicBlock(curLine)) {
            e.preventDefault();
            e.stopPropagation();
            pushHistory(true);
            const dup = createLineElement(serializeLineToMarkdown(curLine));
            if (e.key === 'ArrowUp') curLine.before(dup);
            else curLine.after(dup);
            const newIdx = Array.prototype.indexOf.call(nb.children, dup);
            restoreCaretPosition({ lineIdx: newIdx, offset: caretSnap.offset, atEnd: caretSnap.atEnd });
            persist(true);
            return;
          }
        } else {
          const sib = e.key === 'ArrowUp' ? curLine.previousElementSibling : curLine.nextElementSibling;
          if (sib) {
            e.preventDefault();
            e.stopPropagation();
            pushHistory(true);
            if (e.key === 'ArrowUp') sib.before(curLine);
            else sib.after(curLine);
            const newIdx = Array.prototype.indexOf.call(nb.children, curLine);
            restoreCaretPosition({ lineIdx: newIdx, offset: caretSnap.offset, atEnd: caretSnap.atEnd });
            persist(true);
            return;
          }
        }
      }
    }

    // 1c. Safe Non-Collapsed Selection Deletion (prevents stuck Backspace/Delete across uneditable tokens or multiple blocks)
    if ((e.key === 'Backspace' || e.key === 'Delete') && !range.collapsed && !e.isComposing) {
      const sTokBody = (range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement)?.closest?.('.wn-tok-body');
      const eTokBody = (range.endContainer.nodeType === 1 ? range.endContainer : range.endContainer.parentElement)?.closest?.('.wn-tok-body');
      if (sTokBody && sTokBody === eTokBody) {
        const tok = sTokBody.closest('.wn-lp-token.is-src');
        const kind = tok?.getAttribute('data-kind');
        const spec = kind ? TOKEN_SPEC[kind] : null;
        if (tok && spec) {
          e.preventDefault();
          pushHistory(true);
          range.deleteContents();
          const remainingClean = sTokBody.textContent.replace(/\u200B/g, '');
          if (!remainingClean) {
            sTokBody.textContent = '\u200B';
            tok.setAttribute('data-md', spec.open + spec.close);
            placeCaretInside(sTokBody, true);
          } else {
            tok.setAttribute('data-md', spec.open + remainingClean + spec.close);
            const nr = document.createRange();
            nr.setStart(range.startContainer, Math.min(range.startOffset, range.startContainer.textContent?.length ?? range.startContainer.childNodes.length));
            nr.collapse(true);
            sel.removeAllRanges();
            sel.addRange(nr);
          }
          if (kind === 'mathblk') syncMathBlockLivePreview(tok);
          persist(true);
          return;
        }
      }
      if (selectionTouchesUneditableOrMultiLine(nb, range)) {
        e.preventDefault();
        deleteNonCollapsedSelectionSafely(range);
        return;
      }
    }
    if (!mod && !e.altKey && !e.isComposing && !range.collapsed && e.key.length === 1 && selectionTouchesUneditableOrMultiLine(nb, range)) {
      deleteNonCollapsedSelectionSafely(range);
      sel = getShadowSelection();
      range = sel && sel.rangeCount > 0 ? sel.getRangeAt(0) : null;
      if (!range) return;
    }

    // 2. Inside an active inline token: upgrade $/￥ -> $$, format unwrap on Backspace/Delete, Shift+Enter/Enter in mathblk, ArrowLeft/ArrowRight/Tab exit
    const activeTok = (range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement)?.closest?.('.wn-lp-token.is-src');
    if (activeTok && !e.isComposing) {
      const kind = activeTok.getAttribute('data-kind');
      const spec = kind ? TOKEN_SPEC[kind] : null;
      const body = activeTok.querySelector('.wn-tok-body');
      if (!body) {
        if (e.key === 'Backspace' || e.key === 'Delete') {
          e.preventDefault();
          cleanupZombieTokens(nb);
          persist(true);
          return;
        }
      } else if (spec && range.collapsed) {
        const innerClean = body.textContent.replace(/\u200B/g, '');
        const activeTokNode = range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement;
        const activeDelimiter = activeTokNode?.closest?.('.wn-d-open, .wn-d-close');
        if (activeDelimiter) {
          if (e.key === 'Enter') e.preventDefault();
          return;
        }
        const headR = document.createRange();
        headR.selectNodeContents(body);
        headR.setEnd(range.startContainer, range.startOffset);
        const atStart = headR.toString().replace(/\u200B/g, '').length === 0;
        const tailR = document.createRange();
        tailR.selectNodeContents(body);
        tailR.setStart(range.endContainer, range.endOffset);
        const atEnd = tailR.toString().replace(/\u200B/g, '').length === 0;

        // Prevent Blink from destroying .wn-tok-body when deleting the last character inside an active token
        if (innerClean.length === 1 && ((e.key === 'Backspace' && !atStart) || (e.key === 'Delete' && !atEnd))) {
          e.preventDefault();
          pushHistory(true);
          body.textContent = '\u200B';
          activeTok.setAttribute('data-md', spec.open + spec.close);
          if (kind === 'mathblk') syncMathBlockLivePreview(activeTok);
          placeCaretInside(body, true);
          persist(true);
          return;
        }

        // Upgrade empty $|$ to block formula $$|$$ on typing second '$' or '￥'
        if (kind === 'math' && (e.key === '$' || e.key === '￥') && !mod && !e.altKey && innerClean.length === 0) {
          e.preventDefault();
          activeTok.setAttribute('data-kind', 'mathblk');
          activeTok.setAttribute('data-md', '$$$$');
          const dOpen = activeTok.querySelector('.wn-d-open');
          const dClose = activeTok.querySelector('.wn-d-close');
          if (dOpen) dOpen.textContent = '$$';
          if (dClose) dClose.textContent = '$$';
          syncMathBlockLivePreview(activeTok);
          placeCaretInside(body, true);
          return;
        }

        // Empty token Backspace/Delete escape: $$|$$ -> $|$, $|$ -> remove token
        if ((e.key === 'Backspace' || e.key === 'Delete') && innerClean.length === 0) {
          e.preventDefault();
          if (kind === 'mathblk') {
            activeTok.setAttribute('data-kind', 'math');
            activeTok.setAttribute('data-md', '$$');
            const dOpen = activeTok.querySelector('.wn-d-open');
            const dClose = activeTok.querySelector('.wn-d-close');
            if (dOpen) dOpen.textContent = '$';
            if (dClose) dClose.textContent = '$';
            syncMathBlockLivePreview(activeTok);
            placeCaretInside(body, true);
            return;
          }
          const curLine = getLineOfNode(nb, activeTok);
          const prev = activeTok.previousSibling;
          const next = activeTok.nextSibling;
          activeTok.remove();
          if (prev && prev.nodeType === 3) {
            const nr = document.createRange();
            nr.setStart(prev, prev.textContent.length);
            nr.collapse(true);
            sel.removeAllRanges();
            sel.addRange(nr);
          } else if (next && next.nodeType === 3) {
            const nr = document.createRange();
            nr.setStart(next, 0);
            nr.collapse(true);
            sel.removeAllRanges();
            sel.addRange(nr);
          } else if (curLine) {
            if (!getLineText(curLine) && !curLine.querySelector('img, .wn-lp-token')) {
              curLine.innerHTML = '<br>';
            }
            placeCaretInside(curLine, false);
          }
          persist(true);
          return;
        }

        // Non-empty token: Backspace at start or Delete at end unwraps format markers while preserving inner text
        if (innerClean.length > 0 && ((e.key === 'Backspace' && atStart) || (e.key === 'Delete' && atEnd))) {
          e.preventDefault();
          pushHistory(true);
          unwrapInlineToken(activeTok, e.key === 'Backspace', persist);
          return;
        }

        // Shift+Enter inside $$...$$ inserts LaTeX line break \\
        if (kind === 'mathblk' && e.key === 'Enter' && e.shiftKey) {
          e.preventDefault();
          const brNode = document.createTextNode(' \\\\ ');
          range.insertNode(brNode);
          const nr = document.createRange();
          nr.setStartAfter(brNode);
          nr.collapse(true);
          sel.removeAllRanges();
          sel.addRange(nr);
          activeTok.setAttribute('data-md', '$$' + body.textContent.replace(/\u200B/g, '') + '$$');
          syncMathBlockLivePreview(activeTok);
          persist(true);
          return;
        }

        // Enter (non-Shift) inside non-empty $$...$$ collapses and moves to new line below
        if (kind === 'mathblk' && e.key === 'Enter' && !e.shiftKey && innerClean.length > 0) {
          e.preventDefault();
          const curLine = getLineOfNode(nb, activeTok);
          collapseTokenEl(activeTok);
          if (curLine) {
            const nextLine = createLineElement('');
            curLine.after(nextLine);
            deactivateInactiveLines(nb, nextLine);
            nextLine.classList.add('is-active');
            recordCaretLine(nextLine);
            placeCaretInside(nextLine, false);
          }
          persist(true);
          return;
        }

        // ArrowLeft at offset 0 collapses & exits to the left of token
        if (e.key === 'ArrowLeft' && atStart) {
          e.preventDefault();
          const dOpen = activeTok.querySelector('.wn-d-open');
          if (dOpen) placeCaretInside(dOpen, true);
          else exitActiveTokenLeft(activeTok, nb, () => persist(true));
          return;
        }

        // Tab inside active token: first jump over closing bracket/quote if immediately ahead, else exit & fold token
        if (e.key === 'Tab' && !e.shiftKey) {
          e.preventDefault();
          if (tryJumpOverClosingPair(range, sel, body)) {
            syncLastCaretFromSelection();
            return;
          }
          exitActiveToken(activeTok, nb, () => persist(true));
          return;
        }

        const closeCh = spec.close[0];
        const closeMatchesKey = (e.key === closeCh) || (closeCh === '$' && e.key === '￥');
        const exitedByCloseChar = (closeMatchesKey && atEnd && innerClean.length > 0 && !mod && !e.altKey);
        if (e.key === 'ArrowRight' && atEnd) {
          e.preventDefault();
          const dClose = activeTok.querySelector('.wn-d-close');
          if (dClose) placeCaretInside(dClose, false);
          else exitActiveToken(activeTok, nb, () => persist(true));
          return;
        }
        if (exitedByCloseChar) {
          e.preventDefault();
          exitActiveToken(activeTok, nb, () => persist(true));
          if (exitedByCloseChar && spec.close.length > 1) {
            pendingCloseChars = { ch: closeCh, remaining: spec.close.length - 1, ts: Date.now() };
          }
          return;
        }
      }
    }

    const line = getLineOfNode(nb, range.startContainer);
    if (!line || e.isComposing) return;
    const blk = line.getAttribute('data-block') || 'p';

    // 2b. ArrowDown / ArrowUp crossing an adjacent atomic block (image / table / code) cleanly
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !e.shiftKey && range.collapsed) {
      const sibling = e.key === 'ArrowDown' ? line.nextElementSibling : line.previousElementSibling;
      if (sibling && isAtomicBlock(sibling)) {
        e.preventDefault();
        clearAtomicSelections();
        const targetSel = sibling.getAttribute('data-block') === 'image'
          ? (sibling.querySelector('.wn-img-item') || sibling)
          : sibling;
        targetSel.classList.add('is-selected');
        sel.removeAllRanges();
        return;
      }
    }

    // 3. Tab / Shift+Tab: pair-symbol jump-out FIRST -> list indentation -> keep focus inside note on plain lines
    if (e.key === 'Tab') {
      e.preventDefault();
      if (!e.shiftKey && tryJumpOverClosingPair(range, sel, line)) {
        syncLastCaretFromSelection();
        return;
      }
      if (blk === 'ul' || blk === 'ol' || blk === 'todo') {
        let ind = Number(line.getAttribute('data-indent') || 0);
        ind = e.shiftKey ? Math.max(0, ind - 1) : Math.min(3, ind + 1);
        line.setAttribute('data-indent', String(ind));
        line.style.setProperty('--indent', String(ind));
        if (blk === 'ol' || blk === 'ul' || blk === 'todo') renumberOrderedLists(nb);
        syncBlockSourcePrefix(line, true);
        persist(true);
        return;
      }
      if (!e.shiftKey) {
        if (!range.collapsed) range.deleteContents();
        const tabNode = document.createTextNode('  ');
        range.insertNode(tabNode);
        const nr = document.createRange();
        nr.setStartAfter(tabNode);
        nr.collapse(true);
        sel.removeAllRanges();
        sel.addRange(nr);
        persist(true);
      } else if (range.collapsed && range.startContainer.nodeType === 3) {
        const tn = range.startContainer;
        const off = range.startOffset;
        const before = tn.textContent.slice(0, off);
        const rm = before.endsWith('  ') ? 2 : (before.endsWith(' ') ? 1 : 0);
        if (rm > 0) {
          tn.textContent = tn.textContent.slice(0, off - rm) + tn.textContent.slice(off);
          const nr = document.createRange();
          nr.setStart(tn, off - rm);
          nr.collapse(true);
          sel.removeAllRanges();
          sel.addRange(nr);
          persist(true);
        }
      }
      return;
    }

    // 3b. Robust Collapsed Backspace Handling (fixes stuck Backspace around \u200B, element offsets, tokens, atomic blocks)
    if (!activeTok && e.key === 'Backspace' && range.collapsed) {
      if (range.startContainer.nodeType === 1) {
        const elNode = range.startContainer;
        const off = range.startOffset;
        if (off > 0) {
          let prevChild = elNode.childNodes[off - 1];
          while (prevChild && prevChild.nodeType === 3 && /^\u200B*$/.test(prevChild.textContent)) {
            const p = prevChild.previousSibling;
            prevChild.remove();
            prevChild = p;
          }
          if (prevChild && prevChild.nodeType === 1 && prevChild.classList?.contains('wn-lp-token')) {
            e.preventDefault();
            const expanded = expandTokenEl(prevChild);
            placeCaretInside(expanded.querySelector('.wn-tok-body') || expanded, true);
            return;
          }
          if (prevChild && prevChild.nodeType === 3 && prevChild.textContent.length > 0) {
            const nr = document.createRange();
            nr.setStart(prevChild, prevChild.textContent.length);
            nr.collapse(true);
            sel.removeAllRanges();
            sel.addRange(nr);
          }
        }
      }

      const curRange = sel.rangeCount > 0 ? sel.getRangeAt(0) : range;
      if (curRange.startContainer.nodeType === 3) {
        const tn = curRange.startContainer;
        const off = curRange.startOffset;
        const before = tn.textContent.slice(0, off);
        if (before.length > 0 && /^\u200B+$/.test(before)) {
          tn.textContent = tn.textContent.slice(off);
          const prevSib = tn.previousSibling;
          if (prevSib && prevSib.nodeType === 1 && prevSib.classList?.contains('wn-lp-token')) {
            e.preventDefault();
            if (tn.textContent === '') tn.remove();
            const expanded = expandTokenEl(prevSib);
            placeCaretInside(expanded.querySelector('.wn-tok-body') || expanded, true);
            return;
          } else if (prevSib && prevSib.nodeType === 3 && prevSib.textContent.length > 0) {
            if (tn.textContent === '') tn.remove();
            const nr = document.createRange();
            nr.setStart(prevSib, prevSib.textContent.length);
            nr.collapse(true);
            sel.removeAllRanges();
            sel.addRange(nr);
          } else {
            const nr = document.createRange();
            nr.setStart(tn, 0);
            nr.collapse(true);
            sel.removeAllRanges();
            sel.addRange(nr);
          }
        } else if (before.endsWith('\u200B')) {
          const mZ = before.match(/\u200B+$/);
          const zLen = mZ ? mZ[0].length : 0;
          if (zLen > 0) {
            tn.textContent = tn.textContent.slice(0, off - zLen) + tn.textContent.slice(off);
            const nr = document.createRange();
            nr.setStart(tn, off - zLen);
            nr.collapse(true);
            sel.removeAllRanges();
            sel.addRange(nr);
          }
        } else if (off === 0 && tn.previousSibling && tn.previousSibling.nodeType === 1 && tn.previousSibling.classList?.contains('wn-lp-token')) {
          e.preventDefault();
          const expanded = expandTokenEl(tn.previousSibling);
          placeCaretInside(expanded.querySelector('.wn-tok-body') || expanded, true);
          return;
        }
      }

      // Check if caret is now at start of a plain 'p' line -> handle atomic prevSibling or previous line ending with uneditable token
      const checkR = sel.rangeCount > 0 ? sel.getRangeAt(0) : curRange;
      if (blk === 'p') {
        const preLineR = document.createRange();
        preLineR.selectNodeContents(line);
        preLineR.setEnd(checkR.startContainer, checkR.startOffset);
        if (preLineR.toString().replace(/\u200B/g, '').length === 0) {
          const prevLine = line.previousElementSibling;
          if (prevLine) {
            if (isAtomicBlock(prevLine)) {
              e.preventDefault();
              if (prevLine.getAttribute('data-block') === 'hr') {
                pushHistory(true);
                prevLine.remove();
                persist(true);
                return;
              }
              const isCurEmpty = !getLineText(line).trim() && !line.querySelector('img, .wn-lp-token');
              if (isCurEmpty && nb.children.length > 1) {
                pushHistory(true);
                line.remove();
                persist(true);
              }
              clearAtomicSelections();
              const targetSel = prevLine.getAttribute('data-block') === 'image'
                ? (prevLine.querySelector('.wn-img-item') || prevLine)
                : prevLine;
              targetSel.classList.add('is-selected');
              sel.removeAllRanges();
              return;
            }
            const prevRoot = prevLine.getAttribute('data-block') === 'todo' ? (prevLine.querySelector('.wn-todo-text') || prevLine) : prevLine;
            const prevLast = getMeaningfulBoundaryChild(prevRoot, true);
            if (prevLast && prevLast.nodeType === 1 && prevLast.classList?.contains('wn-lp-token')) {
              e.preventDefault();
              pushHistory(true);
              const marker = document.createTextNode('\u200B');
              prevRoot.appendChild(marker);
              while (line.firstChild) {
                if (line.firstChild.nodeName === 'BR' && !line.firstChild.nextSibling) { line.firstChild.remove(); break; }
                prevRoot.appendChild(line.firstChild);
              }
              line.remove();
              const nr = document.createRange();
              nr.setStart(marker, 1);
              nr.collapse(true);
              sel.removeAllRanges();
              sel.addRange(nr);
              persist(true);
              return;
            }
          }
        }
      }
    }

    // 3c. Robust Collapsed Delete (Forward Delete) Handling
    if (!activeTok && e.key === 'Delete' && range.collapsed) {
      const targetRoot = blk === 'todo' ? (line.querySelector('.wn-todo-text') || line) : line;
      if (range.startContainer.nodeType === 3) {
        const tn = range.startContainer;
        const off = range.startOffset;
        const after = tn.textContent.slice(off);
        if (after.length > 0 && /^\u200B+$/.test(after)) {
          tn.textContent = tn.textContent.slice(0, off);
          const nextSib = tn.nextSibling;
          if (nextSib && nextSib.nodeType === 1 && nextSib.classList?.contains('wn-lp-token')) {
            e.preventDefault();
            if (tn.textContent === '') tn.remove();
            const expanded = expandTokenEl(nextSib);
            placeCaretInside(expanded.querySelector('.wn-tok-body') || expanded, false);
            return;
          }
        } else if (after.startsWith('\u200B')) {
          const mZ = after.match(/^\u200B+/);
          const zLen = mZ ? mZ[0].length : 0;
          if (zLen > 0) {
            tn.textContent = tn.textContent.slice(0, off) + tn.textContent.slice(off + zLen);
            const nr = document.createRange();
            nr.setStart(tn, off);
            nr.collapse(true);
            sel.removeAllRanges();
            sel.addRange(nr);
          }
        } else if (off === tn.textContent.length && tn.nextSibling && tn.nextSibling.nodeType === 1 && tn.nextSibling.classList?.contains('wn-lp-token')) {
          e.preventDefault();
          const expanded = expandTokenEl(tn.nextSibling);
          placeCaretInside(expanded.querySelector('.wn-tok-body') || expanded, false);
          return;
        }
      } else if (range.startContainer.nodeType === 1) {
        const elNode = range.startContainer;
        const off = range.startOffset;
        let nextChild = elNode.childNodes[off];
        while (nextChild && nextChild.nodeType === 3 && /^\u200B*$/.test(nextChild.textContent)) {
          const n = nextChild.nextSibling;
          nextChild.remove();
          nextChild = n;
        }
        if (nextChild && nextChild.nodeType === 1 && nextChild.classList?.contains('wn-lp-token')) {
          e.preventDefault();
          const expanded = expandTokenEl(nextChild);
          placeCaretInside(expanded.querySelector('.wn-tok-body') || expanded, false);
          return;
        }
      }

      const curDelR = sel.rangeCount > 0 ? sel.getRangeAt(0) : range;
      const postLineR = document.createRange();
      postLineR.selectNodeContents(targetRoot);
      postLineR.setStart(curDelR.startContainer, curDelR.startOffset);
      if (postLineR.toString().replace(/\u200B/g, '').length === 0) {
        const nextLine = line.nextElementSibling;
        if (nextLine) {
          if (isAtomicBlock(nextLine)) {
            e.preventDefault();
            if (nextLine.getAttribute('data-block') === 'hr') {
              pushHistory(true);
              nextLine.remove();
              persist(true);
              return;
            }
            const isCurEmpty = !getLineText(targetRoot).trim() && !targetRoot.querySelector('img, .wn-lp-token');
            if (isCurEmpty && nb.children.length > 1) {
              pushHistory(true);
              line.remove();
              persist(true);
            }
            clearAtomicSelections();
            const targetSel = nextLine.getAttribute('data-block') === 'image'
              ? (nextLine.querySelector('.wn-img-item') || nextLine)
              : nextLine;
            targetSel.classList.add('is-selected');
            sel.removeAllRanges();
            return;
          }
          const nextRoot = nextLine.getAttribute('data-block') === 'todo' ? (nextLine.querySelector('.wn-todo-text') || nextLine) : nextLine;
          const nextFirst = getMeaningfulBoundaryChild(nextRoot, false);
          if (nextFirst && nextFirst.nodeType === 1 && nextFirst.classList?.contains('wn-lp-token')) {
            e.preventDefault();
            pushHistory(true);
            if (targetRoot.childNodes.length === 1 && targetRoot.firstChild.nodeName === 'BR') targetRoot.innerHTML = '';
            const marker = document.createTextNode('\u200B');
            targetRoot.appendChild(marker);
            while (nextRoot.firstChild) {
              if (nextRoot.firstChild.nodeName === 'BR' && !nextRoot.firstChild.nextSibling) { nextRoot.firstChild.remove(); break; }
              targetRoot.appendChild(nextRoot.firstChild);
            }
            nextLine.remove();
            const nr = document.createRange();
            nr.setStart(marker, 1);
            nr.collapse(true);
            sel.removeAllRanges();
            sel.addRange(nr);
            persist(true);
            return;
          }
        }
      }
    }

    // 4. Backspace at offset 0 of a formatted block -> outdent or convert back to plain 'p'
    const rangeNodeForBlock = range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement;
    const inBlockPrefix = !!rangeNodeForBlock?.closest?.('.wn-block-prefix');
    if (e.key === 'Backspace' && range.collapsed && blk !== 'p' && !inBlockPrefix) {
      const targetRoot = blk === 'todo' ? (line.querySelector('.wn-todo-text') || line) : line;
      const preR = document.createRange();
      preR.selectNodeContents(targetRoot);
      const sourcePrefix = line.querySelector(':scope > .wn-block-prefix');
      if (sourcePrefix && targetRoot === line) preR.setStartAfter(sourcePrefix);
      preR.setEnd(range.startContainer, range.startOffset);
      if (preR.toString().replace(/\u200B/g, '').length === 0) {
        e.preventDefault();
        const ind = Number(line.getAttribute('data-indent') || 0);
        if ((blk === 'ul' || blk === 'ol' || blk === 'todo') && ind > 0) {
          line.setAttribute('data-indent', String(ind - 1));
          line.style.setProperty('--indent', String(ind - 1));
          renumberOrderedLists(nb);
          syncBlockSourcePrefix(line, true);
        } else if (blk === 'todo') {
          const txt = serializeInlineNodes(targetRoot);
          const pLine = createLineElement(txt);
          pLine.classList.add('is-active');
          line.replaceWith(pLine);
          placeCaretInside(pLine, false);
        } else {
          line.setAttribute('data-block', 'p');
          line.removeAttribute('data-ol-num');
          line.removeAttribute('data-indent');
          line.style.removeProperty('--indent');
          syncBlockSourcePrefix(line, false);
          placeCaretInside(line, false);
          renumberOrderedLists(nb);
        }
        persist();
        return;
      }
    }

    // 5. Enter key: standard Obsidian/Typora behavior for headings, lists, quotes, todos
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      // Collapse any active inline token before breaking line
      if (activeTok) collapseTokenEl(activeTok);

      const lineText = getLineText(blk === 'todo' ? (line.querySelector('.wn-todo-text') || line) : line).trim();

      // Generic fenced codeblock trigger: ```lang / ```` / ~~~lang + Enter -> codeblock
      const codeEnterM = blk === 'p' ? matchFenceOpen(lineText) : null;
      if (codeEnterM) {
        pushHistory(true);
        const codeEl = createCodeBlockElement({ lang: codeEnterM.lang, code: '', autoFocus: true });
        line.replaceWith(codeEl);
        wireCodeBlockCallbacks(codeEl);
        ensureTrailingEditableLine();
        persist(true);
        return;
      }

      // Live GFM Table trigger: header "| a | b |" + separator "| --- | --- |" + Enter -> table block
      if (blk === 'p' && isTableSeparatorLine(lineText)) {
        const prevLine = line.previousElementSibling;
        if (prevLine && (prevLine.getAttribute('data-block') || 'p') === 'p') {
          const prevMd = serializeLineToMarkdown(prevLine);
          if (prevMd.includes('|')) {
            pushHistory(true);
            const headers = splitTableRow(prevMd);
            const aligns = splitTableRow(lineText).map(parseTableAlign);
            const tblEl = createTableBlockElement({ headers, aligns, rows: [headers.map(() => '')] });
            prevLine.replaceWith(tblEl);
            line.remove();
            ensureTrailingEditableLine();
            const firstTd = tblEl.querySelector('tbody td') || tblEl.querySelector('th');
            if (firstTd) focusTableCell(firstTd, false);
            persist(true);
            return;
          }
        }
      }

      // Empty list / quote / todo -> outdent or exit to plain paragraph!
      if (!lineText && ['ul', 'ol', 'quote', 'todo'].includes(blk)) {
        const ind = Number(line.getAttribute('data-indent') || 0);
        if ((blk === 'ul' || blk === 'ol' || blk === 'todo') && ind > 0) {
          line.setAttribute('data-indent', String(ind - 1));
          line.style.setProperty('--indent', String(ind - 1));
          renumberOrderedLists(nb);
          syncBlockSourcePrefix(line, true);
        } else {
          const pLine = createLineElement('');
          pLine.classList.add('is-active');
          line.replaceWith(pLine);
          placeCaretInside(pLine, false);
          renumberOrderedLists(nb);
        }
        persist();
        return;
      }

      // Extract trailing content after caret for splitting mid-line cleanly
      const contentRoot = blk === 'todo' ? (line.querySelector('.wn-todo-text') || line) : line;
      const tailR = document.createRange();
      tailR.selectNodeContents(contentRoot);
      tailR.setStart(range.endContainer, range.endOffset);
      const tailFrag = tailR.extractContents();
      if (!contentRoot.textContent.replace(/\u200B/g, '') && !contentRoot.querySelector('img')) {
        contentRoot.innerHTML = '<br>';
      }

      // Build next line according to current block type
      let nextLine;
      if (blk === 'ul') {
        nextLine = createLineElement('- ');
        const ind = line.getAttribute('data-indent') || '0';
        nextLine.setAttribute('data-indent', ind);
        nextLine.style.setProperty('--indent', ind);
      } else if (blk === 'ol') {
        const nextNum = Number(line.getAttribute('data-ol-num') || '1') + 1;
        nextLine = createLineElement(`${nextNum}. `);
        const ind = line.getAttribute('data-indent') || '0';
        nextLine.setAttribute('data-indent', ind);
        nextLine.style.setProperty('--indent', ind);
      } else if (blk === 'todo') {
        nextLine = createLineElement('- [ ] ');
        const ind = line.getAttribute('data-indent') || '0';
        nextLine.setAttribute('data-indent', ind);
        nextLine.style.setProperty('--indent', ind);
      } else if (blk === 'quote') {
        nextLine = createLineElement('> ');
      } else {
        // Headings (h1/h2/h3) and paragraphs always create a plain paragraph on Enter!
        nextLine = createLineElement('');
      }

      const nextTarget = nextLine.getAttribute('data-block') === 'todo' ? nextLine.querySelector('.wn-todo-text') : nextLine;
      if (tailFrag.textContent.replace(/\u200B/g, '') || tailFrag.querySelector?.('*')) {
        nextTarget.innerHTML = '';
        nextTarget.appendChild(tailFrag);
      }

      deactivateInactiveLines(nb, nextLine);
      nextLine.classList.add('is-active');
      line.after(nextLine);
      if (blk === 'ol' || blk === 'ul' || blk === 'todo') renumberOrderedLists(nb);
      placeCaretInside(nextTarget, false);
      recordCaretLine(nextLine, { offset: 0, atEnd: false });
      requestAnimationFrame(() => {
        const wrap = nb.closest('.nb-wrap');
        if (!wrap) return;
        const lr = nextLine.getBoundingClientRect();
        const wr = wrap.getBoundingClientRect();
        if (lr.bottom > wr.bottom - 14) {
          wrap.scrollTop += (lr.bottom - wr.bottom + 24);
        } else if (lr.top < wr.top + 8) {
          wrap.scrollTop -= (wr.top - lr.top + 16);
        }
      });
      persist(true);
      return;
    }

    if (hostPrevented && !e.isComposing && (e.key === 'Backspace' || e.key === 'Delete')) {
      e.preventDefault();
      runNativeOrManualDelete(e.key === 'Backspace', range);
    }
  });

  function applyPastePayloadToEditor({ plain = '', html = '', imageFile = null } = {}, { plainOnly = false, targetRange = null, targetCell = null, targetLine = null } = {}) {
    const resolveTargetRange = () => {
      const selNow = getShadowSelection();
      if (targetRange && nb.contains(targetRange.commonAncestorContainer)) {
        if (selNow) {
          try {
            selNow.removeAllRanges();
            selNow.addRange(targetRange);
          } catch (_) {}
        }
        return targetRange;
      }
      if (selNow && selNow.rangeCount > 0 && nb.contains(selNow.getRangeAt(0).commonAncestorContainer)) {
        return selNow.getRangeAt(0);
      }
      if (targetLine && targetLine.parentNode === nb && !isAtomicBlock(targetLine)) {
        const tgt = targetLine.getAttribute('data-block') === 'todo' ? (targetLine.querySelector('.wn-todo-text') || targetLine) : targetLine;
        placeCaretInside(tgt, true);
        const s2 = getShadowSelection();
        return (s2 && s2.rangeCount > 0) ? s2.getRangeAt(0) : null;
      }
      return null;
    };

    const resolveSelectedAtomicLine = () => {
      const selEl = nb.querySelector('.wn-table-block.is-selected, .wn-img-block.is-selected')
        || nb.querySelector('.wn-img-item.is-selected')?.closest('.wn-img-block');
      return (selEl && selEl.parentNode === nb) ? selEl : null;
    };

    if (imageFile && !plainOnly) {
      const rSnap = resolveTargetRange();
      const curLineSnap = (rSnap && nb.contains(rSnap.startContainer))
        ? getLineOfNode(nb, rSnap.startContainer)
        : (targetLine && targetLine.parentNode === nb ? targetLine : resolveSelectedAtomicLine());
      clearAtomicSelections();
      compressImageBlob(imageFile).then((dataUrl) => storeImageDataUrl(dataUrl)).then((assetSrc) => {
        pushHistory(true);
        const imgLine = createLineElement(`![image](${assetSrc})`);
        const afterLine = createLineElement('');
        if (curLineSnap && curLineSnap.parentNode === nb) {
          const isCurEmpty = !isAtomicBlock(curLineSnap) &&
            !getLineText(curLineSnap).trim() &&
            !curLineSnap.querySelector('img');
          if (isCurEmpty) {
            curLineSnap.replaceWith(imgLine);
            imgLine.after(afterLine);
          } else {
            curLineSnap.after(imgLine);
            imgLine.after(afterLine);
          }
        } else {
          nb.appendChild(imgLine);
          nb.appendChild(afterLine);
        }
        placeCaretInside(afterLine, false);
        recordCaretLine(afterLine, { offset: 0, atEnd: false });
        persist(true);
      }).catch(() => showToast(t('editor.imgProcessFail')));
      return true;
    }

    const rawHtml = plainOnly ? '' : (html || '');
    let rawText = plain || '';
    const extracted = plainOnly ? null : extractMarkdownFromClipboardHtml(rawHtml, rawText);
    if (extracted?.oversized) {
      notifyOversizedTable(extracted.rows, extracted.cols);
      return true;
    }
    if (extracted?.md) {
      rawText = extracted.md;
    }
    if (typeof rawText === 'string' && rawText.length > 0) {
      let normalized = plainOnly ? rawText.replace(/\r\n?/g, '\n') : normalizeAiMarkdown(rawText);
      if (!plainOnly) {
        let convertedPureTsv = false;
        if (!extracted?.md && !/\|[\s\S]*\n\|?\s*:?-{2,}/.test(normalized)) {
          const tsvTable = convertTsvToGfmTable(rawText);
          if (tsvTable?.oversized) {
            notifyOversizedTable(tsvTable.rows, tsvTable.cols);
            return true;
          }
          if (typeof tsvTable === 'string') {
            normalized = tsvTable;
            convertedPureTsv = true;
          }
        }
        if (!convertedPureTsv && normalized.includes('\t')) {
          const embeddedTsv = convertEmbeddedTsvToGfmTables(normalized);
          if (embeddedTsv?.oversized) {
            notifyOversizedTable(embeddedTsv.rows, embeddedTsv.cols);
            return true;
          }
          if (typeof embeddedTsv === 'string') normalized = embeddedTsv;
        }
      }
      if (!plainOnly && normalized.includes('![')) {
        normalized = normalizeStandaloneImages(normalized);
      }

      const activeCell = targetCell && targetCell.isConnected
        ? targetCell
        : (st.shadow?.activeElement?.closest ? st.shadow.activeElement.closest('.wn-tbl th, .wn-tbl td') : null);
      if (activeCell && nb.contains(activeCell)) {
        const pastedBlocks = plainOnly ? null : createBlockElementsFromMarkdown(normalized, { enforceLimit: true });
        if (!plainOnly && !pastedBlocks) return true;
        pushHistory(true);
        const isFullTablePaste = !plainOnly && pastedBlocks && pastedBlocks.length >= 1 && pastedBlocks.some(b => b.getAttribute?.('data-block') === 'table');
        if (isFullTablePaste) {
          const curTbl = activeCell.closest('.wn-table-block');
          if (curTbl) {
            let anchor = curTbl;
            pastedBlocks.forEach(el => {
              anchor.after(el);
              anchor = el;
            });
            ensureTrailingEditableLine();
            const newTbl = pastedBlocks.find(b => b.getAttribute?.('data-block') === 'table');
            const firstCell = newTbl?.querySelector('th, td');
            if (firstCell) focusTableCell(firstCell, false);
            persist(true);
            return true;
          }
        }
        const cellMd = escapeTableCellMd(normalized);
        const selCell = getShadowSelection();
        const cellRange = (targetRange && activeCell.contains(targetRange.commonAncestorContainer))
          ? targetRange
          : ((selCell && selCell.rangeCount > 0 && activeCell.contains(selCell.getRangeAt(0).commonAncestorContainer))
            ? selCell.getRangeAt(0)
            : null);
        if (cellRange && selCell) {
          if (!cellRange.collapsed) cellRange.deleteContents();
          const tn = document.createTextNode(cellMd.replace(/<br>/gi, '\n'));
          cellRange.insertNode(tn);
          const nr = document.createRange();
          nr.setStartAfter(tn);
          nr.collapse(true);
          selCell.removeAllRanges();
          selCell.addRange(nr);
        } else {
          activeCell.textContent = (activeCell.textContent.replace(/\u200B/g, '') + cellMd.replace(/<br>/gi, '\n'));
          placeCaretInside(activeCell, true);
        }
        activeCell.dataset.md = readTableCellMd(activeCell);
        persist(true);
        return true;
      }

      nb.focus({ preventScroll: true });
      const selAtomicLine = resolveSelectedAtomicLine();
      let range = resolveTargetRange();
      const sel = getShadowSelection();
      if (range && range.startContainer === nb) {
        const childEl = nb.children[Math.min(range.startOffset, Math.max(0, nb.children.length - 1))];
        if (childEl && !isAtomicBlock(childEl)) {
          const tgt = childEl.getAttribute('data-block') === 'todo' ? (childEl.querySelector('.wn-todo-text') || childEl) : childEl;
          placeCaretInside(tgt, false);
          range = (sel && sel.rangeCount > 0) ? sel.getRangeAt(0) : null;
        } else {
          range = null;
        }
      }

      const activeMathTok = range
        ? (range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement)?.closest?.('.wn-lp-token.is-src[data-kind="mathblk"], .wn-lp-token.is-src[data-kind="math"]')
        : null;
      if (activeMathTok) {
        pushHistory(true);
        if (range && !range.collapsed) range.deleteContents();
        const mathBody = activeMathTok.querySelector('.wn-tok-body');
        const mathKind = activeMathTok.getAttribute('data-kind');
        if (mathBody) {
          let pasteTex = normalized.trim();
          if (pasteTex.startsWith('$$') && pasteTex.endsWith('$$') && pasteTex.length >= 4) {
            pasteTex = pasteTex.slice(2, -2).trim();
          } else if (pasteTex.startsWith('$') && pasteTex.endsWith('$') && pasteTex.length >= 2) {
            pasteTex = pasteTex.slice(1, -1).trim();
          }
          pasteTex = pasteTex.replace(/\n+/g, ' ');
          const tn = document.createTextNode(pasteTex);
          range.insertNode(tn);
          const nr = document.createRange();
          nr.setStartAfter(tn);
          nr.collapse(true);
          sel.removeAllRanges();
          sel.addRange(nr);
          const cleanInner = mathBody.textContent.replace(/\u200B/g, '');
          const spec = TOKEN_SPEC[mathKind];
          activeMathTok.setAttribute('data-md', spec.open + cleanInner + spec.close);
          if (mathKind === 'mathblk') syncMathBlockLivePreview(activeMathTok);
          persist(true);
          return true;
        }
      }

      if (!normalized.includes('\n')) {
        pushHistory(true);
        clearAtomicSelections();
        if (range && !range.collapsed) range.deleteContents();
        let curLine = (range && nb.contains(range.startContainer))
          ? getLineOfNode(nb, range.startContainer)
          : (targetLine && targetLine.parentNode === nb ? targetLine : selAtomicLine);
        if (curLine && isAtomicBlock(curLine)) {
          const nextEditable = focusEditableLineAfter(curLine);
          curLine = nextEditable;
          range = (sel && sel.rangeCount > 0) ? sel.getRangeAt(0) : null;
        }
        const isCurEmptyP = curLine && (curLine.getAttribute('data-block') || 'p') === 'p' &&
          !getLineText(curLine).trim() && !curLine.querySelector('img');
        const isBlockMd = !plainOnly && (/^(?:#{1,6} |> |- \[([ xX])\] |- |\d+\. |---$|<small>)/.test(normalized.trim()) || !!parseImageRowLine(normalized.trim()));

        if (isCurEmptyP && isBlockMd) {
          const newEl = createLineElement(normalized);
          newEl.classList.add('is-active');
          curLine.replaceWith(newEl);
          recordCaretLine(newEl);
          if (newEl.getAttribute('data-block') === 'image') {
            const afterLine = createLineElement('');
            newEl.after(afterLine);
            placeCaretInside(afterLine, false);
          } else {
            const target = newEl.getAttribute('data-block') === 'todo' ? (newEl.querySelector('.wn-todo-text') || newEl) : newEl;
            placeCaretInside(target, true);
          }
          persist(true);
          return true;
        }
        if (range && nb.contains(range.startContainer) && curLine && !isAtomicBlock(curLine)) {
          const hasInlineMd = !plainOnly && new RegExp(INLINE_TOKEN_RE.source).test(normalized);
          if (hasInlineMd) {
            const frag = renderInlineTextToNodes(normalized);
            const exitNode = document.createTextNode('\u200B');
            frag.appendChild(exitNode);
            range.insertNode(frag);
            const nr = document.createRange();
            nr.setStart(exitNode, 1);
            nr.collapse(true);
            sel.removeAllRanges();
            sel.addRange(nr);
          } else {
            const textNode = document.createTextNode(normalized);
            range.insertNode(textNode);
            const nr = document.createRange();
            nr.setStartAfter(textNode);
            nr.collapse(true);
            sel.removeAllRanges();
            sel.addRange(nr);
            if (!plainOnly) handleBlockAndInlineTriggers(null);
          }
        } else {
          const lastLine = nb.lastElementChild;
          if (lastLine && !isAtomicBlock(lastLine) && !isBlockMd) {
            const target = lastLine.getAttribute('data-block') === 'todo' ? (lastLine.querySelector('.wn-todo-text') || lastLine) : lastLine;
            if (target.childNodes.length === 1 && target.firstChild.nodeName === 'BR') target.innerHTML = '';
            target.appendChild(plainOnly ? document.createTextNode(normalized) : renderInlineTextToNodes(normalized));
            placeCaretInside(target, true);
          } else {
            const newLine = plainOnly ? createLineElement('') : createLineElement(normalized);
            if (plainOnly) {
              newLine.innerHTML = '';
              newLine.appendChild(document.createTextNode(normalized));
            }
            nb.appendChild(newLine);
            if (newLine.getAttribute('data-block') === 'image') {
              const afterLine = createLineElement('');
              newLine.after(afterLine);
              placeCaretInside(afterLine, false);
            } else {
              placeCaretInside(newLine.getAttribute('data-block') === 'todo' ? (newLine.querySelector('.wn-todo-text') || newLine) : newLine, true);
            }
          }
        }
        syncLastCaretFromSelection();
        persist(true);
        return true;
      }

      // Multi-line paste (supports tables, headings, lists, images): insert at caret position
      const pastedBlocks = plainOnly
        ? normalized.split('\n').map((ln) => {
            const p = createLineElement('');
            if (ln) {
              p.innerHTML = '';
              p.appendChild(document.createTextNode(ln));
            }
            return p;
          })
        : createBlockElementsFromMarkdown(normalized, { enforceLimit: true });
      if (!pastedBlocks) return true;
      pushHistory(true);
      clearAtomicSelections();
      if (range && !range.collapsed && selectionTouchesUneditableOrMultiLine(nb, range)) {
        deleteNonCollapsedSelectionSafely(range, { skipHistory: true, skipPersist: true });
        const selAfterDel = getShadowSelection();
        range = selAfterDel && selAfterDel.rangeCount > 0 ? selAfterDel.getRangeAt(0) : null;
      } else if (range && !range.collapsed) {
        range.deleteContents();
      }
      const hasStructuredPaste = !plainOnly && pastedBlocks.some(b => isAtomicBlock(b));
      const pasteLines = normalized.split('\n');
      const curLine = (range && nb.contains(range.startContainer))
        ? getLineOfNode(nb, range.startContainer)
        : (targetLine && targetLine.parentNode === nb ? targetLine : selAtomicLine);
      if (curLine && !isAtomicBlock(curLine) && !hasStructuredPaste && range && nb.contains(range.startContainer)) {
        const blk = curLine.getAttribute('data-block') || 'p';
        const contentRoot = blk === 'todo' ? (curLine.querySelector('.wn-todo-text') || curLine) : curLine;
        const tailR = document.createRange();
        tailR.selectNodeContents(contentRoot);
        tailR.setStart(range.endContainer, range.endOffset);
        const tailFrag = tailR.extractContents();
        const hasTail = !!(tailFrag.textContent.replace(/\u200B/g, '') || tailFrag.querySelector?.('*'));

        const headEmpty = !contentRoot.textContent.replace(/\u200B/g, '') && !contentRoot.querySelector('img');
        let prevEl;
        if (blk === 'p' && headEmpty && !plainOnly) {
          prevEl = createLineElement(pasteLines[0]);
          curLine.replaceWith(prevEl);
        } else {
          if (pasteLines[0]) {
            const brOnly = contentRoot.childNodes.length === 1 && contentRoot.firstChild.nodeName === 'BR';
            if (brOnly) contentRoot.innerHTML = '';
            contentRoot.appendChild(plainOnly ? document.createTextNode(pasteLines[0]) : renderInlineTextToNodes(pasteLines[0]));
          } else if (headEmpty) {
            contentRoot.innerHTML = '<br>';
          }
          prevEl = curLine;
        }

        for (let i = 1; i < pasteLines.length; i++) {
          let nl;
          if (plainOnly) {
            nl = createLineElement('');
            if (pasteLines[i]) {
              nl.innerHTML = '';
              nl.appendChild(document.createTextNode(pasteLines[i]));
            }
          } else {
            nl = createLineElement(pasteLines[i]);
          }
          prevEl.after(nl);
          prevEl = nl;
        }

        const lastTarget = prevEl.getAttribute('data-block') === 'todo'
          ? (prevEl.querySelector('.wn-todo-text') || prevEl)
          : prevEl;
        deactivateInactiveLines(nb, prevEl);
        prevEl.classList.add('is-active');
        recordCaretLine(prevEl);

        if (hasTail && !isAtomicBlock(prevEl)) {
          if (lastTarget.childNodes.length === 1 && lastTarget.firstChild.nodeName === 'BR') {
            lastTarget.innerHTML = '';
          }
          const marker = document.createTextNode('\u200B');
          lastTarget.appendChild(marker);
          lastTarget.appendChild(tailFrag);
          const nr = document.createRange();
          nr.setStart(marker, 1);
          nr.collapse(true);
          sel.removeAllRanges();
          sel.addRange(nr);
        } else if (!isAtomicBlock(prevEl)) {
          placeCaretInside(lastTarget, true);
        }
        ensureTrailingEditableLine();
        syncLastCaretFromSelection();
      } else {
        let lastEl = null;
        const curEmpty = curLine && !isAtomicBlock(curLine) &&
          !getLineText(curLine).trim() && !curLine.querySelector('img');
        pastedBlocks.forEach((el, idx) => {
          if (idx === 0 && curEmpty) {
            curLine.replaceWith(el);
          } else if (curLine && curLine.parentNode === nb) {
            (lastEl || curLine).after(el);
          } else if (lastEl && lastEl.parentNode === nb) {
            lastEl.after(el);
          } else {
            nb.appendChild(el);
          }
          lastEl = el;
        });
        const tailEl = ensureTrailingEditableLine();
        if (lastEl && !isAtomicBlock(lastEl)) {
          placeCaretInside(lastEl.getAttribute('data-block') === 'todo' ? (lastEl.querySelector('.wn-todo-text') || lastEl) : lastEl, true);
        } else if (lastEl && lastEl.getAttribute('data-block') === 'table') {
          const firstCell = lastEl.querySelector('th, td');
          if (firstCell) focusTableCell(firstCell, false);
          else placeCaretInside(tailEl, false);
        } else {
          placeCaretInside(tailEl, false);
        }
        syncLastCaretFromSelection();
      }
      persist(true);
      return true;
    }
    if (!plainOnly && rawHtml && rawHtml.includes('<img')) {
      try {
        const doc = new DOMParser().parseFromString(rawHtml, 'text/html');
        const img = doc?.querySelector?.('img[src]');
        if (img && img.getAttribute('src')) {
          const src = img.getAttribute('src');
          const rSnap = resolveTargetRange();
          const curLineSnap = (rSnap && nb.contains(rSnap.startContainer))
            ? getLineOfNode(nb, rSnap.startContainer)
            : (targetLine && targetLine.parentNode === nb ? targetLine : resolveSelectedAtomicLine());
          clearAtomicSelections();
          (src.startsWith('data:image/') ? Promise.resolve(src) : fetchImageAsCompressedDataUrl(src)).then((dataUrl) => storeImageDataUrl(dataUrl)).then((assetSrc) => {
            pushHistory(true);
            const imgLine = createLineElement(`![image](${assetSrc})`);
            const afterLine = createLineElement('');
            if (curLineSnap && curLineSnap.parentNode === nb) {
              curLineSnap.after(imgLine);
              imgLine.after(afterLine);
            } else {
              nb.appendChild(imgLine);
              nb.appendChild(afterLine);
            }
            placeCaretInside(afterLine, false);
            recordCaretLine(afterLine, { offset: 0, atEnd: false });
            persist(true);
          }).catch(() => showToast(t('editor.imgProcessFail')));
          return true;
        }
      } catch (_) {}
    }
    return false;
  }

  nb.addEventListener('paste', (e) => {
    e.stopPropagation();
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) {
      if (e.defaultPrevented && !t.readOnly && !t.disabled) {
        const plain = e.clipboardData?.getData('text/plain') || '';
        if (plain) insertPlainTextIntoControl(t, plain);
      }
      return;
    }
    const dt = e.clipboardData;
    if (!dt) return;
    const items = Array.from(dt.items || []);
    const imgItem = items.find(it => it.type && it.type.startsWith('image/'));
    const imageFile = imgItem ? imgItem.getAsFile() : null;
    const rawHtml = dt.getData('text/html') || '';
    const rawText = dt.getData('text/plain') || '';
    const activeCell = e.target?.closest ? e.target.closest('.wn-tbl th, .wn-tbl td') : null;
    const handled = applyPastePayloadToEditor(
      { plain: rawText, html: rawHtml, imageFile },
      { plainOnly: false, targetCell: activeCell }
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
    const lineEl = e.target?.closest ? e.target.closest('.wn-line') : (savedRange ? getLineOfNode(nb, savedRange.startContainer) : null);
    openRichContextMenu(e.clientX, e.clientY, {
      nb,
      savedRange,
      persist,
      pushHistory,
      noteEl,
      note,
      cellEl,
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

  noteEl._wnAppendMarkdown = (mdSnippet) => {
    const clean = (mdSnippet || '').trim();
    if (!clean) return false;
    const newLines = createBlockElementsFromMarkdown(clean, { enforceLimit: true });
    if (!newLines || newLines.length === 0) return false;
    pushHistory(true);

    let lastInserted = null;
    const isOnlyEmpty = nb.children.length === 1 &&
      !isAtomicBlock(nb.firstChild) &&
      !nb.firstChild.textContent.replace(/\u200B/g, '').trim() &&
      !nb.firstChild.querySelector('img');

    const refIdx = (lastCaretPos && typeof lastCaretPos.lineIdx === 'number')
      ? lastCaretPos.lineIdx
      : lastCaretLineIdx;

    if (isOnlyEmpty) {
      nb.innerHTML = '';
      newLines.forEach(el => nb.appendChild(el));
      lastInserted = newLines[newLines.length - 1];
      ensureTrailingEditableLine();
      recordCaretLine(lastInserted, { atEnd: true });
    } else if (refIdx >= 0 && refIdx < nb.children.length) {
      const refLine = nb.children[refIdx];
      const refEmpty = !isAtomicBlock(refLine) &&
        !refLine.textContent.replace(/\u200B/g, '').trim() &&
        !refLine.querySelector('img');
      if (refEmpty) {
        const frag = document.createDocumentFragment();
        newLines.forEach(el => frag.appendChild(el));
        refLine.replaceWith(frag);
        lastInserted = newLines[newLines.length - 1];
        ensureTrailingEditableLine();
        recordCaretLine(lastInserted, { atEnd: true });
      } else if (isAtomicBlock(refLine)) {
        let anchor = refLine;
        newLines.forEach(el => {
          anchor.after(el);
          anchor = el;
        });
        lastInserted = newLines[newLines.length - 1];
        ensureTrailingEditableLine();
        recordCaretLine(lastInserted, { atEnd: true });
      } else {
        const isSingleInline = !clean.includes('\n') &&
          newLines.length === 1 &&
          !isAtomicBlock(newLines[0]) &&
          (newLines[0].getAttribute('data-block') || 'p') === 'p' &&
          !newLines[0].querySelector('.wn-lp-token[data-kind="mathblk"]');
        const { range, root } = buildRangeAtCaretPos(refLine, lastCaretPos);
        if (isSingleInline) {
          if (root.childNodes.length === 1 && root.firstChild.nodeName === 'BR') {
            root.innerHTML = '';
            range.selectNodeContents(root);
            range.collapse(true);
          }
          const pre = document.createRange();
          pre.selectNodeContents(root);
          pre.setEnd(range.startContainer, range.startOffset);
          const beforeLen = pre.toString().replace(/\u200B/g, '').length;
          const frag = renderInlineTextToNodes(clean);
          const insertedLen = (frag.textContent || '').replace(/\u200B/g, '').length;
          range.insertNode(frag);
          const totalLen = (root.textContent || '').replace(/\u200B/g, '').length;
          const nextOffset = Math.min(totalLen, beforeLen + insertedLen);
          lastInserted = refLine;
          ensureTrailingEditableLine();
          const curIdx = Array.prototype.indexOf.call(nb.children, refLine);
          lastCaretLineIdx = curIdx;
          lastCaretPos = { lineIdx: curIdx, offset: nextOffset, atEnd: nextOffset >= totalLen };
        } else {
          const tailR = document.createRange();
          tailR.selectNodeContents(root);
          tailR.setStart(range.startContainer, range.startOffset);
          const tailFrag = tailR.extractContents();
          const hasHead = !!(root.textContent.replace(/\u200B/g, '') || root.querySelector('img, .wn-lp-token'));
          const hasTail = !!(tailFrag.textContent.replace(/\u200B/g, '') || tailFrag.querySelector?.('*'));
          if (!hasHead && hasTail) {
            if (root.childNodes.length === 1 && root.firstChild.nodeName === 'BR') root.innerHTML = '';
            root.appendChild(tailFrag);
            newLines.forEach(el => refLine.before(el));
            lastInserted = newLines[newLines.length - 1];
            ensureTrailingEditableLine();
            recordCaretLine(lastInserted, { atEnd: true });
          } else if (hasHead && hasTail) {
            let anchor = refLine;
            newLines.forEach(el => {
              anchor.after(el);
              anchor = el;
            });
            lastInserted = newLines[newLines.length - 1];
            if (!isAtomicBlock(lastInserted) && (lastInserted.getAttribute('data-block') || 'p') === 'p' && !lastInserted.querySelector('.wn-lp-token[data-kind="mathblk"]')) {
              const liTarget = lastInserted;
              const beforeTailLen = (liTarget.textContent || '').replace(/\u200B/g, '').length;
              liTarget.appendChild(tailFrag);
              ensureTrailingEditableLine();
              const liIdx = Array.prototype.indexOf.call(nb.children, lastInserted);
              lastCaretLineIdx = liIdx;
              lastCaretPos = { lineIdx: liIdx, offset: beforeTailLen, atEnd: false };
            } else {
              const tailLine = createLineElement('');
              tailLine.innerHTML = '';
              tailLine.appendChild(tailFrag);
              lastInserted.after(tailLine);
              ensureTrailingEditableLine();
              recordCaretLine(lastInserted, { atEnd: true });
            }
          } else {
            if (!hasHead && !hasTail) {
              const frag = document.createDocumentFragment();
              newLines.forEach(el => frag.appendChild(el));
              refLine.replaceWith(frag);
            } else {
              let anchor = refLine;
              newLines.forEach(el => {
                anchor.after(el);
                anchor = el;
              });
            }
            lastInserted = newLines[newLines.length - 1];
            ensureTrailingEditableLine();
            recordCaretLine(lastInserted, { atEnd: true });
          }
        }
      }
    } else {
      newLines.forEach(el => nb.appendChild(el));
      lastInserted = newLines[newLines.length - 1];
      ensureTrailingEditableLine();
      recordCaretLine(lastInserted, { atEnd: true });
    }

    requestAnimationFrame(() => {
      const wrap = nb.closest('.nb-wrap');
      if (!wrap || !lastInserted) return;
      const lr = lastInserted.getBoundingClientRect();
      const wr = wrap.getBoundingClientRect();
      if (lr.bottom > wr.bottom - 12) wrap.scrollTop += (lr.bottom - wr.bottom + 24);
      else if (lr.top < wr.top + 8) wrap.scrollTop -= (wr.top - lr.top + 16);
    });
    persist(true);
  };

  noteEl._wnDestroy = () => {
    editorAbort.abort();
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
