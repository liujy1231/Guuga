// Standard Markdown/IDE shortcuts, line moves, delimiter deletes, and active inline-token key handling.
import { TOKEN_SPEC, syncMathBlockLivePreview, collapseTokenEl } from './inline-tokens.js';
import { renumberOrderedLists } from './code-blocks.js';
import {
  isAtomicBlock,
  createLineElement,
  serializeLineToMarkdown,
  getLineOfNode,
  placeCaretInside,
  exitActiveToken,
  exitActiveTokenLeft,
  tryJumpOverClosingPair,
  unwrapInlineToken,
} from './blocks.js';
import {
  applyBlockPrefixEdit,
  deactivateInactiveLines,
  getLineText,
  selectionTouchesUneditableOrMultiLine,
} from './source-markers.js';

export function createShortcutsAndTokenKeydownHandler({
  nb,
  allSel,
  clearAllNoteCtx,
  getShadowSelection,
  getFindApi,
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
}) {
  let pendingCloseChars = null;

  function consumePendingCloseChar(e, mod) {
    // Swallow remaining closing delimiter char(s) right after auto-exiting a multi-char token (e.g. **bold**)
    if (pendingCloseChars && !e.isComposing) {
      const matchesPending = e.key === pendingCloseChars.ch || (pendingCloseChars.ch === '$' && e.key === '￥');
      if (!mod && !e.altKey && (Date.now() - pendingCloseChars.ts < 800) && matchesPending && pendingCloseChars.remaining > 0) {
        e.preventDefault();
        pendingCloseChars.remaining -= 1;
        if (pendingCloseChars.remaining <= 0) pendingCloseChars = null;
        return true;
      }
      if (e.key !== 'Shift' && e.key !== 'Control' && e.key !== 'Meta' && e.key !== 'Alt') {
        pendingCloseChars = null;
      }
    }
    return false;
  }

  function handleShortcutsAndTokenKeydown(e, { mod, kLow, sel, range }) {
    const findApi = getFindApi?.();

    // 1. Standard Markdown & IDE Shortcuts
    if (mod && !e.altKey) {
      if (kLow === 'a' && !e.shiftKey) {
        e.preventDefault();
        e.stopPropagation();
        selectAllEditorContents();
        return { handled: true };
      }
      if (kLow === 'f') {
        e.preventDefault();
        e.stopPropagation();
        allSel.clear();
        const pre = (range && !range.collapsed) ? range.toString().replace(/\u200B/g, '').split('\n')[0].trim() : '';
        findApi?.open({ showReplace: false, prefill: pre });
        return { handled: true };
      }
      if (kLow === 'h' && !e.shiftKey) {
        e.preventDefault();
        e.stopPropagation();
        allSel.clear();
        const pre = (range && !range.collapsed) ? range.toString().replace(/\u200B/g, '').split('\n')[0].trim() : '';
        findApi?.open({ showReplace: true, prefill: pre });
        return { handled: true };
      }
      if (kLow === 'd' && !e.shiftKey) {
        e.preventDefault();
        e.stopPropagation();
        allSel.clear();
        findApi?.handleCtrlD();
        return { handled: true };
      }
      if (e.key === '\\' || e.code === 'Backslash') {
        e.preventDefault();
        e.stopPropagation();
        const rClear = allSel.isActive() ? (() => { const r = document.createRange(); r.selectNodeContents(nb); return r; })() : null;
        clearSelectionInEditor(nb, persist, rClear, pushHistory);
        allSel.clear();
        return { handled: true };
      }
      if (kLow === 'k' && e.shiftKey) {
        if (allSel.isActive()) {
          e.preventDefault();
          e.stopPropagation();
          allSel.clearAllContent(clearAllNoteCtx);
          return { handled: true };
        }
        const curLine = range ? getLineOfNode(nb, range.startContainer) : null;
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
          return { handled: true };
        }
      }
      if (e.key === 'Enter' && !e.shiftKey && range) {
        allSel.clear();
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
          return { handled: true };
        }
      }
      const fmtKind = kLow === 'b' ? 'bold' : kLow === 'i' ? 'italic' : kLow === 'e' ? 'code' : kLow === 'm' ? 'math' : (kLow === 's' && e.shiftKey) ? 'strike' : (kLow === 'h' && e.shiftKey) ? 'highlight' : null;
      if (fmtKind) {
        e.preventDefault();
        if (allSel.isActive()) {
          if (nb.children.length !== 1 || isAtomicBlock(nb.firstElementChild)) return { handled: true };
          const sr = document.createRange();
          sr.selectNodeContents(nb.firstElementChild);
          sel?.removeAllRanges();
          sel?.addRange(sr);
          allSel.clear();
        }
        toggleInlineToken(nb, fmtKind, persist, null, pushHistory);
        return { handled: true };
      }
      if (['1', '2', '3', '0'].includes(kLow)) {
        if (allSel.isActive() && (nb.children.length > 1 || isAtomicBlock(nb.firstElementChild))) {
          e.preventDefault();
          return { handled: true };
        }
        const line = allSel.isActive() ? nb.firstElementChild : (range ? getLineOfNode(nb, range.startContainer) : null);
        if (line && !isAtomicBlock(line)) {
          e.preventDefault();
          allSel.clear();
          setLineBlockType(nb, line, kLow === '0' ? 'p' : `h${kLow}`, persist, pushHistory);
          return { handled: true };
        }
      }
    }

    if (!range) return { handled: true };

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
          return { handled: true };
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
          return { handled: true };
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
            allSel.clear();
            pushHistory(true);
            const dup = createLineElement(serializeLineToMarkdown(curLine));
            if (e.key === 'ArrowUp') curLine.before(dup);
            else curLine.after(dup);
            renumberOrderedLists(nb);
            const newIdx = Array.prototype.indexOf.call(nb.children, dup);
            restoreCaretPosition({ lineIdx: newIdx, offset: caretSnap.offset, atEnd: caretSnap.atEnd });
            persist(true);
            return { handled: true };
          }
        } else {
          const sib = e.key === 'ArrowUp' ? curLine.previousElementSibling : curLine.nextElementSibling;
          if (sib) {
            e.preventDefault();
            e.stopPropagation();
            allSel.clear();
            pushHistory(true);
            if (e.key === 'ArrowUp') sib.before(curLine);
            else sib.after(curLine);
            renumberOrderedLists(nb);
            const newIdx = Array.prototype.indexOf.call(nb.children, curLine);
            restoreCaretPosition({ lineIdx: newIdx, offset: caretSnap.offset, atEnd: caretSnap.atEnd });
            persist(true);
            return { handled: true };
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
          return { handled: true };
        }
      }
      if (selectionTouchesUneditableOrMultiLine(nb, range)) {
        e.preventDefault();
        deleteNonCollapsedSelectionSafely(range);
        return { handled: true };
      }
    }
    if (!mod && !e.altKey && !e.isComposing && !range.collapsed && e.key.length === 1 && selectionTouchesUneditableOrMultiLine(nb, range)) {
      deleteNonCollapsedSelectionSafely(range);
      sel = getShadowSelection();
      range = sel && sel.rangeCount > 0 ? sel.getRangeAt(0) : null;
      if (!range) return { handled: true };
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
          return { handled: true };
        }
      } else if (spec && range.collapsed) {
        const innerClean = body.textContent.replace(/\u200B/g, '');
        const activeTokNode = range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement;
        const activeDelimiter = activeTokNode?.closest?.('.wn-d-open, .wn-d-close');
        if (activeDelimiter) {
          if (e.key === 'Enter') e.preventDefault();
          return { handled: true };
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
          return { handled: true };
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
          return { handled: true };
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
            return { handled: true };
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
          return { handled: true };
        }

        // Non-empty token: Backspace at start or Delete at end unwraps format markers while preserving inner text
        if (innerClean.length > 0 && ((e.key === 'Backspace' && atStart) || (e.key === 'Delete' && atEnd))) {
          e.preventDefault();
          pushHistory(true);
          unwrapInlineToken(activeTok, e.key === 'Backspace', persist);
          return { handled: true };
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
          return { handled: true };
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
          return { handled: true };
        }

        // ArrowLeft at offset 0 collapses & exits to the left of token
        if (e.key === 'ArrowLeft' && atStart) {
          e.preventDefault();
          const dOpen = activeTok.querySelector('.wn-d-open');
          if (dOpen) placeCaretInside(dOpen, true);
          else exitActiveTokenLeft(activeTok, nb, () => persist(true));
          return { handled: true };
        }

        // Tab inside active token: first jump over closing bracket/quote if immediately ahead, else exit & fold token
        if (e.key === 'Tab' && !e.shiftKey) {
          e.preventDefault();
          if (tryJumpOverClosingPair(range, sel, body)) {
            syncLastCaretFromSelection();
            return { handled: true };
          }
          exitActiveToken(activeTok, nb, () => persist(true));
          return { handled: true };
        }

        const closeCh = spec.close[0];
        const closeMatchesKey = (e.key === closeCh) || (closeCh === '$' && e.key === '￥');
        const exitedByCloseChar = (closeMatchesKey && atEnd && innerClean.length > 0 && !mod && !e.altKey);
        if (e.key === 'ArrowRight' && atEnd) {
          e.preventDefault();
          const dClose = activeTok.querySelector('.wn-d-close');
          if (dClose) placeCaretInside(dClose, false);
          else exitActiveToken(activeTok, nb, () => persist(true));
          return { handled: true };
        }
        if (exitedByCloseChar) {
          e.preventDefault();
          exitActiveToken(activeTok, nb, () => persist(true));
          if (exitedByCloseChar && spec.close.length > 1) {
            pendingCloseChars = { ch: closeCh, remaining: spec.close.length - 1, ts: Date.now() };
          }
          return { handled: true };
        }
      }
    }

    return { handled: false, sel, range, activeTok };
  }

  return { consumePendingCloseChar, handleShortcutsAndTokenKeydown };
}
