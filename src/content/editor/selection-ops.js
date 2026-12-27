// Multi-line / cross-token / atomic-block selection serialization and safe bulk deletion.
import { renumberOrderedLists } from './code-blocks.js';
import {
  isAtomicBlock,
  createLineElement,
  serializeInlineNodes,
  serializeLineToMarkdown,
  getLineOfNode,
  placeCaretInside,
} from './blocks.js';

export function serializeSelectionToMarkdown(nb, range) {
  if (!range || range.collapsed) return '';
  const allLines = Array.from(nb.children);
  const startLine = getLineOfNode(nb, range.startContainer) || allLines[0];
  const endLine = getLineOfNode(nb, range.endContainer) || allLines[allLines.length - 1];
  const sIdx = allLines.indexOf(startLine);
  const eIdx = allLines.indexOf(endLine);
  if (sIdx < 0 || eIdx < 0) return serializeInlineNodes(range.cloneContents());

  const getBlockPrefix = (lineEl) => {
    const blk = lineEl.getAttribute('data-block') || 'p';
    const indent = '  '.repeat(Number(lineEl.getAttribute('data-indent') || 0));
    if (/^h[1-6]$/.test(blk)) return `${'#'.repeat(Number(blk[1]))} `;
    if (blk === 'quote') return '> ';
    if (blk === 'ul') return `${indent}- `;
    if (blk === 'ol') return `${indent}${lineEl.getAttribute('data-ol-num') || '1'}. `;
    if (blk === 'todo') return `${indent}- [${lineEl.getAttribute('data-checked') === 'true' ? 'x' : ' '}] `;
    return '';
  };

  const isAtLineStart = (lineEl, container, offset) => {
    if (isAtomicBlock(lineEl) || container === nb) return true;
    const root = lineEl.getAttribute('data-block') === 'todo' ? (lineEl.querySelector('.wn-todo-text') || lineEl) : lineEl;
    try {
      const pre = document.createRange();
      pre.selectNodeContents(root);
      const sourcePrefix = root === lineEl ? lineEl.querySelector(':scope > .wn-block-prefix') : null;
      if (sourcePrefix) pre.setStartAfter(sourcePrefix);
      pre.setEnd(container, offset);
      return pre.toString().replace(/\u200B/g, '').length === 0;
    } catch (_) { return false; }
  };

  const isAtLineEnd = (lineEl, container, offset) => {
    if (isAtomicBlock(lineEl) || container === nb) return true;
    const root = lineEl.getAttribute('data-block') === 'todo' ? (lineEl.querySelector('.wn-todo-text') || lineEl) : lineEl;
    try {
      const post = document.createRange();
      post.selectNodeContents(root);
      post.setStart(container, offset);
      return post.toString().replace(/\u200B/g, '').length === 0;
    } catch (_) { return false; }
  };

  // Single-line selection
  if (sIdx === eIdx) {
    if (isAtomicBlock(startLine)) {
      if (startLine.getAttribute('data-block') === 'table') {
        const tblCell = (range.commonAncestorContainer.nodeType === 1 ? range.commonAncestorContainer : range.commonAncestorContainer.parentElement)?.closest?.('.wn-tbl th, .wn-tbl td');
        if (tblCell) return range.toString().replace(/\u200B/g, '');
      }
      return serializeLineToMarkdown(startLine);
    }
    const atStart = isAtLineStart(startLine, range.startContainer, range.startOffset);
    const atEnd = isAtLineEnd(startLine, range.endContainer, range.endOffset);
    const inner = serializeInlineNodes(range.cloneContents());
    if (atStart && atEnd) {
      if (startLine.getAttribute('data-block') === 'caption') return `<small>${inner}</small>`;
      return getBlockPrefix(startLine) + inner;
    }
    return inner;
  }

  // Multi-line selection
  const outLines = [];
  for (let idx = sIdx; idx <= eIdx; idx++) {
    const lineEl = allLines[idx];
    if (isAtomicBlock(lineEl)) {
      outLines.push(serializeLineToMarkdown(lineEl));
      continue;
    }
    if (idx > sIdx && idx < eIdx) {
      outLines.push(serializeLineToMarkdown(lineEl));
      continue;
    }
    const root = lineEl.getAttribute('data-block') === 'todo' ? (lineEl.querySelector('.wn-todo-text') || lineEl) : lineEl;
    const subR = document.createRange();
    subR.selectNodeContents(root);
    if (idx === sIdx) {
      try { subR.setStart(range.startContainer, range.startOffset); } catch (_) {}
      const inner = serializeInlineNodes(subR.cloneContents());
      const atStart = isAtLineStart(lineEl, range.startContainer, range.startOffset);
      outLines.push((atStart ? getBlockPrefix(lineEl) : '') + inner);
    } else {
      try { subR.setEnd(range.endContainer, range.endOffset); } catch (_) {}
      const inner = serializeInlineNodes(subR.cloneContents());
      outLines.push(getBlockPrefix(lineEl) + inner);
    }
  }
  return outLines.join('\n').replace(/\u00A0/g, ' ');
}

export function deleteNonCollapsedSelectionSafely(nb, range, ctx, { skipHistory = false, skipPersist = false } = {}) {
  if (!range || range.collapsed) return false;
  const {
    pushHistory,
    persist,
    getShadowSelection,
    ensureTrailingEditableLine,
    syncLastCaretFromSelection,
  } = ctx;

  if (!skipHistory) pushHistory(true);

  let startLine = range.startContainer === nb
    ? (nb.children[Math.min(range.startOffset, Math.max(0, nb.children.length - 1))] || nb.firstElementChild)
    : getLineOfNode(nb, range.startContainer);
  let endLine = range.endContainer === nb
    ? (nb.children[Math.max(0, Math.min(range.endOffset - 1, nb.children.length - 1))] || nb.lastElementChild)
    : getLineOfNode(nb, range.endContainer);

  if (!startLine || !endLine) {
    nb.innerHTML = '';
    const p = createLineElement('');
    nb.appendChild(p);
    placeCaretInside(p, false);
    if (!skipPersist) persist(true);
    return true;
  }

  const linesArr = Array.from(nb.children);
  let sIdx = linesArr.indexOf(startLine);
  let eIdx = linesArr.indexOf(endLine);
  if (sIdx > eIdx) {
    [sIdx, eIdx] = [eIdx, sIdx];
    [startLine, endLine] = [endLine, startLine];
  }

  // If selection is within a single line touching uneditable inline tokens
  if (sIdx === eIdx) {
    if (isAtomicBlock(startLine)) {
      const nextTarget = startLine.nextElementSibling || startLine.previousElementSibling;
      startLine.remove();
      const fallback = ensureTrailingEditableLine();
      const focusEl = (nextTarget && nextTarget.parentNode === nb && !isAtomicBlock(nextTarget)) ? nextTarget : fallback;
      if (focusEl && !isAtomicBlock(focusEl)) placeCaretInside(focusEl, false);
      if (!skipPersist) persist(true);
      return true;
    }
    const blk = startLine.getAttribute('data-block') || 'p';
    const root = blk === 'todo' ? (startLine.querySelector('.wn-todo-text') || startLine) : startLine;
    const headR = document.createRange();
    headR.selectNodeContents(root);
    headR.setEnd(range.startContainer, range.startOffset);
    const headFrag = headR.cloneContents();

    const tailR = document.createRange();
    tailR.selectNodeContents(root);
    tailR.setStart(range.endContainer, range.endOffset);
    const tailFrag = tailR.cloneContents();

    const sel = getShadowSelection();
    root.innerHTML = '';
    root.appendChild(headFrag);
    const marker = document.createTextNode('\u200B');
    root.appendChild(marker);
    root.appendChild(tailFrag);
    if (!root.textContent.replace(/\u200B/g, '') && !root.querySelector('img, .wn-lp-token')) {
      root.innerHTML = '<br>';
      placeCaretInside(root, false);
    } else if (sel) {
      const nr = document.createRange();
      nr.setStart(marker, 1);
      nr.collapse(true);
      sel.removeAllRanges();
      sel.addRange(nr);
    }
    if (!skipPersist) persist(true);
    return true;
  }

  // Multi-line selection (potentially spanning atomic blocks & tokens)
  let headFrag = null;
  if (!isAtomicBlock(startLine) && range.startContainer !== nb) {
    const sBlk = startLine.getAttribute('data-block') || 'p';
    const sRoot = sBlk === 'todo' ? (startLine.querySelector('.wn-todo-text') || startLine) : startLine;
    if (sRoot.contains(range.startContainer)) {
      const headR = document.createRange();
      headR.selectNodeContents(sRoot);
      headR.setEnd(range.startContainer, range.startOffset);
      headFrag = headR.cloneContents();
      headFrag.querySelectorAll?.('.wn-block-prefix').forEach((n) => n.remove());
    }
  }

  let tailFrag = null;
  if (!isAtomicBlock(endLine) && range.endContainer !== nb) {
    const eBlk = endLine.getAttribute('data-block') || 'p';
    const eRoot = eBlk === 'todo' ? (endLine.querySelector('.wn-todo-text') || endLine) : endLine;
    if (eRoot.contains(range.endContainer)) {
      const tailR = document.createRange();
      tailR.selectNodeContents(eRoot);
      tailR.setStart(range.endContainer, range.endOffset);
      tailFrag = tailR.cloneContents();
      tailFrag.querySelectorAll?.('.wn-block-prefix').forEach((n) => n.remove());
    }
  }

  for (let k = eIdx; k > sIdx; k--) {
    linesArr[k]?.remove();
  }

  const hasHead = !!(headFrag && (headFrag.textContent.replace(/\u200B/g, '') || headFrag.querySelector?.('img, .wn-lp-token')));
  const hasTail = !!(tailFrag && (tailFrag.textContent.replace(/\u200B/g, '') || tailFrag.querySelector?.('img, .wn-lp-token')));

  let anchorLine = startLine;
  if (isAtomicBlock(startLine) || (!hasHead && !hasTail && (startLine.getAttribute('data-block') || 'p') !== 'p')) {
    const pLine = createLineElement('');
    startLine.replaceWith(pLine);
    anchorLine = pLine;
  }

  const aBlk = anchorLine.getAttribute('data-block') || 'p';
  const aRoot = aBlk === 'todo' ? (anchorLine.querySelector('.wn-todo-text') || anchorLine) : anchorLine;
  aRoot.innerHTML = '';
  if (hasHead) aRoot.appendChild(headFrag);
  const marker = document.createTextNode('\u200B');
  aRoot.appendChild(marker);
  if (hasTail) aRoot.appendChild(tailFrag);

  if (!aRoot.textContent.replace(/\u200B/g, '') && !aRoot.querySelector('img, .wn-lp-token')) {
    aRoot.innerHTML = '<br>';
    placeCaretInside(aRoot, false);
  } else {
    const sel = getShadowSelection();
    if (sel) {
      const nr = document.createRange();
      nr.setStart(marker, 1);
      nr.collapse(true);
      sel.removeAllRanges();
      sel.addRange(nr);
    }
  }
  ensureTrailingEditableLine();
  renumberOrderedLists(nb);
  syncLastCaretFromSelection();
  if (!skipPersist) persist(true);
  return true;
}
