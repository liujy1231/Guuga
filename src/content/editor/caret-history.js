// Per-note caret snapshot/restore, active line tracking, and independent undo/redo history.
import { renumberOrderedLists } from './code-blocks.js';
import {
  isAtomicBlock,
  createBlockElementsFromMarkdown,
  createLineElement,
  serializeEditorToMarkdown,
  getLineOfNode,
  placeCaretInside,
  syncBlockSourcePrefix,
} from './blocks.js';
import { deactivateInactiveLines } from './source-markers.js';

export function createEditorCaretHistory({
  nb,
  note,
  allSel,
  getShadowSelection,
  ensureTrailingEditableLine,
  wireAllCodeBlocks,
  cleanupZombieTokens,
  saveNote,
  updateSidebarList,
}) {
  const historyUndo = [{ md: note.content || '', caret: { lineIdx: 0, offset: 0, atEnd: true } }];
  const historyRedo = [];
  let histTimer = null;
  let lastHistCommitTs = 0;
  let lastCaretLineIdx = -1;
  let lastCaretPos = null;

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

  function restoreFromMarkdown(entry) {
    allSel.clear();
    const md = typeof entry === 'string' ? entry : (entry?.md || '');
    const caret = typeof entry === 'object' ? entry?.caret : null;
    nb.innerHTML = '';
    const blocks = md ? createBlockElementsFromMarkdown(md) : [createLineElement('')];
    if (blocks.length === 0) nb.appendChild(createLineElement(''));
    else blocks.forEach((el) => nb.appendChild(el));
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

  return {
    captureCaretPosition,
    restoreCaretPosition,
    recordCaretLine,
    syncLastCaretFromSelection,
    buildRangeAtCaretPos,
    pushHistory,
    restoreFromMarkdown,
    undoNote,
    redoNote,
    persist,
    getLastCaretLineIdx: () => lastCaretLineIdx,
    getLastCaretPos: () => lastCaretPos,
    setLastCaret(idx, pos) {
      lastCaretLineIdx = idx;
      lastCaretPos = pos;
    },
    dispose() {
      clearTimeout(histTimer);
      histTimer = null;
    },
  };
}
