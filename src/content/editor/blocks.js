import { hooks, t } from '../state.js';
import {
  isTableOversized, isTableSeparatorLine, splitTableRow, parseTableAlign, parseImageRowLine, normalizeCaptionMarkup,
} from '../parsers.js';
import { matchFenceOpen, isFenceClose, chooseCodeFence } from '../../shared/table-core.mjs';
import {
  TOKEN_SPEC, createRenderedToken, collapseTokenEl, renderInlineTextToNodes,
} from './inline-tokens.js';
import { createCodeBlockElement } from './code-blocks.js';
import { createImageRowBlock, serializeImageItemMarkdown } from './images.js';
import {
  notifyOversizedTable, createTableBlockElement, serializeTableBlockToMarkdown,
} from './tables.js';

const getShadowSelection = () => hooks.getShadowSelection();
const PAIR_CLOSE_CHARS = new Set(['」', '】', ']', ')', '}', '"', "'", '”', '’', '》', '>', '）', '』', '〕', '〉']);

export function isAtomicBlock(el) {
  const blk = el?.getAttribute?.('data-block');
  return blk === 'image' || blk === 'table' || blk === 'hr' || blk === 'code';
}

export function createBlockElementsFromMarkdown(md, { enforceLimit = false } = {}) {
  const lines = normalizeCaptionMarkup(md).split('\n');
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    const cur = lines[i];
    const fence = matchFenceOpen(cur);
    if (fence) {
      const codeLines = [];
      let j = i + 1;
      while (j < lines.length && !isFenceClose(lines[j], fence.char, fence.len)) {
        codeLines.push(lines[j]);
        j++;
      }
      out.push(createCodeBlockElement({ lang: fence.lang, code: codeLines.join('\n') }));
      i = j;
      continue;
    }
    if (cur.includes('|') && i + 1 < lines.length && isTableSeparatorLine(lines[i + 1])) {
      const headers = splitTableRow(cur);
      const aligns = splitTableRow(lines[i + 1]).map(parseTableAlign);
      const rows = [];
      let j = i + 2;
      while (j < lines.length) {
        const rl = lines[j];
        if (!rl.trim() || !rl.includes('|') || isTableSeparatorLine(rl)) break;
        rows.push(splitTableRow(rl));
        j++;
      }
      const totalRows = 1 + rows.length;
      const totalCols = Math.max(headers.length, aligns.length, ...rows.map(r => r.length));
      if (enforceLimit && isTableOversized(totalRows, totalCols)) {
        notifyOversizedTable(totalRows, totalCols);
        return null;
      }
      out.push(createTableBlockElement({ headers, aligns, rows }));
      i = j - 1;
      continue;
    }
    const trimmed = cur.trim();
    const tsOnly = trimmed.match(/^\[((?:\d{1,2}:)?\d{1,2}:\d{2})\]\((https?:\/\/[^)\s]+)\)$/);
    if (tsOnly && i + 1 < lines.length) {
      const nextItems = parseImageRowLine(lines[i + 1].trim());
      if (nextItems && nextItems.length === 1 && !nextItems[0].tsLabel) {
        nextItems[0].tsLabel = tsOnly[1];
        nextItems[0].tsUrl = tsOnly[2];
        out.push(createImageRowBlock(nextItems));
        i++;
        continue;
      }
    }
    const rowItems = parseImageRowLine(trimmed);
    if (rowItems) {
      out.push(createImageRowBlock(rowItems));
      continue;
    }
    if (trimmed && !trimmed.startsWith('|') && trimmed.includes('![')) {
      const normalizedImg = trimmed.replace(/(!\[[^\]]*\]\((?:https?:\/\/|data:image\/|blob:|wn-asset:\/\/)[^)\s]+\))/g, '\n$1\n').replace(/\n{2,}/g, '\n').trim();
      normalizedImg.split('\n').forEach(sub => out.push(createLineElement(sub)));
    } else {
      out.push(createLineElement(cur));
    }
  }
  return out;
}

export function createLineElement(lineText = '') {
  const t = lineText || '';
  const trimmed = t.trim();
  const rowItems = parseImageRowLine(trimmed);
  if (rowItems) {
    return createImageRowBlock(rowItems);
  }
  const div = document.createElement('div');
  div.className = 'wn-line';

  // Todo: - [ ] or - [x] (supports indent 0..3)
  const tm = t.match(/^(\s*)-\s+\[([ xX])\]\s*(.*)$/);
  if (tm) {
    const checked = tm[2].toLowerCase() === 'x';
    const indent = Math.min(3, Math.floor(tm[1].replace(/\t/g, '  ').length / 2));
    div.setAttribute('data-block', 'todo');
    div.setAttribute('data-checked', String(checked));
    div.setAttribute('data-indent', String(indent));
    div.style.setProperty('--indent', String(indent));
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.className = 'wn-todo-cb';
    if (checked) cb.setAttribute('checked', 'checked');
    cb.setAttribute('contenteditable', 'false');
    const span = document.createElement('span');
    span.className = 'wn-todo-text';
    span.appendChild(tm[3] ? renderInlineTextToNodes(tm[3]) : document.createElement('br'));
    div.append(cb, span);
    return div;
  }

  // Horizontal Rule: ---
  if (trimmed === '---') {
    div.setAttribute('data-block', 'hr');
    div.setAttribute('contenteditable', 'false');
    const hr = document.createElement('hr');
    hr.className = 'wn-hr';
    div.appendChild(hr);
    return div;
  }

  // Headings: # through ###### (h1 - h6)
  const hm = t.match(/^(#{1,6})\s+(.*)$/);
  if (hm) {
    div.setAttribute('data-block', `h${hm[1].length}`);
    div.appendChild(hm[2] ? renderInlineTextToNodes(hm[2]) : document.createElement('br'));
    return div;
  }

  // Image Caption / Sidenote: <small>...</small>
  const cm = t.match(/^<small>([\s\S]*)<\/small>$/i);
  if (cm) {
    div.setAttribute('data-block', 'caption');
    div.appendChild(cm[1] ? renderInlineTextToNodes(cm[1]) : document.createElement('br'));
    return div;
  }

  // Blockquote: >
  const qm = t.match(/^>\s?(.*)$/);
  if (qm) {
    div.setAttribute('data-block', 'quote');
    div.appendChild(qm[1] ? renderInlineTextToNodes(qm[1]) : document.createElement('br'));
    return div;
  }

  // Unordered list: ONLY "- " (never "* " so *italic* never conflicts!)
  const um = t.match(/^(\s*)-\s+(.*)$/);
  if (um) {
    const indent = Math.min(3, Math.floor(um[1].replace(/\t/g, '  ').length / 2));
    div.setAttribute('data-block', 'ul');
    div.setAttribute('data-indent', String(indent));
    div.style.setProperty('--indent', String(indent));
    div.appendChild(um[2] ? renderInlineTextToNodes(um[2]) : document.createElement('br'));
    return div;
  }

  // Ordered list: "1. "
  const om = t.match(/^(\s*)(\d+)\.\s+(.*)$/);
  if (om) {
    const indent = Math.min(3, Math.floor(om[1].replace(/\t/g, '  ').length / 2));
    div.setAttribute('data-block', 'ol');
    div.setAttribute('data-ol-num', om[2]);
    div.setAttribute('data-indent', String(indent));
    div.style.setProperty('--indent', String(indent));
    div.appendChild(om[3] ? renderInlineTextToNodes(om[3]) : document.createElement('br'));
    return div;
  }

  div.setAttribute('data-block', 'p');
  if (!t) div.innerHTML = '<br>';
  else div.appendChild(renderInlineTextToNodes(t));
  return div;
}

export function getBlockSourcePrefix(line) {
  const block = line?.getAttribute?.('data-block') || 'p';
  if (/^h[1-6]$/.test(block)) return `${'#'.repeat(Number(block[1]))} `;
  return '';
}

export function syncBlockSourcePrefix(line, active = true) {
  if (!line) return null;
  const existing = line.querySelector(':scope > .wn-block-prefix');
  const prefix = active ? getBlockSourcePrefix(line) : '';
  if (!prefix) {
    existing?.remove();
    return null;
  }
  if (existing && existing.textContent === prefix) return existing;
  existing?.remove();
  const marker = document.createElement('span');
  marker.className = 'wn-block-prefix';
  marker.setAttribute('contenteditable', 'true');
  marker.setAttribute('data-prefix', prefix);
  marker.setAttribute('spellcheck', 'false');
  marker.title = t('block.markerTooltip');
  marker.textContent = prefix;
  const selection = getShadowSelection();
  const range = selection?.rangeCount ? selection.getRangeAt(0) : null;
  const caretWasBeforeLineContent = !!(range?.collapsed && range.startContainer === line && range.startOffset === 0);
  line.prepend(marker);
  if (caretWasBeforeLineContent) {
    range.setStartAfter(marker);
    range.collapse(true);
    selection.removeAllRanges();
    selection.addRange(range);
  }
  return marker;
}

export function serializeInlineNodes(root) {
  let out = '';
  root.childNodes.forEach((child) => {
    if (child.nodeType === 3) {
      out += child.textContent.replace(/\u200B/g, '');
    } else if (child.nodeType === 1) {
      if (child.tagName === 'BR') return;
      if (child.classList.contains('wn-block-prefix')) return;
      if (child.classList.contains('wn-lp-token')) {
        if (child.classList.contains('is-src')) {
          const kind = child.getAttribute('data-kind');
          const spec = kind ? TOKEN_SPEC[kind] : null;
          if (spec) {
            const inner = (child.querySelector('.wn-tok-body')?.textContent || '').replace(/\u200B/g, '');
            if (inner) out += spec.open + inner + spec.close;
          } else {
            out += child.textContent.replace(/\u200B/g, '');
          }
        } else {
          out += child.getAttribute('data-md') || '';
        }
      } else if (child.tagName === 'IMG') {
        const src = child.getAttribute('src') || '';
        const alt = child.getAttribute('alt') || 'image';
        if (src) out += `![${alt}](${src})`;
      } else {
        out += serializeInlineNodes(child);
      }
    }
  });
  return out;
}

export function serializeLineToMarkdown(lineEl) {
  if (!lineEl || lineEl.nodeType !== 1) return (lineEl?.textContent || '').replace(/\u200B/g, '');
  const blk = lineEl.getAttribute('data-block') || 'p';
  const indent = '  '.repeat(Number(lineEl.getAttribute('data-indent') || 0));
  if (blk === 'image') {
    const items = Array.from(lineEl.querySelectorAll(':scope > .wn-img-item'));
    if (items.length > 0) {
      const single = items.length === 1;
      return items.map(it => serializeImageItemMarkdown(it, single)).filter(Boolean).join(' ');
    }
    const src = lineEl.getAttribute('data-src') || '';
    const alt = lineEl.getAttribute('data-alt') || 'image';
    const w = lineEl.getAttribute('data-width') || '';
    return src ? `![${w ? alt + '|' + w : alt}](${src})` : '';
  }
  if (blk === 'table') return serializeTableBlockToMarkdown(lineEl);
  if (blk === 'code') {
    const lang = (lineEl.getAttribute('data-lang') || '').trim().toLowerCase();
    const ta = lineEl.querySelector?.('.wn-code-input');
    const code = String(ta ? ta.value : (lineEl.getAttribute('data-code') || ''))
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n');
    const fence = chooseCodeFence(code);
    return `${fence}${lang}\n${code}\n${fence}`;
  }
  if (blk === 'hr') return '---';
  if (blk === 'todo') {
    const checked = lineEl.getAttribute('data-checked') === 'true';
    const inner = serializeInlineNodes(lineEl.querySelector('.wn-todo-text') || lineEl);
    return `${indent}- [${checked ? 'x' : ' '}] ${inner}`;
  }
  const inner = serializeInlineNodes(lineEl);
  if (/^h[1-6]$/.test(blk)) return `${'#'.repeat(Number(blk[1]))} ${inner}`;
  if (blk === 'caption') return `<small>${inner}</small>`;
  if (blk === 'quote') return `> ${inner}`;
  if (blk === 'ul') return `${indent}- ${inner}`;
  if (blk === 'ol') return `${indent}${lineEl.getAttribute('data-ol-num') || '1'}. ${inner}`;
  return inner;
}

export function serializeEditorToMarkdown(nb) {
  const lines = [];
  nb.childNodes.forEach((child) => {
    if (child.nodeType === 3) {
      const t = child.textContent.replace(/\u200B/g, '');
      if (t) lines.push(t);
    } else if (child.nodeType === 1) {
      lines.push(serializeLineToMarkdown(child));
    }
  });
  return lines.join('\n').replace(/\u00A0/g, ' ');
}

export function getLineOfNode(nb, node) {
  if (!node || !nb.contains(node)) return null;
  if (node.nodeType === 3 && node.parentNode === nb) {
    const div = document.createElement('div');
    div.className = 'wn-line';
    div.setAttribute('data-block', 'p');
    nb.insertBefore(div, node);
    div.appendChild(node);
    return div;
  }
  let cur = node.nodeType === 1 ? node : node.parentElement;
  while (cur && cur.parentNode !== nb) cur = cur.parentElement;
  if (cur && cur.parentNode === nb && cur.nodeType === 1) {
    if (!cur.classList.contains('wn-line')) {
      cur.classList.add('wn-line');
      if (!cur.getAttribute('data-block')) cur.setAttribute('data-block', 'p');
    }
    return cur;
  }
  return null;
}

export function placeCaretInside(el, atEnd = true) {
  const sel = getShadowSelection();
  if (!sel || !el) return;
  const r = document.createRange();
  r.selectNodeContents(el);
  r.collapse(!atEnd);
  sel.removeAllRanges();
  sel.addRange(r);
}

export function exitActiveToken(tok, nb, persist) {
  const rendered = collapseTokenEl(tok);
  const sel = getShadowSelection();
  if (rendered && rendered.parentNode) {
    const exitNode = document.createTextNode('\u200B');
    rendered.after(exitNode);
    if (sel) {
      const r = document.createRange();
      r.setStart(exitNode, 1);
      r.collapse(true);
      sel.removeAllRanges();
      sel.addRange(r);
    }
  }
  persist();
}

export function exitActiveTokenLeft(tok, nb, persist) {
  const rendered = collapseTokenEl(tok);
  const sel = getShadowSelection();
  if (rendered && rendered.parentNode) {
    const prev = rendered.previousSibling;
    if (prev && prev.nodeType === 3) {
      if (sel) {
        const r = document.createRange();
        r.setStart(prev, prev.textContent.length);
        r.collapse(true);
        sel.removeAllRanges();
        sel.addRange(r);
      }
    } else {
      const entryNode = document.createTextNode('\u200B');
      rendered.before(entryNode);
      if (sel) {
        const r = document.createRange();
        r.setStart(entryNode, 0);
        r.collapse(true);
        sel.removeAllRanges();
        sel.addRange(r);
      }
    }
  }
  persist();
}

export function normalizeAdjacentTextNodes(line) {
  const sel = getShadowSelection();
  if (!sel || sel.rangeCount === 0 || !sel.isCollapsed) return;
  const range = sel.getRangeAt(0);
  const startNode = range.startContainer;
  if (startNode.nodeType !== 3 || !line.contains(startNode)) return;
  if (startNode.parentElement?.closest?.('.wn-lp-token')) return;

  let caretOffset = range.startOffset;
  let merged = startNode;
  while (merged.previousSibling && merged.previousSibling.nodeType === 3) {
    const prev = merged.previousSibling;
    caretOffset += prev.textContent.length;
    merged.textContent = prev.textContent + merged.textContent;
    prev.remove();
  }
  while (merged.nextSibling && merged.nextSibling.nodeType === 3) {
    const next = merged.nextSibling;
    merged.textContent = merged.textContent + next.textContent;
    next.remove();
  }
  const nr = document.createRange();
  nr.setStart(merged, Math.min(caretOffset, merged.textContent.length));
  nr.collapse(true);
  sel.removeAllRanges();
  sel.addRange(nr);
}

export function tryJumpOverClosingPair(range, sel, boundaryRoot) {
  if (!range || !range.collapsed || !sel || !boundaryRoot) return false;
  const sc = range.startContainer;
  const so = range.startOffset;

  if (sc.nodeType === 3) {
    const txt = sc.textContent || '';
    let i = so;
    while (i < txt.length && txt[i] === '\u200B') i++;
    if (i < txt.length && PAIR_CLOSE_CHARS.has(txt[i])) {
      const nr = document.createRange();
      nr.setStart(sc, i + 1);
      nr.collapse(true);
      sel.removeAllRanges();
      sel.addRange(nr);
      return true;
    }
  }

  // Caret at end of text node or inside an element node -> check next text node inside boundaryRoot
  const walker = document.createTreeWalker(boundaryRoot, NodeFilter.SHOW_TEXT, null);
  let node;
  let passedStart = (sc === boundaryRoot && so === 0);
  while ((node = walker.nextNode())) {
    if (node.parentElement?.closest?.('.wn-d-open, .wn-d-close, .wn-mathblk-preview')) continue;
    if (!passedStart) {
      if (node === sc) {
        passedStart = true;
        continue;
      }
      if (sc.nodeType === 1 && sc.contains(node)) {
        const idx = Array.prototype.indexOf.call(sc.childNodes, node);
        if (idx >= so) {
          // fall through to inspect this node
          passedStart = true;
        } else {
          continue;
        }
      } else if (range.comparePoint(node, 0) >= 0) {
        passedStart = true;
      } else {
        continue;
      }
    }
    const txt = node.textContent || '';
    let i = 0;
    while (i < txt.length && txt[i] === '\u200B') i++;
    if (i < txt.length) {
      if (PAIR_CLOSE_CHARS.has(txt[i])) {
        const nr = document.createRange();
        nr.setStart(node, i + 1);
        nr.collapse(true);
        sel.removeAllRanges();
        sel.addRange(nr);
        return true;
      }
      return false;
    }
  }
  return false;
}

export function unwrapInlineToken(tok, caretAtStart = false, persistFn = null) {
  if (!tok || !tok.parentNode) return;
  const inner = (tok.querySelector('.wn-tok-body')?.textContent || tok.textContent || '').replace(/\u200B/g, '');
  const parent = tok.parentNode;
  const tn = document.createTextNode(inner || '\u200B');
  tok.replaceWith(tn);
  if (!inner && parent.classList?.contains('wn-line') && !parent.textContent.replace(/\u200B/g, '') && !parent.querySelector('img')) {
    parent.innerHTML = '<br>';
    placeCaretInside(parent, false);
  } else {
    const sel = getShadowSelection();
    if (sel) {
      const r = document.createRange();
      r.setStart(tn, !inner ? 0 : (caretAtStart ? 0 : inner.length));
      r.collapse(true);
      sel.removeAllRanges();
      sel.addRange(r);
    }
  }
  if (typeof persistFn === 'function') persistFn(true);
}
