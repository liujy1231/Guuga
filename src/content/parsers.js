// Pure stateless parsing, normalization, and formatting helpers.
// Core pure implementations live in src/shared/ as the single source of truth.

import { hooks, t } from './state.js';
import {
  normUrl,
  isRestrictedUrl,
  formatVideoTimestamp,
  extractVideoTimestampFromUrl,
  buildVideoTimestampUrl as buildVideoTimestampUrlPure,
  stripVideoTimeParam as stripVideoTimeParamPure,
} from '../shared/url-rules.mjs';
import {
  WN_TABLE_MAX_ROWS,
  WN_TABLE_MAX_COLS,
  matchFenceOpen,
  isFenceClose,
  isTableOversized,
  decodeHtmlEntitiesSafe,
  escapeCellPipesOutsideMath,
  escapeTableCellMd,
  isTableSeparatorLine,
  splitTableRow,
  parseTableAlign,
  alignToSep,
  parseTsvMatrix,
  convertTsvToGfmTable,
} from '../shared/table-core.mjs';
import {
  BARE_MATH_ENVS,
  stripTexDelimiters,
  cleanExtractedTex,
  wrapBareLatexEnvs,
  isPlausibleEmbeddedTex,
  normalizeAiMarkdown as normalizeAiMarkdownPure,
  looksLikeRawMarkdownSource,
  wrapInlineMarker,
  cleanDomMarkdownOutput,
} from '../shared/formula-markdown.mjs';

export {
  WN_TABLE_MAX_ROWS,
  WN_TABLE_MAX_COLS,
  isTableOversized,
  normUrl,
  isRestrictedUrl,
  decodeHtmlEntitiesSafe,
  escapeCellPipesOutsideMath,
  escapeTableCellMd,
  isTableSeparatorLine,
  splitTableRow,
  parseTableAlign,
  alignToSep,
  parseTsvMatrix,
  convertTsvToGfmTable,
  BARE_MATH_ENVS,
  stripTexDelimiters,
  cleanExtractedTex,
  wrapBareLatexEnvs,
  isPlausibleEmbeddedTex,
  looksLikeRawMarkdownSource,
  wrapInlineMarker,
  cleanDomMarkdownOutput,
  formatVideoTimestamp,
  extractVideoTimestampFromUrl,
};

export function escapeHtml(str) {
  return (str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function markdownToPlainPreview(md, maxLen = 60) {
  if (!md) return '';
  const hasImg = /!\[[^\]]*\]\([^)]+\)/.test(md);
  const s = md
    .replace(/!\[[^\]]*\]\([^)]+\)/g, '')
    .replace(/%%[\s\S]*?%%/g, '')
    .replace(/<\/?small>/gi, '')
    .replace(/```[\s\S]*?```/g, t('parser.codePreview'))
    .replace(/\$\$([\s\S]*?)\$\$/g, '[$1]')
    .replace(/\$([^$\n]+)\$/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/(\*\*|~~|==|`|\*)/g, '')
    .replace(/^\s{0,3}(?:#{1,6}\s+|>\s+|-\s+\[[ xX]\]\s+|-\s+|\d+\.\s+)/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
  const full = ((hasImg ? `${t('parser.imagePreview')} ` : '') + s).trim();
  return maxLen && full.length > maxLen ? full.slice(0, maxLen) : full;
}

export function legacyHtmlToMarkdown(html) {
  const div = document.createElement('div');
  div.innerHTML = html;
  return hooks.domNodeToMarkdown(div).replace(/\n{3,}/g, '\n\n').trim();
}

export function parseImageRowLine(trimmedLine) {
  const s = (trimmedLine || '').trim();
  if (!s || !s.includes('![')) return null;
  const re = /(?:(\[((?:\d{1,2}:)?\d{1,2}:\d{2})\]\((https?:\/\/[^)\s]+)\))\s+)?!\[([^\]]*)\]\(((?:https?:\/\/|data:image\/|blob:|wn-asset:\/\/)[^)\s]+)\)/g;
  const items = [];
  let lastIdx = 0;
  let m;
  while ((m = re.exec(s)) !== null) {
    const gap = s.slice(lastIdx, m.index);
    if (gap && !/^\s*$/.test(gap)) return null;
    let rawAlt = m[4] || 'image';
    let widthPx = '';
    const wm = rawAlt.match(/^(.*)\|(\d+)$/);
    if (wm) { rawAlt = wm[1] || 'image'; widthPx = wm[2]; }
    items.push({
      tsLabel: m[2] || '',
      tsUrl: m[3] || '',
      alt: rawAlt,
      widthPx,
      src: m[5],
    });
    lastIdx = re.lastIndex;
  }
  if (!items.length || !/^\s*$/.test(s.slice(lastIdx))) return null;
  return items;
}

function appendCaptionBodyLines(out, lines) {
  let fence = null;
  for (const line of lines) {
    if (fence) {
      out.push(line);
      if (isFenceClose(line, fence.char, fence.len)) fence = null;
      continue;
    }
    const openFence = matchFenceOpen(line);
    if (openFence) {
      fence = openFence;
      out.push(line);
      continue;
    }

    const trimmed = line.trim();
    if (!trimmed) continue;
    if (parseImageRowLine(trimmed)) {
      out.push(trimmed);
      continue;
    }
    const splitImages = trimmed
      .replace(/(!\[[^\]]*\]\((?:https?:\/\/|data:image\/|blob:|wn-asset:\/\/)[^)\s]+\))/g, '\n$1\n')
      .split('\n');
    for (const part of splitImages) {
      const segment = part.trim();
      if (!segment) continue;
      if (parseImageRowLine(segment)) out.push(segment);
      else out.push(`<small>${segment}</small>`);
    }
  }
}

export function normalizeCaptionMarkup(md) {
  const lines = String(md || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  const out = [];
  let outerFence = null;

  for (let i = 0; i < lines.length;) {
    const line = lines[i];
    if (outerFence) {
      out.push(line);
      if (isFenceClose(line, outerFence.char, outerFence.len)) outerFence = null;
      i++;
      continue;
    }
    const openFence = matchFenceOpen(line);
    if (openFence) {
      outerFence = openFence;
      out.push(line);
      i++;
      continue;
    }

    const open = line.match(/^(\s*)<small\b[^>]*>(.*)$/i);
    if (!open) {
      out.push(line);
      i++;
      continue;
    }

    const captured = [line];
    const body = [];
    let innerFence = null;
    let closed = false;
    let suffix = '';
    const firstClose = open[2].match(/^([\s\S]*?)<\/small\s*>([\s\S]*)$/i);
    if (firstClose) {
      body.push(firstClose[1]);
      suffix = firstClose[2];
      closed = true;
    } else {
      body.push(open[2]);
      while (++i < lines.length) {
        const next = lines[i];
        captured.push(next);
        if (innerFence) {
          body.push(next);
          if (isFenceClose(next, innerFence.char, innerFence.len)) innerFence = null;
          continue;
        }
        const bodyFence = matchFenceOpen(next);
        if (bodyFence) {
          innerFence = bodyFence;
          body.push(next);
          continue;
        }
        const close = next.match(/^([\s\S]*?)<\/small\s*>([\s\S]*)$/i);
        if (close) {
          body.push(close[1]);
          suffix = close[2];
          closed = true;
          break;
        }
        body.push(next);
      }
    }

    if (!closed) {
      out.push(...captured);
      continue;
    }
    if (open[1].trim()) out.push(open[1].trim());
    appendCaptionBodyLines(out, body);
    if (suffix.trim()) out.push(suffix.trim());
    i++;
  }
  return out.join('\n');
}

export function parseTimestampSec(label) {
  const m = (label || '').trim().match(/^(?:(\d{1,2}):)?(\d{1,2}):(\d{2})$/);
  if (!m) return 0;
  return m[1] ? (Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3])) : (Number(m[2]) * 60 + Number(m[3]));
}

export const MATH_SYMBOL_UNICODE_TO_TEX = {
  '∑': '\\sum', '∫': '\\int', '∬': '\\iint', '∭': '\\iiint', '∮': '\\oint', '∏': '\\prod', '∐': '\\coprod', '∞': '\\infty',
  '≤': '\\le', '≥': '\\ge', '≠': '\\neq', '≈': '\\approx', '≡': '\\equiv', '∝': '\\propto',
  '≅': '\\cong', '∼': '\\sim', '≃': '\\simeq', '≍': '\\asymp', '⋈': '\\bowtie',
  '≪': '\\ll', '≫': '\\gg', '≺': '\\prec', '≻': '\\succ', '⪯': '\\preceq', '⪰': '\\succeq',
  '⊢': '\\vdash', '⊣': '\\dashv', '⊨': '\\models', '⊧': '\\models', '⊥': '\\perp', '⊤': '\\top',
  '∈': '\\in', '∉': '\\notin', '∋': '\\ni', '⊂': '\\subset', '⊆': '\\subseteq',
  '⊃': '\\supset', '⊇': '\\supseteq', '∪': '\\cup', '∩': '\\cap', '∖': '\\setminus',
  '∅': '\\emptyset', '∀': '\\forall', '∃': '\\exists', '∄': '\\nexists',
  '¬': '\\neg', '∧': '\\land', '∨': '\\lor', '⊕': '\\oplus', '⊗': '\\otimes', '⊙': '\\odot',
  '→': '\\to', '←': '\\leftarrow', '⇒': '\\Rightarrow', '⇐': '\\Leftarrow',
  '↔': '\\leftrightarrow', '⇔': '\\Leftrightarrow', '↦': '\\mapsto',
  '⟶': '\\longrightarrow', '⟵': '\\longleftarrow', '⟹': '\\Longrightarrow',
  '⟸': '\\Longleftarrow', '⟺': '\\Longleftrightarrow', '↑': '\\uparrow', '↓': '\\downarrow',
  '×': '\\times', '·': '\\cdot', '±': '\\pm', '∓': '\\mp', '÷': '\\div',
  '∂': '\\partial', '∇': '\\nabla', 'ℓ': '\\ell', 'ℏ': '\\hbar', 'ℎ': 'h',
  'ℜ': '\\Re', 'ℑ': '\\Im', '℘': '\\wp', 'ℵ': '\\aleph',
  '⋆': '\\star', '∗': '*', '∘': '\\circ', '∙': '\\bullet', '†': '\\dagger', '‡': '\\ddagger',
  '‖': '\\|', '∥': '\\|', '∣': '\\mid', '⌈': '\\lceil', '⌉': '\\rceil', '⌊': '\\lfloor', '⌋': '\\rfloor',
  '◁': '\\triangleleft', '▷': '\\triangleright', '∠': '\\angle', '−': '-',
  '⟨': '\\langle', '⟩': '\\rangle', '′': "'", '″': "''", '‴': "'''",
  '…': '\\ldots', '⋯': '\\cdots', '⋮': '\\vdots', '⋱': '\\ddots',
  'α': '\\alpha', 'β': '\\beta', 'γ': '\\gamma', 'δ': '\\delta', 'ε': '\\varepsilon', 'ϵ': '\\epsilon',
  'ζ': '\\zeta', 'η': '\\eta', 'θ': '\\theta', 'ϑ': '\\vartheta', 'ι': '\\iota', 'κ': '\\kappa',
  'ϰ': '\\varkappa', 'λ': '\\lambda', 'μ': '\\mu', 'ν': '\\nu', 'ξ': '\\xi', 'π': '\\pi',
  'ϖ': '\\varpi', 'ρ': '\\rho', 'ϱ': '\\varrho', 'σ': '\\sigma', 'ς': '\\varsigma',
  'τ': '\\tau', 'υ': '\\upsilon', 'φ': '\\varphi', 'ϕ': '\\phi', 'χ': '\\chi', 'ψ': '\\psi', 'ω': '\\omega',
  'Γ': '\\Gamma', 'Δ': '\\Delta', 'Θ': '\\Theta', 'Λ': '\\Lambda', 'Ξ': '\\Xi', 'Π': '\\Pi',
  'Σ': '\\Sigma', 'Υ': '\\Upsilon', 'Φ': '\\Phi', 'Ψ': '\\Psi', 'Ω': '\\Omega',
  'ℝ': '\\mathbb{R}', 'ℕ': '\\mathbb{N}', 'ℤ': '\\mathbb{Z}', 'ℂ': '\\mathbb{C}',
  'ℚ': '\\mathbb{Q}', '𝔼': '\\mathbb{E}', 'ℙ': '\\mathbb{P}', '𝕀': '\\mathbb{I}', '𝔽': '\\mathbb{F}', 'ℍ': '\\mathbb{H}',
  'ℬ': '\\mathcal{B}', 'ℰ': '\\mathcal{E}', 'ℱ': '\\mathcal{F}', 'ℋ': '\\mathcal{H}',
  'ℐ': '\\mathcal{I}', 'ℒ': '\\mathcal{L}', 'ℳ': '\\mathcal{M}', 'ℛ': '\\mathcal{R}',
  'ℭ': '\\mathfrak{C}', 'ℌ': '\\mathfrak{H}', 'ℨ': '\\mathfrak{Z}',
};

const MATH_GREEK_UPPER_TEX = [
  'A', 'B', '\\Gamma', '\\Delta', 'E', 'Z', 'H', '\\Theta', 'I', 'K', '\\Lambda', 'M', 'N',
  '\\Xi', 'O', '\\Pi', 'P', '\\Theta', '\\Sigma', 'T', '\\Upsilon', '\\Phi', 'X', '\\Psi', '\\Omega',
];
const MATH_GREEK_LOWER_TEX = [
  '\\alpha', '\\beta', '\\gamma', '\\delta', '\\varepsilon', '\\zeta', '\\eta', '\\theta',
  '\\iota', '\\kappa', '\\lambda', '\\mu', '\\nu', '\\xi', 'o', '\\pi',
  '\\rho', '\\varsigma', '\\sigma', '\\tau', '\\upsilon', '\\varphi', '\\chi', '\\psi', '\\omega',
];
const MATH_GREEK_EXTRA_TEX = ['\\partial', '\\epsilon', '\\vartheta', '\\varkappa', '\\phi', '\\varrho', '\\varpi'];
const MATH_GREEK_BLOCKS = [
  [0x1D6A8, 'mathbf', 'boldsymbol'], [0x1D6E2, null, null],
  [0x1D71C, 'boldsymbol', 'boldsymbol'], [0x1D756, 'mathbf', 'boldsymbol'], [0x1D790, 'boldsymbol', 'boldsymbol'],
];

export function joinLatexTokens(parts) {
  let out = '';
  for (const p of parts) {
    if (!p) continue;
    if (/\\[a-zA-Z]+$/.test(out) && /^[a-zA-Z0-9]/.test(p)) out += ' ' + p;
    else out += p;
  }
  return out;
}

export function convertUnicodeMathText(text) {
  if (!text) return '';
  if (MATH_SYMBOL_UNICODE_TO_TEX[text]) return MATH_SYMBOL_UNICODE_TO_TEX[text];
  let out = '';
  for (const ch of text) {
    if (MATH_SYMBOL_UNICODE_TO_TEX[ch]) {
      out = joinLatexTokens([out, MATH_SYMBOL_UNICODE_TO_TEX[ch]]);
      continue;
    }
    const cp = ch.codePointAt(0);
    if (cp >= 0x1D400 && cp <= 0x1D419) out += `\\mathbf{${String.fromCodePoint(65 + cp - 0x1D400)}}`;
    else if (cp >= 0x1D41A && cp <= 0x1D433) out += `\\mathbf{${String.fromCodePoint(97 + cp - 0x1D41A)}}`;
    else if (cp >= 0x1D7CE && cp <= 0x1D7D7) out += `\\mathbf{${String.fromCodePoint(48 + cp - 0x1D7CE)}}`;
    else if (cp >= 0x1D434 && cp <= 0x1D44D) out += String.fromCodePoint(65 + cp - 0x1D434);
    else if (cp >= 0x1D44E && cp <= 0x1D467) out += String.fromCodePoint(97 + cp - 0x1D44E);
    else if (cp >= 0x1D468 && cp <= 0x1D481) out += `\\boldsymbol{${String.fromCodePoint(65 + cp - 0x1D468)}}`;
    else if (cp >= 0x1D482 && cp <= 0x1D49B) out += `\\boldsymbol{${String.fromCodePoint(97 + cp - 0x1D482)}}`;
    else if (cp >= 0x1D49C && cp <= 0x1D4B5) out += `\\mathcal{${String.fromCodePoint(65 + cp - 0x1D49C)}}`;
    else if (cp >= 0x1D538 && cp <= 0x1D551) out += `\\mathbb{${String.fromCodePoint(65 + cp - 0x1D538)}}`;
    else if (cp >= 0x1D6A8 && cp <= 0x1D7C9) {
      let matched = null;
      for (const [start, upperCmd, lowerCmd] of MATH_GREEK_BLOCKS) {
        if (cp >= start && cp <= start + 24) { matched = [MATH_GREEK_UPPER_TEX[cp - start], upperCmd]; break; }
        if (cp === start + 25) { matched = ['\\nabla', upperCmd]; break; }
        if (cp >= start + 26 && cp <= start + 50) { matched = [MATH_GREEK_LOWER_TEX[cp - start - 26], lowerCmd]; break; }
        if (cp >= start + 51 && cp <= start + 57) { matched = [MATH_GREEK_EXTRA_TEX[cp - start - 51], lowerCmd]; break; }
      }
      if (matched) {
        const tok = matched[1] ? `\\${matched[1]}{${matched[0]}}` : matched[0];
        out = joinLatexTokens([out, tok]);
      } else out += ch;
    } else out += ch;
  }
  return out;
}

export function normalizeAiMarkdown(raw) {
  return normalizeAiMarkdownPure(raw, {
    parseHtmlTable: (html) => hooks.parseHtmlTablesToMarkdown?.(html) ?? null,
  });
}

export function buildVideoTimestampUrl(pageUrl, seconds) {
  const base = pageUrl || (typeof location !== 'undefined' ? location.href : '');
  return buildVideoTimestampUrlPure(base, seconds);
}

export function stripVideoTimeParam(rawUrl) {
  const base = typeof location !== 'undefined' ? location.href : undefined;
  return stripVideoTimeParamPure(rawUrl, base);
}

export function migrateNote(note) {
  if (!note.tags) note.tags = [];
  if (!note.title) note.title = note.scope === 'global' ? t('parser.globalNoteTitle') : t('parser.untitledNote');
  if (note.color === undefined) note.color = null;

  // Old notes had pinnedToSelector (element-pinning) - reset them to safe viewport coords
  if (note.pinnedToSelector !== undefined || note.pinned === undefined) {
    note.pinned = false;
    delete note.pinnedToSelector;
    note.x = Math.max(20, Math.min(note.x || 80, 500));
    note.y = Math.max(60, Math.min(note.y || 100, 400));
  }
  if (note.scope === 'global') {
    note.pinned = false;
    delete note.scrollSelector;
  }
  if (typeof note.pageX !== 'number' || !Number.isFinite(note.pageX)) {
    note.pageX = (note.x || 80) + ((typeof window !== "undefined" ? window.scrollX : 0) || 0);
  }
  if (typeof note.pageY !== 'number' || !Number.isFinite(note.pageY)) {
    note.pageY = (note.y || 100) + ((typeof window !== "undefined" ? window.scrollY : 0) || 0);
  }

  if (!['full', 'focus', 'icon'].includes(note.displayMode)) note.displayMode = 'full';
  if (typeof note.opacity !== 'number' || isNaN(note.opacity)) note.opacity = 0.76;
  note.width = (typeof note.width === 'number' && isFinite(note.width)) ? Math.max(150, note.width) : 320;
  note.height = (typeof note.height === 'number' && isFinite(note.height)) ? Math.max(120, note.height) : 250;
  if (typeof note.content === 'string' && note.content && /<(div|p|br|strong|em|h[1-6]|ul|ol|li|blockquote|img|code|del|span) /i.test(note.content)) {
    note.content = legacyHtmlToMarkdown(note.content);
  }
  return note;
}
