import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MATH_SYMBOL_UNICODE_TO_TEX,
  mathmlToLatex,
  extractMathJaxOrAltTex,
} from '../../src/content/formula/mathml-extractor.js';

// Lightweight pure-Node DOM stub with simple selector matching (zero external deps).
function makeText(text) {
  return { nodeType: 3, textContent: text, childNodes: [], children: [] };
}

function makeEl(tag, attrs = {}, children = [], extra = {}) {
  const normAttrs = {};
  for (const [k, v] of Object.entries(attrs)) normAttrs[k.toLowerCase()] = String(v);
  const childNodes = children.map((c) => (typeof c === 'string' ? makeText(c) : c));
  const elChildren = childNodes.filter((c) => c.nodeType === 1);
  const node = {
    nodeType: 1,
    localName: tag.toLowerCase(),
    tagName: tag.toUpperCase(),
    className: normAttrs.class || '',
    attributes: normAttrs,
    childNodes,
    children: elChildren,
    nextElementSibling: extra.nextElementSibling || null,
    get textContent() {
      return this.childNodes.map((c) => c.textContent).join('');
    },
    hasAttribute(name) {
      return Object.prototype.hasOwnProperty.call(this.attributes, name.toLowerCase());
    },
    getAttribute(name) {
      const k = name.toLowerCase();
      return Object.prototype.hasOwnProperty.call(this.attributes, k) ? this.attributes[k] : null;
    },
    querySelector(selector) {
      const parts = selector.split(',').map((s) => s.trim());
      const matches = (el, sel) => {
        const attrPrefix = sel.match(/^([a-z0-9-]+)\[([a-z0-9-]+)\^="([^"]+)"\]$/i);
        if (attrPrefix) {
          return el.localName === attrPrefix[1].toLowerCase() &&
            (el.getAttribute(attrPrefix[2]) || '').toLowerCase().startsWith(attrPrefix[3].toLowerCase());
        }
        const attrHas = sel.match(/^([a-z0-9-]+)\[([a-z0-9-]+)\]$/i);
        if (attrHas) {
          return el.localName === attrHas[1].toLowerCase() && el.hasAttribute(attrHas[2]);
        }
        return el.localName === sel.toLowerCase();
      };
      const dfs = (cur) => {
        for (const ch of cur.children) {
          if (parts.some((p) => matches(ch, p))) return ch;
          const found = dfs(ch);
          if (found) return found;
        }
        return null;
      };
      return dfs(this);
    },
  };
  return node;
}

const el = makeEl;
const mrow = (...c) => el('mrow', {}, c);
const mi = (t, attrs = {}) => el('mi', attrs, [t]);
const mn = (t, attrs = {}) => el('mn', attrs, [t]);
const mo = (t, attrs = {}) => el('mo', attrs, [t]);
const mtd = (...c) => el('mtd', {}, c);
const mtr = (...c) => el('mtr', {}, c);
const mtable = (...c) => el('mtable', {}, c);

test('MATH_SYMBOL_UNICODE_TO_TEX includes all required new math symbols', () => {
  const expected = {
    '⌈': '\\lceil', '⌉': '\\rceil', '⌊': '\\lfloor', '⌋': '\\rfloor',
    '∭': '\\iiint', '⊨': '\\models', '⊢': '\\vdash', '⊣': '\\dashv',
    '≻': '\\succ', '≺': '\\prec', '⪰': '\\succeq', '⪯': '\\preceq',
    '≫': '\\gg', '≪': '\\ll', '≍': '\\asymp', '⋈': '\\bowtie', '∝': '\\propto',
    'ℏ': '\\hbar', 'ℜ': '\\Re', 'ℑ': '\\Im', '℘': '\\wp', 'ℵ': '\\aleph',
  };
  for (const [ch, tex] of Object.entries(expected)) {
    assert.equal(MATH_SYMBOL_UNICODE_TO_TEX[ch], tex, `Expected ${ch} -> ${tex}`);
  }
  // Existing entries preserved
  assert.equal(MATH_SYMBOL_UNICODE_TO_TEX['∑'], '\\sum');
  assert.equal(MATH_SYMBOL_UNICODE_TO_TEX['ℝ'], '\\mathbb{R}');
  assert.equal(MATH_SYMBOL_UNICODE_TO_TEX['α'], '\\alpha');
  assert.equal(MATH_SYMBOL_UNICODE_TO_TEX['Ω'], '\\Omega');
});

test('mathmlToLatex converts { + mtable into cases (no close, empty close, dot close)', () => {
  const tbl = mtable(
    mtr(mtd(mn('1')), mtd(el('mtext', {}, ['if ']), mi('x'), mo('>'), mn('0'))),
    mtr(mtd(mo('-'), mn('1')), mtd(el('mtext', {}, ['if ']), mi('x'), mo('≤'), mn('0'))),
  );
  const expected = '\\begin{cases}1 & \\text{if }x>0 \\\\ -1 & \\text{if }x\\le 0\\end{cases}';

  // Variant 1: no closing delimiter
  assert.equal(mathmlToLatex(mrow(mo('{'), tbl)), expected);
  // Variant 2: empty closing <mo></mo>
  assert.equal(mathmlToLatex(mrow(mo('{'), tbl, mo(''))), expected);
  // Variant 3: dot closing <mo>.</mo>
  assert.equal(mathmlToLatex(mrow(mo('{'), tbl, mo('.'))), expected);
  // Variant 4: prefix expression f(x) = { <mtable>
  assert.equal(
    mathmlToLatex(mrow(mi('f'), mo('('), mi('x'), mo(')'), mo('='), mo('{'), tbl)),
    `f(x)=${expected}`,
  );
  // Variant 5: mfenced with open="{" close=""
  assert.equal(mathmlToLatex(el('mfenced', { open: '{', close: '' }, [tbl])), expected);
});

test('mathmlToLatex converts bracketed mrow and mfenced matrices (b/p/v/V/Bmatrix)', () => {
  const tbl = mtable(
    mtr(mtd(mi('a')), mtd(mi('b'))),
    mtr(mtd(mi('c')), mtd(mi('d'))),
  );
  const cases = [
    ['[', ']', 'bmatrix'],
    ['(', ')', 'pmatrix'],
    ['|', '|', 'vmatrix'],
    ['‖', '‖', 'Vmatrix'],
    ['∥', '∥', 'Vmatrix'],
    ['{', '}', 'Bmatrix'],
  ];
  for (const [open, close, env] of cases) {
    const expected = `\\begin{${env}}a & b \\\\ c & d\\end{${env}}`;
    assert.equal(mathmlToLatex(mrow(mo(open), tbl, mo(close))), expected, `mrow ${env}`);
    assert.equal(mathmlToLatex(el('mfenced', { open, close }, [tbl])), expected, `mfenced ${env}`);
  }
});

test('mathmlToLatex handles mtable with mlabeledtr equation tags and alignment', () => {
  const singleLabeled = mtable(
    el('mlabeledtr', {}, [
      mtd(el('mtext', {}, ['(1)'])),
      mtd(mi('E'), mo('='), mi('m'), el('msup', {}, [mi('c'), mn('2')])),
    ]),
  );
  assert.equal(mathmlToLatex(singleLabeled), 'E=mc^{2} \\tag{1}');

  const multiCol = mtable(
    mtr(mtd(mi('a')), mtd(mo('='), mn('1'))),
    el('mlabeledtr', {}, [
      mtd(el('mtext', {}, ['(2.1)'])),
      mtd(mi('b')),
      mtd(mo('='), mn('2')),
    ]),
  );
  assert.equal(mathmlToLatex(multiCol), '\\begin{aligned}a & =1 \\\\ b & =2\\end{aligned} \\tag{2.1}');

  const singleCol = mtable(mtr(mtd(mi('x'))), mtr(mtd(mi('y'))));
  assert.equal(mathmlToLatex(singleCol), '\\begin{aligned}x \\\\ y\\end{aligned}');
});

test('mathmlToLatex handles mfrac, msqrt, mroot, msub, msup, msubsup, and binom', () => {
  assert.equal(mathmlToLatex(el('mfrac', {}, [mi('a'), mi('b')])), '\\frac{a}{b}');
  assert.equal(mathmlToLatex(el('mfrac', { linethickness: '0' }, [mi('n'), mi('k')])), '\\binom{n}{k}');
  assert.equal(mathmlToLatex(el('msqrt', {}, [mi('x'), mo('+'), mn('1')])), '\\sqrt{x+1}');
  assert.equal(mathmlToLatex(el('mroot', {}, [mi('x'), mn('3')])), '\\sqrt[3]{x}');
  assert.equal(mathmlToLatex(el('msub', {}, [mi('x'), mi('i')])), 'x_{i}');
  assert.equal(mathmlToLatex(el('msup', {}, [mi('x'), mn('2')])), 'x^{2}');
  assert.equal(mathmlToLatex(el('msubsup', {}, [mi('x'), mi('i'), mn('2')])), 'x_{i}^{2}');
});

test('mathmlToLatex handles menclose notations (cancel, boxed, overline, underline)', () => {
  assert.equal(mathmlToLatex(el('menclose', { notation: 'updiagonalstrike' }, [mi('x')])), '\\cancel{x}');
  assert.equal(mathmlToLatex(el('menclose', { notation: 'downdiagonalstrike' }, [mi('y')])), '\\cancel{y}');
  assert.equal(mathmlToLatex(el('menclose', { notation: 'horizontalstrike' }, [mn('5')])), '\\cancel{5}');
  assert.equal(mathmlToLatex(el('menclose', { notation: 'actuarial' }, [mi('n')])), '\\cancel{n}');
  assert.equal(mathmlToLatex(el('menclose', { notation: 'box' }, [mi('E'), mo('='), mi('m'), el('msup', {}, [mi('c'), mn('2')])])), '\\boxed{E=mc^{2}}');
  assert.equal(mathmlToLatex(el('menclose', { notation: 'top' }, [mi('A'), mi('B')])), '\\overline{AB}');
  assert.equal(mathmlToLatex(el('menclose', { notation: 'bottom' }, [mi('x')])), '\\underline{x}');
  assert.equal(mathmlToLatex(el('menclose', { notation: 'box updiagonalstrike' }, [mi('z')])), '\\boxed{\\cancel{z}}');
});

test('mathmlToLatex handles mmultiscripts with post-scripts, mprescripts, and <none/>', () => {
  // Isotope: {}_{6}^{14}C
  const isotope = el('mmultiscripts', {}, [
    mi('C'),
    el('mprescripts'),
    mn('6'),
    mn('14'),
  ]);
  assert.equal(mathmlToLatex(isotope), '{}_{6}^{14}C');

  // Tensor with <none/> slots: {}_{c}R_{b}^{a}
  const tensor = el('mmultiscripts', {}, [
    mi('R'),
    mi('b'),
    mi('a'),
    el('mprescripts'),
    mi('c'),
    el('none'),
  ]);
  assert.equal(mathmlToLatex(tensor), '{}_{c}R_{b}^{a}');

  // Post-script only with <none/> for subscript
  const postSupOnly = el('mmultiscripts', {}, [mi('T'), el('none'), mi('j')]);
  assert.equal(mathmlToLatex(postSupOnly), 'T^{j}');
});

test('mathmlToLatex handles mover, munder, and munderover accents and limits', () => {
  assert.equal(mathmlToLatex(el('mover', {}, [mi('x'), mo('^')])), '\\hat{x}');
  assert.equal(mathmlToLatex(el('mover', {}, [mi('x'), mo('¯')])), '\\bar{x}');
  assert.equal(mathmlToLatex(el('mover', {}, [mrow(mi('A'), mi('B')), mo('‾')])), '\\overline{AB}');
  assert.equal(mathmlToLatex(el('mover', {}, [mi('x'), mo('~')])), '\\tilde{x}');
  assert.equal(mathmlToLatex(el('mover', {}, [mi('v'), mo('→')])), '\\vec{v}');
  assert.equal(mathmlToLatex(el('mover', {}, [mi('x'), mo('˙')])), '\\dot{x}');
  assert.equal(mathmlToLatex(el('mover', {}, [mi('x'), mo('¨')])), '\\ddot{x}');
  assert.equal(mathmlToLatex(el('mover', {}, [mrow(mi('a'), mo('+'), mi('b')), mo('⏞')])), '\\overbrace{a+b}');
  assert.equal(mathmlToLatex(el('munder', {}, [mrow(mi('a'), mo('+'), mi('b')), mo('⏟')])), '\\underbrace{a+b}');
  assert.equal(mathmlToLatex(el('munder', {}, [mi('x'), mo('_')])), '\\underline{x}');
  assert.equal(
    mathmlToLatex(el('munderover', {}, [mo('∑'), mrow(mi('i'), mo('='), mn('1')), mi('n')])),
    '\\sum_{i=1}^{n}',
  );
  assert.equal(
    mathmlToLatex(el('munder', {}, [mo('lim'), mrow(mi('x'), mo('→'), mn('0'))])),
    'lim_{x\\to 0}',
  );
});

test('mathmlToLatex handles mstyle, mpadded, mphantom, mspace, and semantics', () => {
  assert.equal(
    mathmlToLatex(el('mrow', {}, [mi('a'), el('mspace', { width: '1em' }), el('mphantom', {}, [mi('z')]), el('mpadded', {}, [mi('b')])])),
    'a b',
  );
  assert.equal(mathmlToLatex(el('mstyle', { mathvariant: 'bold' }, [mi('x')])), '\\mathbf{x}');

  // semantics with application/x-tex prefers annotation
  const semWithTex = el('semantics', {}, [
    el('mfrac', {}, [mi('a'), mi('b')]),
    el('annotation', { encoding: 'application/x-tex' }, ['\\dfrac{a}{b}']),
  ]);
  assert.equal(mathmlToLatex(semWithTex), '\\dfrac{a}{b}');

  // semantics without TeX annotation falls back to first presentation child
  const semWithoutTex = el('semantics', {}, [
    el('msup', {}, [mi('x'), mn('3')]),
    el('annotation-xml', { encoding: 'MathML-Content' }, [mi('ignored')]),
  ]);
  assert.equal(mathmlToLatex(semWithoutTex), 'x^{3}');
});

test('mathmlToLatex decodes Unicode Mathematical Alphanumeric symbols and mathvariant', () => {
  // Bold Greek uppercase (0x1D6AA = Γ, 0x1D6C0 = Ω) and lowercase (0x1D6C2 = α, 0x1D6DA = ω)
  assert.equal(mathmlToLatex(mi('\u{1D6AA}')), '\\mathbf{\\Gamma}');
  assert.equal(mathmlToLatex(mi('\u{1D6C0}')), '\\mathbf{\\Omega}');
  assert.equal(mathmlToLatex(mi('\u{1D6C2}')), '\\boldsymbol{\\alpha}');
  assert.equal(mathmlToLatex(mi('\u{1D6DA}')), '\\boldsymbol{\\omega}');
  // Italic Greek (0x1D6FC = α)
  assert.equal(mathmlToLatex(mi('\u{1D6FC}')), '\\alpha');
  // Bold italic Latin (0x1D468 = A, 0x1D482 = a) and bold italic Greek (0x1D736 = α)
  assert.equal(mathmlToLatex(mi('\u{1D468}')), '\\boldsymbol{A}');
  assert.equal(mathmlToLatex(mi('\u{1D482}')), '\\boldsymbol{a}');
  assert.equal(mathmlToLatex(mi('\u{1D736}')), '\\boldsymbol{\\alpha}');
  // Bold Latin run collapses into single \mathbf{xy}
  assert.equal(mathmlToLatex(mi('\u{1D431}\u{1D432}')), '\\mathbf{xy}');
  // mathvariant attributes
  assert.equal(mathmlToLatex(mi('x', { mathvariant: 'bold' })), '\\mathbf{x}');
  assert.equal(mathmlToLatex(mi('x', { mathvariant: 'bold-italic' })), '\\boldsymbol{x}');
  assert.equal(mathmlToLatex(mi('α', { mathvariant: 'bold' })), '\\boldsymbol{\\alpha}');
  assert.equal(mathmlToLatex(mi('L', { mathvariant: 'script' })), '\\mathcal{L}');
  assert.equal(mathmlToLatex(mi('R', { mathvariant: 'double-struck' })), '\\mathbb{R}');
  assert.equal(mathmlToLatex(mi('g', { mathvariant: 'fraktur' })), '\\mathfrak{g}');
  assert.equal(mathmlToLatex(mi('T', { mathvariant: 'monospace' })), '\\mathtt{T}');
  assert.equal(mathmlToLatex(mi('M', { mathvariant: 'sans-serif' })), '\\mathsf{M}');
});

test('extractMathJaxOrAltTex handles MathJax v2 scripts, MathJax v3 assistive MathML, and Wikipedia img[alt]', () => {
  // MathJax v2 sibling script with mode=display
  const mj2Script = el('script', { type: 'math/tex; mode=display' }, ['E = mc^{2}']);
  const mj2Span = el('span', { class: 'MathJax' }, [], { nextElementSibling: mj2Script });
  assert.deepEqual(extractMathJaxOrAltTex(mj2Span), { tex: 'E = mc^{2}', block: true });

  // MathJax v2 child inline script
  const mj2Inline = el('span', {}, [el('script', { type: 'math/tex' }, ['a + b'])]);
  assert.deepEqual(extractMathJaxOrAltTex(mj2Inline), { tex: 'a + b', block: false });

  // MathJax v3 <mjx-container display="true"><mjx-assistive-mml><math>...</math></mjx-assistive-mml>
  const mj3 = el('mjx-container', { display: 'true' }, [
    el('mjx-assistive-mml', {}, [
      el('math', {}, [el('mfrac', {}, [mi('1'), mi('x')])]),
    ]),
  ]);
  assert.deepEqual(extractMathJaxOrAltTex(mj3), { tex: '\\frac{1}{x}', block: true });

  // Wikipedia <img alt="{\displaystyle ...}"> (single group and multi-group)
  const wikiImg = el('img', {
    class: 'mwe-math-fallback-image-display',
    alt: '{\\displaystyle \\int_0^\\infty e^{-x^2}\\,dx = \\frac{\\sqrt{\\pi}}{2}}',
  });
  assert.deepEqual(extractMathJaxOrAltTex(wikiImg), {
    tex: '\\int_0^\\infty e^{-x^2}\\,dx = \\frac{\\sqrt{\\pi}}{2}',
    block: true,
  });

  // Delimited alt TeX
  const delimImg = el('span', {}, [el('img', { alt: '$\\alpha + \\beta$' })]);
  assert.deepEqual(extractMathJaxOrAltTex(delimImg), { tex: '\\alpha + \\beta', block: false });

  // Multi-brace alt where outer braces do not wrap entire formula
  const multiBraceImg = el('img', { alt: '{\\displaystyle a} + {b}' });
  assert.deepEqual(extractMathJaxOrAltTex(multiBraceImg), { tex: '{\\displaystyle a} + {b}', block: false });

  // Null / non-element returns null
  assert.equal(extractMathJaxOrAltTex(null), null);
  assert.equal(extractMathJaxOrAltTex(makeText('plain')), null);
  assert.equal(extractMathJaxOrAltTex(el('img', { alt: '   ' })), null);
});

test('mathmlToLatex safely handles empty and malformed MathML nodes without throwing', () => {
  assert.equal(mathmlToLatex(null), '');
  assert.equal(mathmlToLatex(undefined), '');
  assert.equal(mathmlToLatex(el('mfrac')), '');
  assert.equal(mathmlToLatex(el('mfrac', {}, [mi('a')])), '\\frac{a}{}');
  assert.equal(mathmlToLatex(el('msqrt')), '');
  assert.equal(mathmlToLatex(el('mroot')), '');
  assert.equal(mathmlToLatex(el('mroot', {}, [mi('x')])), '\\sqrt{x}');
  assert.equal(mathmlToLatex(el('msub')), '');
  assert.equal(mathmlToLatex(el('msub', {}, [mi('x')])), 'x');
  assert.equal(mathmlToLatex(el('msup')), '');
  assert.equal(mathmlToLatex(el('msup', {}, [mi('x')])), 'x');
  assert.equal(mathmlToLatex(el('msubsup')), '');
  assert.equal(mathmlToLatex(el('msubsup', {}, [mi('x'), mn('1')])), 'x_{1}');
  assert.equal(mathmlToLatex(el('mtable')), '');
  assert.equal(mathmlToLatex(el('mmultiscripts')), '');
  assert.equal(mathmlToLatex(el('menclose', { notation: 'box' })), '');
  assert.equal(mathmlToLatex(el('semantics')), '');
  assert.equal(mathmlToLatex(el('mover', {}, [mi('x')])), 'x');
  assert.equal(mathmlToLatex(el('munder', {}, [mi('x')])), 'x');
  assert.equal(mathmlToLatex(el('munderover')), '');
});
