// Appends Markdown snippets into the editor at the last recorded caret position.
import { renderInlineTextToNodes } from './inline-tokens.js';
import {
  isAtomicBlock,
  createBlockElementsFromMarkdown,
  createLineElement,
} from './blocks.js';

export function createAppendMarkdownHandler({
  nb,
  pushHistory,
  persist,
  ensureTrailingEditableLine,
  recordCaretLine,
  buildRangeAtCaretPos,
  getLastCaretLineIdx,
  getLastCaretPos,
  setLastCaret,
}) {
  return function appendMarkdown(mdSnippet) {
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

    const lastCaretPos = getLastCaretPos();
    const refIdx = (lastCaretPos && typeof lastCaretPos.lineIdx === 'number')
      ? lastCaretPos.lineIdx
      : getLastCaretLineIdx();

    if (isOnlyEmpty) {
      nb.innerHTML = '';
      newLines.forEach((el) => nb.appendChild(el));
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
        newLines.forEach((el) => frag.appendChild(el));
        refLine.replaceWith(frag);
        lastInserted = newLines[newLines.length - 1];
        ensureTrailingEditableLine();
        recordCaretLine(lastInserted, { atEnd: true });
      } else if (isAtomicBlock(refLine)) {
        let anchor = refLine;
        newLines.forEach((el) => {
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
          setLastCaret(curIdx, { lineIdx: curIdx, offset: nextOffset, atEnd: nextOffset >= totalLen });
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
            newLines.forEach((el) => refLine.before(el));
            lastInserted = newLines[newLines.length - 1];
            ensureTrailingEditableLine();
            recordCaretLine(lastInserted, { atEnd: true });
          } else if (hasHead && hasTail) {
            let anchor = refLine;
            newLines.forEach((el) => {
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
              setLastCaret(liIdx, { lineIdx: liIdx, offset: beforeTailLen, atEnd: false });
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
              newLines.forEach((el) => frag.appendChild(el));
              refLine.replaceWith(frag);
            } else {
              let anchor = refLine;
              newLines.forEach((el) => {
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
      newLines.forEach((el) => nb.appendChild(el));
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
    return true;
  };
}
