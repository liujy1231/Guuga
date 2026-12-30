// Clipboard paste payload dispatcher for plain text, rich Markdown, images, tables, and math tokens.
import { t } from '../state.js';
import { escapeTableCellMd, parseImageRowLine } from '../parsers.js';
import { storeImageDataUrl } from '../asset-client.js';
import { TOKEN_SPEC, INLINE_TOKEN_RE, syncMathBlockLivePreview, renderInlineTextToNodes } from './inline-tokens.js';
import { notifyOversizedTable, readTableCellMd } from './tables.js';
import {
  isAtomicBlock,
  createBlockElementsFromMarkdown,
  createLineElement,
  getLineOfNode,
  placeCaretInside,
} from './blocks.js';
import {
  deactivateInactiveLines,
  getLineText,
  selectionTouchesUneditableOrMultiLine,
} from './source-markers.js';
import { normalizeClipboardMarkdownPayload } from './paste-normalize.js';

export function createPasteHandler({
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
}) {
  return function applyPastePayloadToEditor(
    { plain = '', html = '', imageFile = null } = {},
    { plainOnly = false, targetRange = null, targetCell = null, targetLine = null } = {},
  ) {
    const hasPastePayload = !!(imageFile && !plainOnly) ||
      (typeof plain === 'string' && plain.length > 0) ||
      (!plainOnly && typeof html === 'string' && html.length > 0);
    if (allSel.isActive() && hasPastePayload) {
      allSel.clearAllContent(clearAllNoteCtx, { skipHistory: false, skipPersist: true });
      targetRange = null;
      targetCell = null;
      targetLine = null;
    }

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

    const insertImageAfterLine = (curLineSnap, dataUrlPromise) => {
      dataUrlPromise.then((dataUrl) => storeImageDataUrl(dataUrl)).then((assetSrc) => {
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
    };

    if (imageFile && !plainOnly) {
      const rSnap = resolveTargetRange();
      const curLineSnap = (rSnap && nb.contains(rSnap.startContainer))
        ? getLineOfNode(nb, rSnap.startContainer)
        : (targetLine && targetLine.parentNode === nb ? targetLine : resolveSelectedAtomicLine());
      clearAtomicSelections();
      insertImageAfterLine(curLineSnap, compressImageBlob(imageFile));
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
      const normRes = normalizeClipboardMarkdownPayload({
        rawText,
        extractedMd: extracted?.md,
        plainOnly,
      });
      if (normRes.oversized) {
        notifyOversizedTable(normRes.rows, normRes.cols);
        return true;
      }
      const normalized = normRes.normalized;

      const activeCell = targetCell && targetCell.isConnected
        ? targetCell
        : (st.shadow?.activeElement?.closest ? st.shadow.activeElement.closest('.wn-tbl th, .wn-tbl td') : null);
      if (activeCell && nb.contains(activeCell)) {
        const pastedBlocks = plainOnly ? null : createBlockElementsFromMarkdown(normalized, { enforceLimit: true });
        if (!plainOnly && !pastedBlocks) return true;
        pushHistory(true);
        const isFullTablePaste = !plainOnly && pastedBlocks && pastedBlocks.length >= 1 && pastedBlocks.some((b) => b.getAttribute?.('data-block') === 'table');
        if (isFullTablePaste) {
          const curTbl = activeCell.closest('.wn-table-block');
          if (curTbl) {
            let anchor = curTbl;
            pastedBlocks.forEach((el) => {
              anchor.after(el);
              anchor = el;
            });
            ensureTrailingEditableLine();
            const newTbl = pastedBlocks.find((b) => b.getAttribute?.('data-block') === 'table');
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
      if (range && range.collapsed && range.startContainer === nb) {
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
        if (range && !range.collapsed && selectionTouchesUneditableOrMultiLine(nb, range)) {
          deleteNonCollapsedSelectionSafely(range, { skipHistory: true, skipPersist: true });
          const s2 = getShadowSelection();
          range = s2 && s2.rangeCount > 0 ? s2.getRangeAt(0) : null;
        } else if (range && !range.collapsed) {
          range.deleteContents();
        }
        let curLine = (range && nb.contains(range.startContainer))
          ? getLineOfNode(nb, range.startContainer)
          : (targetLine && targetLine.parentNode === nb ? targetLine : selAtomicLine);
        if (curLine && isAtomicBlock(curLine)) {
          curLine = focusEditableLineAfter(curLine);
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
      const hasStructuredPaste = !plainOnly && pastedBlocks.some((b) => isAtomicBlock(b));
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
          const dataUrlPromise = src.startsWith('data:image/')
            ? Promise.resolve(src)
            : fetchImageAsCompressedDataUrl(src);
          insertImageAfterLine(curLineSnap, dataUrlPromise);
          return true;
        }
      } catch (_) {}
    }
    return false;
  };
}
