import { hooks } from '../state.js';
import { getLineOfNode, isAtomicBlock, placeCaretInside, syncBlockSourcePrefix, unwrapInlineToken } from './blocks.js';

export function parseListShortcut(text) {
  if (text === '- ') return { block: 'ul', num: '' };
  const ordered = /^(\d+)\. $/.exec(text);
  return ordered ? { block: 'ol', num: ordered[1] } : null;
}

export function getFirstEditableContentNode(line) {
  let cur = line?.firstChild || null;
  while (cur) {
    if (cur.nodeType === 1) {
      const skip = cur.classList?.contains('wn-block-prefix') ||
        cur.classList?.contains('wn-todo-cb') ||
        cur.tagName === 'BR';
      if (!skip) return cur;
    } else if (cur.nodeType === 3 && cur.textContent.replace(/\u200B/g, '').length > 0) {
      return cur;
    }
    cur = cur.nextSibling;
  }
  return null;
}

export function deactivateInactiveLines(editor, activeLine = null) {
  editor.querySelectorAll('.wn-line').forEach((line) => {
    if (line === activeLine) return;
    if (line.classList.contains('is-active') || line.querySelector(':scope > .wn-block-prefix')) {
      line.classList.remove('is-active');
      syncBlockSourcePrefix(line, false);
    }
  });
}

export function getLineText(line) {
  const text = line?.textContent || '';
  const prefix = line?.querySelector?.(':scope > .wn-block-prefix')?.textContent || '';
  return (prefix && text.startsWith(prefix) ? text.slice(prefix.length) : text).replace(/\u200B/g, '');
}

export function selectionTouchesUneditableOrMultiLine(editor, range) {
  if (!range || range.collapsed) return false;
  const startElement = range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement;
  const endElement = range.endContainer.nodeType === 1 ? range.endContainer : range.endContainer.parentElement;
  const sTokBody = startElement?.closest?.('.wn-tok-body');
  const eTokBody = endElement?.closest?.('.wn-tok-body');
  if (sTokBody && sTokBody === eTokBody) return false;
  const sDelimiter = startElement?.closest?.('.wn-d-open, .wn-d-close');
  const eDelimiter = endElement?.closest?.('.wn-d-open, .wn-d-close');
  if (sDelimiter && sDelimiter === eDelimiter) return false;
  if (range.startContainer === editor || range.endContainer === editor) return true;
  const sLine = getLineOfNode(editor, range.startContainer);
  const eLine = getLineOfNode(editor, range.endContainer);
  if (!sLine || !eLine || sLine !== eLine) return true;
  if (isAtomicBlock(sLine)) return true;
  const uneditables = sLine.querySelectorAll('.wn-lp-token, .wn-todo-cb, [contenteditable="false"]');
  for (const el of uneditables) {
    try {
      if (range.intersectsNode(el)) return true;
    } catch (_) {}
  }
  return false;
}

function unwrapTodoLine(line, marker) {
  const todoText = line.querySelector('.wn-todo-text');
  const checkbox = line.querySelector('.wn-todo-cb');
  const fragment = document.createDocumentFragment();
  if (todoText) {
    while (todoText.firstChild) fragment.appendChild(todoText.firstChild);
    todoText.remove();
  }
  checkbox?.remove();
  if (marker?.parentNode === line) marker.after(fragment);
  line.setAttribute('data-block', 'p');
  line.removeAttribute('data-checked');
  line.removeAttribute('data-indent');
  line.style.removeProperty('--indent');
}

export function applyBlockPrefixEdit(line, marker) {
  const value = marker.textContent.replace(/\u200B/g, '');
  const currentBlock = line.getAttribute('data-block') || 'p';
  const heading = value.match(/^(#{1,6}) $/);
  const quote = value === '> ';
  const unordered = value.match(/^(\s*)- $/);
  const ordered = value.match(/^(\s*)(\d+)\. $/);
  const todo = value.match(/^(\s*)- \[([ xX])\] $/);
  let nextBlock = null;
  let indent = 0;

  if (heading) nextBlock = `h${heading[1].length}`;
  else if (quote) nextBlock = 'quote';
  else if (unordered) {
    nextBlock = 'ul';
    indent = Math.min(3, Math.floor(unordered[1].replace(/\t/g, '  ').length / 2));
  } else if (ordered) {
    nextBlock = 'ol';
    indent = Math.min(3, Math.floor(ordered[1].replace(/\t/g, '  ').length / 2));
  } else if (todo) nextBlock = 'todo';

  if (!nextBlock) {
    if (currentBlock === 'todo') unwrapTodoLine(line, marker);
    if (value) {
      const textNode = document.createTextNode(value);
      marker.replaceWith(textNode);
      const sel = hooks.getShadowSelection?.();
      if (sel) {
        const range = document.createRange();
        range.setStart(textNode, textNode.textContent.length);
        range.collapse(true);
        sel.removeAllRanges();
        sel.addRange(range);
      }
    } else marker.remove();
    line.setAttribute('data-block', 'p');
    line.removeAttribute('data-ol-num');
    line.removeAttribute('data-indent');
    line.removeAttribute('data-checked');
    line.style.removeProperty('--indent');
    return;
  }

  if (currentBlock === 'todo') unwrapTodoLine(line, marker);
  if (nextBlock === 'todo') {
    let checkbox = line.querySelector('.wn-todo-cb');
    let body = line.querySelector('.wn-todo-text');
    if (!checkbox || !body) {
      checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'wn-todo-cb';
      checkbox.setAttribute('contenteditable', 'false');
      body = document.createElement('span');
      body.className = 'wn-todo-text';
      while (marker.nextSibling) body.appendChild(marker.nextSibling);
      marker.after(checkbox, body);
    }
    const checked = todo[2].toLowerCase() === 'x';
    line.setAttribute('data-checked', String(checked));
    checkbox.checked = checked;
    if (checked) checkbox.setAttribute('checked', 'checked');
    else checkbox.removeAttribute('checked');
  }
  line.setAttribute('data-block', nextBlock);
  if (nextBlock === 'ol') line.setAttribute('data-ol-num', ordered[2]);
  else line.removeAttribute('data-ol-num');
  if (nextBlock === 'ul' || nextBlock === 'ol' || nextBlock === 'todo') {
    line.setAttribute('data-indent', String(nextBlock === 'todo'
      ? Math.min(3, Math.floor(todo[1].replace(/\t/g, '  ').length / 2))
      : indent));
    line.style.setProperty('--indent', line.getAttribute('data-indent'));
  } else {
    line.removeAttribute('data-indent');
    line.removeAttribute('data-checked');
    line.style.removeProperty('--indent');
  }
  if (/^h[1-6]$/.test(nextBlock)) {
    marker.setAttribute('data-prefix', value);
  } else {
    marker.remove();
    const caretRoot = nextBlock === 'todo' ? (line.querySelector('.wn-todo-text') || line) : line;
    placeCaretInside(caretRoot, false);
  }
}

export function syncOrApplyBlockPrefix(line, eventTarget, rangeNode, syncPrefix) {
  const marker = eventTarget?.closest?.('.wn-block-prefix') ||
    rangeNode?.closest?.('.wn-block-prefix');
  if (marker && line.contains(marker)) {
    applyBlockPrefixEdit(line, marker);
    return true;
  }
  if (!line.querySelector(':scope > .wn-block-prefix')) syncPrefix(line, true);
  return false;
}

export function handleInlineDelimiterEdit(token, eventTarget, rangeNode, spec, options) {
  const delimiter = eventTarget?.closest?.('.wn-d-open, .wn-d-close') ||
    rangeNode?.closest?.('.wn-d-open, .wn-d-close');
  if (!delimiter || !spec) return false;
  const expected = delimiter.classList.contains('wn-d-open') ? spec.open : spec.close;
  if (delimiter.textContent === expected) return false;
  materializeEditedInlineToken(token, delimiter, options);
  return true;
}

export function materializeEditedInlineToken(token, delimiter, { getShadowSelection, persist }) {
  const open = token.querySelector('.wn-d-open')?.textContent || '';
  const close = token.querySelector('.wn-d-close')?.textContent || '';
  const body = (token.querySelector('.wn-tok-body')?.textContent || '').replace(/\u200B/g, '');
  if (!delimiter.textContent) {
    unwrapInlineToken(token, delimiter.classList.contains('wn-d-open'), persist);
    return;
  }
  const raw = open + body + close;
  const textNode = document.createTextNode(raw || '\u200B');
  token.replaceWith(textNode);
  const sel = getShadowSelection();
  if (sel) {
    const offset = delimiter.classList.contains('wn-d-open') ? open.length : raw.length;
    const range = document.createRange();
    range.setStart(textNode, Math.min(offset, textNode.textContent.length));
    range.collapse(true);
    sel.removeAllRanges();
    sel.addRange(range);
  }
  persist(true);
}
