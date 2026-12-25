// Pure stateless LaTeX & AI Markdown normalization helpers (zero DOM dependency).

import {
  isTableSeparatorLine,
  decodeHtmlEntitiesSafe,
  matchFenceOpen,
  isFenceClose,
} from './table-core.mjs';

export const BARE_MATH_ENVS = new Set([
  'aligned', 'align', 'align*', 'equation', 'equation*', 'gather', 'gather*',
  'eqnarray', 'eqnarray*', 'multline', 'multline*', 'split', 'cases',
  'bmatrix', 'pmatrix', 'vmatrix', 'Vmatrix', 'Bmatrix', 'matrix', 'smallmatrix', 'array',
]);

export function stripTexDelimiters(raw) {
  let s = String(raw ?? '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
  if (!s) return { tex: '', explicitBlock: null, hadDelimiters: false };
  let explicitBlock = null;
  let hadDelimiters = false;
  if (s.startsWith('$$') && s.endsWith('$$') && s.length >= 4) {
    s = s.slice(2, -2).trim();
    explicitBlock = true;
    hadDelimiters = true;
  } else if (s.startsWith('\\[') && s.endsWith('\\]') && s.length >= 4) {
    s = s.slice(2, -2).trim();
    explicitBlock = true;
    hadDelimiters = true;
  } else if (s.startsWith('\\(') && s.endsWith('\\)') && s.length >= 4) {
    s = s.slice(2, -2).trim();
    explicitBlock = false;
    hadDelimiters = true;
  } else if (s.startsWith('$') && s.endsWith('$') && !s.startsWith('$$') && s.length >= 2) {
    s = s.slice(1, -1).trim();
    explicitBlock = false;
    hadDelimiters = true;
  }
  s = s.replace(/^\{\\displaystyle\s*([\s\S]*)\}$/, '$1').replace(/^\\(?:display|text|script|scriptscript)style\s*/, '').trim();
  return { tex: s, explicitBlock, hadDelimiters };
}

function stripTexLineComment(line) {
  let inTextDepth = 0;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '\\') {
      if (inTextDepth === 0) {
        const tm = line.slice(i).match(/^\\(?:text|textrm|textbf|textit|textsf|texttt|textnormal|mbox|hbox)(?![a-zA-Z])\s*\{/);
        if (tm) { inTextDepth = 1; i += tm[0].length - 1; continue; }
      }
      i++; // Skip escaped char (so \%, \{, \}, \\ are atomic)
    } else if (inTextDepth > 0) {
      if (ch === '{') inTextDepth++;
      else if (ch === '}') inTextDepth--;
    } else if (ch === '%') {
      return line.slice(0, i);
    }
  }
  return line;
}

const hasStrippableTexComment = (text) =>
  String(text ?? '').split('\n').some((l) => stripTexLineComment(l).length < l.length);

function stripBlockquotePrefix(line, maxDepth) {
  let out = line;
  for (let d = 0; d < maxDepth; d++) {
    const next = out.replace(/^[ \t]*>[ \t]?/, '');
    if (next === out) break;
    out = next;
  }
  return out;
}

const stripInteriorBlockquote = (inner, depth) =>
  depth ? inner.split('\n').map((l) => stripBlockquotePrefix(l, depth)).join('\n') : inner;

export function cleanExtractedTex(raw) {
  if (!raw) return '';
  return String(raw)
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[\u2010\u2011\u2012\u2013\u2212\uFE63\uFF0D]/g, '-')
    .replace(/[\u2032\u02B9]/g, "'")
    .replace(/\u2033/g, "''")
    .replace(/\u2034/g, "'''")
    .replace(/\u2057/g, "''''")
    .split('\n')
    .map((line) => stripTexLineComment(line).trim())
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function wrapBareLatexEnvs(text) {
  if (!text || !text.includes('\\begin{')) return text;
  let out = '';
  let i = 0;
  while (i < text.length) {
    const beginIdx = text.indexOf('\\begin{', i);
    if (beginIdx === -1) {
      out += text.slice(i);
      break;
    }
    out += text.slice(i, beginIdx);
    const openM = text.slice(beginIdx).match(/^\\begin\{([a-zA-Z*]+)\}/);
    if (!openM || !BARE_MATH_ENVS.has(openM[1])) {
      out += '\\begin{';
      i = beginIdx + 7;
      continue;
    }
    let depth = 1;
    let scan = beginIdx + openM[0].length;
    let endPos = -1;
    while (scan < text.length && depth > 0) {
      const nextB = text.indexOf('\\begin{', scan);
      const nextE = text.indexOf('\\end{', scan);
      if (nextE === -1) break;
      if (nextB !== -1 && nextB < nextE) {
        const bm = text.slice(nextB).match(/^\\begin\{[a-zA-Z*]+\}/);
        if (bm) { depth++; scan = nextB + bm[0].length; continue; }
        scan = nextB + 7;
      } else {
        const em = text.slice(nextE).match(/^\\end\{[a-zA-Z*]+\}/);
        if (em) {
          depth--;
          scan = nextE + em[0].length;
          if (depth === 0) { endPos = scan; break; }
          continue;
        }
        scan = nextE + 5;
      }
    }
    if (endPos !== -1) {
      const fullEnv = text.slice(beginIdx, endPos);
      const cleaned = cleanExtractedTex(fullEnv);
      out += cleaned ? `\n$$${cleaned}$$\n` : '';
      i = endPos;
    } else {
      out += openM[0];
      i = beginIdx + openM[0].length;
    }
  }
  return out;
}

export function isPlausibleEmbeddedTex(raw, hasMathContext) {
  const trimmed = String(raw ?? '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
  if (!trimmed || trimmed.length > 8000) return false;
  if (/^(?:https?:|data:|blob:|javascript:|mailto:)/i.test(trimmed)) return false;
  if (/<[a-z][\s\S]*>/i.test(trimmed)) return false;
  if (/^\{\s*"[^"]+"\s*:/.test(trimmed)) return false;
  if (/^\[\s*\{\s*"[^"]+"\s*:/.test(trimmed)) return false;

  const parsed = stripTexDelimiters(trimmed);
  if (!parsed.tex) return false;

  if (parsed.hadDelimiters) {
    if (/^\d[\d,.\s]*(?:to|-|~|–|—|到|至)\s*\$?\d/i.test(parsed.tex)) return false;
    if (trimmed.startsWith('$') && !trimmed.startsWith('$$') && /(^|[^\\])\$/.test(parsed.tex)) return false;
    return true;
  }

  if (!hasMathContext) return false;
  const inner = parsed.tex;
  if (!inner.includes('\\') && /(?:^|[^\\])(?:US|CA|AU|HK|NT|SG)?\$\d[\d,]*(?:\.\d+)?/i.test(inner)) return false;
  if (/(?:^|[^\\])\$[A-Z_][A-Z0-9_]+(?:\/|$|\s|:|=)/.test(inner)) return false;
  if (/^(?:true|false|null|undefined|none|auto|inline|block|display|ltr|rtl|math|katex|latex|formula|equation|rendered|loaded|ready)$/i.test(inner)) {
    return false;
  }
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(inner)) return false;
  if (/^#[0-9a-f]{3,8}$/i.test(inner)) return false;
  if (/^[a-z0-9]+(?:[-_][a-z0-9]+)+$/i.test(inner) && !/[\\^=+*/<>|]/.test(inner)) return false;
  if (/[\\^_{}=+\-*/<>|∈∑∫∏√α-ωΑ-Ω⋆]/.test(inner)) return true;
  return /^[a-zA-Z0-9\s.,'′!()\[\]]{1,80}$/.test(inner);
}

function splitByCodeFences(text) {
  const lines = text.split('\n');
  const segments = [];
  let textLines = [];
  let fenceLines = [];
  let activeFence = null;

  const flushText = () => {
    if (textLines.length) {
      segments.push({ type: 'text', content: textLines.join('\n') });
      textLines = [];
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (activeFence) {
      fenceLines.push(line);
      if (isFenceClose(line, activeFence.char, activeFence.len)) {
        segments.push({
          type: 'fence',
          char: activeFence.char,
          len: activeFence.len,
          lang: activeFence.lang,
          content: fenceLines.join('\n'),
          inner: fenceLines.slice(1, -1).join('\n'),
          closed: true,
        });
        fenceLines = [];
        activeFence = null;
      }
      continue;
    }
    const open = matchFenceOpen(line);
    if (open) {
      flushText();
      activeFence = open;
      fenceLines = [line];
      continue;
    }
    textLines.push(line);
  }

  if (activeFence && fenceLines.length) {
    segments.push({
      type: 'fence',
      char: activeFence.char,
      len: activeFence.len,
      lang: activeFence.lang,
      content: fenceLines.join('\n'),
      inner: fenceLines.slice(1).join('\n'),
      closed: false,
    });
  }
  flushText();
  return segments;
}

function protectInlineCode(text, protect) {
  let out = '';
  for (let i = 0; i < text.length; ) {
    if (text[i] !== '`') { out += text[i++]; continue; }
    let tickEnd = i;
    while (tickEnd < text.length && text[tickEnd] === '`') tickEnd++;
    const tickLen = tickEnd - i;
    let scan = tickEnd, nlCount = 0, closeStart = -1;
    while (scan < text.length) {
      if (text[scan] === '\n') {
        if (++nlCount > 2 || /^\n[ \t]*\n/.test(text.slice(scan))) break;
        scan++;
      } else if (text[scan] === '`') {
        let endRun = scan;
        while (endRun < text.length && text[endRun] === '`') endRun++;
        if (endRun - scan === tickLen) { closeStart = scan; break; }
        scan = endRun;
      } else scan++;
    }
    if (closeStart !== -1) { out += protect(text.slice(i, closeStart + tickLen)); i = closeStart + tickLen; }
    else { out += text.slice(i, tickEnd); i = tickEnd; }
  }
  return out;
}

function normalizeProseSegment(rawText, parseHtmlTable) {
  let text = rawText;

  // Parse raw <table>...</table> HTML source pasted as plain text outside code fences
  if (/<table\b[\s\S]*?<\/table>/i.test(text) && parseHtmlTable) {
    text = text.replace(/<table\b[\s\S]*?<\/table>/gi, (tblHtml) => {
      const parsed = parseHtmlTable(tblHtml);
      return parsed?.gfm ? `\n${parsed.gfm}\n` : tblHtml;
    });
  }

  // Protect inline code (including short soft-wrapped spans) from math/list rewriting
  const placeholders = [];
  const protect = (match) => {
    const idx = placeholders.length;
    placeholders.push(match);
    return `\uE000WN_CODE_${idx}\uE001`;
  };
  text = protectInlineCode(text, protect);

  // Convert display math \[ ... \] (single, multi-line, blockquote-prefixed, or list-indented) -> $$...$$
  text = text.replace(/(^[ \t]*(?:>[ \t]?)+[ \t]*|^[ \t]+)?\\\[([\s\S]*?)\\\]/gm, (_, prefix, inner) => {
    const pfx = prefix || '';
    const bqDepth = pfx ? (pfx.match(/>/g) || []).length : 0;
    const cleaned = cleanExtractedTex(stripInteriorBlockquote(inner, bqDepth));
    if (!cleaned) return '';
    return pfx ? `${pfx}$$${cleaned}$$` : `\n$$${cleaned}$$\n`;
  });

  // Collapse multi-line $$ ... $$ blocks (preserving blockquote prefix / list indent)
  text = text.replace(/(^[ \t]*(?:>[ \t]?)+[ \t]*|^[ \t]+)?\$\$([\s\S]*?)\$\$/gm, (full, prefix, inner) => {
    if (!inner.includes('\n') && !hasStrippableTexComment(inner)) return full;
    const pfx = prefix || '';
    const bqDepth = pfx ? (pfx.match(/>/g) || []).length : 0;
    const cleaned = cleanExtractedTex(stripInteriorBlockquote(inner, bqDepth));
    if (!cleaned) return '';
    return pfx ? `${pfx}$$${cleaned}$$` : `\n$$${cleaned}$$\n`;
  });

  // Convert inline math \( ... \) -> $...$ (allows up to 2 soft line breaks without blank lines)
  text = text.replace(/\\\(((?:(?!\\\()[\s\S])*?)\\\)/g, (full, inner, offset) => {
    if (/\n[ \t]*\n/.test(inner)) return full;
    const nlCount = (inner.match(/\n/g) || []).length;
    if (nlCount > 2) return full;
    let body = inner;
    if (nlCount > 0) {
      const lineStart = text.lastIndexOf('\n', offset - 1) + 1;
      const lead = text.slice(lineStart, offset);
      const bqM = lead.match(/^((?:[ \t]*>[ \t]?)+)/);
      const bqDepth = bqM ? (bqM[1].match(/>/g) || []).length : 0;
      if (bqDepth > 0) {
        const parts = body.split('\n');
        body = [parts[0], ...parts.slice(1).map((l) => stripBlockquotePrefix(l, bqDepth))].join('\n');
      }
    }
    const cleaned = cleanExtractedTex(body);
    return cleaned ? `$${cleaned}$` : '';
  });

  // Protect already-delimited $$...$$ and $...$ before wrapping bare \begin{aligned}...\end{aligned}
  text = text.replace(/\$\$[^$\n]*\$\$|\$[^$\n]+\$/g, protect);
  text = wrapBareLatexEnvs(text);

  // Convert Gemini/Markdown "* item" or "• item" unordered lists to "- item" (never touch **bold** or *italic*)
  text = text.replace(/^([ \t]*)[*•] (?=\S)/gm, '$1- ');
  // Normalize leading tabs on list items to 2 spaces per tab so list nesting survives consistently
  text = text.replace(/^(\t+)(?=(?:- |\d+\. ))/gm, (_, tabs) => '  '.repeat(tabs.length));

  // Restore protected inline code & math spans
  text = text.replace(/\uE000WN_CODE_(\d+)\uE001/g, (_, i) => placeholders[Number(i)] || '');

  // Clean table blocks: remove stray blank line before separator, normalize fullwidth pipes & decode HTML entities
  const rawLines = text.split('\n');
  const cleanedLines = [];
  for (let i = 0; i < rawLines.length; i++) {
    const cur = rawLines[i];
    if (cur.trim() === '' && cleanedLines.length > 0 && cleanedLines[cleanedLines.length - 1].includes('|') && i + 1 < rawLines.length && isTableSeparatorLine(rawLines[i + 1])) {
      continue;
    }
    if (/^\s*[|｜].*[|｜]\s*$/.test(cur)) {
      const normalizedPipeLine = cur.replace(/｜/g, '|');
      cleanedLines.push(isTableSeparatorLine(normalizedPipeLine) ? normalizedPipeLine : decodeHtmlEntitiesSafe(normalizedPipeLine));
    } else {
      cleanedLines.push(cur);
    }
  }
  return cleanedLines.join('\n').replace(/\n{3,}/g, '\n\n');
}

export function normalizeAiMarkdown(raw, options = {}) {
  if (!raw) return '';
  const parseHtmlTable = typeof options.parseHtmlTable === 'function' ? options.parseHtmlTable : null;
  const normalizedInput = String(raw).replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  const segments = splitByCodeFences(normalizedInput);
  const tableFenceLangs = new Set(['', 'markdown', 'md', 'table', 'text', 'html']);
  const outParts = [];

  for (const seg of segments) {
    if (seg.type === 'fence') {
      // Unwrap fenced tables (```markdown / ```html / ```table) when fence contains only a Markdown/HTML table
      if (seg.closed && seg.char === '`' && seg.len === 3 && tableFenceLangs.has(seg.lang)) {
        const trimmed = seg.inner.trim();
        if (/<table\b/i.test(trimmed) && parseHtmlTable) {
          const parsed = parseHtmlTable(trimmed);
          if (parsed?.gfm) {
            outParts.push({ type: 'text', content: parsed.gfm });
            continue;
          }
        }
        const lines = trimmed.split('\n').map((l) => l.trim()).filter(Boolean);
        if (lines.length >= 2 && lines[0].includes('|') && isTableSeparatorLine(lines[1]) &&
            lines.every((l) => l.includes('|') || isTableSeparatorLine(l))) {
          outParts.push({ type: 'text', content: lines.join('\n') });
          continue;
        }
      }
      outParts.push({ type: 'fence', content: seg.content });
      continue;
    }
    outParts.push({ type: 'text', content: normalizeProseSegment(seg.content, parseHtmlTable) });
  }

  // Rejoin segments cleanly: never collapse newlines inside fence segments
  let result = '';
  for (let i = 0; i < outParts.length; i++) {
    const part = outParts[i];
    if (i === 0) {
      result = part.content;
      continue;
    }
    const prev = outParts[i - 1];
    if (prev.type === 'text' && part.type === 'text') {
      result = `${result}\n${part.content}`.replace(/\n{3,}/g, '\n\n');
    } else if (prev.type === 'text' && part.type === 'fence') {
      // Limit blank lines immediately before a fence to at most one blank line
      const trimmedPrev = result.replace(/\n{2,}$/, '\n');
      result = `${trimmedPrev}\n${part.content}`;
    } else if (prev.type === 'fence' && part.type === 'text') {
      const trimmedNext = part.content.replace(/^\n{2,}/, '\n');
      result = `${result}\n${trimmedNext}`;
    } else {
      result = `${result}\n${part.content}`;
    }
  }

  if (!normalizedInput.startsWith('\n') && result.startsWith('\n')) result = result.replace(/^\n+/, '');
  if (!normalizedInput.endsWith('\n') && result.endsWith('\n')) result = result.replace(/\n+$/, '');
  return result;
}

export function looksLikeRawMarkdownSource(rawText) {
  if (!rawText || typeof rawText !== 'string') return false;
  if (/\\\[[\s\S]+?\\\]|\\\([^\n]+?\\\)|\$\$[\s\S]+?\$\$/.test(rawText)) return true;
  if (/\$[^$\n]*(?:\\[a-zA-Z]+|[\^_])[^$\n]*\$/.test(rawText)) return true;
  if (/(?:^|\n)#{1,6} \S/.test(rawText)) return true;
  if (/(?:^|\n)```/.test(rawText)) return true;
  if (/\*\*[^*\n]+\*\*/.test(rawText)) return true;
  if (/(?:^|\n)\|.+\|\n\|?\s*:?-{2,}/.test(rawText)) return true;
  return false;
}

export function wrapInlineMarker(raw, open, close) {
  if (!raw) return '';
  const leadM = raw.match(/^\s*/);
  const trailM = raw.match(/\s*$/);
  const lead = leadM ? leadM[0] : '';
  const trail = trailM ? trailM[0] : '';
  const core = raw.trim().replace(/\s*\n+\s*/g, ' ');
  if (!core) return '';
  if (core.startsWith(open) && core.endsWith(close) && core.length >= open.length + close.length) {
    return `${lead}${core}${trail}`;
  }
  return `${lead}${open}${core}${close}${trail}`;
}

export function cleanDomMarkdownOutput(rawMd) {
  if (!rawMd) return '';
  const lines = String(rawMd)
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n');
  const out = [];
  let activeFence = null;
  let prevWasBlank = false;
  for (const line of lines) {
    if (activeFence) {
      out.push(line);
      if (isFenceClose(line, activeFence.char, activeFence.len)) {
        activeFence = null;
        prevWasBlank = false;
      }
      continue;
    }
    const open = matchFenceOpen(line);
    if (open) {
      activeFence = open;
      out.push(line.replace(/^[ \t]+/, '').replace(/[ \t]+$/, ''));
      prevWasBlank = false;
      continue;
    }
    const rTrimmed = line.replace(/[ \t]+$/, '');
    if (!rTrimmed.trim()) {
      const prevLine = out.length > 0 ? out[out.length - 1] : '';
      if (!prevWasBlank && !/^#{1,6}\s+\S/.test(prevLine)) out.push('');
      prevWasBlank = true;
      continue;
    }
    prevWasBlank = false;
    if (/^[ \t]+(?:- |\d+\. )/.test(rTrimmed)) {
      out.push(rTrimmed);
    } else {
      out.push(rTrimmed.replace(/^[ \t]+/, ''));
    }
  }
  while (out.length > 0 && out[0] === '') out.shift();
  while (out.length > 0 && out[out.length - 1] === '') out.pop();
  return out.join('\n');
}
