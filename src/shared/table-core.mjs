// Pure stateless GFM table & TSV normalization helpers (zero DOM dependency).

export const WN_TABLE_MAX_ROWS = 200;
export const WN_TABLE_MAX_COLS = 30;

export function isTableOversized(rowCount, colCount) {
  return rowCount > WN_TABLE_MAX_ROWS || colCount > WN_TABLE_MAX_COLS;
}

export function decodeHtmlEntitiesSafe(str) {
  if (!str || !str.includes('&')) return String(str ?? '');
  const named = {
    nbsp: ' ',
    lt: '<',
    gt: '>',
    amp: '&',
    quot: '"',
    apos: "'",
    ldquo: '“',
    rdquo: '”',
    lsquo: '‘',
    rsquo: '’',
    mdash: '—',
    ndash: '–',
    hellip: '…',
    times: '×',
    divide: '÷',
    plusmn: '±',
  };
  return String(str).replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (full, code) => {
    const low = code.toLowerCase();
    if (low.startsWith('#x')) {
      const cp = parseInt(low.slice(2), 16);
      return Number.isFinite(cp) && cp > 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : full;
    }
    if (low.startsWith('#')) {
      const cp = parseInt(low.slice(1), 10);
      return Number.isFinite(cp) && cp > 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : full;
    }
    return named[low] !== undefined ? named[low] : full;
  });
}

export function escapeCellPipesOutsideMath(line) {
  let out = '';
  let inCode = false;
  let mathDelimLen = 0;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '\\' && i + 1 < line.length) {
      out += ch + line[i + 1];
      i++;
      continue;
    }
    if (ch === '`' && !mathDelimLen) {
      inCode = !inCode;
      out += ch;
      continue;
    }
    if (ch === '$' && !inCode) {
      const isDouble = line[i + 1] === '$';
      if (mathDelimLen === 0) {
        mathDelimLen = isDouble ? 2 : 1;
        out += isDouble ? '$$' : '$';
        if (isDouble) i++;
        continue;
      }
      if (mathDelimLen === 2 && isDouble) {
        mathDelimLen = 0;
        out += '$$';
        i++;
        continue;
      }
      if (mathDelimLen === 1 && !isDouble) {
        mathDelimLen = 0;
        out += '$';
        continue;
      }
    }
    if (ch === '|' && !inCode && !mathDelimLen) {
      out += '\\|';
    } else {
      out += ch;
    }
  }
  return out;
}

export function escapeTableCellMd(text) {
  return String(text ?? '')
    .replace(/[\u200B\uFEFF]/g, '')
    .replace(/\u00A0/g, ' ')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .split('\n')
    .map((part) => escapeCellPipesOutsideMath(part).trim())
    .filter((part, idx, arr) => part.length > 0 || (arr.length > 1 && idx > 0 && idx < arr.length - 1))
    .join('<br>')
    .trim();
}

export function isTableSeparatorLine(line) {
  const t = (line || '').trim().replace(/｜/g, '|').replace(/[–—]/g, '--');
  if (!t || !t.includes('-')) return false;
  if (/^\|\s*:?-{2,}:?\s*\|$/.test(t)) return true;
  return /^\|?(?:\s*:?-+:?\s*\|)+\s*:?-+:?\s*\|?$/.test(t);
}

export function hasGfmTableBlock(rawText) {
  if (!rawText || typeof rawText !== 'string' || !/[|｜]/.test(rawText)) return false;
  const lines = rawText.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  let activeFence = null;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (activeFence) {
      if (isFenceClose(line, activeFence.char, activeFence.len)) activeFence = null;
      continue;
    }
    const open = matchFenceOpen(line);
    if (open) {
      activeFence = open;
      continue;
    }
    if (/[|｜]/.test(line) && i + 1 < lines.length && isTableSeparatorLine(lines[i + 1])) {
      return true;
    }
  }
  return false;
}

export function cleanGfmTableLines(rawLines) {
  const lines = Array.isArray(rawLines) ? rawLines : String(rawLines ?? '').split('\n');
  const hasPipe = (s) => /[|｜]/.test(s || '');
  const normSep = (s) => s.replace(/｜/g, '|').replace(/[–—]/g, '--');
  const compacted = [];
  for (let i = 0; i < lines.length; i++) {
    const cur = lines[i];
    if (cur.trim() === '' && compacted.length > 0 && i + 1 < lines.length) {
      const prev = compacted[compacted.length - 1];
      const next = lines[i + 1];
      if (hasPipe(prev) && isTableSeparatorLine(next)) continue;
      if (isTableSeparatorLine(prev) && hasPipe(next) && !isTableSeparatorLine(next) &&
          !matchFenceOpen(next) && !/^\s*#{1,6}\s/.test(next)) continue;
    }
    compacted.push(cur);
  }
  const out = [];
  let inTable = false;
  for (let i = 0; i < compacted.length; i++) {
    const cur = compacted[i];
    if (i + 1 < compacted.length && hasPipe(cur) && isTableSeparatorLine(compacted[i + 1])) {
      out.push(decodeHtmlEntitiesSafe(cur.replace(/｜/g, '|')));
      out.push(normSep(compacted[i + 1]));
      inTable = true;
      i++;
      continue;
    }
    if (inTable && hasPipe(cur) && !isTableSeparatorLine(cur) &&
        !matchFenceOpen(cur) && !/^\s*#{1,6}\s/.test(cur)) {
      out.push(decodeHtmlEntitiesSafe(cur.replace(/｜/g, '|')));
      continue;
    }
    inTable = false;
    if (/^\s*[|｜].*[|｜]\s*$/.test(cur)) {
      const norm = cur.replace(/｜/g, '|');
      out.push(isTableSeparatorLine(norm) ? normSep(norm) : decodeHtmlEntitiesSafe(norm));
    } else {
      out.push(cur);
    }
  }
  return out;
}

export function splitTableRow(line) {
  let s = (line || '').trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1);
  const cells = [];
  let cur = '';
  let inCode = false;
  let mathDelimLen = 0;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === '\\' && i + 1 < s.length) {
      if (s[i + 1] === '|' && !inCode && !mathDelimLen) {
        cur += '|';
        i++;
        continue;
      }
      cur += ch + s[i + 1];
      i++;
      continue;
    }
    if (ch === '`' && !mathDelimLen) {
      inCode = !inCode;
      cur += ch;
      continue;
    }
    if (ch === '$' && !inCode) {
      const isDouble = s[i + 1] === '$';
      if (mathDelimLen === 0) {
        mathDelimLen = isDouble ? 2 : 1;
        cur += isDouble ? '$$' : '$';
        if (isDouble) i++;
        continue;
      }
      if (mathDelimLen === 2 && isDouble) {
        mathDelimLen = 0;
        cur += '$$';
        i++;
        continue;
      }
      if (mathDelimLen === 1 && !isDouble) {
        mathDelimLen = 0;
        cur += '$';
        continue;
      }
    }
    if (ch === '|' && !inCode && !mathDelimLen) {
      cells.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  cells.push(cur.trim());
  return cells;
}

export function parseTableAlign(sepCell) {
  const s = (sepCell || '').trim();
  const left = s.startsWith(':');
  const right = s.endsWith(':');
  if (left && right) return 'center';
  if (right) return 'right';
  return 'left';
}

export function alignToSep(align) {
  if (align === 'center') return ':---:';
  if (align === 'right') return '---:';
  return ':---';
}

export function parseTsvMatrix(rawText) {
  const text = String(rawText ?? '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
    } else {
      if (ch === '"' && cell.length === 0) {
        inQuotes = true;
      } else if (ch === '\t') {
        row.push(cell);
        cell = '';
      } else if (ch === '\n') {
        row.push(cell);
        if (row.some((c) => c.trim().length > 0)) rows.push(row);
        row = [];
        cell = '';
      } else {
        cell += ch;
      }
    }
  }
  row.push(cell);
  if (row.some((c) => c.trim().length > 0)) rows.push(row);
  return rows;
}

export function matchFenceOpen(line) {
  const m = String(line ?? '').match(/^[ \t]*(`{3,}|~{3,})([^\n]*)$/);
  if (!m) return null;
  const fence = m[1];
  const char = fence[0];
  const info = (m[2] || '').trim();
  if (char === '`' && info.includes('`')) return null;
  const langM = info.match(/^([a-zA-Z0-9_+#.-]+)/);
  return { char, len: fence.length, lang: langM ? langM[1].toLowerCase() : '' };
}

export function isFenceClose(line, fenceChar, fenceLen) {
  const s = String(line ?? '');
  const trimmed = s.trim();
  if (!trimmed || trimmed.length < fenceLen) return false;
  for (let i = 0; i < trimmed.length; i++) {
    if (trimmed[i] !== fenceChar) return false;
  }
  return true;
}

export function chooseCodeFence(code) {
  const text = String(code ?? '');
  let maxRun = 2;
  const re = /`{3,}/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    if (m[0].length > maxRun) maxRun = m[0].length;
  }
  return '`'.repeat(maxRun + 1);
}

function formatRowsAsGfmTable(rows) {
  const colCount = Math.max(...rows.map((r) => r.length));
  if (colCount < 2) return null;
  if (isTableOversized(rows.length, colCount)) {
    return { oversized: true, rows: rows.length, cols: colCount };
  }
  const normRows = rows.map((r) =>
    Array.from({ length: colCount }, (_, i) => escapeTableCellMd(r[i] ?? ''))
  );
  const header = `| ${normRows[0].join(' | ')} |`;
  const sep = `| ${Array(colCount).fill(':---').join(' | ')} |`;
  const body = normRows.slice(1).map((r) => `| ${r.join(' | ')} |`);
  return [header, sep, ...body].join('\n');
}

function isCandidateEmbeddedTsvLine(line) {
  if (!line || !line.includes('\t')) return false;
  const trimmed = line.trim();
  if (!trimmed) return false;
  if (isTableSeparatorLine(trimmed)) return false;
  if (/^[|｜].*[|｜]$/.test(trimmed)) return false;
  // Exclude leading-tab list indentation such as "\t- nested item" or "\t1. item"
  const afterLeadTabs = line.replace(/^\t+/, '');
  if (!afterLeadTabs.includes('\t') && /^(?:[-*•] |\d+\. )/.test(afterLeadTabs)) return false;
  if (/\S[^\n]*\t/.test(line)) return true;
  const tabCount = (line.match(/\t/g) || []).length;
  return tabCount >= 2;
}

function hasUnclosedTsvQuote(text) {
  let inQuotes = false;
  let cellStart = true;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') i++;
        else inQuotes = false;
      }
    } else if (ch === '"' && cellStart) {
      inQuotes = true;
      cellStart = false;
    } else if (ch === '\t' || ch === '\n') {
      cellStart = true;
    } else {
      cellStart = false;
    }
  }
  return inQuotes;
}

export function convertTsvToGfmTable(rawText) {
  if (!rawText || typeof rawText !== 'string') return null;
  if (/```|~~~/.test(rawText)) return null;
  if (!rawText.includes('\t')) return null;
  const parsed = parseTsvMatrix(rawText);
  if (parsed.length < 2 || parsed[0].length < 2) return null;
  const tabRows = parsed.filter((r) => r.length >= 2).length;
  if (tabRows < Math.max(2, Math.floor(parsed.length * 0.7))) return null;
  return formatRowsAsGfmTable(parsed);
}

export function convertEmbeddedTsvToGfmTables(rawText) {
  if (!rawText || typeof rawText !== 'string') return String(rawText ?? '');
  const text = rawText.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  if (!text.includes('\t')) return text;

  const lines = text.split('\n');
  const out = [];
  let activeFence = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (activeFence) {
      out.push(line);
      if (isFenceClose(line, activeFence.char, activeFence.len)) activeFence = null;
      continue;
    }
    const fenceOpen = matchFenceOpen(line);
    if (fenceOpen) {
      activeFence = fenceOpen;
      out.push(line);
      continue;
    }
    if (!isCandidateEmbeddedTsvLine(line)) {
      out.push(line);
      continue;
    }

    const runLines = [line];
    let j = i + 1;
    while (j < lines.length) {
      const next = lines[j];
      if (hasUnclosedTsvQuote(runLines.join('\n'))) {
        runLines.push(next);
        j++;
        continue;
      }
      if (!matchFenceOpen(next) && isCandidateEmbeddedTsvLine(next)) {
        runLines.push(next);
        j++;
        continue;
      }
      break;
    }

    if (runLines.length >= 2) {
      const parsed = parseTsvMatrix(runLines.join('\n'));
      const tabRows = parsed.filter((r) => r.length >= 2).length;
      if (parsed.length >= 2 && tabRows >= Math.max(2, Math.floor(parsed.length * 0.7))) {
        const gfm = formatRowsAsGfmTable(parsed);
        if (gfm?.oversized) return gfm;
        if (typeof gfm === 'string') {
          out.push(gfm);
          i = j - 1;
          continue;
        }
      }
    }

    for (const rl of runLines) out.push(rl);
    i = j - 1;
  }

  return out.join('\n');
}
