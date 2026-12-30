// assets/wn-render.js - Shared stateless LaTeX & Rich Markdown Renderer for WebNote content & dashboard
(() => {
  'use strict';

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function isEscaped(str, idx) {
    let bs = 0;
    for (let k = idx - 1; k >= 0 && str[k] === '\\'; k--) bs++;
    return (bs & 1) === 1;
  }

  const MAX_LATEX_DEPTH = 32;
  const SAFE_IMG_SRC_RE = /^(?:https?:\/\/|data:image\/|blob:|wn-asset:\/\/)/i;
  const SAFE_LINK_HREF_RE = /^https?:\/\//i;
  const ASSET_PLACEHOLDER_SRC = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

  function renderRichImgTag(src, alt, widthStyle = '') {
    if (/^wn-asset:\/\//i.test(src)) {
      return `<img class="wn-rich-img" data-wn-asset="${escapeHtml(src)}" src="${ASSET_PLACEHOLDER_SRC}" alt="${escapeHtml(alt)}"${widthStyle} loading="lazy" decoding="async">`;
    }
    return `<img class="wn-rich-img" src="${escapeHtml(src)}" alt="${escapeHtml(alt)}"${widthStyle}>`;
  }

  // ── Offline LaTeX Renderer (2D Matrices, Multi-line, Tags, Tall Parens) ─────
  const LATEX_SYMBOLS = {
    alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ϵ', varepsilon: 'ε',
    zeta: 'ζ', eta: 'η', theta: 'θ', vartheta: 'ϑ', iota: 'ι', kappa: 'κ',
    lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', pi: 'π', rho: 'ρ', sigma: 'σ',
    tau: 'τ', upsilon: 'υ', phi: 'ϕ', varphi: 'φ', chi: 'χ', psi: 'ψ', omega: 'ω',
    Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Xi: 'Ξ', Pi: 'Π',
    Sigma: 'Σ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω',
    ell: 'ℓ', infty: '∞', partial: '∂', nabla: '∇', pm: '±', mp: '∓', times: '×',
    cdot: '·', div: '÷', le: '≤', leq: '≤', ge: '≥', geq: '≥', ne: '≠', neq: '≠',
    approx: '≈', equiv: '≡', sim: '∼', simeq: '≃', propto: '∝',
    in: '∈', notin: '∉', subset: '⊂', subseteq: '⊆', supset: '⊃', cup: '∪', cap: '∩',
    emptyset: '∅', forall: '∀', exists: '∃', neg: '¬', land: '∧', lor: '∨',
    to: '→', rightarrow: '→', leftarrow: '←', Rightarrow: '⇒', Leftarrow: '⇐', implies: '⇒', impliedby: '⇐',
    leftrightarrow: '↔', Leftrightarrow: '⇔', iff: '⇔', mapsto: '↦', triangleq: '≜', cong: '≅',
    otimes: '⊗', oplus: '⊕', odot: '⊙', setminus: '∖', varnothing: '∅',
    sum: '∑', prod: '∏', int: '∫', iint: '∬', iiint: '∭', oint: '∮',
    mid: '∣', parallel: '∥', perp: '⊥', angle: '∠', dots: '…', ldots: '…', cdots: '⋯', vdots: '⋮', ddots: '⋱',
    triangleleft: '◁', triangleright: '▷', Vert: '‖', '|': '‖', lVert: '‖', rVert: '‖',
    langle: '⟨', rangle: '⟩', lfloor: '⌊', rfloor: '⌋', lceil: '⌈', rceil: '⌉',
    hbar: 'ℏ', Re: 'ℜ', Im: 'ℑ', aleph: 'ℵ', wp: '℘',
    succ: '≻', prec: '≺', succeq: '⪰', preceq: '⪯', ll: '≪', gg: '≫',
    models: '⊨', vdash: '⊢', dashv: '⊣', asymp: '≍', bowtie: '⋈',
    dagger: '†', star: '⋆', ast: '∗', circ: '∘', bullet: '•', top: '⊤', bot: '⊥',
    vert: '|', lvert: '|', rvert: '|', prime: '′', coloneqq: '≔', gets: '←', lnot: '¬',
    quad: '\u2003', qquad: '\u2003\u2003', ',': '\u2009', ';': '\u2005', ':': '\u2005', '!': '',
    ' ': ' ', enspace: '\u2002', thinspace: '\u2009', medspace: '\u2005', thickspace: '\u2005', space: ' ',
    '{': '{', '}': '}', '%': '%', '&': '&', '_': '_',
  };
  const MATHCAL_MAP = {
    A: '𝒜', B: 'ℬ', C: '𝒞', D: '𝒟', E: 'ℰ', F: 'ℱ', G: '𝒢', H: 'ℋ', I: 'ℐ',
    J: '𝒥', K: '𝒦', L: 'ℒ', M: 'ℳ', N: '𝒩', O: '𝒪', P: '𝒫', Q: '𝒬', R: 'ℛ',
    S: '𝒮', T: '𝒯', U: '𝒰', V: '𝒱', W: '𝒲', X: '𝒳', Y: '𝒴', Z: '𝒵',
  };
  const MATHBB_MAP = {
    A: '𝔸', B: '𝔹', C: 'ℂ', D: '𝔻', E: '𝔼', F: '𝔽', G: '𝔾', H: 'ℍ', I: '𝕀',
    J: '𝕁', K: '𝕂', L: '𝕃', M: '𝕄', N: 'ℕ', O: '𝕆', P: 'ℙ', Q: 'ℚ', R: 'ℝ',
    S: '𝕊', T: '𝕋', U: '𝕌', V: '𝕍', W: '𝕎', X: '𝕏', Y: '𝕐', Z: 'ℤ',
    '0': '𝟘', '1': '𝟙',
  };
  const MATHFRAK_MAP = {
    A: '𝔄', B: '𝔅', C: 'ℭ', D: '𝔇', E: '𝔈', F: '𝔉', G: '𝔊', H: 'ℌ', I: 'ℑ',
    J: '𝔍', K: '𝔎', L: '𝔏', M: '𝔐', N: '𝔑', O: '𝔒', P: '𝔓', Q: '𝔔', R: 'ℜ',
    S: '𝔖', T: '𝔗', U: '𝔘', V: '𝔙', W: '𝔚', X: '𝔛', Y: '𝔜', Z: 'ℨ',
    a: '𝔞', b: '𝔟', c: '𝔠', d: '𝔡', e: '𝔢', f: '𝔣', g: '𝔤', h: '𝔥', i: '𝔦',
    j: '𝔧', k: '𝔨', l: '𝔩', m: '𝔪', n: '𝔫', o: '𝔬', p: '𝔭', q: '𝔮', r: '𝔯',
    s: '𝔰', t: '𝔱', u: '𝔲', v: '𝔳', w: '𝔴', x: '𝔵', y: '𝔶', z: '𝔷',
  };
  const MATH_OPS = new Set([
    'log', 'ln', 'exp', 'sin', 'cos', 'tan', 'cot', 'sec', 'csc',
    'arcsin', 'arccos', 'arctan', 'sinh', 'cosh', 'tanh',
    'max', 'min', 'arg', 'argmax', 'argmin', 'lim', 'sup', 'inf', 'det', 'Pr', 'tr', 'rank', 'diag'
  ]);
  const SPACED_SYMS = new Set(['=', '+', '×', '·', '±', '∓', '≤', '≥', '≠', '≈', '≡', '∼', '≃', '≅', '≜', '∝', '∈', '∉', '⊂', '⊆', '⊃', '≻', '≺', '⪰', '⪯', '≪', '≫', '⊨', '⊢', '⊣', '≍', '⋈', '→', '←', '⇒', '⇐', '↔', '⇔', '↦', '⊗', '⊕', '⊙', '∖', '◁', '▷']);
  const BARE_LATEX_WORDS = new Set([
    'alpha', 'beta', 'gamma', 'delta', 'epsilon', 'varepsilon', 'zeta', 'eta',
    'theta', 'vartheta', 'iota', 'kappa', 'lambda', 'mu', 'nu', 'xi', 'pi',
    'rho', 'sigma', 'tau', 'upsilon', 'phi', 'varphi', 'chi', 'psi', 'omega',
    'Gamma', 'Delta', 'Theta', 'Lambda', 'Xi', 'Pi', 'Sigma', 'Phi', 'Psi', 'Omega',
    'infty', 'nabla', 'partial', 'forall', 'exists', 'approx', 'equiv', 'propto',
    'neq', 'leq', 'geq', 'pm', 'mp', 'times', 'cdot', 'implies', 'iff', 'triangleq',
    'ldots', 'cdots', 'vdots', 'ddots'
  ]);
  const VERBATIM_TEX_CMDS = new Set(['text', 'mathrm', 'texttt', 'textsf', 'tt', 'operatorname', 'mathcal', 'mathbb', 'mathscr', 'mathfrak', 'begin', 'end']);

  function normalizeBareLatexSymbols(tex) {
    const core = globalThis.WNCore;
    if (core && typeof core.normalizeBareLatexInTex === 'function') {
      return core.normalizeBareLatexInTex(tex);
    }
    if (!tex || typeof tex !== 'string') return tex || '';
    let out = '', i = 0;
    while (i < tex.length) {
      const ch = tex[i];
      if (ch === '\\') {
        const m = tex.slice(i).match(/^\\([a-zA-Z]+|[^a-zA-Z])/);
        if (m) {
          const cmd = m[1];
          out += m[0];
          i += m[0].length;
          if (VERBATIM_TEX_CMDS.has(cmd)) {
            let j = i;
            while (j < tex.length && tex[j] === ' ') j++;
            if (tex[j] === '{') {
              out += tex.slice(i, j);
              let depth = 0;
              let k = j;
              while (k < tex.length) {
                if (tex[k] === '{' && !isEscaped(tex, k)) depth++;
                else if (tex[k] === '}' && !isEscaped(tex, k)) {
                  depth--;
                  if (depth === 0) { k++; break; }
                }
                k++;
              }
              out += tex.slice(j, k);
              i = k;
            }
          }
          continue;
        }
        out += ch;
        i++;
      } else if (/[a-zA-Z]/.test(ch)) {
        const m = tex.slice(i).match(/^[a-zA-Z]+/);
        const word = m[0];
        out += BARE_LATEX_WORDS.has(word) ? `\\${word}` : word;
        i += word.length;
      } else {
        out += ch;
        i++;
      }
    }
    return out;
  }

  function splitTopLevelLatex(str, sep) {
    const parts = [];
    let cur = '', depthBrace = 0, depthEnv = 0, i = 0;
    while (i < str.length) {
      if (str.startsWith('\\begin{', i)) {
        depthEnv++;
        cur += '\\begin{'; i += 7; continue;
      }
      if (str.startsWith('\\end{', i)) {
        depthEnv = Math.max(0, depthEnv - 1);
        cur += '\\end{'; i += 5; continue;
      }
      if (str[i] === '{' && !isEscaped(str, i)) depthBrace++;
      else if (str[i] === '}' && !isEscaped(str, i)) depthBrace = Math.max(0, depthBrace - 1);

      if (depthBrace === 0 && depthEnv === 0 && str.startsWith(sep, i) && !(sep === '&' && isEscaped(str, i))) {
        parts.push(cur);
        cur = '';
        i += sep.length;
        continue;
      }
      cur += str[i];
      i++;
    }
    parts.push(cur);
    return parts;
  }

  function renderLatexToHtml(tex, displayMode = false) {
    let s = String(tex ?? '').trim().replace(/\\(textstyle|displaystyle|scriptstyle|scriptscriptstyle)\b/g, '');
    let eqnTag = null;

    s = s.replace(/\\tag\{([^}]*)\}/g, (_, t) => {
      eqnTag = t.trim();
      return '';
    }).trim();
    s = normalizeBareLatexSymbols(s);

    function parseGroup(str, pos) {
      while (pos < str.length && str[pos] === ' ') pos++;
      if (pos >= str.length) return ['', pos];
      if (str[pos] === '{') {
        let depth = 0, start = pos + 1;
        for (let i = pos; i < str.length; i++) {
          if (str[i] === '{' && !isEscaped(str, i)) depth++;
          else if (str[i] === '}' && !isEscaped(str, i)) {
            depth--;
            if (depth === 0) return [str.slice(start, i), i + 1];
          }
        }
        return [str.slice(start), str.length];
      }
      if (str[pos] === '\\') {
        const m = str.slice(pos).match(/^\\([a-zA-Z]+|[^a-zA-Z])/);
        if (m) return [m[0], pos + m[0].length];
      }
      return [str[pos], pos + 1];
    }

    function parseBracketGroup(str, pos) {
      let j = pos;
      while (j < str.length && str[j] === ' ') j++;
      if (str[j] !== '[') return null;
      let bracketDepth = 0, braceDepth = 0;
      const start = j + 1;
      for (let k = j; k < str.length; k++) {
        const c = str[k];
        if (!isEscaped(str, k)) {
          if (c === '{') braceDepth++;
          else if (c === '}') braceDepth = Math.max(0, braceDepth - 1);
          else if (braceDepth === 0) {
            if (c === '[') bracketDepth++;
            else if (c === ']') {
              bracketDepth--;
              if (bracketDepth === 0) return [str.slice(start, k), k + 1];
            }
          }
        }
      }
      return null;
    }

    function findMatchingEnd(str, startPos, envName) {
      let depth = 1, pos = startPos;
      const beginPat = `\\begin{${envName}}`;
      const endPat = `\\end{${envName}}`;
      while (pos < str.length) {
        const nextB = str.indexOf(beginPat, pos);
        const nextE = str.indexOf(endPat, pos);
        if (nextE === -1) return [str.slice(startPos), str.length];
        if (nextB !== -1 && nextB < nextE) {
          depth++;
          pos = nextB + beginPat.length;
        } else {
          depth--;
          if (depth === 0) return [str.slice(startPos, nextE), nextE + endPat.length];
          pos = nextE + endPat.length;
        }
      }
      return [str.slice(startPos), str.length];
    }

    function stripOptionalRowSpace(row, idx) {
      return idx > 0 ? row.replace(/^\[-?\d+(?:\.\d+)?(?:pt|em|ex|mm|cm|px)\]\s*/, '').trim() : row;
    }

    function renderMatrixEnv(envName, body, depth = 0) {
      if (depth > MAX_LATEX_DEPTH) return `<span class="wn-mtext">${escapeHtml(body)}</span>`;
      let cleanBody = body.trim();
      if (envName === 'array') {
        const optPos = parseBracketGroup(cleanBody, 0);
        if (optPos && /^[tbc]$/.test(optPos[0].trim())) cleanBody = cleanBody.slice(optPos[1]).trim();
        if (cleanBody.startsWith('{')) {
          const [, afterSpec] = parseGroup(cleanBody, 0);
          cleanBody = cleanBody.slice(afterSpec).trim();
        }
      }
      const rows = splitTopLevelLatex(cleanBody, '\\\\').map((r, idx) => stripOptionalRowSpace(r.trim(), idx)).filter(Boolean);
      const parsedRows = rows.map(r => splitTopLevelLatex(r, '&').map(c => c.trim()));
      const cols = Math.max(1, ...parsedRows.map(r => r.length));
      const cellsHtml = parsedRows.map(r => {
        const padded = r.concat(Array(Math.max(0, cols - r.length)).fill(''));
        return padded.map(c => `<span class="wn-mcell">${convert(c, depth + 1)}</span>`).join('');
      }).join('');

      let leftEl = '', rightEl = '';
      if (envName === 'bmatrix') {
        leftEl = '<span class="wn-mbracket wn-mbracket-l"></span>';
        rightEl = '<span class="wn-mbracket wn-mbracket-r"></span>';
      } else if (envName === 'pmatrix') {
        leftEl = '<span class="wn-mbracket wn-mparen-l"></span>';
        rightEl = '<span class="wn-mbracket wn-mparen-r"></span>';
      } else if (envName === 'vmatrix') {
        leftEl = '<span class="wn-mbracket wn-mvbar-l"></span>';
        rightEl = '<span class="wn-mbracket wn-mvbar-r"></span>';
      } else if (envName === 'Vmatrix') {
        leftEl = '<span class="wn-mbracket wn-mvbar-double-l" style="width:5px;border:none;border-left:1.4px solid currentColor;border-right:1.4px solid currentColor;margin:0 4px"></span>';
        rightEl = '<span class="wn-mbracket wn-mvbar-double-r" style="width:5px;border:none;border-left:1.4px solid currentColor;border-right:1.4px solid currentColor;margin:0 4px"></span>';
      } else if (envName === 'Bmatrix') {
        leftEl = '<span class="wn-mbrace-l" style="display:inline-flex;align-items:center;padding:0 3px;line-height:1;user-select:none">{</span>';
        rightEl = '<span class="wn-mbrace-r" style="display:inline-flex;align-items:center;padding:0 3px;line-height:1;user-select:none">}</span>';
      }

      return `<span class="wn-mmatrix-wrap">${leftEl}<span class="wn-mmatrix" style="grid-template-columns:repeat(${cols},auto)">${cellsHtml}</span>${rightEl}</span>`;
    }

    function renderMultiLineRows(body, depth = 0) {
      if (depth > MAX_LATEX_DEPTH) return `<span class="wn-mtext">${escapeHtml(body)}</span>`;
      const rows = splitTopLevelLatex(body.trim(), '\\\\').map((r, idx) => stripOptionalRowSpace(r.trim(), idx)).filter(Boolean);
      const hasAmp = rows.some(r => splitTopLevelLatex(r, '&').length > 1);
      if (hasAmp) {
        const parsed = rows.map(r => splitTopLevelLatex(r, '&').map(c => c.trim()));
        const cols = Math.max(1, ...parsed.map(r => r.length));
        const cells = parsed.map(r => {
          const padded = r.concat(Array(Math.max(0, cols - r.length)).fill(''));
          return padded.map((c, idx) => {
            const alignCls = (cols === 2) ? (idx === 0 ? 'wn-meqn-col-r' : 'wn-meqn-col-l') : 'wn-meqn-col-l';
            return `<span class="${alignCls}">${convert(c, depth + 1)}</span>`;
          }).join('');
        }).join('');
        return `<span class="wn-meqn-grid" style="grid-template-columns:repeat(${cols},auto)">${cells}</span>`;
      }
      return rows.map(r => `<span class="wn-meqn-row">${convert(r, depth + 1)}</span>`).join('');
    }

    function convert(expr, depth = 0) {
      if (depth > MAX_LATEX_DEPTH) return `<span class="wn-mtext">${escapeHtml(expr)}</span>`;
      let out = '', i = 0;
      let prevNonSpace = '';
      while (i < expr.length) {
        const ch = expr[i];
        if (ch === '\\') {
          if (expr.startsWith('\\begin{', i)) {
            const closeIdx = expr.indexOf('}', i + 7);
            if (closeIdx !== -1) {
              const envName = expr.slice(i + 7, closeIdx).trim();
              const [envBody, nextPos] = findMatchingEnd(expr, closeIdx + 1, envName);
              i = nextPos;
              if (['bmatrix', 'pmatrix', 'vmatrix', 'Vmatrix', 'Bmatrix', 'matrix', 'smallmatrix', 'array'].includes(envName)) {
                out += renderMatrixEnv(envName, envBody, depth + 1);
              } else if (envName === 'cases') {
                out += `<span class="wn-mcases-wrap"><svg class="wn-mcases-brace" viewBox="0 0 14 100" preserveAspectRatio="none"><path d="M13,1 Q6,1 6,12 L6,43 Q6,50 1,50 Q6,50 6,57 L6,88 Q6,99 13,99" fill="none" stroke="currentColor" stroke-width="1.45" vector-effect="non-scaling-stroke"/></svg><span class="wn-mcases-body">${renderMultiLineRows(envBody, depth + 1)}</span></span>`;
              } else if (['aligned', 'align', 'align*', 'split', 'equation', 'equation*', 'multline', 'multline*', 'gather', 'gather*', 'gathered', 'eqnarray', 'eqnarray*', 'flalign', 'flalign*'].includes(envName)) {
                out += renderMultiLineRows(envBody, depth + 1);
              } else {
                out += convert(envBody, depth + 1);
              }
              prevNonSpace = '}';
              continue;
            }
          }
          if (expr.startsWith('\\left', i) && !/^\\left[a-zA-Z]/.test(expr.slice(i))) {
            const readDelimTok = (pos) => {
              while (pos < expr.length && expr[pos] === ' ') pos++;
              for (const tok of ['\\{', '\\}', '\\|', '\\Vert', '\\langle', '\\rangle', '\\lfloor', '\\rfloor', '\\lceil', '\\rceil', '\\lvert', '\\rvert', '\\lVert', '\\rVert', '(', ')', '[', ']', '|', '.']) {
                if (expr.startsWith(tok, pos)) {
                  if (/^\\[a-zA-Z]+$/.test(tok) && /[a-zA-Z]/.test(expr[pos + tok.length] || '')) continue;
                  return [tok, pos + tok.length];
                }
              }
              return [expr[pos] || '', pos + 1];
            };
            const [openTok, afterOpen] = readDelimTok(i + 5);
            const supportedOpen = new Set(['(', '[', '\\{', '|', '\\|', '\\Vert', '\\lvert', '\\lVert', '\\langle', '\\lfloor', '\\lceil', '.']);
            if (supportedOpen.has(openTok)) {
              let depthDelim = 1, j = afterOpen;
              while (j < expr.length && depthDelim > 0) {
                if (expr.startsWith('\\left', j) && !/^\\left[a-zA-Z]/.test(expr.slice(j))) { depthDelim++; j += 5; }
                else if (expr.startsWith('\\right', j) && !/^\\right[a-zA-Z]/.test(expr.slice(j))) {
                  depthDelim--;
                  if (depthDelim === 0) break;
                  j += 6;
                } else j++;
              }
              if (depthDelim === 0) {
                const [closeTok, afterClose] = readDelimTok(j + 6);
                const supportedClose = new Set([')', ']', '\\}', '|', '\\|', '\\Vert', '\\rvert', '\\rVert', '\\rangle', '\\rfloor', '\\rceil', '.']);
                if (supportedClose.has(closeTok)) {
                  const inner = expr.slice(afterOpen, j);
                  i = afterClose;
                  const hasFrac = /\\(d|t)?frac\b/.test(inner);
                  const delimMap = {
                    '.': '', '\\{': '{', '\\}': '}', '\\|': '‖', '\\Vert': '‖', '\\lVert': '‖', '\\rVert': '‖',
                    '\\lvert': '|', '\\rvert': '|', '\\langle': '⟨', '\\rangle': '⟩',
                    '\\lfloor': '⌊', '\\rfloor': '⌋', '\\lceil': '⌈', '\\rceil': '⌉',
                  };
                  const leftSym = Object.prototype.hasOwnProperty.call(delimMap, openTok) ? delimMap[openTok] : openTok;
                  const rightSym = Object.prototype.hasOwnProperty.call(delimMap, closeTok) ? delimMap[closeTok] : closeTok;
                  if (openTok === '(' && closeTok === ')' && hasFrac) {
                    out += `<span class="wn-mparen-tall"><span class="wn-mp-l"></span><span class="wn-mp-body">${convert(inner, depth + 1)}</span><span class="wn-mp-r"></span></span>`;
                  } else if (openTok === '[' && closeTok === ']' && hasFrac) {
                    out += `<span class="wn-mparen-tall"><span class="wn-mbracket wn-mbracket-l"></span><span class="wn-mp-body">${convert(inner, depth + 1)}</span><span class="wn-mbracket wn-mbracket-r"></span></span>`;
                  } else if ((openTok === '|' || openTok === '\\lvert') && (closeTok === '|' || closeTok === '\\rvert') && hasFrac) {
                    out += `<span class="wn-mparen-tall"><span class="wn-mvbar-l"></span><span class="wn-mp-body">${convert(inner, depth + 1)}</span><span class="wn-mvbar-r"></span></span>`;
                  } else {
                    out += `${escapeHtml(leftSym)}${convert(inner, depth + 1)}${escapeHtml(rightSym)}`;
                  }
                  prevNonSpace = closeTok;
                  continue;
                }
              }
            }
            i += 5;
            continue;
          }
          if (expr.startsWith('\\right', i) && !/^\\right[a-zA-Z]/.test(expr.slice(i))) { i += 6; continue; }

          const m = expr.slice(i).match(/^\\([a-zA-Z]+|[^a-zA-Z])/);
          if (!m) { i++; continue; }
          const cmd = m[1]; i += m[0].length;
          if (cmd === '\\') {
            out += '<br>';
          } else if (cmd === 'limits' || cmd === 'nolimits' || cmd === 'big' || cmd === 'Big' || cmd === 'bigg' || cmd === 'Bigg' || cmd === 'bigl' || cmd === 'bigr' || cmd === 'Bigl' || cmd === 'Bigr' || cmd === 'biggl' || cmd === 'biggr' || cmd === 'Biggl' || cmd === 'Biggr' || cmd === 'bigm' || cmd === 'Bigm' || cmd === 'middle') {
            continue;
          } else if (cmd === 'phantom' || cmd === 'hphantom' || cmd === 'vphantom' || cmd === 'hspace' || cmd === 'vspace' || cmd === 'kern' || cmd === 'mkern') {
            const [, p1] = parseGroup(expr, i); i = p1;
            continue;
          } else if (cmd === 'not') {
            let j = i;
            while (j < expr.length && expr[j] === ' ') j++;
            if (expr[j] === '=') { out += `<span class="wn-mrel">≠</span>`; i = j + 1; prevNonSpace = '='; }
            else if (expr.startsWith('\\in', j)) { out += `<span class="wn-mrel">∉</span>`; i = j + 3; prevNonSpace = 'in'; }
            else if (expr.startsWith('\\equiv', j)) { out += `<span class="wn-mrel">≢</span>`; i = j + 6; prevNonSpace = 'equiv'; }
            else if (expr.startsWith('\\approx', j)) { out += `<span class="wn-mrel">≉</span>`; i = j + 7; prevNonSpace = 'approx'; }
            else if (expr.startsWith('\\subset', j)) { out += `<span class="wn-mrel">⊄</span>`; i = j + 7; prevNonSpace = 'subset'; }
            else out += `<span class="wn-msym">¬</span>`;
          } else if (cmd === 'frac' || cmd === 'dfrac' || cmd === 'tfrac') {
            const [num, p1] = parseGroup(expr, i); const [den, p2] = parseGroup(expr, p1); i = p2;
            out += `<span class="wn-mfrac"><span class="wn-mnum">${convert(num, depth + 1)}</span><span class="wn-mden">${convert(den, depth + 1)}</span></span>`;
          } else if (cmd === 'binom' || cmd === 'tbinom' || cmd === 'dbinom') {
            const [top, p1] = parseGroup(expr, i); const [bot, p2] = parseGroup(expr, p1); i = p2;
            out += `<span class="wn-mparen-tall wn-mbinom"><span class="wn-mp-l"></span><span class="wn-mp-body"><span class="wn-mfrac"><span class="wn-mnum" style="border-bottom:none">${convert(top, depth + 1)}</span><span class="wn-mden">${convert(bot, depth + 1)}</span></span></span><span class="wn-mp-r"></span></span>`;
          } else if (cmd === 'sqrt') {
            const optRoot = parseBracketGroup(expr, i);
            let rootIdx = '';
            if (optRoot) {
              rootIdx = optRoot[0].trim();
              i = optRoot[1];
            }
            const [arg, p1] = parseGroup(expr, i); i = p1;
            const rootEl = rootIdx ? `<sup class="wn-mroot-idx">${convert(rootIdx, depth + 1)}</sup>` : '';
            out += `<span class="wn-msqrt">${rootEl}√<span class="wn-msqrt-body">${convert(arg, depth + 1)}</span></span>`;
          } else if (cmd === 'cancel' || cmd === 'bcancel' || cmd === 'xcancel') {
            const [arg, p1] = parseGroup(expr, i); i = p1;
            out += `<span class="wn-mcancel" style="text-decoration:line-through">${convert(arg, depth + 1)}</span>`;
          } else if (cmd === 'boxed') {
            const [arg, p1] = parseGroup(expr, i); i = p1;
            out += `<span class="wn-mboxed" style="border:1px solid currentColor;padding:1px 4px;display:inline-block">${convert(arg, depth + 1)}</span>`;
          } else if (cmd === 'mathcal' || cmd === 'mathscr') {
            const [arg, p1] = parseGroup(expr, i); i = p1;
            out += `<span class="wn-mcal">${escapeHtml(arg.split('').map(c => MATHCAL_MAP[c] || c).join(''))}</span>`;
          } else if (cmd === 'mathbb') {
            const [arg, p1] = parseGroup(expr, i); i = p1;
            out += `<span class="wn-mbb">${escapeHtml(arg.split('').map(c => MATHBB_MAP[c] || c).join(''))}</span>`;
          } else if (cmd === 'mathfrak') {
            const [arg, p1] = parseGroup(expr, i); i = p1;
            out += `<span class="wn-mfrak">${escapeHtml(arg.split('').map(c => MATHFRAK_MAP[c] || c).join(''))}</span>`;
          } else if (cmd === 'mathbf' || cmd === 'boldsymbol' || cmd === 'bm' || cmd === 'bf' || cmd === 'bfseries' || cmd === 'textbf') {
            const [arg, p1] = parseGroup(expr, i); i = p1;
            out += `<span class="wn-mbf">${convert(arg, depth + 1)}</span>`;
          } else if (cmd === 'rm') {
            const [arg, p1] = parseGroup(expr, i); i = p1;
            out += `<span class="wn-mtext">${convert(arg, depth + 1)}</span>`;
          } else if (cmd === 'cal') {
            const [arg, p1] = parseGroup(expr, i); i = p1;
            out += `<span class="wn-mcal">${escapeHtml(arg.split('').map(c => MATHCAL_MAP[c] || c).join(''))}</span>`;
          } else if (cmd === 'it' || cmd === 'mathit') {
            const [arg, p1] = parseGroup(expr, i); i = p1;
            out += `<i>${convert(arg, depth + 1)}</i>`;
          } else if (cmd === 'tt') {
            const [arg, p1] = parseGroup(expr, i); i = p1;
            out += `<span class="wn-mtt">${escapeHtml(arg)}</span>`;
          } else if (cmd === 'substack') {
            const [arg, p1] = parseGroup(expr, i); i = p1;
            const rows = splitTopLevelLatex(arg.trim(), '\\\\').map(r => r.trim()).filter(Boolean);
            out += `<span class="wn-mstack-wrap wn-msubstack">${rows.map(r => `<span class="wn-mstack-sub">${convert(r, depth + 1)}</span>`).join('')}</span>`;
          } else if (cmd === 'bmod') {
            out += `<span class="wn-mop">mod</span>`;
          } else if (cmd === 'pmod') {
            const [arg, p1] = parseGroup(expr, i); i = p1;
            out += `\u2009(<span class="wn-mop">mod</span> ${convert(arg, depth + 1)})`;
          } else if (cmd === 'underbrace' || cmd === 'overbrace') {
            const isUnder = cmd === 'underbrace';
            const [body, p1] = parseGroup(expr, i); i = p1;
            let label = '';
            let j = i;
            while (j < expr.length && expr[j] === ' ') j++;
            if ((isUnder && expr[j] === '_') || (!isUnder && expr[j] === '^')) {
              const [lbl, p2] = parseGroup(expr, j + 1);
              label = lbl;
              i = p2;
            }
            const braceSvg = isUnder
              ? `<svg class="wn-mbrace-svg" viewBox="0 0 100 14" preserveAspectRatio="none"><path d="M1,1 Q1,7 10,7 L44,7 Q50,7 50,13 Q50,7 56,7 L90,7 Q99,7 99,1" fill="none" stroke="currentColor" stroke-width="1.35" vector-effect="non-scaling-stroke"/></svg>`
              : `<svg class="wn-mbrace-svg" viewBox="0 0 100 14" preserveAspectRatio="none"><path d="M1,13 Q1,7 10,7 L44,7 Q50,7 50,1 Q50,7 56,7 L90,7 Q99,7 99,13" fill="none" stroke="currentColor" stroke-width="1.35" vector-effect="non-scaling-stroke"/></svg>`;
            const labelHtml = label ? `<span class="wn-mbrace-label">${convert(label, depth + 1)}</span>` : '';
            out += isUnder
              ? `<span class="wn-mbrace-wrap"><span class="wn-mbrace-body">${convert(body, depth + 1)}</span>${braceSvg}${labelHtml}</span>`
              : `<span class="wn-mbrace-wrap">${labelHtml}${braceSvg}<span class="wn-mbrace-body">${convert(body, depth + 1)}</span></span>`;
          } else if (cmd === 'underset' || cmd === 'overset') {
            const [script, p1] = parseGroup(expr, i);
            const [body, p2] = parseGroup(expr, p1);
            i = p2;
            out += cmd === 'underset'
              ? `<span class="wn-mstack-wrap"><span class="wn-mstack-body">${convert(body, depth + 1)}</span><span class="wn-mstack-sub">${convert(script, depth + 1)}</span></span>`
              : `<span class="wn-mstack-wrap"><span class="wn-mstack-sub">${convert(script, depth + 1)}</span><span class="wn-mstack-body">${convert(body, depth + 1)}</span></span>`;
          } else if (cmd === 'underline' || cmd === 'overline') {
            const [arg, p1] = parseGroup(expr, i); i = p1;
            out += `<span class="wn-m${cmd}">${convert(arg, depth + 1)}</span>`;
          } else if (cmd === 'texttt') {
            const [arg, p1] = parseGroup(expr, i); i = p1;
            out += `<span class="wn-mtt">${escapeHtml(arg)}</span>`;
          } else if (cmd === 'operatorname') {
            let j = i;
            while (j < expr.length && expr[j] === ' ') j++;
            if (expr[j] === '*') j++;
            const [arg, p1] = parseGroup(expr, j); i = p1;
            const opText = arg.replace(/\\,|\\;|\\:|\\ /g, '\u2009').replace(/\\quad/g, ' ');
            out += `<span class="wn-mop">${escapeHtml(opText)}</span>`;
          } else if (cmd === 'text' || cmd === 'mathrm' || cmd === 'textsf') {
            const [arg, p1] = parseGroup(expr, i); i = p1;
            out += `<span class="wn-mtext">${escapeHtml(arg)}</span>`;
          } else if (cmd === 'mathsf' || cmd === 'mathop' || cmd === 'mathrel' || cmd === 'mathbin' || cmd === 'mathord' || cmd === 'mathopen' || cmd === 'mathclose' || cmd === 'mathpunct') {
            const [arg, p1] = parseGroup(expr, i); i = p1;
            out += (cmd === 'mathsf') ? `<span class="wn-mtext">${convert(arg, depth + 1)}</span>` : convert(arg, depth + 1);
          } else if (cmd === 'hat' || cmd === 'widehat' || cmd === 'bar' || cmd === 'tilde' || cmd === 'widetilde' || cmd === 'vec' || cmd === 'overrightarrow' || cmd === 'dot' || cmd === 'ddot') {
            const [arg, p1] = parseGroup(expr, i); i = p1;
            const acc = (cmd === 'hat' || cmd === 'widehat') ? '\u0302' : cmd === 'bar' ? '\u0304' : (cmd === 'tilde' || cmd === 'widetilde') ? '\u0303' : cmd === 'dot' ? '\u0307' : cmd === 'ddot' ? '\u0308' : '\u20D7';
            const trimmedArg = arg.trim();
            const symMatch = trimmedArg.match(/^\\([a-zA-Z]+)$/);
            const symGlyph = symMatch && LATEX_SYMBOLS[symMatch[1]] !== undefined && LATEX_SYMBOLS[symMatch[1]].length === 1
              ? LATEX_SYMBOLS[symMatch[1]]
              : '';
            if (/^[a-zA-Z]$/.test(trimmedArg)) {
              out += `<i>${trimmedArg}${acc}</i>`;
            } else if (symGlyph) {
              out += `<span class="wn-msym">${escapeHtml(symGlyph)}${acc}</span>`;
            } else if (cmd === 'bar') {
              out += `<span class="wn-moverline">${convert(arg, depth + 1)}</span>`;
            } else {
              const overMark = (cmd === 'hat' || cmd === 'widehat') ? 'ˆ' : (cmd === 'tilde' || cmd === 'widetilde') ? '˜' : cmd === 'dot' ? '˙' : cmd === 'ddot' ? '¨' : '→';
              out += `<span class="wn-maccent" style="display:inline-flex;flex-direction:column;align-items:center;line-height:1;vertical-align:baseline"><span class="wn-maccent-mark" style="font-size:0.65em;line-height:0.6;margin-bottom:-0.12em">${overMark}</span><span class="wn-maccent-body" style="line-height:1.1">${convert(arg, depth + 1)}</span></span>`;
            }
          } else if (MATH_OPS.has(cmd)) {
            out += `<span class="wn-mop">${cmd}</span>`;
          } else if (LATEX_SYMBOLS[cmd] !== undefined) {
            const sym = LATEX_SYMBOLS[cmd];
            const cls = SPACED_SYMS.has(sym) ? 'wn-mrel' : 'wn-msym';
            out += `<span class="${cls}">${escapeHtml(sym)}</span>`;
          } else {
            out += `<span class="wn-mtext">${escapeHtml(cmd)}</span>`;
          }
          prevNonSpace = cmd;
        } else if (ch === '(') {
          let depthParen = 1, j = i + 1;
          while (j < expr.length && depthParen > 0) {
            if (expr[j] === '(') depthParen++;
            else if (expr[j] === ')') depthParen--;
            j++;
          }
          if (depthParen === 0) {
            const inner = expr.slice(i + 1, j - 1);
            if (/\\(d|t)?frac\b/.test(inner)) {
              out += `<span class="wn-mparen-tall"><span class="wn-mp-l"></span><span class="wn-mp-body">${convert(inner, depth + 1)}</span><span class="wn-mp-r"></span></span>`;
              i = j;
              prevNonSpace = ')';
              continue;
            }
          }
          out += '('; i++; prevNonSpace = '(';
        } else if (ch === '^' || ch === '_') {
          const isSup = ch === '^';
          const [arg1, p1] = parseGroup(expr, i + 1);
          let j = p1;
          while (j < expr.length && expr[j] === ' ') j++;
          const nextCh = expr[j];
          if ((isSup && nextCh === '_') || (!isSup && nextCh === '^')) {
            const [arg2, p2] = parseGroup(expr, j + 1);
            i = p2;
            const supArg = isSup ? arg1 : arg2;
            const subArg = isSup ? arg2 : arg1;
            out += `<span class="wn-msubsup"><sup>${convert(supArg, depth + 1)}</sup><sub>${convert(subArg, depth + 1)}</sub></span>`;
          } else {
            i = p1;
            out += isSup ? `<sup>${convert(arg1, depth + 1)}</sup>` : `<sub>${convert(arg1, depth + 1)}</sub>`;
          }
          prevNonSpace = '}';
        } else if (ch === '{') {
          let k = i + 1;
          while (k < expr.length && expr[k] === ' ') k++;
          const fontM = expr[k] === '\\'
            ? parseGroup(expr, i)[0].trim().match(/^\\(bf|bfseries|rm|it|tt|cal)(?![a-zA-Z])\s*([\s\S]*)$/)
            : null;
          if (fontM) {
            const [, p1] = parseGroup(expr, i);
            i = p1;
            const sw = fontM[1];
            const rest = fontM[2] || '';
            if (sw === 'bf' || sw === 'bfseries') out += `<span class="wn-mbf">${convert(rest, depth + 1)}</span>`;
            else if (sw === 'rm') out += `<span class="wn-mtext">${convert(rest, depth + 1)}</span>`;
            else if (sw === 'it') out += `<i>${convert(rest, depth + 1)}</i>`;
            else if (sw === 'tt') out += `<span class="wn-mtt">${escapeHtml(rest)}</span>`;
            else if (sw === 'cal') out += `<span class="wn-mcal">${escapeHtml(rest.split('').map(c => MATHCAL_MAP[c] || c).join(''))}</span>`;
            prevNonSpace = '}';
          } else {
            i++;
          }
        } else if (ch === '}') {
          i++;
        } else if (ch === '=' || ch === '+') {
          out += `<span class="wn-mrel">${ch}</span>`; i++; prevNonSpace = ch;
        } else if (ch === '-' || ch === '−') {
          const isUnary = !prevNonSpace || ['(', '[', '{', '=', '+', '-', ',', '&', 'times'].includes(prevNonSpace);
          out += isUnary ? '−' : `<span class="wn-mrel">−</span>`;
          i++; prevNonSpace = '-';
        } else if (/[a-zA-Z]/.test(ch)) {
          const fnMatch = expr.slice(i).match(/^(argmax|argmin|softmax|arctan|arcsin|arccos|sinh|cosh|tanh|cos|sin|tan|log|ln|exp|max|min|lim|det)(?=[^a-zA-Z]|$)/);
          if (fnMatch) {
            out += `<span class="wn-mop">${fnMatch[1]}</span>`;
            i += fnMatch[1].length;
            prevNonSpace = fnMatch[1];
          } else {
            out += `<i>${ch}</i>`; i++; prevNonSpace = ch;
          }
        } else if (/[0-9]/.test(ch)) {
          out += `<span class="wn-mnum-lit">${ch}</span>`; i++; prevNonSpace = ch;
        } else if (ch === ' ') {
          out += ' '; i++;
        } else {
          out += escapeHtml(ch); i++; prevNonSpace = ch;
        }
      }
      return out;
    }

    let inner = '';
    const hasTopLineBreak = splitTopLevelLatex(s, '\\\\').length > 1;
    if (displayMode && hasTopLineBreak && !/^\\begin\{/.test(s)) {
      inner = renderMultiLineRows(s, 0);
    } else {
      inner = convert(s, 0);
    }

    if (displayMode) {
      if (eqnTag) {
        const tagLabel = eqnTag.startsWith('(') ? eqnTag : `(${eqnTag})`;
        const isMulti = inner.startsWith('<span class="wn-meqn-grid"') || inner.startsWith('<span class="wn-meqn-row"');
        const wrappedInner = isMulti ? inner : `<span class="wn-meqn-line">${inner}</span>`;
        return `<span class="wn-math-block"><span class="wn-meqn-wrap"><span class="wn-meqn-main">${wrappedInner}</span><span class="wn-meqn-tag">${escapeHtml(tagLabel)}</span></span></span>`;
      }
      return `<span class="wn-math-block">${inner}</span>`;
    }
    return `<span class="wn-math-inline">${inner}</span>`;
  }

  // ── Rich Markdown -> HTML Renderer (for Dashboard Viewer Modal) ──────────────
  const INLINE_TOKEN_RE = /(\$\$[^$\n]+\$\$|\$[^$\n]+\$|!\[[^\]]*\]\([^)\s]+\)|\[[^\]\n]+\]\(https?:\/\/[^)\s]+\)|\*\*(?:[^*$`\n]+|\$(?:(?!\*\*)[^$\n])+\$|`(?:(?!\*\*)[^`\n])+`|\$(?!(?:(?!\*\*)[^$\n])+\$)|`(?!(?:(?!\*\*)[^`\n])+`))+\*\*|~~[^~\n]+~~|==[^=\n]+==|`[^`\n]+`|%%[^%\n]+%%|\*[^*\n]+\*)/g;

  function renderInlineInnerHtml(inner) {
    if (!inner) return '';
    const nestedRe = /(\$[^$\n]+\$|`[^`\n]+`|\[[^\]\n]+\]\(https?:\/\/[^)\s]+\))/g;
    let out = '';
    let last = 0;
    let m;
    while ((m = nestedRe.exec(inner)) !== null) {
      if (m.index > last) out += escapeHtml(inner.slice(last, m.index));
      const tok = m[0];
      if (tok.startsWith('$') && tok.endsWith('$')) {
        out += renderLatexToHtml(normalizeBareLatexSymbols(tok.slice(1, -1)), false);
      } else if (tok.startsWith('`') && tok.endsWith('`')) {
        out += `<code>${escapeHtml(tok.slice(1, -1))}</code>`;
      } else {
        const lm = tok.match(/^\[([^\]\n]+)\]\((https?:\/\/[^)\s]+)\)$/);
        out += (lm && SAFE_LINK_HREF_RE.test(lm[2]))
          ? `<a class="wn-link" href="${escapeHtml(lm[2])}" target="_blank" rel="noopener noreferrer">${escapeHtml(lm[1])}</a>`
          : escapeHtml(tok);
      }
      last = nestedRe.lastIndex;
    }
    if (last < inner.length) out += escapeHtml(inner.slice(last));
    return out;
  }

  function wnRenderText(key, fallback) {
    if (typeof globalThis.__WN_T === 'function') return globalThis.__WN_T(key);
    if (typeof globalThis.WNCore?.t === 'function') return globalThis.WNCore.t('zh-CN', key);
    return fallback;
  }

  function renderInlineTokenHtml(raw) {
    if (raw.startsWith('$$') && raw.endsWith('$$')) return renderLatexToHtml(raw.slice(2, -2), true);
    if (raw.startsWith('$') && raw.endsWith('$')) return renderLatexToHtml(raw.slice(1, -1), false);
    if (raw.startsWith('**') && raw.endsWith('**')) return `<strong>${renderInlineInnerHtml(raw.slice(2, -2))}</strong>`;
    if (raw.startsWith('~~') && raw.endsWith('~~')) return `<del>${renderInlineInnerHtml(raw.slice(2, -2))}</del>`;
    if (raw.startsWith('==') && raw.endsWith('==')) return `<mark class="wn-mark">${renderInlineInnerHtml(raw.slice(2, -2))}</mark>`;
    if (raw.startsWith('`') && raw.endsWith('`')) return `<code>${escapeHtml(raw.slice(1, -1))}</code>`;
    if (raw.startsWith('%%') && raw.endsWith('%%')) return `<span class="wn-comment-pill" title="${escapeHtml(wnRenderText('render.commentTooltip', '注释'))}">%%</span>`;
    if (raw.startsWith('*') && raw.endsWith('*')) return `<em>${renderInlineInnerHtml(raw.slice(1, -1))}</em>`;
    if (raw.startsWith('![')) {
      const m = raw.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
      if (m) {
        if (!SAFE_IMG_SRC_RE.test(m[2])) return escapeHtml(raw);
        let alt = m[1] || 'image';
        let widthAttr = '';
        const wm = alt.match(/^(.*)\|(\d+)$/);
        if (wm) {
          alt = wm[1] || 'image';
          widthAttr = ` style="max-width:min(100%, ${Number(wm[2])}px)"`;
        }
        return renderRichImgTag(m[2], alt, widthAttr);
      }
    }
    if (raw.startsWith('[')) {
      const m = raw.match(/^\[([^\]\n]+)\]\((https?:\/\/[^)\s]+)\)$/);
      if (m && SAFE_LINK_HREF_RE.test(m[2])) {
        const label = m[1].trim();
        const isTs = /^(?:(\d{1,2}):)?(\d{1,2}):(\d{2})$/.test(label);
        const cls = isTs ? 'wn-link wn-ts-link' : 'wn-link';
        return `<a class="${cls}" href="${escapeHtml(m[2])}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a>`;
      }
    }
    return escapeHtml(raw);
  }

  function renderInlineMarkdownToHtml(text) {
    if (!text) return '';
    const re = new RegExp(INLINE_TOKEN_RE.source, 'g');
    let out = '';
    let last = 0;
    let m;
    while ((m = re.exec(text)) !== null) {
      if (m.index > last) out += escapeHtml(text.slice(last, m.index));
      out += renderInlineTokenHtml(m[0]);
      last = re.lastIndex;
    }
    if (last < text.length) out += escapeHtml(text.slice(last));
    return out;
  }

  function isTableSepLine(line) {
    const core = globalThis.WNCore;
    if (core && typeof core.isTableSeparatorLine === 'function') {
      return core.isTableSeparatorLine(line);
    }
    const t = (line || '').trim().replace(/｜/g, '|').replace(/[–—]/g, '--');
    if (!t || !t.includes('-')) return false;
    if (/^\|\s*:?-{2,}:?\s*\|$/.test(t)) return true;
    return /^\|?(?:\s*:?-+:?\s*\|)+\s*:?-+:?\s*\|?$/.test(t);
  }

  function splitTableRow(line) {
    const core = globalThis.WNCore;
    if (core && typeof core.splitTableRow === 'function') {
      return core.splitTableRow(line);
    }
    let s = (line || '').trim();
    if (s.startsWith('|')) s = s.slice(1);
    if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1);
    const cells = [];
    let cur = '', inCode = false, mathDelimLen = 0;
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (ch === '\\' && i + 1 < s.length) {
        if (s[i + 1] === '|' && !inCode && !mathDelimLen) { cur += '|'; i++; continue; }
        cur += ch + s[i + 1]; i++; continue;
      }
      if (ch === '`' && !mathDelimLen) { inCode = !inCode; cur += ch; continue; }
      if (ch === '$' && !inCode) {
        const isDbl = s[i + 1] === '$';
        if (mathDelimLen === 0) { mathDelimLen = isDbl ? 2 : 1; cur += isDbl ? '$$' : '$'; if (isDbl) i++; continue; }
        if (mathDelimLen === 2 && isDbl) { mathDelimLen = 0; cur += '$$'; i++; continue; }
        if (mathDelimLen === 1 && !isDbl) { mathDelimLen = 0; cur += '$'; continue; }
      }
      if (ch === '|' && !inCode && !mathDelimLen) { cells.push(cur.trim()); cur = ''; }
      else cur += ch;
    }
    cells.push(cur.trim());
    return cells;
  }

  function parseTableAlign(sepCell) {
    const core = globalThis.WNCore;
    if (core && typeof core.parseTableAlign === 'function') {
      return core.parseTableAlign(sepCell);
    }
    const s = (sepCell || '').trim();
    const left = s.startsWith(':');
    const right = s.endsWith(':');
    if (left && right) return 'center';
    if (right) return 'right';
    return 'left';
  }

  function renderTableCellHtml(md) {
    const clean = String(md ?? '').trim();
    if (!clean) return '';
    return clean.split(/<br\s*\/?>/i).map(p => renderInlineMarkdownToHtml(p)).join('<br>');
  }

  function parseImgRow(trimmedLine) {
    const s = (trimmedLine || '').trim();
    if (!s || !s.includes('![')) return null;
    const re = /(?:(\[((?:\d{1,2}:)?\d{1,2}:\d{2})\]\((https?:\/\/[^)\s]+)\))\s+)?!\[([^\]]*)\]\(((?:https?:\/\/|data:image\/|blob:|wn-asset:\/\/)[^)\s]+)\)/g;
    const items = [];
    let lastIdx = 0, m;
    while ((m = re.exec(s)) !== null) {
      const gap = s.slice(lastIdx, m.index);
      if (gap && !/^\s*$/.test(gap)) return null;
      let rawAlt = m[4] || 'image';
      let widthPx = '';
      const wm = rawAlt.match(/^(.*)\|(\d+)$/);
      if (wm) { rawAlt = wm[1] || 'image'; widthPx = wm[2]; }
      items.push({ tsLabel: m[2] || '', tsUrl: m[3] || '', alt: rawAlt, widthPx, src: m[5] });
      lastIdx = re.lastIndex;
    }
    if (!items.length || !/^\s*$/.test(s.slice(lastIdx))) return null;
    return items;
  }

  function renderMarkdownToRichHtml(md) {
    const src = String(md ?? '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    if (!src.trim()) return `<p class="wn-rich-empty">${escapeHtml(wnRenderText('render.emptyNote', '空白笔记'))}</p>`;
    const lines = src.split('\n');
    const parts = [];

    for (let i = 0; i < lines.length; i++) {
      const cur = lines[i];
      const trimmed = cur.trim();

      // Fenced code blocks (CommonMark: 3+ backticks or tildes, C++/C#/dot langs)
      const fenceM = cur.match(/^[ \t]{0,3}(`{3,}|~{3,})([^\r\n]*)$/);
      if (fenceM && (fenceM[1][0] !== '`' || !fenceM[2].includes('`'))) {
        const fenceChar = fenceM[1][0];
        const fenceLen = fenceM[1].length;
        const closeRe = new RegExp(`^[ \\t]{0,3}${fenceChar}{${fenceLen},}[ \\t]*$`);
        const langRaw = fenceM[2].trim().split(/\s+/)[0] || '';
        const langAttr = /^[a-zA-Z0-9_+#.-]+$/.test(langRaw) ? ` class="language-${escapeHtml(langRaw)}"` : '';
        const buf = [];
        let j = i + 1;
        while (j < lines.length && !closeRe.test(lines[j])) {
          buf.push(lines[j]);
          j++;
        }
        i = j;
        const codeText = buf.join('\n');
        parts.push(`<pre class="wn-rich-pre"><code${langAttr}>${escapeHtml(codeText)}</code></pre>`);
        continue;
      }

      // GFM Table
      if (cur.includes('|') && i + 1 < lines.length && isTableSepLine(lines[i + 1])) {
        const headers = splitTableRow(cur);
        const aligns = splitTableRow(lines[i + 1]).map(parseTableAlign);
        const rows = [];
        let j = i + 2;
        while (j < lines.length) {
          const rl = lines[j];
          if (!rl.trim() || !rl.includes('|') || isTableSepLine(rl)) break;
          rows.push(splitTableRow(rl));
          j++;
        }
        const colCount = Math.max(1, headers.length, aligns.length, ...rows.map(r => r.length));
        const ths = Array.from({ length: colCount }, (_, c) => `<th style="text-align:${aligns[c] || 'left'}">${renderTableCellHtml(headers[c] || '')}</th>`).join('');
        const trs = rows.map(r => `<tr>${Array.from({ length: colCount }, (_, c) => `<td style="text-align:${aligns[c] || 'left'}">${renderTableCellHtml(r[c] || '')}</td>`).join('')}</tr>`).join('');
        parts.push(`<div class="wn-rich-tbl-wrap"><table class="wn-rich-tbl"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table></div>`);
        i = j - 1;
        continue;
      }

      // Paired timestamp + image row
      const tsOnly = trimmed.match(/^\[((?:\d{1,2}:)?\d{1,2}:\d{2})\]\((https?:\/\/[^)\s]+)\)$/);
      if (tsOnly && i + 1 < lines.length) {
        const nextItems = parseImgRow(lines[i + 1].trim());
        if (nextItems && nextItems.length === 1 && !nextItems[0].tsLabel) {
          nextItems[0].tsLabel = tsOnly[1];
          nextItems[0].tsUrl = tsOnly[2];
          i++;
          const it = nextItems[0];
          const wStyle = it.widthPx ? ` style="max-width:min(100%, ${Number(it.widthPx)}px)"` : '';
          parts.push(`<div class="wn-rich-img-row"><div class="wn-rich-img-item"><a class="wn-link wn-ts-link" href="${escapeHtml(it.tsUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(it.tsLabel)}</a>${renderRichImgTag(it.src, it.alt, wStyle)}</div></div>`);
          continue;
        }
      }

      // Standalone / side-by-side image row
      const imgItems = parseImgRow(trimmed);
      if (imgItems) {
        const itemsHtml = imgItems.map(it => {
          const tsHtml = (it.tsLabel && it.tsUrl)
            ? `<a class="wn-link wn-ts-link" href="${escapeHtml(it.tsUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(it.tsLabel)}</a>`
            : '';
          const wStyle = it.widthPx ? ` style="max-width:min(100%, ${Number(it.widthPx)}px)"` : '';
          return `<div class="wn-rich-img-item">${tsHtml}${renderRichImgTag(it.src, it.alt, wStyle)}</div>`;
        }).join('');
        parts.push(`<div class="wn-rich-img-row${imgItems.length > 1 ? ' is-multi' : ''}">${itemsHtml}</div>`);
        continue;
      }

      if (!trimmed) {
        parts.push('<div class="wn-rich-spacer"></div>');
        continue;
      }
      if (trimmed === '---') {
        parts.push('<hr class="wn-rich-hr">');
        continue;
      }

      const todoM = cur.match(/^(\s*)-\s+\[([ xX])\]\s*(.*)$/);
      if (todoM) {
        const checked = todoM[2].toLowerCase() === 'x';
        parts.push(`<div class="wn-rich-todo${checked ? ' is-checked' : ''}"><input type="checkbox" disabled ${checked ? 'checked' : ''}><span>${renderInlineMarkdownToHtml(todoM[3])}</span></div>`);
        continue;
      }

      const hm = cur.match(/^(#{1,6})\s+(.*)$/);
      if (hm) {
        const lvl = hm[1].length;
        parts.push(`<h${lvl} class="wn-rich-h wn-rich-h${lvl}">${renderInlineMarkdownToHtml(hm[2])}</h${lvl}>`);
        continue;
      }

      const capM = cur.match(/^<small>([\s\S]*)<\/small>$/i);
      if (capM) {
        parts.push(`<div class="wn-rich-caption">${renderInlineMarkdownToHtml(capM[1])}</div>`);
        continue;
      }

      const qm = cur.match(/^>\s?(.*)$/);
      if (qm) {
        parts.push(`<blockquote class="wn-rich-quote">${renderInlineMarkdownToHtml(qm[1])}</blockquote>`);
        continue;
      }

      const um = cur.match(/^(\s*)-\s+(.*)$/);
      if (um) {
        const indent = Math.min(3, Math.floor(um[1].replace(/\t/g, '  ').length / 2));
        parts.push(`<div class="wn-rich-li" style="--indent:${indent}"><span class="wn-rich-bullet">•</span><span>${renderInlineMarkdownToHtml(um[2])}</span></div>`);
        continue;
      }

      const om = cur.match(/^(\s*)(\d+)\.\s+(.*)$/);
      if (om) {
        const indent = Math.min(3, Math.floor(om[1].replace(/\t/g, '  ').length / 2));
        parts.push(`<div class="wn-rich-li" style="--indent:${indent}"><span class="wn-rich-olnum">${escapeHtml(om[2])}.</span><span>${renderInlineMarkdownToHtml(om[3])}</span></div>`);
        continue;
      }

      if (trimmed.startsWith('$$') && trimmed.endsWith('$$') && trimmed.length > 4) {
        parts.push(`<div class="wn-rich-mathblk">${renderLatexToHtml(trimmed.slice(2, -2), true)}</div>`);
        continue;
      }

      if (trimmed.startsWith('$$')) {
        const afterOpen = trimmed.slice(2);
        const buf = [];
        if (afterOpen.trim()) buf.push(afterOpen);
        let j = i + 1;
        let closed = false;
        while (j < lines.length) {
          const lt = lines[j].trim();
          if (lt === '$$') {
            closed = true;
            break;
          }
          if (lt.endsWith('$$') && !isEscaped(lt, lt.length - 2)) {
            const beforeClose = lt.slice(0, -2);
            if (beforeClose.trim()) buf.push(beforeClose);
            closed = true;
            break;
          }
          buf.push(lines[j]);
          j++;
        }
        if (closed) {
          i = j;
          parts.push(`<div class="wn-rich-mathblk">${renderLatexToHtml(buf.join('\n'), true)}</div>`);
          continue;
        }
      }

      parts.push(`<p class="wn-rich-p">${renderInlineMarkdownToHtml(cur)}</p>`);
    }

    return parts.join('');
  }

  const api = {
    MATH_OPS,
    normalizeBareLatexSymbols,
    splitTopLevelLatex,
    renderLatexToHtml,
    renderInlineMarkdownToHtml,
    renderMarkdownToRichHtml,
  };

  if (typeof window !== 'undefined') window.WNRender = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
