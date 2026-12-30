// Multi-line / cross-token / atomic-block selection serialization and safe bulk deletion.
import { renumberOrderedLists } from './code-blocks.js';
import { normalizeShortcutKey } from '../state.js';
import {
  isAtomicBlock,
  createLineElement,
  serializeInlineNodes,
  serializeLineToMarkdown,
  serializeEditorToMarkdown,
  getLineOfNode,
  placeCaretInside,
} from './blocks.js';

export function serializeSelectionToMarkdown(nb, range) {
  if (!range || range.collapsed) return '';
  const allLines = Array.from(nb.children);
  const startLine = range.startContainer === nb
    ? (allLines[Math.min(range.startOffset, Math.max(0, allLines.length - 1))] || allLines[0])
    : (getLineOfNode(nb, range.startContainer) || allLines[0]);
  const endLine = range.endContainer === nb
    ? (allLines[Math.max(0, Math.min(range.endOffset - 1, allLines.length - 1))] || allLines[allLines.length - 1])
    : (getLineOfNode(nb, range.endContainer) || allLines[allLines.length - 1]);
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

export async function writePlainTextToClipboard(text, { shadowRoot = null, html = '' } = {}) {
  if (typeof text !== 'string' || !text.length) return false;
  if (!html && typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try { await navigator.clipboard.writeText(text); return true; } catch (_) {}
  } else if (html && typeof navigator !== 'undefined' && navigator.clipboard?.write && typeof ClipboardItem !== 'undefined') {
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'text/plain': new Blob([text], { type: 'text/plain' }), 'text/html': new Blob([html], { type: 'text/html' }) })]);
      return true;
    } catch (_) {}
  } else if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try { await navigator.clipboard.writeText(text); return true; } catch (_) {}
  }
  if (typeof document !== 'undefined' && document.createElement && (shadowRoot || document.body)) {
    const prevDocActive = document.activeElement;
    const prevShActive = shadowRoot?.activeElement || null;
    const shSel = shadowRoot?.getSelection?.() || null;
    const savedRange = (shSel && shSel.rangeCount > 0) ? shSel.getRangeAt(0).cloneRange?.() || shSel.getRangeAt(0) : null;
    let ta = null, sawEv = false, wroteEv = false;
    const onCopy = (ev) => {
      sawEv = true;
      if (ev.defaultPrevented) return;
      ev.preventDefault(); ev.stopPropagation();
      ev.clipboardData?.setData('text/plain', text);
      if (html) ev.clipboardData?.setData('text/html', html);
      wroteEv = true;
    };
    try {
      ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('aria-hidden', 'true');
      ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;width:1px;height:1px;opacity:0;pointer-events:none;';
      (shadowRoot || document.body).appendChild(ta);
      ta.addEventListener?.('copy', onCopy);
      ta.focus({ preventScroll: true }); ta.select(); ta.setSelectionRange(0, text.length);
      if (document.execCommand?.('copy') && (wroteEv || !sawEv)) return true;
    } catch (_) {} finally {
      ta?.removeEventListener?.('copy', onCopy);
      ta?.remove?.();
      const restore = (prevShActive && prevShActive !== ta && prevShActive.isConnected) ? prevShActive
        : (prevDocActive && prevDocActive !== ta && prevDocActive.isConnected ? prevDocActive : null);
      if (restore && typeof restore.focus === 'function') { try { restore.focus({ preventScroll: true }); } catch (_) {} }
      if (savedRange && shSel) { try { shSel.removeAllRanges(); shSel.addRange(savedRange); } catch (_) {} }
    }
  }
  if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
    try { return !!(await chrome.runtime.sendMessage({ action: 'WRITE_CLIPBOARD_OFFSCREEN', text, html }))?.ok; } catch (_) {}
  }
  return false;
}

export function getFullNoteMarkdownForCopy(nb) {
  if (!nb) return '';
  let md = serializeEditorToMarkdown(nb);
  if (!md.trim()) return '';
  const ch = nb.children;
  if (ch && ch.length >= 2 && isAtomicBlock(ch[ch.length - 2]) && !serializeLineToMarkdown(ch[ch.length - 1]) && md.endsWith('\n')) {
    md = md.slice(0, -1);
  }
  return md;
}

export function createAllNoteSelectionState(nb, getShadowSelection) {
  let active = false;
  let snap = null;
  const clear = () => { active = false; snap = null; };
  const readSnap = (sel) => {
    if (!sel || sel.rangeCount === 0) return null;
    const r = sel.getRangeAt(0);
    return { sc: r.startContainer, so: r.startOffset, ec: r.endContainer, eo: r.endOffset };
  };
  return {
    isActive: () => active,
    clear,
    activate() {
      active = getFullNoteMarkdownForCopy(nb).length > 0;
      const sel = getShadowSelection?.();
      if (sel) {
        const rAll = document.createRange();
        rAll.selectNodeContents(nb);
        sel.removeAllRanges();
        sel.addRange(rAll);
        if (sel.isCollapsed) {
          const editableLines = Array.from(nb.children).filter(
            (ch) => !isAtomicBlock(ch) && (ch.textContent.replace(/\u200B/g, '').length > 0 || ch.querySelector?.('.wn-lp-token')),
          );
          if (editableLines.length > 0) {
            const firstEd = editableLines[0];
            const lastEd = editableLines[editableLines.length - 1];
            const rVis = document.createRange();
            rVis.setStart(firstEd, 0);
            rVis.setEnd(lastEd, lastEd.childNodes.length);
            sel.removeAllRanges();
            sel.addRange(rVis);
          }
        }
        snap = readSnap(sel);
      } else {
        snap = null;
      }
    },
    syncOnSelectionChange() {
      if (!active) return false;
      const cur = readSnap(getShadowSelection?.());
      if (!snap) {
        if (!cur) return true;
        clear();
        return false;
      }
      if (cur && cur.sc === snap.sc && cur.so === snap.so && cur.ec === snap.ec && cur.eo === snap.eo) {
        return true;
      }
      clear();
      return false;
    },
    clearAllContent(ctx, { skipHistory = false, skipPersist = false } = {}) {
      if (!skipHistory) ctx.pushHistory?.(true);
      nb.innerHTML = '';
      const pLine = createLineElement('');
      nb.appendChild(pLine);
      clear();
      placeCaretInside(pLine, false);
      ctx.ensureTrailingEditableLine?.();
      ctx.syncLastCaretFromSelection?.();
      if (!skipPersist) ctx.persist?.(true);
    },
  };
}

export function resolveEditorCopyPayload(nb, {
  allSel,
  activeCell,
  range,
  serializeTableBlockToMarkdown,
  serializeTableBlockToHtml,
  serializeImageItemMarkdown,
}) {
  if (allSel?.isActive?.()) {
    const md = getFullNoteMarkdownForCopy(nb);
    return md ? { kind: 'all', md, html: '' } : null;
  }
  if (activeCell && range && activeCell.contains?.(range.commonAncestorContainer)) {
    const txt = range.toString().replace(/\u200B/g, '');
    return txt ? { kind: 'cell', md: txt, html: '' } : null;
  }
  const selImg = nb.querySelector?.('.wn-img-item.is-selected') || nb.querySelector?.('.wn-img-block.is-selected');
  if (!range && selImg) {
    const targetItem = selImg.classList.contains('wn-img-item') ? selImg : (selImg.querySelector?.('.wn-img-item') || selImg);
    const md = targetItem.classList.contains('wn-img-item') ? serializeImageItemMarkdown(targetItem, true) : serializeLineToMarkdown(selImg);
    const src = targetItem.getAttribute?.('data-src') || '';
    return md ? { kind: 'image', targetItem, md, html: src ? `<img src="${src}">` : '' } : null;
  }
  const selTbl = nb.querySelector?.('.wn-table-block.is-selected');
  if (!range && selTbl) {
    const md = serializeTableBlockToMarkdown(selTbl);
    const html = serializeTableBlockToHtml(selTbl);
    return md ? { kind: 'table', tblBlock: selTbl, md, html } : null;
  }
  if (range) {
    const md = serializeSelectionToMarkdown(nb, range);
    return md ? { kind: 'range', md, html: '' } : null;
  }
  return null;
}

export function scheduleShadowClipboardKeydownFallback(e, {
  st, shActive, inShadowHost, getShadowSelection, readRawClipboardPayload, insertPlainTextIntoControl,
}) {
  if (!inShadowHost || !shActive) return;
  const isTextCtrl = shActive.tagName === 'INPUT' || shActive.tagName === 'TEXTAREA';
  const inShadowEditable = !!(shActive.isContentEditable || isTextCtrl);
  if (!inShadowEditable) return;
  const kLow = normalizeShortcutKey(e);
  const mod = !!(e.ctrlKey || e.metaKey) && !e.altKey;
  const isModV = mod && kLow === 'v';
  const isShiftIns = e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey && e.key === 'Insert';
  const isModC = mod && !e.shiftKey && kLow === 'c';
  const isModX = mod && !e.shiftKey && kLow === 'x';
  const readonlyCtrl = isTextCtrl && (shActive.readOnly || shActive.disabled);
  const noteEl = shActive.closest ? shActive.closest('.webnote-sticky') : null;
  const cellSnap = shActive.closest ? shActive.closest('.wn-tbl th, .wn-tbl td') : null;
  const sel = getShadowSelection?.();
  const rangeSnap = (sel && sel.rangeCount > 0) ? sel.getRangeAt(0).cloneRange() : null;

  if ((isModV || isShiftIns) && !readonlyCtrl) {
    const seqSnap = st.lastShadowPasteSeq;
    const plainOnly = !!(isModV && e.shiftKey);
    setTimeout(async () => {
      if (st.lastShadowPasteSeq !== seqSnap || !shActive.isConnected) return;
      if (isTextCtrl) {
        const payload = await readRawClipboardPayload();
        if (payload?.plain) insertPlainTextIntoControl(shActive, payload.plain);
      } else if (typeof noteEl?._wnPasteFromClipboard === 'function') {
        await noteEl._wnPasteFromClipboard({ plainOnly, targetRange: rangeSnap, targetCell: cellSnap });
      }
    }, 25);
  } else if (isModC) {
    const seqSnap = st.lastShadowCopySeq;
    setTimeout(async () => {
      if (st.lastShadowCopySeq !== seqSnap || !shActive.isConnected) return;
      if (isTextCtrl) {
        const start = shActive.selectionStart ?? 0;
        const end = shActive.selectionEnd ?? 0;
        if (end > start) await writePlainTextToClipboard(shActive.value.slice(start, end), { shadowRoot: st?.shadow });
      } else if (typeof noteEl?._wnCopySelection === 'function') {
        await noteEl._wnCopySelection({ targetRange: rangeSnap, targetCell: cellSnap });
      }
    }, 25);
  } else if (isModX && !readonlyCtrl) {
    const seqSnap = st.lastShadowCutSeq;
    setTimeout(async () => {
      if (st.lastShadowCutSeq !== seqSnap || !shActive.isConnected) return;
      if (isTextCtrl) {
        const start = shActive.selectionStart ?? 0;
        const end = shActive.selectionEnd ?? 0;
        if (end > start && await writePlainTextToClipboard(shActive.value.slice(start, end), { shadowRoot: st?.shadow })) {
          shActive.setRangeText?.('', start, end, 'start');
          shActive.dispatchEvent?.(new Event('input', { bubbles: true }));
        }
      } else if (typeof noteEl?._wnCutSelection === 'function') {
        await noteEl._wnCutSelection({ targetRange: rangeSnap, targetCell: cellSnap });
      }
    }, 25);
  }
}
