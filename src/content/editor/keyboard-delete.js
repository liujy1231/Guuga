// Collapsed Backspace/Delete, formatted-block outdent/reset, and host-prevented delete fallback.
import { expandTokenEl } from './inline-tokens.js';
import { renumberOrderedLists } from './code-blocks.js';
import {
  isAtomicBlock,
  createLineElement,
  serializeInlineNodes,
  getLineOfNode,
  placeCaretInside,
  syncBlockSourcePrefix,
} from './blocks.js';
import { getLineText } from './source-markers.js';

export function getMeaningfulBoundaryChild(root, fromEnd = false) {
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

export function createDeleteKeyHandler({
  nb,
  getShadowSelection,
  pushHistory,
  persist,
  clearAtomicSelections,
  cleanupZombieTokens,
  handleBlockAndInlineTriggers,
}) {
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

  function handleCollapsedDeleteKeydown(e, { sel, range, line, blk, activeTok }) {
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
            return true;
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
            return true;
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
          return true;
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
                return true;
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
              return true;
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
              return true;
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
            return true;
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
          return true;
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
          return true;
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
              return true;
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
            return true;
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
            return true;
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
        return true;
      }
    }

    return false;
  }

  return { handleCollapsedDeleteKeydown, runNativeOrManualDelete };
}
