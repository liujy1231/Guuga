// Block-level and inline Markdown auto-triggers executed on editor input.
import { matchFenceOpen } from '../../shared/table-core.mjs';
import {
  TOKEN_SPEC,
  createRenderedToken,
  syncMathBlockLivePreview,
  createActiveEditableToken,
} from './inline-tokens.js';
import { createCodeBlockElement } from './code-blocks.js';
import {
  createLineElement,
  getLineOfNode,
  placeCaretInside,
  exitActiveToken,
  normalizeAdjacentTextNodes,
  syncBlockSourcePrefix,
} from './blocks.js';
import {
  deactivateInactiveLines,
  getFirstEditableContentNode,
  handleInlineDelimiterEdit,
  parseListShortcut,
  syncOrApplyBlockPrefix,
} from './source-markers.js';

export function createInputTriggerHandler({
  nb,
  getShadowSelection,
  recordCaretLine,
  syncLastCaretFromSelection,
  pushHistory,
  persist,
  ensureTrailingEditableLine,
  wireCodeBlockCallbacks,
}) {
  return function handleBlockAndInlineTriggers(inputEvent) {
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
      } else if (/^> $/.test(textBefore)) newBlock = 'quote';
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
  };
}
