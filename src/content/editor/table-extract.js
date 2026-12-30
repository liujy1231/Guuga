// Protocol-level HTML/ARIA/orphan-fragment table extraction to GFM (no site hardcoding).
import { hooks } from '../state.js';
import {
  isTableOversized,
  decodeHtmlEntitiesSafe,
  escapeTableCellMd,
  alignToSep,
  wrapInlineMarker,
} from '../parsers.js';

const extractFormulaTexFromElement = (...a) => hooks.extractFormulaTexFromElement?.(...a) ?? null;

const SR_ONLY_CLS_RE = /\b(?:sr-only|visually-hidden|visuallyhidden|screen-reader-text)\b/i;
const ARIA_TABLE_ROLES = new Set(['table', 'grid', 'treegrid']);
const ARIA_ROW_ROLES = new Set(['rowgroup', 'row']);
const ARIA_CELL_ROLES = new Set(['columnheader', 'rowheader', 'cell', 'gridcell']);
const HTML_TABLE_SECTION_TAGS = new Set(['THEAD', 'TBODY', 'TFOOT', 'COLGROUP', 'CAPTION', 'TR']);
const HTML_TABLE_CELL_TAGS = new Set(['TH', 'TD']);
const BLOCK_OR_MEDIA_SEL = 'p, ul, ol, table, pre, blockquote, h1, h2, h3, h4, h5, h6, article, section, img, math, .katex, mjx-container';

function getRole(el) {
  return (el?.getAttribute?.('role') || '').trim().toLowerCase();
}

export function isHiddenDomElement(el) {
  if (!el || el.nodeType !== 1) return false;
  if (el.hasAttribute?.('hidden') || el.getAttribute?.('aria-hidden') === 'true') return true;
  const cls = (el.getAttribute?.('class') || '').toLowerCase();
  if (SR_ONLY_CLS_RE.test(cls)) return true;
  const style = (el.getAttribute?.('style') || '').toLowerCase().replace(/\s+/g, '');
  if (!style) return false;
  if (/display:none/.test(style) || /visibility:hidden/.test(style) || /mso-hide:all/.test(style)) return true;
  if (/(?:^|;)width:0(?:px|pt|%)?(?:;|$)/.test(style) || /(?:^|;)height:0(?:px|pt|%)?(?:;|$)/.test(style)) return true;
  return false;
}

export function isUiChromeNode(el) {
  if (!el || el.nodeType !== 1) return false;
  const cls = el.getAttribute?.('class') || '';
  if (SR_ONLY_CLS_RE.test(cls)) return true;
  const role = getRole(el);
  if (role === 'toolbar') return true;
  if (role === 'button') {
    if (el.querySelector?.(BLOCK_OR_MEDIA_SEL)) return false;
    const text = (el.textContent || '').replace(/[\u200B\uFEFF\u00A0]/g, ' ').trim();
    return !text.includes('\n') && text.length <= 40;
  }
  return false;
}

export function isAriaTableElement(el) {
  if (!el || el.nodeType !== 1 || isHiddenDomElement(el)) return false;
  return ARIA_TABLE_ROLES.has(getRole(el));
}

export function isLikelyLayoutTable(tableEl) {
  if (!tableEl) return true;
  const role = getRole(tableEl);
  if (role === 'presentation' || role === 'none') return true;
  const rows = Array.from(tableEl.querySelectorAll('tr')).filter(tr => tr.closest('table') === tableEl && !isHiddenDomElement(tr));
  if (rows.length === 0) return true;
  const maxCols = Math.max(...rows.map(tr => Array.from(tr.children).filter(c => (c.tagName === 'TH' || c.tagName === 'TD') && !isHiddenDomElement(c)).length));
  if (maxCols <= 1 && !tableEl.querySelector('th')) {
    const hasBlockWidgets = !!tableEl.querySelector('table, form, nav, header, footer, article');
    if (hasBlockWidgets || rows.length > 4) return true;
  }
  return false;
}

export function extractCleanCellMarkdown(cellEl, baseUrl) {
  if (!cellEl) return '';
  const extractNode = (node) => {
    if (!node) return '';
    if (node.nodeType === 3) return decodeHtmlEntitiesSafe(node.textContent);
    if (node.nodeType !== 1) return '';
    if (node.hasAttribute?.('hidden')) return '';
    const nodeStyle = (node.getAttribute?.('style') || '').toLowerCase().replace(/\s+/g, '');
    if (/display:none|visibility:hidden|mso-hide:all/.test(nodeStyle)) return '';
    const formula = extractFormulaTexFromElement(node);
    if (formula && formula.tex) return `$${formula.tex}$`;
    if (isHiddenDomElement(node) || isUiChromeNode(node)) return '';
    const tag = node.tagName.toUpperCase();
    if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'IFRAME', 'BUTTON', 'TEMPLATE', 'TEXTAREA', 'SELECT'].includes(tag)) return '';
    if (tag === 'INPUT') {
      const tp = (node.getAttribute?.('type') || '').toLowerCase();
      if (tp === 'checkbox') return node.hasAttribute?.('checked') ? '☑ ' : '☐ ';
      return '';
    }
    if (tag === 'SVG') {
      const aria = `${node.getAttribute?.('aria-label') || ''} ${node.getAttribute?.('class') || ''}`.toLowerCase();
      if (/check|tick|success|yes/.test(aria)) return '✓ ';
      if (/cross|close|fail|no|times/.test(aria)) return '✗ ';
      return '';
    }
    if (tag === 'BR') return '\n';
    if (tag === 'DIV' && /line-?break/i.test(typeof node.className === 'string' ? node.className : '') && !node.textContent.trim() && !node.children.length) return '\n';
    if ((node.classList?.contains?.('katex-html') && node.parentElement?.querySelector?.('.katex-mathml, math, annotation')) ||
        node.classList?.contains?.('MathJax_Preview') || tag === 'MJX-MATH' || tag === 'MJX-ASSISTIVE-MML') return '';
    if (tag === 'TABLE') {
      const nestedRows = Array.from(node.querySelectorAll('tr')).filter(tr => tr.closest('table') === node && !isHiddenDomElement(tr));
      return nestedRows.map(tr =>
        Array.from(tr.children)
          .filter(c => (c.tagName === 'TH' || c.tagName === 'TD') && !isHiddenDomElement(c))
          .map(c => extractNode(c).replace(/\s*\n+\s*/g, ' ').trim())
          .filter(Boolean)
          .join(': ')
      ).filter(Boolean).join('\n');
    }
    if (tag === 'A') {
      const inner = Array.from(node.childNodes).map(extractNode).join('').trim();
      const rawHref = (node.getAttribute?.('href') || '').trim();
      if (!rawHref || /^(?:javascript:|#)/i.test(rawHref)) return inner;
      let absHref = rawHref;
      try { absHref = new URL(rawHref, baseUrl || (typeof location !== 'undefined' ? location.href : undefined)).href; } catch (_) {}
      return (inner && /^https?:\/\//i.test(absHref)) ? `[${inner}](${absHref})` : inner;
    }
    if (tag === 'IMG') {
      return (node.getAttribute?.('alt') || '').trim();
    }
    if (tag === 'CODE') {
      const txt = node.textContent.replace(/[\r\n]+/g, ' ').trim();
      return txt ? `\`${txt}\`` : '';
    }
    let inner = Array.from(node.childNodes).map(extractNode).join('');
    if ((tag === 'STRONG' || tag === 'B') && inner.trim()) {
      return node.parentElement?.closest?.('strong, b, th, [role="columnheader"]') ? inner : wrapInlineMarker(inner, '**', '**');
    }
    if ((tag === 'EM' || tag === 'I') && inner.trim()) {
      return node.parentElement?.closest?.('em, i') ? inner : wrapInlineMarker(inner, '*', '*');
    }
    if ((tag === 'DEL' || tag === 'S') && inner.trim()) return wrapInlineMarker(inner, '~~', '~~');
    if (tag === 'MARK' && inner.trim()) return wrapInlineMarker(inner, '==', '==');
    if (tag === 'SPAN' && !node.querySelector?.('p, div, ul, ol, li, table')) {
      const isBold = node.getAttribute?.('data-wn-bold') === '1' || /font-weight\s*:\s*(?:bold|[6-9]00)/.test(nodeStyle);
      const isItalic = node.getAttribute?.('data-wn-italic') === '1' || /font-style\s*:\s*italic/.test(nodeStyle);
      if (isBold && !node.closest?.('strong, b, th, [role="columnheader"]')) inner = wrapInlineMarker(inner, '**', '**');
      if (isItalic && !node.closest?.('em, i')) inner = wrapInlineMarker(inner, '*', '*');
    }
    if (['P', 'DIV', 'LI'].includes(tag) && inner.trim()) return `\n${inner.trim()}\n`;
    return inner;
  };

  let raw = extractNode(cellEl);
  raw = decodeHtmlEntitiesSafe(raw)
    .replace(/\u00A0/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/\n{2,}/g, '\n')
    .trim();
  return escapeTableCellMd(raw);
}

export function detectCellAlign(cellEl) {
  const attrAlign = (cellEl.getAttribute?.('align') || '').toLowerCase();
  if (['left', 'center', 'right'].includes(attrAlign)) return attrAlign;
  const style = (cellEl.getAttribute?.('style') || '').toLowerCase();
  const m = style.match(/text-align\s*:\s*(left|center|right)/);
  return m ? m[1] : null;
}

function buildGfmFromGrid(grid, gridMeta, colAligns, maxCols, hiddenColIndices = new Set(), { requireNonEmpty = false } = {}) {
  const activeEntries = grid.map((row, r) => (row?.some(v => v !== undefined) ? { row, meta: gridMeta[r] || [] } : null)).filter(Boolean);
  const activeRows = activeEntries.map(e => e.row);
  const activeMeta = activeEntries.map(e => e.meta);
  if (!activeRows.length || maxCols === 0) return null;
  const keptColIndices = [];
  for (let c = 0; c < maxCols; c++) if (!hiddenColIndices.has(c)) keptColIndices.push(c);
  const colCount = keptColIndices.length;
  if (colCount === 0) return null;
  if (requireNonEmpty && !activeRows.some(r => keptColIndices.some(c => (r?.[c] || '').trim().length > 0))) return null;

  let headerRowCount = 0;
  for (let r = 0; r < activeRows.length; r++) {
    const metaRow = activeMeta[r] || [];
    if (metaRow.some(Boolean) && metaRow.every(m => !m || m.isHeader)) headerRowCount = r + 1;
    else break;
  }
  if (headerRowCount === 0) headerRowCount = 1;
  if (headerRowCount >= activeRows.length && activeRows.length > 1) headerRowCount = activeRows.length - 1;

  const totalLogicalRows = 1 + Math.max(0, activeRows.length - headerRowCount);
  if (isTableOversized(totalLogicalRows, colCount)) return { oversized: true, rows: totalLogicalRows, cols: colCount };

  const headers = keptColIndices.map((origCol) => {
    const parts = [];
    for (let r = 0; r < headerRowCount; r++) {
      const val = (activeRows[r]?.[origCol] || '').trim();
      if (val && parts[parts.length - 1] !== val) parts.push(val);
    }
    return parts.join(' · ') || '';
  });
  const aligns = keptColIndices.map(origCol => colAligns[origCol] || 'left');
  const bodyRows = activeRows.slice(headerRowCount).map(row => keptColIndices.map(origCol => (row?.[origCol] ?? '')));
  if (bodyRows.length === 0) bodyRows.push(Array(colCount).fill(''));
  const gfm = [`| ${headers.join(' | ')} |`, `| ${aligns.map(alignToSep).join(' | ')} |`, ...bodyRows.map(r => `| ${r.join(' | ')} |`)].join('\n');
  return { gfm, rows: totalLogicalRows, cols: colCount };
}

function buildGfmFromRowDescs(rowDescs, baseUrl, hiddenColIndices = new Set(), opts = {}) {
  const grid = [], gridMeta = [], colAligns = [];
  let maxCols = 0;
  rowDescs.forEach(({ cells, isInThead }, rIdx) => {
    if (!cells.length) return;
    if (!grid[rIdx]) { grid[rIdx] = []; gridMeta[rIdx] = []; }
    let cIdx = 0;
    const allHeader = cells.every(c => c.isHeader);
    cells.forEach(({ el, isHeader, rowspan, colspan }) => {
      while (grid[rIdx][cIdx] !== undefined) cIdx++;
      const text = extractCleanCellMarkdown(el, baseUrl);
      const align = detectCellAlign(el);
      if (align && !colAligns[cIdx]) colAligns[cIdx] = align;
      const cellIsHeader = isInThead || allHeader || isHeader;
      for (let dr = 0; dr < rowspan; dr++) {
        for (let dc = 0; dc < colspan; dc++) {
          const rr = rIdx + dr, cc = cIdx + dc;
          if (!grid[rr]) { grid[rr] = []; gridMeta[rr] = []; }
          grid[rr][cc] = (dr === 0 && dc === 0) ? text : (cellIsHeader ? text : '');
          gridMeta[rr][cc] = { isHeader: cellIsHeader, isOrigin: dr === 0 && dc === 0 };
        }
      }
      cIdx += colspan;
      if (cIdx > maxCols) maxCols = cIdx;
    });
  });
  return { maxCols, result: buildGfmFromGrid(grid, gridMeta, colAligns, maxCols, hiddenColIndices, opts) };
}

const clampSpan = (val) => Math.max(1, Math.min(30, parseInt(val || '1', 10) || 1));

function htmlRowsToDescriptors(rowItems) {
  return rowItems.map(({ tr, isInThead }) => ({
    isInThead,
    cells: Array.from(tr.children || [])
      .filter(c => (c.tagName === 'TH' || c.tagName === 'TD') && !isHiddenDomElement(c))
      .map(el => ({ el, isHeader: el.tagName === 'TH', rowspan: clampSpan(el.getAttribute?.('rowspan')), colspan: clampSpan(el.getAttribute?.('colspan')) })),
  })).filter(r => r.cells.length > 0);
}

function collectAriaRowDescriptors(rowNodes) {
  return rowNodes.filter(r => r && !isHiddenDomElement(r)).map(row => ({
    isInThead: false,
    cells: Array.from(row.children || [])
      .filter(c => c.nodeType === 1 && ARIA_CELL_ROLES.has(getRole(c)) && !isHiddenDomElement(c))
      .map(el => ({ el, isHeader: getRole(el) === 'columnheader', rowspan: clampSpan(el.getAttribute?.('aria-rowspan')), colspan: clampSpan(el.getAttribute?.('aria-colspan')) })),
  })).filter(r => r.cells.length > 0);
}

function expandAriaRowNodes(containerNodes) {
  const rows = [];
  for (const node of containerNodes) {
    if (!node || node.nodeType !== 1 || isHiddenDomElement(node)) continue;
    const role = getRole(node);
    if (role === 'row') rows.push(node);
    else if (role === 'rowgroup') rows.push(...Array.from(node.children || []).filter(ch => ch.nodeType === 1 && getRole(ch) === 'row' && !isHiddenDomElement(ch)));
  }
  return rows;
}

export function convertHtmlTableElementToGfm(tableEl, baseUrl) {
  if (!tableEl || isLikelyLayoutTable(tableEl)) return null;
  const hiddenColIndices = new Set();
  let colPos = 0;
  Array.from(tableEl.querySelectorAll('colgroup > col, col')).filter(c => c.closest('table') === tableEl).forEach((col) => {
    const span = Math.max(1, parseInt(col.getAttribute?.('span') || '1', 10) || 1);
    if (isHiddenDomElement(col)) for (let k = 0; k < span; k++) hiddenColIndices.add(colPos + k);
    colPos += span;
  });
  const trs = Array.from(tableEl.querySelectorAll('tr')).filter(tr => tr.closest('table') === tableEl && !isHiddenDomElement(tr));
  if (!trs.length) return null;
  const rowDescs = htmlRowsToDescriptors(trs.map(tr => ({ tr, isInThead: !!tr.closest?.('thead') })));
  return buildGfmFromRowDescs(rowDescs, baseUrl, hiddenColIndices).result;
}

export function convertAriaTableElementToGfm(tableEl, baseUrl) {
  if (!isAriaTableElement(tableEl)) return null;
  const role = getRole(tableEl);
  const rowDescs = collectAriaRowDescriptors(expandAriaRowNodes(Array.from(tableEl.children || [])));
  if (!rowDescs.length) return null;
  const { maxCols, result } = buildGfmFromRowDescs(rowDescs, baseUrl, new Set(), { requireNonEmpty: true });
  if ((role === 'grid' || role === 'treegrid') && (maxCols < 2 || (rowDescs.length < 2 && !rowDescs.some(r => r.cells.every(c => c.isHeader))))) {
    return null;
  }
  return result;
}

export const isOrphanHtmlTableNode = (el) => !!(el && el.nodeType === 1 && HTML_TABLE_SECTION_TAGS.has(el.tagName.toUpperCase()));
export const isOrphanHtmlCellNode = (el) => !!(el && el.nodeType === 1 && HTML_TABLE_CELL_TAGS.has(el.tagName.toUpperCase()));
export const isOrphanAriaRowNode = (el) => !!(el && el.nodeType === 1 && ARIA_ROW_ROLES.has(getRole(el)));

export function convertOrphanTableNodesToGfm(nodes, baseUrl) {
  const els = (nodes || []).filter(n => n && n.nodeType === 1 && !isHiddenDomElement(n));
  if (!els.length) return null;
  if (els.every(isOrphanAriaRowNode)) {
    const rowDescs = collectAriaRowDescriptors(expandAriaRowNodes(els));
    return rowDescs.length ? buildGfmFromRowDescs(rowDescs, baseUrl, new Set(), { requireNonEmpty: true }).result : null;
  }
  if (els.every(isOrphanHtmlCellNode)) {
    if (els.length < 2) return null;
    const rowDescs = [{ isInThead: false, cells: els.map(el => ({ el, isHeader: el.tagName.toUpperCase() === 'TH', rowspan: clampSpan(el.getAttribute?.('rowspan')), colspan: clampSpan(el.getAttribute?.('colspan')) })) }];
    return buildGfmFromRowDescs(rowDescs, baseUrl).result;
  }
  const rowItems = [];
  for (const el of els) {
    const tag = el.tagName.toUpperCase();
    if (tag === 'TR') rowItems.push({ tr: el, isInThead: false });
    else if (tag === 'THEAD' || tag === 'TBODY' || tag === 'TFOOT') {
      for (const ch of Array.from(el.children || [])) {
        if (ch.nodeType === 1 && ch.tagName.toUpperCase() === 'TR' && !isHiddenDomElement(ch)) rowItems.push({ tr: ch, isInThead: tag === 'THEAD' });
      }
    }
  }
  return rowItems.length ? buildGfmFromRowDescs(htmlRowsToDescriptors(rowItems), baseUrl).result : null;
}

export function wrapOrphanTableHtml(rawHtml) {
  if (!rawHtml || typeof rawHtml !== 'string') return rawHtml;
  if (/<table\b/i.test(rawHtml)) return rawHtml;
  const openRe = /<(thead|tbody|tfoot|colgroup|caption|tr|th|td)\b/gi;
  const firstMatch = openRe.exec(rawHtml);
  if (!firstMatch) return rawHtml;
  const startIdx = firstMatch.index;
  const closeRe = /<\/(thead|tbody|tfoot|colgroup|caption|tr|th|td)\s*>/gi;
  let endIdx = rawHtml.length;
  let cm;
  while ((cm = closeRe.exec(rawHtml)) !== null) {
    endIdx = cm.index + cm[0].length;
  }
  const before = rawHtml.slice(0, startIdx);
  const frag = rawHtml.slice(startIdx, endIdx);
  const after = rawHtml.slice(endIdx);
  if (/<(?:thead|tbody|tfoot|colgroup|caption)\b/i.test(frag)) {
    return `${before}<table>${frag}</table>${after}`;
  }
  if (/<tr\b/i.test(frag)) {
    return `${before}<table><tbody>${frag}</tbody></table>${after}`;
  }
  const cellMatches = frag.match(/<(?:th|td)\b/gi) || [];
  if (cellMatches.length >= 2) {
    return `${before}<table><tbody><tr>${frag}</tr></tbody></table>${after}`;
  }
  return rawHtml;
}

export function wrapOrphanTableDomNodes(container) {
  if (!container?.childNodes || typeof document === 'undefined' || typeof document.createElement !== 'function' ||
      typeof container.insertBefore !== 'function') {
    return;
  }
  const children = Array.from(container.childNodes);
  const wrapRuns = (predicate, minEls, makeWrapper) => {
    let i = 0;
    while (i < children.length) {
      if (!predicate(children[i])) { i++; continue; }
      const run = [children[i]];
      let j = i + 1;
      while (j < children.length) {
        const cur = children[j];
        if (predicate(cur) || (cur.nodeType === 3 && !cur.textContent.trim())) {
          run.push(cur);
          j++;
        } else break;
      }
      while (run.length > 0 && run[run.length - 1].nodeType === 3) run.pop();
      const matchedEls = run.filter(predicate);
      if (matchedEls.length >= minEls) {
        const { outer, inner } = makeWrapper();
        container.insertBefore(outer, run[0]);
        for (const node of run) inner.appendChild(node);
      }
      i = j;
    }
  };
  wrapRuns(isOrphanHtmlTableNode, 1, () => {
    const t = document.createElement('table');
    return { outer: t, inner: t };
  });
  wrapRuns(isOrphanHtmlCellNode, 2, () => {
    const t = document.createElement('table');
    const tb = document.createElement('tbody');
    const tr = document.createElement('tr');
    tb.appendChild(tr);
    t.appendChild(tb);
    return { outer: t, inner: tr };
  });
  wrapRuns(isOrphanAriaRowNode, 1, () => {
    const d = document.createElement('div');
    d.setAttribute('role', 'table');
    return { outer: d, inner: d };
  });
}

export function isTableOnlyClipboardBody(body) {
  if (!body?.cloneNode) return false;
  const probe = body.cloneNode(true);
  probe.querySelectorAll('table, [role="table"], [role="grid"], [role="treegrid"], button, [role="toolbar"], .sr-only, .visually-hidden, .visuallyhidden, .screen-reader-text, [aria-hidden="true"]').forEach(n => n.remove());
  probe.querySelectorAll('[role="button"]').forEach(n => { if (isUiChromeNode(n)) n.remove(); });
  return !probe.textContent.replace(/[\u200B\uFEFF\u00A0]/g, '').trim() &&
    !probe.querySelector('img, math, .katex, mjx-container, .MathJax');
}

export function renderChildrenWithOrphanTables(parent, renderChild, customOpts, oversizedRef) {
  const nodes = Array.from(parent.childNodes || []);
  const tag = parent.tagName?.toUpperCase?.() || '';
  if (customOpts.inPre || ['TABLE', 'THEAD', 'TBODY', 'TFOOT', 'TR', 'TH', 'TD'].includes(tag) || isAriaTableElement(parent)) {
    return nodes.map(ch => renderChild(ch, customOpts)).join('');
  }
  let acc = '';
  for (let i = 0; i < nodes.length; i++) {
    const ch = nodes[i];
    const kind = isOrphanHtmlTableNode(ch) ? 'sec' : (isOrphanHtmlCellNode(ch) ? 'cell' : (isOrphanAriaRowNode(ch) ? 'aria' : null));
    if (!kind) { acc += renderChild(ch, customOpts); continue; }
    const pred = kind === 'sec' ? isOrphanHtmlTableNode : (kind === 'cell' ? isOrphanHtmlCellNode : isOrphanAriaRowNode);
    const run = [ch];
    let j = i + 1;
    while (j < nodes.length && (pred(nodes[j]) || (nodes[j].nodeType === 3 && !nodes[j].textContent.trim()))) run.push(nodes[j++]);
    while (run.length > 0 && run[run.length - 1].nodeType === 3) run.pop();
    if (kind === 'cell' && run.filter(pred).length < 2) { acc += run.map(n => renderChild(n, customOpts)).join(''); i = j - 1; continue; }
    const res = convertOrphanTableNodesToGfm(run, customOpts.baseUrl);
    if (res?.oversized) { if (oversizedRef) oversizedRef.oversized = res; }
    else if (res?.gfm) acc += `\n${res.gfm}\n`;
    else acc += run.map(n => renderChild(n, customOpts)).join('');
    i = j - 1;
  }
  return acc;
}

export function parseHtmlTablesToMarkdown(rawHtml, fallbackBaseUrl = '') {
  if (!rawHtml || typeof rawHtml !== 'string') return null;
  let baseUrl = fallbackBaseUrl || (typeof location !== 'undefined' ? location.href : '');
  const srcM = rawHtml.match(/SourceURL:([^\r\n]+)/i);
  if (srcM && srcM[1]) {
    try { baseUrl = new URL(srcM[1].trim()).href; } catch (_) {}
  }
  const html = wrapOrphanTableHtml(rawHtml);
  if (!/<table\b|role\s*=\s*["'](?:table|grid|treegrid|rowgroup|row)["']/i.test(html)) return null;
  try {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    if (!doc?.body) return null;
    wrapOrphanTableDomNodes(doc.body);
    const isNestedTable = (el) => {
      let cur = el.parentElement;
      while (cur) {
        if (cur.tagName?.toUpperCase?.() === 'TABLE' || ARIA_TABLE_ROLES.has(getRole(cur))) return true;
        cur = cur.parentElement;
      }
      return false;
    };
    const topTables = Array.from(doc.body.querySelectorAll('table, [role="table"], [role="grid"], [role="treegrid"]'))
      .filter(t => !isNestedTable(t));
    if (!topTables.length) return null;
    const chunks = [];
    for (const tbl of topTables) {
      const res = tbl.tagName.toUpperCase() === 'TABLE'
        ? convertHtmlTableElementToGfm(tbl, baseUrl)
        : convertAriaTableElementToGfm(tbl, baseUrl);
      if (res?.oversized) return res;
      if (res?.gfm) chunks.push(res.gfm);
    }
    if (!chunks.length) return null;
    return { gfm: chunks.join('\n\n') };
  } catch (_) {
    return null;
  }
}
