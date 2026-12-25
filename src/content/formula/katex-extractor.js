// KaTeX visual DOM (.katex / .katex-html) -> LaTeX recovery and orphan span.base re-wrapping.
// Pure KaTeX HTML structure protocol (ADR-0001): zero site-specific class hacks.

import { joinLatexTokens, cleanExtractedTex } from '../parsers.js';

// Self-contained Unicode math symbol map so this module stays functional standalone
// even before L1 parsers.js exports the canonical MATH_SYMBOL_UNICODE_TO_TEX table.
const KATEX_UNICODE_TO_TEX = {
  '∑': '\\sum', '∫': '\\int', '∬': '\\iint', '∭': '\\iiint', '∮': '\\oint', '∏': '\\prod', '∞': '\\infty',
  '≤': '\\le', '≥': '\\ge', '≠': '\\neq', '≈': '\\approx', '≡': '\\equiv', '∝': '\\propto',
  '∼': '\\sim', '≃': '\\simeq', '≅': '\\cong', '≪': '\\ll', '≫': '\\gg', '≺': '\\prec', '≻': '\\succ',
  '⪯': '\\preceq', '⪰': '\\succeq', '⊢': '\\vdash', '⊣': '\\dashv', '⊨': '\\models', '≍': '\\asymp', '⋈': '\\bowtie',
  '∈': '\\in', '∉': '\\notin', '⊂': '\\subset', '⊆': '\\subseteq', '⊃': '\\supset', '⊇': '\\supseteq',
  '∪': '\\cup', '∩': '\\cap', '∖': '\\setminus', '∅': '\\emptyset', '∀': '\\forall', '∃': '\\exists', '¬': '\\neg', '∧': '\\land', '∨': '\\lor',
  '→': '\\to', '←': '\\leftarrow', '⇒': '\\Rightarrow', '⇐': '\\Leftarrow', '↔': '\\leftrightarrow', '⇔': '\\Leftrightarrow', '↦': '\\mapsto',
  '×': '\\times', '·': '\\cdot', '±': '\\pm', '∓': '\\mp', '÷': '\\div', '∂': '\\partial', '∇': '\\nabla', 'ℓ': '\\ell', 'ℏ': '\\hbar',
  '⋆': '\\star', '∗': '*', '∘': '\\circ', '⊗': '\\otimes', '⊕': '\\oplus', '⊙': '\\odot',
  '‖': '\\|', '∥': '\\|', '∣': '\\mid', '◁': '\\triangleleft', '▷': '\\triangleright', '∠': '\\angle', '−': '-', '–': '-',
  '⟨': '\\langle', '⟩': '\\rangle', '⌈': '\\lceil', '⌉': '\\rceil', '⌊': '\\lfloor', '⌋': '\\rfloor',
  '′': "'", '…': '\\ldots', '⋯': '\\cdots', '⋮': '\\vdots', '⋱': '\\ddots', 'ℜ': '\\Re', 'ℑ': '\\Im', '℘': '\\wp', 'ℵ': '\\aleph',
  'α': '\\alpha', 'β': '\\beta', 'γ': '\\gamma', 'δ': '\\delta', 'ε': '\\varepsilon', 'ϵ': '\\epsilon',
  'ζ': '\\zeta', 'η': '\\eta', 'θ': '\\theta', 'ϑ': '\\vartheta', 'ι': '\\iota', 'κ': '\\kappa',
  'λ': '\\lambda', 'μ': '\\mu', 'ν': '\\nu', 'ξ': '\\xi', 'π': '\\pi', 'ρ': '\\rho',
  'σ': '\\sigma', 'τ': '\\tau', 'υ': '\\upsilon', 'φ': '\\varphi', 'ϕ': '\\phi', 'χ': '\\chi', 'ψ': '\\psi', 'ω': '\\omega',
  'Γ': '\\Gamma', 'Δ': '\\Delta', 'Θ': '\\Theta', 'Λ': '\\Lambda', 'Ξ': '\\Xi', 'Π': '\\Pi', 'Σ': '\\Sigma', 'Φ': '\\Phi', 'Ψ': '\\Psi', 'Ω': '\\Omega',
  'ℝ': '\\mathbb{R}', 'ℕ': '\\mathbb{N}', 'ℤ': '\\mathbb{Z}', 'ℂ': '\\mathbb{C}', 'ℚ': '\\mathbb{Q}', '𝔼': '\\mathbb{E}', 'ℙ': '\\mathbb{P}', '𝕀': '\\mathbb{I}', '𝔽': '\\mathbb{F}',
  'ℬ': '\\mathcal{B}', 'ℰ': '\\mathcal{E}', 'ℱ': '\\mathcal{F}', 'ℋ': '\\mathcal{H}', 'ℐ': '\\mathcal{I}', 'ℒ': '\\mathcal{L}', 'ℳ': '\\mathcal{M}', 'ℛ': '\\mathcal{R}',
};

const GREEK_LOWER = ['alpha', 'beta', 'gamma', 'delta', 'epsilon', 'zeta', 'eta', 'theta', 'iota', 'kappa', 'lambda', 'mu', 'nu', 'xi', 'omicron', 'pi', 'rho', 'varsigma', 'sigma', 'tau', 'upsilon', 'phi', 'chi', 'psi', 'omega'];
const GREEK_UPPER = ['Alpha', 'Beta', 'Gamma', 'Delta', 'Epsilon', 'Zeta', 'Eta', 'Theta', 'Iota', 'Kappa', 'Lambda', 'Mu', 'Nu', 'Xi', 'Omicron', 'Pi', 'Rho', 'Theta', 'Sigma', 'Tau', 'Upsilon', 'Phi', 'Chi', 'Psi', 'Omega'];
const STANDARD_MATH_OPS = new Set(['log', 'ln', 'lg', 'exp', 'sin', 'cos', 'tan', 'cot', 'sec', 'csc', 'arcsin', 'arccos', 'arctan', 'sinh', 'cosh', 'tanh', 'max', 'min', 'arg', 'lim', 'limsup', 'liminf', 'sup', 'inf', 'det', 'dim', 'ker', 'deg', 'gcd', 'Pr']);
const STRUCTURAL_CONTAINERS = ['mfrac', 'msupsub', 'mtable', 'sqrt', 'accent', 'op-limits', 'root', 'overline', 'underline', 'overbrace', 'underbrace'];
const SKIP_CLASSES = ['strut', 'pstrut', 'vlist-s', 'frac-line', 'overline-line', 'underline-line', 'sqrt-line', 'nulldelimiter', 'hide-tail', 'arraycolsep', 'cancel-lap', 'brace-left', 'brace-center', 'brace-right'];
const ROW_DECORATION_SELECTOR = ':scope > .frac-line, :scope > .svg-align, :scope > .overline-line, :scope > .underline-line, :scope > .sqrt-line, :scope > .brace-left, :scope > .brace-center, :scope > .brace-right';
const MATH_CHILD_SELECTOR = '.mord, .mrel, .mbin, .mop, .mopen, .mclose, .mpunct, .minner, .vlist-t';
const DISPLAY_PARENT_TAGS = new Set(['P', 'DIV', 'SECTION', 'ARTICLE', 'BLOCKQUOTE', 'MAIN', 'ASIDE', 'FIGCAPTION']);

const ACCENT_MAP = new Map([
  ['^', 'hat'], ['ˆ', 'hat'], ['\u0302', 'hat'], ['¯', 'bar'], ['‾', 'bar'], ['\u0304', 'bar'],
  ['~', 'tilde'], ['˜', 'tilde'], ['\u0303', 'tilde'], ['→', 'vec'], ['\u20D7', 'vec'],
  ['˙', 'dot'], ['\u0307', 'dot'], ['¨', 'ddot'], ['\u0308', 'ddot'],
  ['ˇ', 'check'], ['\u030C', 'check'], ['˘', 'breve'], ['\u0306', 'breve'], ['´', 'acute'], ['\u0301', 'acute'], ['`', 'grave'], ['\u0300', 'grave'],
]);

const NEGATED_REL_MAP = [
  ['∈', '\\notin'], ['⊆', '\\nsubseteq'], ['⊂', '\\not\\subset'], ['≡', '\\not\\equiv'],
  ['≈', '\\not\\approx'], ['≤', '\\nleq'], ['≥', '\\ngeq'], ['∣', '\\nmid'], ['|', '\\nmid'], ['=', '\\neq'],
];

const VISUAL_FONT_CLASSES = [
  [['mathcal'], 'mathcal'], [['mathbb'], 'mathbb'], [['mathbf', 'textbf'], 'mathbf'], [['boldsymbol'], 'boldsymbol'],
  [['mathit', 'textit'], 'mathit'], [['mathfrak'], 'mathfrak'], [['mathsf'], 'mathsf'], [['mathtt'], 'mathtt'],
];

function convertUnicodeMathTextSafe(text) {
  if (!text) return '';
  if (KATEX_UNICODE_TO_TEX[text]) return KATEX_UNICODE_TO_TEX[text];
  let out = '';
  for (const ch of text) {
    if (KATEX_UNICODE_TO_TEX[ch]) {
      out = joinLatexTokens([out, KATEX_UNICODE_TO_TEX[ch]]);
      continue;
    }
    const cp = ch.codePointAt(0);
    let piece = ch;
    if (cp >= 0x1D400 && cp <= 0x1D419) piece = `\\mathbf{${String.fromCodePoint(65 + cp - 0x1D400)}}`;
    else if (cp >= 0x1D41A && cp <= 0x1D433) piece = `\\mathbf{${String.fromCodePoint(97 + cp - 0x1D41A)}}`;
    else if (cp >= 0x1D7CE && cp <= 0x1D7D7) piece = `\\mathbf{${String.fromCodePoint(48 + cp - 0x1D7CE)}}`;
    else if (cp >= 0x1D434 && cp <= 0x1D44D) piece = String.fromCodePoint(65 + cp - 0x1D434);
    else if (cp === 0x210E) piece = 'h';
    else if (cp >= 0x1D44E && cp <= 0x1D467) piece = String.fromCodePoint(97 + cp - 0x1D44E);
    else if (cp >= 0x1D49C && cp <= 0x1D4B5) piece = `\\mathcal{${String.fromCodePoint(65 + cp - 0x1D49C)}}`;
    else if (cp >= 0x1D538 && cp <= 0x1D550) piece = `\\mathbb{${String.fromCodePoint(65 + cp - 0x1D538)}}`;
    else if (cp >= 0x1D6A8 && cp <= 0x1D6C0) piece = `\\boldsymbol{\\${GREEK_UPPER[cp - 0x1D6A8]}}`;
    else if (cp >= 0x1D6C2 && cp <= 0x1D6DA) piece = `\\boldsymbol{\\${GREEK_LOWER[cp - 0x1D6C2]}}`;
    else if (cp >= 0x1D6E2 && cp <= 0x1D6FA) piece = `\\${GREEK_UPPER[cp - 0x1D6E2]}`;
    else if (cp >= 0x1D6FC && cp <= 0x1D714) piece = `\\${GREEK_LOWER[cp - 0x1D6FC]}`;
    out = joinLatexTokens([out, piece]);
  }
  return out;
}

function hasAnyClass(el, classNames) {
  const cls = el?.classList;
  return Boolean(cls && classNames.some((n) => cls.contains(n)));
}

// Find the first matching descendant belonging to `container`, stopping descent at nested
// structural containers so inner fractions/subscripts/roots/tables never hijack outer vlists.
function findOwnDescendant(container, predicate, stopClasses = STRUCTURAL_CONTAINERS) {
  if (!container?.children) return null;
  const stack = [...container.children].reverse();
  while (stack.length > 0) {
    const cur = stack.pop();
    if (!cur || cur.nodeType !== 1) continue;
    if (predicate(cur)) return cur;
    if (stopClasses && hasAnyClass(cur, stopClasses)) continue;
    const kids = cur.children || [];
    for (let i = kids.length - 1; i >= 0; i--) stack.push(kids[i]);
  }
  return null;
}

const findOwnVlist = (el) => findOwnDescendant(el, (n) => n.classList?.contains('vlist'));
const findOwnVlistT = (el) => findOwnDescendant(el, (n) => n.classList?.contains('vlist-t'));
const parseTopEm = (el) => {
  const m = (el?.getAttribute?.('style') || '').match(/top\s*:\s*(-?\d+(?:\.\d+)?)em/i);
  return m ? parseFloat(m[1]) : 0;
};
const isWhitespaceText = (node) => !node || (node.nodeType === 3 && !/[^\s\u200B\u00A0]/.test(node.textContent || ''));
const nextMeaningfulIndex = (nodes, fromIdx) => {
  let i = fromIdx;
  while (i < nodes.length && (nodes[i].nodeType === 8 || isWhitespaceText(nodes[i]))) i++;
  return i;
};

function unwrapSoleMathChild(node) {
  if (!node || node.nodeType !== 1 || !hasAnyClass(node, ['base', 'minner', 'mord'])) return null;
  const meaningful = Array.from(node.childNodes || []).filter(
    (c) => c.nodeType !== 8 && !isWhitespaceText(c) && !(c.nodeType === 1 && hasAnyClass(c, ['strut', 'pstrut', 'vlist-s'])),
  );
  return meaningful.length === 1 && meaningful[0].nodeType === 1 ? meaningful[0] : null;
}

function unwrapByClass(node, classes) {
  if (!node || node.nodeType !== 1) return null;
  if (hasAnyClass(node, classes)) return node;
  const sole = unwrapSoleMathChild(node);
  return sole && hasAnyClass(sole, classes) ? sole : null;
}

function unwrapMtable(node) {
  if (!node || node.nodeType !== 1) return null;
  if (node.classList?.contains('mtable')) return node;
  const direct = node.querySelector?.(':scope > .mtable');
  if (direct) return direct;
  const sole = unwrapSoleMathChild(node);
  return sole ? unwrapMtable(sole) : null;
}

function detectMatrixEnv(openEl, closeEl) {
  const openTxt = (openEl?.textContent || '').replace(/[\s\u200B]/g, '');
  const closeTxt = (closeEl?.textContent || '').replace(/[\s\u200B]/g, '');
  const closeIsNull = !closeEl || Boolean(closeEl.classList?.contains('nulldelimiter')) || closeTxt === '' || closeTxt === '.';
  const hasDoubleBar = (s) => /[‖∥]/.test(s) || s === '||';
  if (/[{⎧⎨⎩]/.test(openTxt) && closeIsNull) return 'cases';
  if (/[{⎧⎨⎩]/.test(openTxt) && /[}⎫⎬⎭]/.test(closeTxt)) return 'Bmatrix';
  if (hasDoubleBar(openTxt) || hasDoubleBar(closeTxt)) return 'Vmatrix';
  if ((/[|∣]/.test(openTxt) && !hasDoubleBar(openTxt)) || (/[|∣]/.test(closeTxt) && !hasDoubleBar(closeTxt))) return 'vmatrix';
  if (/[(⎛⎜⎝]/.test(openTxt) || /[)⎞⎟⎠]/.test(closeTxt)) return 'pmatrix';
  if (/[\[⎡⎢⎣]/.test(openTxt) || /[\]⎤⎥⎦]/.test(closeTxt)) return 'bmatrix';
  return '';
}

function formatMathOp(name, mathOps) {
  if (!/^[a-zA-Z]+$/.test(name) || name.length <= 1) return name;
  return (mathOps?.has?.(name) || STANDARD_MATH_OPS.has(name)) ? `\\${name}` : `\\operatorname{${name}}`;
}

function formatAccent(accRaw, baseTex) {
  const cmd = ACCENT_MAP.get((accRaw || '').replace(/\s+/g, '')) || '';
  return cmd && baseTex ? `\\${cmd}{${baseTex}}` : baseTex;
}

function formatRlapRelation(rawTxt) {
  const compact = (rawTxt || '').replace(/[\s\u200B]+/g, '');
  if (!compact || (!compact.includes('\u0338') && !compact.includes('/'))) return '';
  for (const [sym, cmd] of NEGATED_REL_MAP) if (compact.includes(sym)) return cmd;
  return '';
}

function hasAncestorWithClass(el, className) {
  let cur = el?.parentElement || (el?.parentNode?.nodeType === 1 ? el.parentNode : null);
  while (cur && cur.nodeType === 1) {
    if (cur.classList?.contains(className)) return true;
    cur = cur.parentElement || (cur.parentNode?.nodeType === 1 ? cur.parentNode : null);
  }
  return false;
}

function hasOtherVisibleContent(parent, excludeNode) {
  for (const node of Array.from(parent?.childNodes || [])) {
    if (node === excludeNode || node.nodeType === 8) continue;
    if (node.nodeType === 3 && /[^\s\u200B\u00A0]/.test(node.textContent || '')) return true;
    if (node.nodeType === 1) {
      if (['IMG', 'VIDEO', 'IFRAME', 'INPUT', 'HR'].includes(node.tagName.toUpperCase())) return true;
      if (/[^\s\u200B\u00A0]/.test(node.textContent || '')) return true;
    }
  }
  return false;
}

export function katexHtmlToLatex(rootEl, mathOps = new Set()) {
  if (!rootEl || rootEl.nodeType !== 1) return '';
  const katexHtml = rootEl.classList?.contains('katex-html')
    ? rootEl
    : rootEl.querySelector?.('.katex-html');
  if (!katexHtml) return '';

  const getVlistRows = (container, { keepEmpty = false } = {}) => {
    const vlist = findOwnVlist(container);
    if (!vlist) return [];
    const rows = [];
    for (const child of Array.from(vlist.children || [])) {
      if (child.tagName !== 'SPAN') continue;
      if (hasAnyClass(child, SKIP_CLASSES)) continue;
      const trimmedTxt = (child.textContent || '').replace(/\u200B/g, '').trim();
      const isDecorOnly = Boolean(child.querySelector?.(ROW_DECORATION_SELECTOR)) && !trimmedTxt;
      if (isDecorOnly) continue;
      const tex = joinLatexTokens(Array.from(child.childNodes).map(walk));
      if (tex || keepEmpty) rows.push({ top: parseTopEm(child), tex, el: child });
    }
    rows.sort((a, b) => a.top - b.top);
    return rows;
  };

  const alignTableColumns = (colRows) => {
    const counts = colRows.map((r) => r.length);
    const sameCount = counts.every((c) => c === counts[0]);
    if (sameCount) {
      const rowCount = counts[0];
      const matrixRows = [];
      for (let r = 0; r < rowCount; r++) {
        matrixRows.push(colRows.map((cr) => (cr[r]?.tex || '').trim()).join(' & '));
      }
      return matrixRows;
    }
    // Sparse rows across columns: cluster by vertical `top` coordinate in em.
    const tops = [];
    for (const cr of colRows) {
      for (const row of cr) {
        if (!tops.some((t) => Math.abs(t - row.top) < 0.3)) tops.push(row.top);
      }
    }
    tops.sort((a, b) => a - b);
    return tops.map((t) =>
      colRows.map((cr) => {
        const hit = cr.find((row) => Math.abs(row.top - t) < 0.3);
        return (hit?.tex || '').trim();
      }).join(' & '));
  };

  const renderKatexTable = (mtableEl, forceEnv = '') => {
    const cols = Array.from(mtableEl.children || []).filter(
      (c) => c.tagName === 'SPAN' && !c.classList?.contains('arraycolsep') && Boolean(findOwnVlist(c)),
    );
    if (!cols.length) return '';
    const colRows = cols.map((col) => getVlistRows(col));
    const maxRows = Math.max(...colRows.map((r) => r.length));
    if (maxRows <= 0) return '';
    const matrixRows = alignTableColumns(colRows);
    const env = forceEnv || (matrixRows.length > 1 ? 'aligned' : '');
    if (env) return `\\begin{${env}}${matrixRows.join(' \\\\ ')}\\end{${env}}`;
    return matrixRows[0] || '';
  };

  const walkChildren = (el, skipPredicate = null) => {
    const kids = Array.from(el.childNodes || []);
    const parts = [];
    for (let i = 0; i < kids.length; i++) {
      const ch = kids[i];
      if (skipPredicate && skipPredicate(ch)) continue;

      const openEl = ch.nodeType === 1 ? unwrapByClass(ch, ['mopen']) : null;
      if (openEl) {
        const midIdx = nextMeaningfulIndex(kids, i + 1);
        const tbl = midIdx < kids.length ? unwrapMtable(kids[midIdx]) : null;
        if (tbl) {
          const closeIdx = nextMeaningfulIndex(kids, midIdx + 1);
          const candidateClose = closeIdx < kids.length ? unwrapByClass(kids[closeIdx], ['mclose', 'nulldelimiter']) : null;
          const env = detectMatrixEnv(openEl, candidateClose);
          if (env) {
            const matTex = renderKatexTable(tbl, env);
            if (matTex) {
              parts.push(matTex);
              i = candidateClose ? closeIdx : midIdx;
              continue;
            }
          }
        }
      }
      parts.push(walk(ch));
    }
    return joinLatexTokens(parts);
  };

  const walk = (node) => {
    if (!node) return '';
    if (node.nodeType === 3) {
      const t = (node.textContent || '').replace(/\u200B/g, '');
      if (!t.trim()) return '';
      return convertUnicodeMathTextSafe(t.trim());
    }
    if (node.nodeType !== 1) return '';
    const tag = node.tagName.toUpperCase();
    if (tag === 'SVG' || tag === 'STYLE' || tag === 'SCRIPT') return '';
    const cls = node.classList;
    if (!cls || hasAnyClass(node, SKIP_CLASSES)) return '';

    if (cls.contains('mfrac')) {
      const rows = getVlistRows(node);
      if (rows.length >= 2) return `\\frac{${rows[0].tex}}{${rows[rows.length - 1].tex}}`;
      return walkChildren(node);
    }

    if (cls.contains('msupsub')) {
      const rows = getVlistRows(node);
      if (rows.length >= 2) return `_{${rows[rows.length - 1].tex}}^{${rows[0].tex}}`;
      if (rows.length === 1) {
        const ownVlistT = findOwnVlistT(node);
        const isSub = Boolean(ownVlistT && ownVlistT.classList?.contains('vlist-t2'));
        return isSub ? `_{${rows[0].tex}}` : `^{${rows[0].tex}}`;
      }
      return '';
    }

    if (cls.contains('mop') && cls.contains('op-limits')) {
      const rows = getVlistRows(node);
      if (rows.length >= 2) {
        let opIdx = rows.findIndex((r) => Boolean(findOwnDescendant(r.el, (el) => el.classList?.contains('op-symbol') || el.classList?.contains('mop'))));
        if (opIdx === -1) opIdx = Math.floor(rows.length / 2);
        const opTex = formatMathOp(rows[opIdx].tex, mathOps);
        const supParts = rows.slice(0, opIdx).map((r) => r.tex).filter(Boolean);
        const subParts = rows.slice(opIdx + 1).map((r) => r.tex).filter(Boolean);
        let res = opTex;
        if (subParts.length) res += `_{${subParts.join(' ')}}`;
        if (supParts.length) res += `^{${supParts.join(' ')}}`;
        return res;
      }
    }

    if (cls.contains('accent')) {
      const rows = getVlistRows(node);
      if (rows.length >= 2) {
        const accRow = rows.find((r) => Boolean(findOwnDescendant(r.el, (el) => el.classList?.contains('accent-body')))) || rows[0];
        const baseRow = rows.find((r) => r !== accRow) || rows[rows.length - 1];
        const accTxt = (accRow.el.textContent || '').replace(/\u200B/g, '').trim();
        return formatAccent(accTxt, baseRow.tex);
      }
    }

    if (cls.contains('sqrt')) {
      const rootEl = node.querySelector?.(':scope > .root');
      const ownVlist = findOwnVlist(node);
      let body = '';
      if (ownVlist) {
        body = getVlistRows(node).map((r) => r.tex).filter(Boolean).join('');
      } else {
        body = walkChildren(node, (ch) => ch === rootEl || Boolean(ch.classList?.contains('root')));
      }
      const rootTex = rootEl ? walkChildren(rootEl) : '';
      return rootTex ? `\\sqrt[${rootTex}]{${body}}` : `\\sqrt{${body}}`;
    }

    if (cls.contains('overline') || cls.contains('underline')) {
      const cmd = cls.contains('overline') ? 'overline' : 'underline';
      const ownVlist = findOwnVlist(node);
      const inner = ownVlist ? getVlistRows(node).map((r) => r.tex).filter(Boolean).join('') : walkChildren(node);
      return inner ? `\\${cmd}{${inner}}` : '';
    }

    if (cls.contains('overbrace') || cls.contains('underbrace')) {
      const isOver = cls.contains('overbrace');
      const cmd = isOver ? 'overbrace' : 'underbrace';
      const rows = getVlistRows(node);
      if (rows.length >= 2) {
        return isOver
          ? `\\overbrace{${rows[rows.length - 1].tex}}^{${rows[0].tex}}`
          : `\\underbrace{${rows[0].tex}}_{${rows[rows.length - 1].tex}}`;
      }
      const inner = rows.length === 1 ? rows[0].tex : walkChildren(node);
      return inner ? `\\${cmd}{${inner}}` : '';
    }

    if (cls.contains('cancel')) {
      const inner = walkChildren(node);
      return inner ? `\\cancel{${inner}}` : '';
    }

    if (cls.contains('boxpad') || cls.contains('fbox')) {
      // Avoid double-wrapping nested `.boxpad > .fbox` or `.fbox > .boxpad`.
      const hasInnerBox = Boolean(findOwnDescendant(node, (el) => el.classList?.contains('fbox') || el.classList?.contains('boxpad')));
      if (hasInnerBox) return walkChildren(node);
      const inner = walkChildren(node);
      return inner ? `\\boxed{${inner}}` : '';
    }

    if (cls.contains('mtable')) {
      return renderKatexTable(node);
    }

    if (cls.contains('mrel') && node.querySelector?.('.rlap')) {
      const negated = formatRlapRelation(node.textContent);
      if (negated) return negated;
    }

    for (const [classes, cmd] of VISUAL_FONT_CLASSES) {
      if (hasAnyClass(node, classes)) {
        const inner = walkChildren(node);
        return inner ? `\\${cmd}{${inner}}` : '';
      }
    }

    if (cls.contains('mathrm') || cls.contains('text') || cls.contains('textrm')) {
      const hasNestedMath = Boolean(findOwnDescendant(node, (el) => hasAnyClass(el, STRUCTURAL_CONTAINERS), null));
      if (hasNestedMath) {
        const inner = walkChildren(node);
        return inner ? `\\text{${inner}}` : '';
      }
      const txt = (node.textContent || '').replace(/\u200B/g, '').trim();
      return txt ? `\\text{${txt}}` : '';
    }

    if (cls.contains('mspace')) return ' ';

    const res = walkChildren(node);
    if (cls.contains('mop')) return formatMathOp(res, mathOps);
    return res;
  };

  return cleanExtractedTex(walk(katexHtml));
}

// Clipboard/selection HTML often drops `.katex` / `.katex-html` wrappers (and hidden MathML),
// leaving bare `<span class="base">` runs. Re-wrap consecutive orphan `.base` siblings without
// merging separate inline formulas divided by non-whitespace prose.
export function wrapOrphanKatexBases(root) {
  if (!root || !root.querySelectorAll) return;
  const bases = Array.from(root.querySelectorAll('span.base'));
  const done = new Set();

  for (const b of bases) {
    if (done.has(b) || !b.parentNode) continue;
    if (hasAncestorWithClass(b, 'katex-html')) continue;
    if (!b.querySelector?.(MATH_CHILD_SELECTOR)) continue;

    const run = [b];
    let cursor = b.nextSibling;
    while (cursor) {
      if (cursor.nodeType === 8 || isWhitespaceText(cursor)) {
        cursor = cursor.nextSibling;
        continue;
      }
      if (
        cursor.nodeType === 1 &&
        cursor.tagName === 'SPAN' &&
        cursor.classList?.contains('base') &&
        cursor.querySelector?.(MATH_CHILD_SELECTOR)
      ) {
        run.push(cursor);
        cursor = cursor.nextSibling;
        continue;
      }
      break;
    }

    const doc = b.ownerDocument;
    if (!doc?.createElement) continue;
    const outer = doc.createElement('span');
    outer.className = 'katex';
    const inner = doc.createElement('span');
    inner.className = 'katex-html';
    outer.appendChild(inner);
    b.parentNode.insertBefore(outer, b);
    for (const r of run) {
      inner.appendChild(r);
      done.add(r);
    }

    const par = outer.parentElement;
    if (
      par &&
      DISPLAY_PARENT_TAGS.has(par.tagName) &&
      /[^\s\u200B\u00A0]/.test(outer.textContent || '') &&
      !hasOtherVisibleContent(par, outer)
    ) {
      outer.className = 'katex katex-display';
    }
  }
}
