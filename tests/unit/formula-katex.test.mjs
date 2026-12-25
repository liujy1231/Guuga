import test from 'node:test';
import assert from 'node:assert/strict';
import {
  katexHtmlToLatex,
  wrapOrphanKatexBases,
} from '../../src/content/formula/katex-extractor.js';

// ── Lightweight pure-Node DOM stub (zero external deps) ──────────────────────

function createStubDocument() {
  const doc = {
    createTextNode(text) {
      return {
        nodeType: 3,
        textContent: String(text),
        parentNode: null,
        get parentElement() { return this.parentNode && this.parentNode.nodeType === 1 ? this.parentNode : null; },
        get nextSibling() { return getSibling(this, 1); },
        get previousSibling() { return getSibling(this, -1); },
      };
    },
    createComment(text) {
      return {
        nodeType: 8,
        textContent: String(text),
        parentNode: null,
        get nextSibling() { return getSibling(this, 1); },
        get previousSibling() { return getSibling(this, -1); },
      };
    },
    createElement(tag) {
      const attrs = new Map();
      const childNodes = [];
      const classSet = new Set();

      const el = {
        nodeType: 1,
        tagName: tag.toUpperCase(),
        ownerDocument: doc,
        parentNode: null,
        childNodes,
        get parentElement() { return this.parentNode && this.parentNode.nodeType === 1 ? this.parentNode : null; },
        get children() { return childNodes.filter((n) => n.nodeType === 1); },
        get nextSibling() { return getSibling(this, 1); },
        get previousSibling() { return getSibling(this, -1); },
        get nextElementSibling() {
          let cur = getSibling(this, 1);
          while (cur && cur.nodeType !== 1) cur = getSibling(cur, 1);
          return cur || null;
        },
        get previousElementSibling() {
          let cur = getSibling(this, -1);
          while (cur && cur.nodeType !== 1) cur = getSibling(cur, -1);
          return cur || null;
        },
        get className() {
          return Array.from(classSet).join(' ');
        },
        set className(val) {
          classSet.clear();
          String(val || '').trim().split(/\s+/).filter(Boolean).forEach((c) => classSet.add(c));
          attrs.set('class', this.className);
        },
        classList: {
          contains: (c) => classSet.has(c),
          add: (...cs) => {
            cs.filter(Boolean).forEach((c) => classSet.add(c));
            attrs.set('class', Array.from(classSet).join(' '));
          },
          remove: (...cs) => {
            cs.forEach((c) => classSet.delete(c));
            attrs.set('class', Array.from(classSet).join(' '));
          },
        },
        getAttribute(name) {
          if (name === 'class') return classSet.size ? Array.from(classSet).join(' ') : (attrs.get('class') ?? null);
          return attrs.has(name) ? attrs.get(name) : null;
        },
        setAttribute(name, val) {
          if (name === 'class') { el.className = val; return; }
          attrs.set(name, String(val));
        },
        hasAttribute(name) {
          return attrs.has(name);
        },
        get textContent() {
          return childNodes.map((n) => (n.nodeType === 8 ? '' : n.textContent)).join('');
        },
        set textContent(val) {
          childNodes.length = 0;
          if (val !== '' && val !== null && val !== undefined) {
            el.appendChild(doc.createTextNode(String(val)));
          }
        },
        appendChild(child) {
          if (child.parentNode) {
            const idx = child.parentNode.childNodes.indexOf(child);
            if (idx !== -1) child.parentNode.childNodes.splice(idx, 1);
          }
          child.parentNode = el;
          childNodes.push(child);
          return child;
        },
        insertBefore(newChild, refChild) {
          if (!refChild) return el.appendChild(newChild);
          if (newChild.parentNode) {
            const oldIdx = newChild.parentNode.childNodes.indexOf(newChild);
            if (oldIdx !== -1) newChild.parentNode.childNodes.splice(oldIdx, 1);
          }
          const idx = childNodes.indexOf(refChild);
          newChild.parentNode = el;
          if (idx === -1) childNodes.push(newChild);
          else childNodes.splice(idx, 0, newChild);
          return newChild;
        },
        closest(selector) {
          let cur = el;
          while (cur && cur.nodeType === 1) {
            if (matchesSimpleSelector(cur, selector, null)) return cur;
            cur = cur.parentElement;
          }
          return null;
        },
        querySelectorAll(selector) {
          const selectors = selector.split(',').map((s) => s.trim()).filter(Boolean);
          const out = [];
          const seen = new Set();
          const walk = (node) => {
            for (const ch of node.children) {
              for (const sel of selectors) {
                if (!seen.has(ch) && matchesSelector(ch, sel, el)) {
                  seen.add(ch);
                  out.push(ch);
                }
              }
              walk(ch);
            }
          };
          walk(el);
          return out;
        },
        querySelector(selector) {
          return el.querySelectorAll(selector)[0] || null;
        },
      };
      return el;
    },
  };
  return doc;
}

function getSibling(node, delta) {
  const parent = node.parentNode;
  if (!parent) return null;
  const idx = parent.childNodes.indexOf(node);
  if (idx === -1) return null;
  return parent.childNodes[idx + delta] || null;
}

function matchesSimpleSelector(el, sel) {
  if (!el || el.nodeType !== 1) return false;
  const s = sel.trim();
  const tagMatch = s.match(/^[a-zA-Z][a-zA-Z0-9-]*/);
  if (tagMatch && el.tagName !== tagMatch[0].toUpperCase()) return false;
  const classMatches = s.match(/\.[a-zA-Z0-9_-]+/g) || [];
  for (const cm of classMatches) {
    if (!el.classList.contains(cm.slice(1))) return false;
  }
  return true;
}

function matchesSelector(el, sel, scopeEl) {
  if (sel.startsWith(':scope > ')) {
    if (el.parentNode !== scopeEl) return false;
    return matchesSimpleSelector(el, sel.slice(':scope > '.length));
  }
  return matchesSimpleSelector(el, sel);
}

const doc = createStubDocument();

function h(tag, attrs = {}, ...children) {
  const el = doc.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === 'class') el.className = v;
    else if (v !== null && v !== undefined) el.setAttribute(k, v);
  }
  for (const c of children.flat()) {
    if (c === null || c === undefined || c === false) continue;
    el.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c);
  }
  return el;
}

function vlist(rows, isT2 = false) {
  const vl = h('span', { class: 'vlist' }, ...rows.map(([top, ...content]) =>
    h('span', { style: `top:${top}em;` }, h('span', { class: 'pstrut' }), ...content)));
  return h('span', { class: isT2 ? 'vlist-t vlist-t2' : 'vlist-t' },
    h('span', { class: 'vlist-r' }, vl));
}

function katex(...bases) {
  return h('span', { class: 'katex' },
    h('span', { class: 'katex-html' },
      ...bases.map((b) => (b.classList?.contains('base') ? b : h('span', { class: 'base' }, b)))));
}

function mfrac(num, den) {
  return h('span', { class: 'mfrac' }, vlist([
    [-2.314, h('span', { class: 'mord' }, den)],
    [-3.23, h('span', { class: 'frac-line' })],
    [-3.94, h('span', { class: 'mord' }, num)],
  ], true));
}

function msupsub({ sup = null, sub = null }) {
  const rows = [];
  if (sup !== null) rows.push([-3.6, h('span', { class: 'mord' }, sup)]);
  if (sub !== null) rows.push([-2.55, h('span', { class: 'mord' }, sub)]);
  return h('span', { class: 'msupsub' }, vlist(rows, sub !== null));
}

function mtable(cols) {
  const parts = [];
  cols.forEach((rows, idx) => {
    if (idx > 0) parts.push(h('span', { class: 'arraycolsep' }));
    parts.push(h('span', { class: 'col-align-c' }, vlist(rows)));
  });
  return h('span', { class: 'mtable' }, ...parts);
}

// ── Tests ────────────────────────────────────────────────────────────────────

test('nested fractions extract accurately without .vlist cross-scoping', () => {
  const outer = katex(mfrac(mfrac('a', 'b'), 'c'));
  assert.equal(katexHtmlToLatex(outer), '\\frac{\\frac{a}{b}}{c}');

  const rightNested = katex(mfrac('a', mfrac('b', 'c')));
  assert.equal(katexHtmlToLatex(rightNested), '\\frac{a}{\\frac{b}{c}}');
});

test('msupsub handles sup-only, sub-only (vlist-t2), both, and fraction inside sup without .vlist-t confusion', () => {
  assert.equal(katexHtmlToLatex(katex(h('span', { class: 'mord' }, 'x', msupsub({ sup: '2' })))), 'x^{2}');
  assert.equal(katexHtmlToLatex(katex(h('span', { class: 'mord' }, 'x', msupsub({ sub: 'i' })))), 'x_{i}');
  assert.equal(katexHtmlToLatex(katex(h('span', { class: 'mord' }, 'x', msupsub({ sub: 'i', sup: '2' })))), 'x_{i}^{2}');

  // Inner fraction uses vlist-t2, outer msupsub uses plain vlist-t (superscript only!)
  const supFrac = katex(h('span', { class: 'mord' }, 'e', msupsub({ sup: mfrac('a', 'b') })));
  assert.equal(katexHtmlToLatex(supFrac), 'e^{\\frac{a}{b}}');
});

test('matrices support pmatrix, bmatrix, vmatrix, Vmatrix, and Bmatrix', () => {
  const tbl = () => mtable([
    [[-1.8, 'a'], [-0.6, 'c']],
    [[-1.8, 'b'], [-0.6, 'd']],
  ]);
  const wrap = (open, close) => katex(
    h('span', { class: 'mopen' }, open),
    tbl(),
    h('span', { class: 'mclose' }, close),
  );
  assert.equal(katexHtmlToLatex(wrap('(', ')')), '\\begin{pmatrix}a & b \\\\ c & d\\end{pmatrix}');
  assert.equal(katexHtmlToLatex(wrap('[', ']')), '\\begin{bmatrix}a & b \\\\ c & d\\end{bmatrix}');
  assert.equal(katexHtmlToLatex(wrap('|', '|')), '\\begin{vmatrix}a & b \\\\ c & d\\end{vmatrix}');
  assert.equal(katexHtmlToLatex(wrap('‖', '‖')), '\\begin{Vmatrix}a & b \\\\ c & d\\end{Vmatrix}');
  assert.equal(katexHtmlToLatex(wrap('{', '}')), '\\begin{Bmatrix}a & b \\\\ c & d\\end{Bmatrix}');
});

test('cases handles left brace + mtable with nulldelimiter mclose, bare nulldelimiter, or absent close', () => {
  const mkCasesTbl = () => mtable([
    [[-1.8, h('span', { class: 'mord' }, 'x')], [-0.6, h('span', { class: 'mord' }, '-x')]],
    [[-1.8, h('span', { class: 'mord' }, 'x>0')], [-0.6, h('span', { class: 'mord' }, 'x≤0')]],
  ]);
  const expected = '\\begin{cases}x & x>0 \\\\ -x & x\\le 0\\end{cases}';

  const withMcloseNull = katex(
    h('span', { class: 'mopen' }, '{'),
    mkCasesTbl(),
    h('span', { class: 'mclose nulldelimiter' }),
  );
  assert.equal(katexHtmlToLatex(withMcloseNull), expected);

  const withBareNull = katex(
    h('span', { class: 'mopen' }, '{'),
    mkCasesTbl(),
    h('span', { class: 'nulldelimiter' }),
  );
  assert.equal(katexHtmlToLatex(withBareNull), expected);

  const withNoClose = katex(
    h('span', { class: 'mopen' }, '⎧'),
    mkCasesTbl(),
  );
  assert.equal(katexHtmlToLatex(withNoClose), expected);

  // Standard KaTeX .minner wrapper containing mopen + mtable + mclose.nulldelimiter + trailing token
  const withTrailing = katex(
    h('span', { class: 'minner' },
      h('span', { class: 'mopen' }, '{'),
      mkCasesTbl()),
    h('span', { class: 'mbin' }, '+'),
    h('span', { class: 'mord' }, '1'),
  );
  assert.equal(katexHtmlToLatex(withTrailing), `${expected}+1`);
});

test('mtable column scoping ignores inner fraction .vlist when extracting matrix cells', () => {
  const mat = katex(
    h('span', { class: 'mopen' }, '['),
    mtable([
      [[-1.8, mfrac('1', '2')], [-0.6, '0']],
      [[-1.8, '0'], [-0.6, mfrac('3', '4')]],
    ]),
    h('span', { class: 'mclose' }, ']'),
  );
  assert.equal(katexHtmlToLatex(mat), '\\begin{bmatrix}\\frac{1}{2} & 0 \\\\ 0 & \\frac{3}{4}\\end{bmatrix}');
});

test('sqrt[3]{x+1} excludes .root from radicand body (no duplicate index)', () => {
  const cubeRootVlist = katex(
    h('span', { class: 'mord sqrt' },
      h('span', { class: 'root' }, vlist([[-3.0, h('span', { class: 'mord' }, '3')]])),
      vlist([
        [-2.0, h('span', { class: 'svg-align' }, h('span', { class: 'hide-tail' }, h('svg')))],
        [-1.0, h('span', { class: 'mord' }, 'x+1')],
      ])),
  );
  assert.equal(katexHtmlToLatex(cubeRootVlist), '\\sqrt[3]{x+1}');

  const cubeRootFallback = katex(
    h('span', { class: 'mord sqrt' },
      h('span', { class: 'root' }, '3'),
      h('span', { class: 'mord' }, 'x+1')),
  );
  assert.equal(katexHtmlToLatex(cubeRootFallback), '\\sqrt[3]{x+1}');

  const plainSqrt = katex(
    h('span', { class: 'mord sqrt' },
      vlist([[-1.0, h('span', { class: 'mord' }, 'x')]])),
  );
  assert.equal(katexHtmlToLatex(plainSqrt), '\\sqrt{x}');
});

test('op-limits extracts sum, prod, int, lim, and argmax accurately', () => {
  const ops = new Set(['lim', 'argmax', 'sin']);
  const sumEl = katex(
    h('span', { class: 'mop op-limits' }, vlist([
      [-3.0, h('span', { class: 'mord' }, 'n')],
      [-2.0, h('span', { class: 'op-symbol' }, '∑')],
      [-1.0, h('span', { class: 'mord' }, 'i=1')],
    ])),
    h('span', { class: 'mord' }, 'x'),
  );
  assert.equal(katexHtmlToLatex(sumEl, ops), '\\sum_{i=1}^{n}x');

  const subOnlyLim = katex(
    h('span', { class: 'mop op-limits' }, vlist([
      [-2.0, h('span', { class: 'mop' }, 'lim')],
      [-1.0, h('span', { class: 'mord' }, 'x→0')],
    ])),
  );
  assert.equal(katexHtmlToLatex(subOnlyLim, ops), '\\lim_{x\\to 0}');

  const supOnlyInt = katex(
    h('span', { class: 'mop op-limits' }, vlist([
      [-3.0, h('span', { class: 'mord' }, 'b')],
      [-2.0, h('span', { class: 'op-symbol' }, '∫')],
    ])),
  );
  assert.equal(katexHtmlToLatex(supOnlyInt, ops), '\\int^{b}');

  const argmaxEl = katex(
    h('span', { class: 'mop op-limits' }, vlist([
      [-2.0, h('span', { class: 'mop' }, 'argmax')],
      [-1.0, h('span', { class: 'mord' }, 'θ')],
    ])),
  );
  assert.equal(katexHtmlToLatex(argmaxEl, ops), '\\argmax_{\\theta}');

  const customOp = katex(h('span', { class: 'mop' }, 'softmax'));
  assert.equal(katexHtmlToLatex(customOp, ops), '\\operatorname{softmax}');
});

test('accents handle hat, bar, tilde, vec, dot, ddot even when base holds nested fraction', () => {
  const mkAccent = (sym, base) => katex(
    h('span', { class: 'accent' }, vlist([
      [-3.0, h('span', { class: 'accent-body' }, sym)],
      [-2.0, h('span', { class: 'mord' }, base)],
    ])),
  );
  assert.equal(katexHtmlToLatex(mkAccent('^', 'x')), '\\hat{x}');
  assert.equal(katexHtmlToLatex(mkAccent('¯', 'y')), '\\bar{y}');
  assert.equal(katexHtmlToLatex(mkAccent('~', 'z')), '\\tilde{z}');
  assert.equal(katexHtmlToLatex(mkAccent('→', 'v')), '\\vec{v}');
  assert.equal(katexHtmlToLatex(mkAccent('˙', 'q')), '\\dot{q}');
  assert.equal(katexHtmlToLatex(mkAccent('¨', 'q')), '\\ddot{q}');
  assert.equal(katexHtmlToLatex(mkAccent('^', mfrac('a', 'b'))), '\\hat{\\frac{a}{b}}');
});

test('visual classes cover overline, underline, overbrace, underbrace, cancel, boxed, and font commands', () => {
  assert.equal(katexHtmlToLatex(katex(h('span', { class: 'overline' }, vlist([
    [-2.5, h('span', { class: 'overline-line' })],
    [-2.0, h('span', { class: 'mord' }, 'x+y')],
  ])))), '\\overline{x+y}');

  assert.equal(katexHtmlToLatex(katex(h('span', { class: 'underline' }, vlist([
    [-2.0, h('span', { class: 'mord' }, 'a')],
    [-1.5, h('span', { class: 'underline-line' })],
  ])))), '\\underline{a}');

  assert.equal(katexHtmlToLatex(katex(h('span', { class: 'overbrace' }, vlist([
    [-3.2, h('span', { class: 'mord' }, 'n')],
    [-2.6, h('span', { class: 'brace-center' }, h('svg'))],
    [-2.0, h('span', { class: 'mord' }, 'a+b')],
  ])))), '\\overbrace{a+b}^{n}');

  assert.equal(katexHtmlToLatex(katex(h('span', { class: 'underbrace' }, vlist([
    [-2.0, h('span', { class: 'mord' }, 'x+y')],
    [-1.5, h('span', { class: 'brace-center' }, h('svg'))],
    [-1.0, h('span', { class: 'mord' }, 'k')],
  ])))), '\\underbrace{x+y}_{k}');

  assert.equal(katexHtmlToLatex(katex(h('span', { class: 'cancel' }, 'x'))), '\\cancel{x}');

  // Nested boxpad > fbox must not double-wrap \boxed{\boxed{...}}
  assert.equal(katexHtmlToLatex(katex(
    h('span', { class: 'boxpad' }, h('span', { class: 'fbox' }, 'E=mc')),
  )), '\\boxed{E=mc}');
  assert.equal(katexHtmlToLatex(katex(h('span', { class: 'fbox' }, 'x'))), '\\boxed{x}');

  assert.equal(katexHtmlToLatex(katex(h('span', { class: 'mathcal' }, 'L'))), '\\mathcal{L}');
  assert.equal(katexHtmlToLatex(katex(h('span', { class: 'mathbb' }, 'R'))), '\\mathbb{R}');
  assert.equal(katexHtmlToLatex(katex(h('span', { class: 'mathbf' }, 'W'))), '\\mathbf{W}');
  assert.equal(katexHtmlToLatex(katex(h('span', { class: 'textbf' }, 'b'))), '\\mathbf{b}');
  assert.equal(katexHtmlToLatex(katex(h('span', { class: 'boldsymbol' }, 'θ'))), '\\boldsymbol{\\theta}');
  assert.equal(katexHtmlToLatex(katex(h('span', { class: 'mathit' }, 'f'))), '\\mathit{f}');
  assert.equal(katexHtmlToLatex(katex(h('span', { class: 'textit' }, 'g'))), '\\mathit{g}');
  assert.equal(katexHtmlToLatex(katex(h('span', { class: 'mathfrak' }, 'g'))), '\\mathfrak{g}');
  assert.equal(katexHtmlToLatex(katex(h('span', { class: 'mathsf' }, 'T'))), '\\mathsf{T}');
  assert.equal(katexHtmlToLatex(katex(h('span', { class: 'mathtt' }, 'id'))), '\\mathtt{id}');
  assert.equal(katexHtmlToLatex(katex(h('span', { class: 'mathrm' }, 'sin'))), '\\text{sin}');
  assert.equal(katexHtmlToLatex(katex(h('span', { class: 'text' }, 'if x > 0'))), '\\text{if x > 0}');
  assert.equal(katexHtmlToLatex(katex(h('span', { class: 'textrm' }, 'otherwise'))), '\\text{otherwise}');
});

test('rlap handles \\neq, \\notin, and mspace emits space', () => {
  const mkRel = (inner) => katex(
    h('span', { class: 'mord' }, 'x'),
    h('span', { class: 'mrel' }, h('span', { class: 'rlap' }, inner)),
    h('span', { class: 'mord' }, 'y'),
  );
  assert.equal(katexHtmlToLatex(mkRel('≠')), 'x\\neq y');
  assert.equal(katexHtmlToLatex(mkRel('/=')), 'x\\neq y');
  assert.equal(katexHtmlToLatex(mkRel('∉')), 'x\\notin y');
  assert.equal(katexHtmlToLatex(mkRel('/∈')), 'x\\notin y');

  const spaced = katex(
    h('span', { class: 'mord' }, 'a'),
    h('span', { class: 'mspace' }),
    h('span', { class: 'mord' }, 'b'),
  );
  assert.equal(katexHtmlToLatex(spaced), 'a b');
});

test('Unicode math symbols & alphanumerics convert cleanly without external global dependency', () => {
  const el = katex(h('span', { class: 'mord' }, 'α+β−γ∈ℝ 𝐱'));
  const out = katexHtmlToLatex(el);
  assert.equal(out, '\\alpha+\\beta-\\gamma\\in\\mathbb{R} \\mathbf{x}');
});

test('wrapOrphanKatexBases wraps inline orphan formula without promoting to display', () => {
  const p = h('p', {},
    'Given ',
    h('span', { class: 'base' }, h('span', { class: 'mord' }, 'x')),
    h('span', { class: 'base' }, h('span', { class: 'mrel' }, '='), h('span', { class: 'mord' }, '1')),
    ' we proceed.',
  );
  wrapOrphanKatexBases(p);
  const wrappers = p.querySelectorAll('.katex');
  assert.equal(wrappers.length, 1);
  assert.equal(wrappers[0].classList.contains('katex-display'), false);
  assert.equal(katexHtmlToLatex(wrappers[0]), 'x=1');
  assert.equal(p.textContent, 'Given x=1 we proceed.');
});

test('wrapOrphanKatexBases promotes full-block orphan formula to katex-display, but not inside LI or inline SPAN', () => {
  const pBlock = h('p', {},
    h('span', { class: 'base' }, h('span', { class: 'mord' }, 'E')),
    ' ',
    h('span', { class: 'base' }, h('span', { class: 'mrel' }, '='), h('span', { class: 'mord' }, 'mc')),
  );
  wrapOrphanKatexBases(pBlock);
  const blockW = pBlock.querySelectorAll('.katex');
  assert.equal(blockW.length, 1);
  assert.equal(blockW[0].classList.contains('katex-display'), true);
  assert.equal(katexHtmlToLatex(blockW[0]), 'E=mc');

  const li = h('li', {}, h('span', { class: 'base' }, h('span', { class: 'mord' }, 'a')));
  wrapOrphanKatexBases(li);
  assert.equal(li.querySelector('.katex').classList.contains('katex-display'), false);

  const inlineSpan = h('span', {}, h('span', { class: 'base' }, h('span', { class: 'mord' }, 'b')));
  wrapOrphanKatexBases(inlineSpan);
  assert.equal(inlineSpan.querySelector('.katex').classList.contains('katex-display'), false);
});

test('wrapOrphanKatexBases separates multiple inline orphan formulas divided by prose text', () => {
  const p = h('p', {},
    'Let ',
    h('span', { class: 'base' }, h('span', { class: 'mord' }, 'x')),
    ' and ',
    h('span', { class: 'base' }, h('span', { class: 'mord' }, 'y')),
    h('span', { class: 'base' }, h('span', { class: 'mrel' }, '='), h('span', { class: 'mord' }, '2')),
    '.',
  );
  wrapOrphanKatexBases(p);
  const wrappers = p.querySelectorAll('.katex');
  assert.equal(wrappers.length, 2);
  assert.equal(katexHtmlToLatex(wrappers[0]), 'x');
  assert.equal(katexHtmlToLatex(wrappers[1]), 'y=2');
  assert.equal(p.textContent, 'Let x and y=2.');
});

test('safe handling of null, empty, non-katex, svg/script/style, non-Set mathOps, and bare mtable', () => {
  assert.equal(katexHtmlToLatex(null), '');
  assert.equal(katexHtmlToLatex(h('div', {}, 'plain')), '');

  const noisy = katex(
    h('svg', {}, 'NOISE'),
    h('style', {}, '.a{}'),
    h('script', {}, '1+1'),
    h('span', { class: 'mord' }, 'z'),
  );
  assert.equal(katexHtmlToLatex(noisy, {}), 'z');

  const multiAligned = katex(mtable([
    [[-1.8, 'a'], [-0.6, 'c']],
    [[-1.8, 'b'], [-0.6, 'd']],
  ]));
  assert.equal(katexHtmlToLatex(multiAligned), '\\begin{aligned}a & b \\\\ c & d\\end{aligned}');

  const singleRow = katex(mtable([
    [[-1.0, 'a']],
    [[-1.0, 'b']],
  ]));
  assert.equal(katexHtmlToLatex(singleRow), 'a & b');
});
