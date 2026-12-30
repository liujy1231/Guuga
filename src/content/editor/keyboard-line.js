// Line-level keyboard navigation (arrow across atomic blocks, Tab indent/jump-out) and Enter splitting.
import { isTableSeparatorLine, splitTableRow, parseTableAlign } from '../parsers.js';
import { matchFenceOpen } from '../../shared/table-core.mjs';
import { collapseTokenEl } from './inline-tokens.js';
import { createCodeBlockElement, renumberOrderedLists } from './code-blocks.js';
import { createTableBlockElement } from './tables.js';
import {
  isAtomicBlock,
  createLineElement,
  serializeLineToMarkdown,
  placeCaretInside,
  tryJumpOverClosingPair,
  syncBlockSourcePrefix,
} from './blocks.js';
import { deactivateInactiveLines, getLineText } from './source-markers.js';

export function handleLineNavigationKeydown(e, {
  nb,
  sel,
  range,
  line,
  blk,
  clearAtomicSelections,
  syncLastCaretFromSelection,
  persist,
}) {
  // 2b. ArrowDown / ArrowUp crossing an adjacent atomic block (image / table / code) cleanly
  if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !e.shiftKey && range.collapsed) {
    const sibling = e.key === 'ArrowDown' ? line.nextElementSibling : line.previousElementSibling;
    if (sibling && isAtomicBlock(sibling)) {
      e.preventDefault();
      clearAtomicSelections();
      if (sibling.getAttribute('data-block') === 'code') { sibling._wnFocusInput?.(); return true; }
      const targetSel = sibling.getAttribute('data-block') === 'image'
        ? (sibling.querySelector('.wn-img-item') || sibling)
        : sibling;
      targetSel.classList.add('is-selected');
      sel.removeAllRanges();
      return true;
    }
  }

  // 3. Tab / Shift+Tab: pair-symbol jump-out FIRST -> list indentation -> keep focus inside note on plain lines
  if (e.key === 'Tab') {
    e.preventDefault();
    if (!e.shiftKey && tryJumpOverClosingPair(range, sel, line)) {
      syncLastCaretFromSelection();
      return true;
    }
    if (blk === 'ul' || blk === 'ol' || blk === 'todo') {
      let ind = Number(line.getAttribute('data-indent') || 0);
      ind = e.shiftKey ? Math.max(0, ind - 1) : Math.min(3, ind + 1);
      line.setAttribute('data-indent', String(ind));
      line.style.setProperty('--indent', String(ind));
      if (blk === 'ol' || blk === 'ul' || blk === 'todo') renumberOrderedLists(nb);
      syncBlockSourcePrefix(line, true);
      persist(true);
      return true;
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
    return true;
  }

  return false;
}

export function handleEnterKeydown(e, {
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
}) {
  // 5. Enter key: standard Obsidian/Typora behavior for headings, lists, quotes, todos
  if (e.key !== 'Enter' || e.shiftKey) return false;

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
    return true;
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
        return true;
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
    return true;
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
  return true;
}
