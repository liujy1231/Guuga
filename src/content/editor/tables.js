import { ICONS } from '../icons.js';
import { state, hooks, t } from '../state.js';
import {
  WN_TABLE_MAX_ROWS, WN_TABLE_MAX_COLS, isTableOversized,
  decodeHtmlEntitiesSafe, escapeCellPipesOutsideMath, escapeTableCellMd,
  isTableSeparatorLine, splitTableRow, parseTableAlign, alignToSep,
  escapeHtml,
} from '../parsers.js';
import { renderInlineTextToNodes } from './inline-tokens.js';

const showToast = (...a) => hooks.showToast(...a);
const extractFormulaTexFromElement = (...a) => hooks.extractFormulaTexFromElement(...a);

export function notifyOversizedTable(rowCount, colCount) {
  showToast(t('table.oversized', { rows: rowCount, cols: colCount, maxRows: WN_TABLE_MAX_ROWS, maxCols: WN_TABLE_MAX_COLS }));
}

export function isHiddenDomElement(el) {
  if (!el || el.nodeType !== 1) return false;
  if (el.hasAttribute('hidden') || el.getAttribute('aria-hidden') === 'true') return true;
  const cls = (el.getAttribute('class') || '').toLowerCase();
  if (/\b(?:sr-only|visually-hidden|visuallyhidden|screen-reader-text)\b/.test(cls)) return true;
  const style = (el.getAttribute('style') || '').toLowerCase().replace(/\s+/g, '');
  if (!style) return false;
  if (/display:none/.test(style) || /visibility:hidden/.test(style) || /mso-hide:all/.test(style)) return true;
  if (/(?:^|;)width:0(?:px|pt|%)?(?:;|$)/.test(style) || /(?:^|;)height:0(?:px|pt|%)?(?:;|$)/.test(style)) return true;
  return false;
}

export function isLikelyLayoutTable(tableEl) {
  if (!tableEl) return true;
  const role = (tableEl.getAttribute('role') || '').toLowerCase();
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
    if (node.hasAttribute('hidden')) return '';
    const nodeStyle = (node.getAttribute('style') || '').toLowerCase().replace(/\s+/g, '');
    if (/display:none|visibility:hidden|mso-hide:all/.test(nodeStyle)) return '';
    const formula = extractFormulaTexFromElement(node);
    if (formula && formula.tex) return `$${formula.tex}$`;
    if (isHiddenDomElement(node)) return '';
    const tag = node.tagName.toUpperCase();
    if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'IFRAME'].includes(tag)) return '';
    if (tag === 'INPUT') {
      const tp = (node.getAttribute('type') || '').toLowerCase();
      if (tp === 'checkbox') return node.hasAttribute('checked') ? '☑ ' : '☐ ';
      return '';
    }
    if (tag === 'SVG') {
      const aria = `${node.getAttribute('aria-label') || ''} ${node.getAttribute('class') || ''}`.toLowerCase();
      if (/check|tick|success|yes/.test(aria)) return '✓ ';
      if (/cross|close|fail|no|times/.test(aria)) return '✗ ';
      return '';
    }
    if (tag === 'BR') return '\n';
  if (tag === 'DIV' && /line-?break/i.test(typeof node.className === 'string' ? node.className : '') && !node.textContent.trim() && !node.children.length) return '\n';
    if ((node.classList?.contains('katex-html') && node.parentElement?.querySelector?.('.katex-mathml, math, annotation')) ||
        node.classList?.contains('MathJax_Preview') || tag === 'MJX-MATH') return '';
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
      const rawHref = (node.getAttribute('href') || '').trim();
      if (!rawHref || /^(?:javascript:|#)/i.test(rawHref)) return inner;
      let absHref = rawHref;
      try { absHref = new URL(rawHref, baseUrl || (typeof location !== 'undefined' ? location.href : undefined)).href; } catch (_) {}
      return (inner && /^https?:\/\//i.test(absHref)) ? `[${inner}](${absHref})` : inner;
    }
    if (tag === 'IMG') {
      const alt = (node.getAttribute('alt') || '').trim();
      return alt || '';
    }
    if (tag === 'CODE') {
      const txt = node.textContent.trim();
      return txt ? `\`${txt}\`` : '';
    }
    const inner = Array.from(node.childNodes).map(extractNode).join('');
    if ((tag === 'STRONG' || tag === 'B') && inner.trim()) return `**${inner.trim()}**`;
    if ((tag === 'EM' || tag === 'I') && inner.trim()) return `*${inner.trim()}*`;
    if ((tag === 'DEL' || tag === 'S') && inner.trim()) return `~~${inner.trim()}~~`;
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
  const attrAlign = (cellEl.getAttribute('align') || '').toLowerCase();
  if (['left', 'center', 'right'].includes(attrAlign)) return attrAlign;
  const style = (cellEl.getAttribute('style') || '').toLowerCase();
  const m = style.match(/text-align\s*:\s*(left|center|right)/);
  return m ? m[1] : null;
}

export function convertHtmlTableElementToGfm(tableEl, baseUrl) {
  if (!tableEl || isLikelyLayoutTable(tableEl)) return null;
  const colTags = Array.from(tableEl.querySelectorAll('colgroup > col, col')).filter(c => c.closest('table') === tableEl);
  const hiddenColIndices = new Set();
  let colPos = 0;
  colTags.forEach((col) => {
    const span = Math.max(1, parseInt(col.getAttribute('span') || '1', 10) || 1);
    if (isHiddenDomElement(col)) {
      for (let k = 0; k < span; k++) hiddenColIndices.add(colPos + k);
    }
    colPos += span;
  });

  const trs = Array.from(tableEl.querySelectorAll('tr')).filter(tr => tr.closest('table') === tableEl && !isHiddenDomElement(tr));
  if (!trs.length) return null;

  const grid = [];
  const gridMeta = [];
  const colAligns = [];
  let maxCols = 0;

  trs.forEach((tr, rIdx) => {
    if (!grid[rIdx]) { grid[rIdx] = []; gridMeta[rIdx] = []; }
    let cIdx = 0;
    const cells = Array.from(tr.children).filter(c => (c.tagName === 'TH' || c.tagName === 'TD') && !isHiddenDomElement(c));
    if (cells.length === 0) return;

    const isInThead = !!tr.closest('thead');
    const allTh = cells.every(c => c.tagName === 'TH');
    cells.forEach((cell) => {
      while (grid[rIdx][cIdx] !== undefined) cIdx++;
      const rowspan = Math.max(1, Math.min(30, parseInt(cell.getAttribute('rowspan') || '1', 10) || 1));
      const colspan = Math.max(1, Math.min(30, parseInt(cell.getAttribute('colspan') || '1', 10) || 1));
      const text = extractCleanCellMarkdown(cell, baseUrl);
      const align = detectCellAlign(cell);
      if (align && !colAligns[cIdx]) colAligns[cIdx] = align;

      for (let dr = 0; dr < rowspan; dr++) {
        for (let dc = 0; dc < colspan; dc++) {
          const rr = rIdx + dr;
          const cc = cIdx + dc;
          if (!grid[rr]) { grid[rr] = []; gridMeta[rr] = []; }
          const isHeaderCell = isInThead || allTh || cell.tagName === 'TH';
          // Top-left holds value; spanned header cells propagate label for vertical header merge; spanned body cells leave blank padding
          grid[rr][cc] = (dr === 0 && dc === 0) ? text : (isHeaderCell ? text : '');
          gridMeta[rr][cc] = { isHeader: isHeaderCell, isOrigin: dr === 0 && dc === 0 };
        }
      }
      cIdx += colspan;
      if (cIdx > maxCols) maxCols = cIdx;
    });
  });

  const activeEntries = grid.map((row, r) => (row && row.some(v => v !== undefined) ? { row, meta: gridMeta[r] || [] } : null)).filter(Boolean);
  const activeRows = activeEntries.map(e => e.row);
  const activeMeta = activeEntries.map(e => e.meta);
  if (!activeRows.length || maxCols === 0) return null;

  const keptColIndices = [];
  for (let c = 0; c < maxCols; c++) {
    if (!hiddenColIndices.has(c)) keptColIndices.push(c);
  }
  const colCount = keptColIndices.length;
  if (colCount === 0) return null;

  // Determine how many top rows are header rows
  let headerRowCount = 0;
  for (let r = 0; r < activeRows.length; r++) {
    const metaRow = activeMeta[r] || [];
    const hasCells = metaRow.some(Boolean);
    if (hasCells && metaRow.every(m => !m || m.isHeader)) {
      headerRowCount = r + 1;
    } else {
      break;
    }
  }
  if (headerRowCount === 0) headerRowCount = 1;
  if (headerRowCount >= activeRows.length && activeRows.length > 1) headerRowCount = activeRows.length - 1;

  const totalLogicalRows = 1 + Math.max(0, activeRows.length - headerRowCount);
  if (isTableOversized(totalLogicalRows, colCount)) {
    return { oversized: true, rows: totalLogicalRows, cols: colCount };
  }

  // Merge multi-row headers into single clean GFM header row ("Parent · Child")
  const headers = keptColIndices.map((origCol) => {
    const parts = [];
    for (let r = 0; r < headerRowCount; r++) {
      const val = (activeRows[r]?.[origCol] || '').trim();
      if (val && parts[parts.length - 1] !== val) parts.push(val);
    }
    return parts.join(' · ') || '';
  });

  const aligns = keptColIndices.map(origCol => colAligns[origCol] || 'left');
  const bodyRows = activeRows.slice(headerRowCount).map(row =>
    keptColIndices.map(origCol => (row?.[origCol] ?? ''))
  );
  if (bodyRows.length === 0) bodyRows.push(Array(colCount).fill(''));

  const gfm = [
    `| ${headers.join(' | ')} |`,
    `| ${aligns.map(alignToSep).join(' | ')} |`,
    ...bodyRows.map(r => `| ${r.join(' | ')} |`)
  ].join('\n');

  return { gfm, rows: totalLogicalRows, cols: colCount };
}

export function parseHtmlTablesToMarkdown(rawHtml, fallbackBaseUrl = '') {
  if (!rawHtml || typeof rawHtml !== 'string') return null;
  let baseUrl = fallbackBaseUrl || (typeof location !== 'undefined' ? location.href : '');
  const srcM = rawHtml.match(/SourceURL:([^\r\n]+)/i);
  if (srcM && srcM[1]) {
    try { baseUrl = new URL(srcM[1].trim()).href; } catch (_) {}
  }
  let html = rawHtml;
  if (!/<table\b/i.test(html) && /<(?:tr|td|th)\b/i.test(html)) {
    html = `<table><tbody>${html}</tbody></table>`;
  }
  if (!/<table\b/i.test(html)) return null;
  try {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const topTables = Array.from(doc.body.querySelectorAll('table')).filter(t => !t.parentElement?.closest('table'));
    if (!topTables.length) return null;
    const chunks = [];
    for (const tbl of topTables) {
      const res = convertHtmlTableElementToGfm(tbl, baseUrl);
      if (res?.oversized) return res;
      if (res?.gfm) chunks.push(res.gfm);
    }
    if (!chunks.length) return null;
    return { gfm: chunks.join('\n\n') };
  } catch (_) {
    return null;
  }
}

export function renderTableCellContent(cell, md) {
  const clean = String(md ?? '').replace(/\u200B/g, '').trim();
  cell.dataset.md = clean;
  cell.innerHTML = '';
  if (!clean) {
    cell.appendChild(document.createElement('br'));
    return;
  }
  const parts = clean.split(/<br\s*\/?>/i);
  parts.forEach((part, idx) => {
    if (idx > 0) cell.appendChild(document.createElement('br'));
    if (part) cell.appendChild(renderInlineTextToNodes(part));
  });
}

export function getTableAlignsArray(tableBlock, colCount) {
  let aligns = [];
  try { aligns = JSON.parse(tableBlock.getAttribute('data-aligns') || '[]'); } catch (_) {}
  while (aligns.length < colCount) aligns.push('left');
  return aligns.slice(0, colCount);
}

function readCellDomFallback(cell) {
  const clone = cell.cloneNode(true);
  clone.querySelectorAll('br').forEach(br => br.replaceWith('\n'));
  clone.querySelectorAll('.wn-lp-token[data-md]').forEach(tok => tok.replaceWith(tok.getAttribute('data-md') || ''));
  return clone.textContent.replace(/\u200B/g, '');
}

export function readTableCellMd(cell) {
  if (!cell) return '';
  if (cell.classList.contains('is-editing') || state.shadow?.activeElement === cell) {
    return escapeTableCellMd(readCellDomFallback(cell));
  }
  const md = cell.dataset.md !== undefined ? cell.dataset.md : readCellDomFallback(cell);
  return escapeTableCellMd(md);
}

export function createTableBlockElement({ headers = ['', ''], aligns = [], rows = [] } = {}) {
  const colCount = Math.max(1, headers.length, aligns.length, ...rows.map(r => r.length));
  const normHeaders = Array.from({ length: colCount }, (_, i) => headers[i] ?? '');
  const normAligns = Array.from({ length: colCount }, (_, i) => aligns[i] || 'left');
  const normRows = (rows.length ? rows : [Array(colCount).fill('')]).map(r =>
    Array.from({ length: colCount }, (_, i) => r[i] ?? '')
  );

  const div = document.createElement('div');
  div.className = 'wn-line wn-table-block';
  div.setAttribute('data-block', 'table');
  div.setAttribute('data-aligns', JSON.stringify(normAligns));
  div.setAttribute('contenteditable', 'false');
  div.setAttribute('tabindex', '-1');

  const scroll = document.createElement('div');
  scroll.className = 'wn-tbl-scroll';

  const stage = document.createElement('div');
  stage.className = 'wn-tbl-stage';

  const colHandles = document.createElement('div');
  colHandles.className = 'wn-tbl-col-handles';
  colHandles.setAttribute('contenteditable', 'false');

  const rowHandles = document.createElement('div');
  rowHandles.className = 'wn-tbl-row-handles';
  rowHandles.setAttribute('contenteditable', 'false');

  const frame = document.createElement('div');
  frame.className = 'wn-tbl-frame';

  const table = document.createElement('table');
  table.className = 'wn-tbl';

  const makeCell = (tagName, mdVal, align) => {
    const cell = document.createElement(tagName);
    cell.setAttribute('contenteditable', 'true');
    cell.setAttribute('spellcheck', 'false');
    cell.setAttribute('data-align', align || 'left');
    renderTableCellContent(cell, mdVal);
    return cell;
  };

  const thead = document.createElement('thead');
  const hTr = document.createElement('tr');
  normHeaders.forEach((h, i) => hTr.appendChild(makeCell('th', h, normAligns[i])));
  thead.appendChild(hTr);

  const tbody = document.createElement('tbody');
  normRows.forEach((row) => {
    const tr = document.createElement('tr');
    row.forEach((c, i) => tr.appendChild(makeCell('td', c, normAligns[i])));
    tbody.appendChild(tr);
  });

  table.append(thead, tbody);
  frame.appendChild(table);

  const addColBar = document.createElement('button');
  addColBar.type = 'button';
  addColBar.className = 'wn-tbl-add-col-bar';
  addColBar.setAttribute('aria-label', t('table.addColRight'));
  addColBar.innerHTML = ICONS.tblAddPlus;

  const addRowBar = document.createElement('button');
  addRowBar.type = 'button';
  addRowBar.className = 'wn-tbl-add-row-bar';
  addRowBar.setAttribute('aria-label', t('table.addRowBelow'));
  addRowBar.innerHTML = ICONS.tblAddPlus;

  const blockHandle = document.createElement('button');
  blockHandle.type = 'button';
  blockHandle.className = 'wn-tbl-block-handle';
  blockHandle.setAttribute('contenteditable', 'false');
  blockHandle.setAttribute('aria-label', t('table.blockHandleAria'));
  blockHandle.title = t('table.blockHandleTitle');
  blockHandle.innerHTML = `<span class="wn-tbl-grip-pill">${ICONS.tblGripBlock}</span>`;

  stage.append(blockHandle, colHandles, rowHandles, frame, addColBar, addRowBar);
  scroll.appendChild(stage);
  div.appendChild(scroll);

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => syncTableHandles(div));
    ro.observe(table);
    div._wnTblRO = ro;
  }
  requestAnimationFrame(() => syncTableHandles(div));
  return div;
}

export function syncTableHandles(tblBlock) {
  if (!tblBlock) return;
  if (!tblBlock.isConnected) {
    if (tblBlock._wnTblWasConnected) {
      tblBlock._wnTblRO?.disconnect?.();
      tblBlock._wnTblRO = null;
    }
    return;
  }
  tblBlock._wnTblWasConnected = true;
  const table = tblBlock.querySelector('table.wn-tbl');
  const colLayer = tblBlock.querySelector('.wn-tbl-col-handles');
  const rowLayer = tblBlock.querySelector('.wn-tbl-row-handles');
  if (!table || !colLayer || !rowLayer) return;

  const ths = Array.from(table.querySelectorAll('thead tr th'));
  const cLayerRect = colLayer.getBoundingClientRect();
  const useColRect = cLayerRect.width > 0;
  colLayer.innerHTML = '';
  ths.forEach((th, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'wn-tbl-col-handle';
    btn.dataset.colIdx = String(idx);
    btn.setAttribute('aria-label', t('table.colHandleAria', { index: idx + 1 }));
    btn.innerHTML = `<span class="wn-tbl-grip-pill">${ICONS.tblGripHoriz}</span>`;
    const thRect = useColRect ? th.getBoundingClientRect() : null;
    const leftPos = useColRect ? (thRect.left - cLayerRect.left) : th.offsetLeft;
    const widthPx = useColRect ? thRect.width : th.offsetWidth;
    btn.style.left = `${Math.round(leftPos)}px`;
    btn.style.width = `${Math.max(24, Math.round(widthPx))}px`;
    colLayer.appendChild(btn);
  });

  const headTr = table.querySelector('thead tr');
  const bodyTrs = Array.from(table.querySelectorAll('tbody tr'));
  const allRows = [];
  if (headTr) allRows.push({ tr: headTr, type: 'head', idx: -1 });
  bodyTrs.forEach((tr, idx) => allRows.push({ tr, type: 'body', idx }));

  const rLayerRect = rowLayer.getBoundingClientRect();
  const useRowRect = rLayerRect.height > 0;
  rowLayer.innerHTML = '';
  allRows.forEach((item) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'wn-tbl-row-handle';
    btn.dataset.rowType = item.type;
    btn.dataset.rowIdx = String(item.idx);
    btn.setAttribute('aria-label', item.type === 'head' ? t('table.rowHandleHeadAria') : t('table.rowHandleAria', { index: item.idx + 1 }));
    btn.innerHTML = `<span class="wn-tbl-grip-pill">${ICONS.tblGripVert}</span>`;
    const trRect = useRowRect ? item.tr.getBoundingClientRect() : null;
    const topPos = useRowRect ? (trRect.top - rLayerRect.top) : item.tr.offsetTop;
    const heightPx = useRowRect ? trRect.height : item.tr.offsetHeight;
    btn.style.top = `${Math.round(topPos)}px`;
    btn.style.height = `${Math.max(22, Math.round(heightPx))}px`;
    rowLayer.appendChild(btn);
  });
}

export function showTableTooltip(anchorEl, text) {
  if (!state.shadow || !anchorEl) return;
  let tip = state.shadow.querySelector('#wn-tbl-tip');
  if (!tip) {
    tip = document.createElement('div');
    tip.id = 'wn-tbl-tip';
    tip.className = 'wn-tbl-tip hidden';
    state.shadow.appendChild(tip);
  }
  tip.textContent = text;
  tip.classList.remove('hidden');
  const r = anchorEl.getBoundingClientRect();
  const left = Math.max(54, Math.min(window.innerWidth - 54, r.left + r.width / 2));
  const top = Math.min(window.innerHeight - 32, r.bottom + 7);
  tip.style.left = `${Math.round(left)}px`;
  tip.style.top = `${Math.round(top)}px`;
}

export function hideTableTooltip() {
  const tip = state.shadow?.querySelector('#wn-tbl-tip');
  if (tip) tip.classList.add('hidden');
}

export function showTableDropLine(orientation, x, y, len) {
  if (!state.shadow) return;
  let line = state.shadow.querySelector('#wn-tbl-drop-line');
  if (!line) {
    line = document.createElement('div');
    line.id = 'wn-tbl-drop-line';
    line.className = 'wn-tbl-drop-line hidden';
    state.shadow.appendChild(line);
  }
  line.classList.remove('hidden');
  if (orientation === 'vertical') {
    line.style.left = `${Math.round(x - 1)}px`;
    line.style.top = `${Math.round(y)}px`;
    line.style.width = '2.5px';
    line.style.height = `${Math.max(12, Math.round(len))}px`;
  } else {
    line.style.left = `${Math.round(x)}px`;
    line.style.top = `${Math.round(y - 1)}px`;
    line.style.width = `${Math.max(12, Math.round(len))}px`;
    line.style.height = '2.5px';
  }
}

export function hideTableDropLine() {
  const line = state.shadow?.querySelector('#wn-tbl-drop-line');
  if (line) line.classList.add('hidden');
}

export function clearTableSelectionHighlights() {
  if (!state.shadow) return;
  state.shadow.querySelectorAll('.wn-row-selected, .wn-col-selected, .wn-row-dragging, .wn-col-dragging').forEach((el) => {
    el.classList.remove('wn-row-selected', 'wn-col-selected', 'wn-row-dragging', 'wn-col-dragging');
  });
  state.shadow.querySelectorAll('.wn-tbl-block-handle.is-active, .wn-tbl-col-handle.is-active, .wn-tbl-row-handle.is-active, .wn-tbl-block-handle.is-dragging, .wn-tbl-col-handle.is-dragging, .wn-tbl-row-handle.is-dragging').forEach((el) => {
    el.classList.remove('is-active', 'is-dragging');
  });
}

export function serializeTableBlockToMarkdown(tableBlock) {
  const hCells = Array.from(tableBlock.querySelectorAll('thead tr th'));
  const colCount = Math.max(1, hCells.length);
  const aligns = getTableAlignsArray(tableBlock, colCount);
  const headers = hCells.map(readTableCellMd);
  const sep = aligns.map(alignToSep);
  const rows = Array.from(tableBlock.querySelectorAll('tbody tr')).map((tr) => {
    const tds = Array.from(tr.querySelectorAll('td'));
    return Array.from({ length: colCount }, (_, i) => readTableCellMd(tds[i]));
  });
  const lines = [
    `| ${headers.join(' | ')} |`,
    `| ${sep.join(' | ')} |`,
    ...rows.map(r => `| ${r.join(' | ')} |`),
  ];
  return lines.join('\n');
}

export function serializeTableBlockToHtml(tableBlock) {
  const esc = (s) => escapeHtml(s || '').replace(/&lt;br&gt;/gi, '<br>');
  const hCells = Array.from(tableBlock.querySelectorAll('thead tr th'));
  const colCount = Math.max(1, hCells.length);
  const aligns = getTableAlignsArray(tableBlock, colCount);
  const alignAttr = (i) => (aligns[i] === 'center' || aligns[i] === 'right') ? ` style="text-align:${aligns[i]}"` : '';
  const hHtml = hCells.map((c, i) => `<th${alignAttr(i)}>${esc(readTableCellMd(c))}</th>`).join('');
  const rowsHtml = Array.from(tableBlock.querySelectorAll('tbody tr')).map((tr) => {
    const tds = Array.from(tr.querySelectorAll('td'));
    const cells = Array.from({ length: colCount }, (_, i) => `<td${alignAttr(i)}>${esc(readTableCellMd(tds[i]))}</td>`).join('');
    return `<tr>${cells}</tr>`;
  }).join('');
  return `<table><thead><tr>${hHtml}</tr></thead><tbody>${rowsHtml}</tbody></table>`;
}
