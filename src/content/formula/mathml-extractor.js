// Pure W3C MathML, MathJax v2/v3 assistive MathML, and img[alt] formula extractor.
// Zero site-specific class hacks; follows W3C MathML 3 and MathJax standard markup protocols.

import { joinLatexTokens, stripTexDelimiters, cleanExtractedTex } from '../parsers.js';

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

const GREEK_UPPER_TEX = [
  'A', 'B', '\\Gamma', '\\Delta', 'E', 'Z', 'H', '\\Theta', 'I', 'K', '\\Lambda', 'M', 'N',
  '\\Xi', 'O', '\\Pi', 'P', '\\Theta', '\\Sigma', 'T', '\\Upsilon', '\\Phi', 'X', '\\Psi', '\\Omega',
];
const GREEK_LOWER_TEX = [
  '\\alpha', '\\beta', '\\gamma', '\\delta', '\\varepsilon', '\\zeta', '\\eta', '\\theta',
  '\\iota', '\\kappa', '\\lambda', '\\mu', '\\nu', '\\xi', 'o', '\\pi',
  '\\rho', '\\varsigma', '\\sigma', '\\tau', '\\upsilon', '\\varphi', '\\chi', '\\psi', '\\omega',
];
const GREEK_EXTRA_TEX = ['\\partial', '\\epsilon', '\\vartheta', '\\varkappa', '\\phi', '\\varrho', '\\varpi'];

const LIMIT_OPS = new Set([
  '\\sum', '\\prod', '\\int', '\\iint', '\\iiint', '\\oint', '\\coprod',
  '\\lim', '\\limsup', '\\liminf', '\\max', '\\min', '\\sup', '\\inf',
  '\\bigcup', '\\bigcap', '\\bigoplus', '\\bigotimes', 'lim', 'max', 'min', 'sup', 'inf',
]);
const OVER_ACCENT_MAP = {
  '^': 'hat', 'ˆ': 'hat', '\u0302': 'hat', '¯': 'bar', '\u0304': 'bar',
  '‾': 'overline', '―': 'overline', '─': 'overline', '~': 'tilde', '˜': 'tilde', '\u0303': 'tilde',
  '→': 'vec', '\u20D7': 'vec', '˙': 'dot', '\u0307': 'dot', '¨': 'ddot', '\u0308': 'ddot',
  '˘': 'breve', '\u0306': 'breve', 'ˇ': 'check', '\u030C': 'check', '⏞': 'overbrace', '︷': 'overbrace',
};
const UNDER_ACCENT_MAP = {
  '_': 'underline', '‾': 'underline', '¯': 'underline', '\u0332': 'underline', '▁': 'underline', '─': 'underline',
  '⏟': 'underbrace', '︸': 'underbrace',
};
const STRIKE_NOTATIONS = new Set(['updiagonalstrike', 'downdiagonalstrike', 'horizontalstrike', 'verticalstrike', 'actuarial']);
const BOX_NOTATIONS = new Set(['box', 'roundedbox', 'circle']);

const LATIN_RANGES = [
  [0x1D400, 0x1D419, 65, 'mathbf'], [0x1D41A, 0x1D433, 97, 'mathbf'],
  [0x1D434, 0x1D44D, 65, null], [0x1D44E, 0x1D467, 97, null],
  [0x1D468, 0x1D481, 65, 'boldsymbol'], [0x1D482, 0x1D49B, 97, 'boldsymbol'],
  [0x1D49C, 0x1D4B5, 65, 'mathcal'], [0x1D4B6, 0x1D4CF, 97, 'mathcal'],
  [0x1D4D0, 0x1D4E9, 65, 'mathcal'], [0x1D4EA, 0x1D503, 97, 'mathcal'],
  [0x1D504, 0x1D51D, 65, 'mathfrak'], [0x1D51E, 0x1D537, 97, 'mathfrak'],
  [0x1D538, 0x1D551, 65, 'mathbb'], [0x1D552, 0x1D56B, 97, 'mathbb'],
  [0x1D56C, 0x1D585, 65, 'mathfrak'], [0x1D586, 0x1D59F, 97, 'mathfrak'],
  [0x1D5A0, 0x1D5B9, 65, 'mathsf'], [0x1D5BA, 0x1D5D3, 97, 'mathsf'],
  [0x1D5D4, 0x1D5ED, 65, 'mathbf'], [0x1D5EE, 0x1D607, 97, 'mathbf'],
  [0x1D608, 0x1D621, 65, 'mathsf'], [0x1D622, 0x1D63B, 97, 'mathsf'],
  [0x1D63C, 0x1D655, 65, 'boldsymbol'], [0x1D656, 0x1D66F, 97, 'boldsymbol'],
  [0x1D670, 0x1D689, 65, 'mathtt'], [0x1D68A, 0x1D6A3, 97, 'mathtt'],
  [0x1D7CE, 0x1D7D7, 48, 'mathbf'], [0x1D7D8, 0x1D7E1, 48, 'mathbb'],
  [0x1D7E2, 0x1D7EB, 48, 'mathsf'], [0x1D7EC, 0x1D7F5, 48, 'mathbf'], [0x1D7F6, 0x1D7FF, 48, 'mathtt'],
];
const GREEK_BLOCKS = [
  [0x1D6A8, 'mathbf', 'boldsymbol'], [0x1D6E2, null, null],
  [0x1D71C, 'boldsymbol', 'boldsymbol'], [0x1D756, 'mathbf', 'boldsymbol'], [0x1D790, 'boldsymbol', 'boldsymbol'],
];
const MV_CMD_MAP = {
  script: 'mathcal', 'bold-script': 'mathcal', 'double-struck': 'mathbb',
  fraktur: 'mathfrak', 'bold-fraktur': 'mathfrak', monospace: 'mathtt',
  'sans-serif': 'mathsf', 'sans-serif-italic': 'mathsf', 'bold-sans-serif': 'mathbf', 'sans-serif-bold': 'mathbf',
};

const getTag = (n) => String(n?.localName || n?.tagName || '').toLowerCase();
const getChildren = (n) => (n?.children ? Array.from(n.children) : []);
const getChildNodes = (n) => (n?.childNodes ? Array.from(n.childNodes) : []);
const getAttr = (n, k) => (typeof n?.getAttribute === 'function' ? (n.getAttribute(k) ?? '') : '');
const getAttrNullable = (n, k) => (typeof n?.getAttribute === 'function' ? n.getAttribute(k) : null);
const getText = (n) => String(n?.textContent ?? '');
const queryFirst = (n, sel) => (typeof n?.querySelector === 'function' ? (n.querySelector(sel) || null) : null);

function decodeMathAlphaChar(cp) {
  for (const [lo, hi, base, cmd] of LATIN_RANGES) {
    if (cp >= lo && cp <= hi) return { tex: String.fromCodePoint(base + cp - lo), cmd };
  }
  for (const [start, upperCmd, lowerCmd] of GREEK_BLOCKS) {
    if (cp >= start && cp <= start + 24) return { tex: GREEK_UPPER_TEX[cp - start], cmd: upperCmd };
    if (cp === start + 25) return { tex: '\\nabla', cmd: upperCmd };
    if (cp >= start + 26 && cp <= start + 50) return { tex: GREEK_LOWER_TEX[cp - start - 26], cmd: lowerCmd };
    if (cp >= start + 51 && cp <= start + 57) return { tex: GREEK_EXTRA_TEX[cp - start - 51], cmd: lowerCmd };
  }
  if (cp === 0x1D7CA || cp === 0x1D7CB) return { tex: '\\digamma', cmd: 'mathbf' };
  return null;
}

function convertMathText(text) {
  if (!text) return { tex: '', styled: false };
  if (MATH_SYMBOL_UNICODE_TO_TEX[text]) return { tex: MATH_SYMBOL_UNICODE_TO_TEX[text], styled: false };
  const segments = [];
  let styled = false;
  const push = (tex, cmd) => {
    const prev = segments[segments.length - 1];
    if (prev && prev.cmd === cmd && (cmd === null || (!tex.startsWith('\\') && !prev.tex.startsWith('\\')))) {
      prev.tex = joinLatexTokens([prev.tex, tex]);
    } else {
      segments.push({ tex, cmd });
    }
  };
  for (const ch of text) {
    if (MATH_SYMBOL_UNICODE_TO_TEX[ch]) { push(MATH_SYMBOL_UNICODE_TO_TEX[ch], null); continue; }
    const decoded = decodeMathAlphaChar(ch.codePointAt(0));
    if (decoded) { if (decoded.cmd) styled = true; push(decoded.tex, decoded.cmd); continue; }
    push(ch, null);
  }
  return { tex: joinLatexTokens(segments.map((s) => (s.cmd ? `\\${s.cmd}{${s.tex}}` : s.tex))), styled };
}

function applyMathVariant(tex, mv) {
  if (!tex || !mv || mv === 'normal' || mv === 'italic') return tex;
  if (mv === 'bold') {
    if (/^\\[a-z]+$/.test(tex)) return `\\boldsymbol{${tex}}`;
    return (/^[a-zA-Z0-9]+$/.test(tex) || /^\\[a-zA-Z]+$/.test(tex)) ? `\\mathbf{${tex}}` : tex;
  }
  if (mv === 'bold-italic' || mv === 'sans-serif-bold-italic') {
    return (/^[a-zA-Z0-9]+$/.test(tex) || /^\\[a-zA-Z]+$/.test(tex)) ? `\\boldsymbol{${tex}}` : tex;
  }
  const cmd = MV_CMD_MAP[mv];
  return (cmd && /^[a-zA-Z0-9]+$/.test(tex)) ? `\\${cmd}{${tex}}` : tex;
}

function getMatrixEnv(openCh, closeCh) {
  const o = (openCh || '').trim();
  const c = (closeCh || '').trim();
  if (o === '[' && c === ']') return 'bmatrix';
  if (o === '(' && c === ')') return 'pmatrix';
  if ((o === '|' || o === '∣') && (c === '|' || c === '∣')) return 'vmatrix';
  if ((o === '‖' || o === '∥') && (c === '‖' || c === '∥')) return 'Vmatrix';
  if (o === '{' && c === '}') return 'Bmatrix';
  if (o === '{' && (c === '' || c === '.')) return 'cases';
  return null;
}

function unwrapTableNode(node) {
  if (!node) return null;
  const tag = getTag(node);
  if (tag === 'mtable') return node;
  if (tag === 'mrow' || tag === 'mstyle' || tag === 'mpadded') {
    const kids = getChildren(node);
    if (kids.length === 1) return unwrapTableNode(kids[0]);
  }
  return null;
}

function formatTableRows(tableNode, env, inheritedVariant = '') {
  let eqnTag = null;
  const rows = [];
  for (const r of getChildren(tableNode)) {
    const rtag = getTag(r);
    if (rtag === 'mlabeledtr') {
      const cells = getChildren(r);
      if (cells.length > 0) {
        const lbl = getText(cells[0]).trim().replace(/^\(|\)$/g, '').trim();
        if (lbl) eqnTag = lbl;
        rows.push(cells.slice(1).map((c) => renderNode(c, inheritedVariant)).join(' & '));
      }
    } else if (rtag === 'mtr') {
      rows.push(getChildren(r).map((c) => renderNode(c, inheritedVariant)).join(' & '));
    }
  }
  if (!rows.length) return '';
  const body = rows.join(' \\\\ ');
  if (env) return `\\begin{${env}}${body}\\end{${env}}`;
  const base = rows.length > 1 ? `\\begin{aligned}${body}\\end{aligned}` : body;
  return eqnTag ? `${base} \\tag{${eqnTag}}` : base;
}

function findSemanticsTex(node) {
  let fallback = '';
  for (const k of getChildren(node)) {
    if (getTag(k) !== 'annotation') continue;
    const enc = getAttr(k, 'encoding').toLowerCase().trim();
    const raw = getText(k).trim();
    if (!raw) continue;
    if (enc === 'application/x-tex' || enc === 'application/x-latex' || enc === 'text/x-latex') {
      return cleanExtractedTex(stripTexDelimiters(raw).tex);
    }
    if (!fallback && enc.includes('tex')) fallback = cleanExtractedTex(stripTexDelimiters(raw).tex);
  }
  return fallback;
}

function renderMultiscripts(kids, inheritedVariant) {
  if (!kids.length) return '';
  const base = renderNode(kids[0], inheritedVariant);
  if (kids.length === 1) return base;
  const postSubs = []; const postSups = [];
  const preSubs = []; const preSups = [];
  let inPre = false; let slot = 0;
  for (let i = 1; i < kids.length; i++) {
    const k = kids[i];
    const kt = getTag(k);
    if (kt === 'mprescripts') { inPre = true; slot = 0; continue; }
    if (kt !== 'none') {
      const val = renderNode(k, inheritedVariant);
      if (val) (inPre ? (slot === 0 ? preSubs : preSups) : (slot === 0 ? postSubs : postSups)).push(val);
    }
    slot = slot === 0 ? 1 : 0;
  }
  const pre = (preSubs.length || preSups.length)
    ? `{}${preSubs.length ? `_{${preSubs.join(' ')}}` : ''}${preSups.length ? `^{${preSups.join(' ')}}` : ''}`
    : '';
  return `${pre}${base}${postSubs.length ? `_{${postSubs.join(' ')}}` : ''}${postSups.length ? `^{${postSups.join(' ')}}` : ''}`;
}

function renderNode(node, inheritedVariant = '') {
  if (!node) return '';
  if (node.nodeType === 3) return convertMathText(getText(node).trim()).tex;
  if (node.nodeType !== 1) return '';

  const tag = getTag(node);
  const kids = getChildren(node);
  const mv = (getAttr(node, 'mathvariant') || inheritedVariant || '').toLowerCase().trim();
  const joinKids = (variant = inheritedVariant) => joinLatexTokens(getChildNodes(node).map((c) => renderNode(c, variant)));

  if (tag === 'annotation' || tag === 'annotation-xml' || tag === 'none' || tag === 'mprescripts' || tag === 'mphantom') return '';
  if (tag === 'mspace') return ' ';
  if (tag === 'mtext') {
    const t = getText(node).replace(/\u00A0/g, ' ');
    return t.trim() ? `\\text{${t}}` : '';
  }
  if (tag === 'semantics') {
    const tex = findSemanticsTex(node);
    if (tex) return tex;
    const first = kids.find((k) => { const kt = getTag(k); return kt !== 'annotation' && kt !== 'annotation-xml'; });
    return first ? renderNode(first, inheritedVariant) : '';
  }
  if (tag === 'mstyle') return joinKids(mv || inheritedVariant);
  if (tag === 'mi' || tag === 'mn' || tag === 'mo') {
    const t = getText(node).trim();
    if (!t) return '';
    const { tex, styled } = convertMathText(t);
    return styled ? tex : applyMathVariant(tex, mv);
  }
  if (tag === 'mrow') {
    const parts = [];
    for (let i = 0; i < kids.length; i++) {
      const cur = kids[i];
      const tbl = i + 1 < kids.length ? unwrapTableNode(kids[i + 1]) : null;
      if (tbl && getTag(cur) === 'mo') {
        const openCh = getText(cur).trim();
        const after = i + 2 < kids.length ? kids[i + 2] : null;
        if (after && getTag(after) === 'mo') {
          const env = getMatrixEnv(openCh, getText(after).trim());
          if (env) { parts.push(formatTableRows(tbl, env, inheritedVariant)); i += 2; continue; }
        }
        if (openCh === '{') { parts.push(formatTableRows(tbl, 'cases', inheritedVariant)); i += 1; continue; }
      }
      parts.push(renderNode(cur, inheritedVariant));
    }
    return joinLatexTokens(parts);
  }
  if (tag === 'mtable') return formatTableRows(node, null, inheritedVariant);
  if (tag === 'mfenced') {
    const openCh = getAttrNullable(node, 'open') ?? '(';
    const closeCh = getAttrNullable(node, 'close') ?? ')';
    const tbl = kids.length === 1 ? unwrapTableNode(kids[0]) : null;
    if (tbl) return formatTableRows(tbl, getMatrixEnv(openCh, closeCh) || 'pmatrix', inheritedVariant);
    const sepRaw = getAttrNullable(node, 'separators');
    const seps = sepRaw === null ? ',' : sepRaw.replace(/\s+/g, '');
    const items = kids.map((k) => renderNode(k, inheritedVariant));
    let inner = items[0] || '';
    for (let i = 1; i < items.length; i++) inner += `${seps.length ? seps[Math.min(i - 1, seps.length - 1)] : ''}${items[i]}`;
    return `${openCh}${inner}${closeCh}`;
  }
  if (tag === 'mfrac') {
    if (!kids.length) return '';
    const num = renderNode(kids[0], inheritedVariant);
    const den = kids.length >= 2 ? renderNode(kids[1], inheritedVariant) : '';
    const lt = getAttr(node, 'linethickness').trim().toLowerCase();
    return (lt === '0' || lt === '0px' || lt === '0em' || lt === '0pt') ? `\\binom{${num}}{${den}}` : `\\frac{${num}}{${den}}`;
  }
  if (tag === 'msqrt') { const inner = joinKids(); return inner ? `\\sqrt{${inner}}` : ''; }
  if (tag === 'mroot') {
    if (!kids.length) return '';
    const base = renderNode(kids[0], inheritedVariant);
    const deg = kids.length >= 2 ? renderNode(kids[1], inheritedVariant) : '';
    return (!base && !deg) ? '' : (deg ? `\\sqrt[${deg}]{${base}}` : `\\sqrt{${base}}`);
  }
  if (tag === 'msub' || tag === 'msup') {
    if (!kids.length) return '';
    const base = renderNode(kids[0], inheritedVariant);
    const arg = kids.length >= 2 ? renderNode(kids[1], inheritedVariant) : '';
    return arg ? `${base}${tag === 'msub' ? '_' : '^'}{${arg}}` : base;
  }
  if (tag === 'msubsup') {
    if (!kids.length) return '';
    const base = renderNode(kids[0], inheritedVariant);
    const sub = kids.length >= 2 ? renderNode(kids[1], inheritedVariant) : '';
    const sup = kids.length >= 3 ? renderNode(kids[2], inheritedVariant) : '';
    return `${base}${sub ? `_{${sub}}` : ''}${sup ? `^{${sup}}` : ''}`;
  }
  if (tag === 'mmultiscripts') return renderMultiscripts(kids, inheritedVariant);
  if (tag === 'menclose') {
    let out = joinKids();
    if (!out) return '';
    const ns = (getAttr(node, 'notation') || '').toLowerCase().trim().split(/\s+/).filter(Boolean);
    if (ns.some((n) => STRIKE_NOTATIONS.has(n))) out = `\\cancel{${out}}`;
    if (ns.includes('top')) out = `\\overline{${out}}`;
    if (ns.includes('bottom')) out = `\\underline{${out}}`;
    if (ns.some((n) => BOX_NOTATIONS.has(n))) out = `\\boxed{${out}}`;
    return out;
  }
  if (tag === 'munder' || tag === 'mover') {
    if (!kids.length) return '';
    const base = renderNode(kids[0], inheritedVariant);
    if (kids.length < 2) return base;
    const accMap = tag === 'mover' ? OVER_ACCENT_MAP : UNDER_ACCENT_MAP;
    const cmd = accMap[getText(kids[1]).trim()];
    if (cmd) return `\\${cmd}{${base}}`;
    const arg = renderNode(kids[1], inheritedVariant);
    return arg ? `${base}${tag === 'munder' ? '_' : '^'}{${arg}}` : base;
  }
  if (tag === 'munderover') {
    if (!kids.length) return '';
    const base = renderNode(kids[0], inheritedVariant);
    const underCmd = kids.length >= 2 ? UNDER_ACCENT_MAP[getText(kids[1]).trim()] : '';
    const overCmd = kids.length >= 3 ? OVER_ACCENT_MAP[getText(kids[2]).trim()] : '';
    if (LIMIT_OPS.has(base) || (!underCmd && !overCmd)) {
      const sub = kids.length >= 2 ? renderNode(kids[1], inheritedVariant) : '';
      const sup = kids.length >= 3 ? renderNode(kids[2], inheritedVariant) : '';
      return `${base}${sub ? `_{${sub}}` : ''}${sup ? `^{${sup}}` : ''}`;
    }
    let out = underCmd ? `\\${underCmd}{${base}}` : (kids.length >= 2 ? `${base}_{${renderNode(kids[1], inheritedVariant)}}` : base);
    if (overCmd) out = `\\${overCmd}{${out}}`;
    else if (kids.length >= 3) {
      const sup = renderNode(kids[2], inheritedVariant);
      if (sup) out += `^{${sup}}`;
    }
    return out;
  }
  return joinKids();
}

export function mathmlToLatex(node) {
  return renderNode(node, '');
}

const TEX_STYLE_PREFIX_RE = /^\{\\(?:display|text|script|scriptscript)style\s+([\s\S]*)\}$/;

function unwrapBalancedTexStyle(s) {
  const m = s.match(TEX_STYLE_PREFIX_RE);
  if (!m) return { tex: s, matched: false };
  let depth = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '{') depth++;
    else if (s[i] === '}') depth--;
    if (depth === 0 && i < s.length - 1) return { tex: s, matched: false };
  }
  return { tex: m[1].trim(), matched: true };
}

function parseAltTex(rawAlt) {
  const s = String(rawAlt ?? '').trim();
  if (!s) return null;
  // Avoid greedy stripTexDelimiters on unbalanced multi-group {\displaystyle a} + {b}.
  if (TEX_STYLE_PREFIX_RE.test(s) && !unwrapBalancedTexStyle(s).matched) {
    const tex = cleanExtractedTex(s);
    return tex ? { tex, explicitBlock: null } : null;
  }
  const parsed = stripTexDelimiters(unwrapBalancedTexStyle(s).tex);
  const tex = cleanExtractedTex(unwrapBalancedTexStyle(parsed.tex).tex);
  return tex ? { tex, explicitBlock: parsed.explicitBlock } : null;
}

export function extractMathJaxOrAltTex(el, isBlock = false) {
  if (!el || el.nodeType !== 1) return null;
  const tag = getTag(el);
  const selfBlock = Boolean(
    isBlock ||
    (tag === 'mjx-container' && typeof el.hasAttribute === 'function' && el.hasAttribute('display') && getAttr(el, 'display') !== 'false')
  );
  const isMathScript = (n) => n && n.nodeType === 1 && getTag(n) === 'script' && getAttr(n, 'type').toLowerCase().startsWith('math/tex');
  const scriptEl = isMathScript(el) ? el : (queryFirst(el, 'script[type^="math/tex"]') || (isMathScript(el.nextElementSibling) ? el.nextElementSibling : null));
  if (scriptEl && getText(scriptEl).trim()) {
    const parsed = stripTexDelimiters(getText(scriptEl));
    const tex = cleanExtractedTex(parsed.tex);
    if (tex) return { tex, block: selfBlock || getAttr(scriptEl, 'type').toLowerCase().includes('mode=display') || parsed.explicitBlock === true };
    if (isMathScript(el)) return null;
  }
  const assistiveEl = tag === 'mjx-assistive-mml' ? el : queryFirst(el, 'mjx-assistive-mml');
  if (assistiveEl) {
    const mathEl = getTag(assistiveEl) === 'math' ? assistiveEl : queryFirst(assistiveEl, 'math');
    if (mathEl) {
      const tex = cleanExtractedTex(mathmlToLatex(mathEl));
      if (tex) return { tex, block: selfBlock };
    }
  }
  const imgEl = tag === 'img' ? el : queryFirst(el, 'img[alt]');
  if (imgEl) {
    const parsed = parseAltTex(getAttr(imgEl, 'alt'));
    if (parsed) {
      const cls = String(imgEl.className || getAttr(imgEl, 'class') || '');
      const block = parsed.explicitBlock !== null ? parsed.explicitBlock : (selfBlock || /\bmwe-math-fallback-image-display\b/i.test(cls));
      return { tex: parsed.tex, block };
    }
  }
  return null;
}
