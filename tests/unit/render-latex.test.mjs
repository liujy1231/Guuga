import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const code = fs.readFileSync('assets/wn-render.js', 'utf8');
const sandbox = { window: {}, globalThis: {}, console };
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.runInNewContext(code, sandbox);

const WNRender = sandbox.WNRender;

function hasUnescapedHtmlInjection(html) {
  return /<script\b/i.test(html)
    || /<svg\b[^>]*\s+onload\s*=/i.test(html)
    || /<img\b[^>]*\s+onerror\s*=/i.test(html)
    || /<img\b[^>]*\bsrc\s*=\s*"\s*(?:javascript:|vbscript:|data:text\/html)/i.test(html)
    || /<a\b[^>]*\bhref\s*=\s*"\s*(?:javascript:|vbscript:|data:text\/html)/i.test(html);
}

// ── 1. \sqrt[n]{x} Optional Root Index ──────────────────────────────────────
test('sqrt renders optional root index [n] across variants', () => {
  const cube = WNRender.renderLatexToHtml('\\sqrt[3]{x+1}', false);
  assert.match(cube, /<sup class="wn-mroot-idx"><span class="wn-mnum-lit">3<\/span><\/sup>√<span class="wn-msqrt-body"><i>x<\/i><span class="wn-mrel">\+<\/span><span class="wn-mnum-lit">1<\/span><\/span>/);

  const greek = WNRender.renderLatexToHtml('\\sqrt[n]{alpha}', false);
  assert.match(greek, /<sup class="wn-mroot-idx"><i>n<\/i><\/sup>√<span class="wn-msqrt-body"><span class="wn-msym">α<\/span><\/span>/);

  const nested = WNRender.renderLatexToHtml('\\sqrt[\\frac{1}{2}]{\\sqrt[3]{x}}', true);
  assert.equal((nested.match(/wn-mroot-idx/g) || []).length, 2);
  assert.ok(nested.includes('wn-mfrac'));

  const nestedBracket = WNRender.renderLatexToHtml('\\sqrt[a[i]]{x}', false);
  assert.match(nestedBracket, /<sup class="wn-mroot-idx"><i>a<\/i>\[<i>i<\/i>\]<\/sup>√<span class="wn-msqrt-body"><i>x<\/i><\/span>/);
});

test('sqrt without optional index omits wn-mroot-idx and handles unclosed [', () => {
  const plain = WNRender.renderLatexToHtml('\\sqrt{x^2+1}', false);
  assert.ok(!plain.includes('wn-mroot-idx'));
  assert.ok(plain.includes('wn-msqrt-body'));

  const emptyIdx = WNRender.renderLatexToHtml('\\sqrt[]{x}', false);
  assert.ok(!emptyIdx.includes('wn-mroot-idx'));
  assert.ok(emptyIdx.includes('wn-msqrt-body'));

  assert.doesNotThrow(() => WNRender.renderLatexToHtml('\\sqrt[3{x}', false));
});

// ── 2. Matrix Environments ──────────────────────────────────────────────────
test('matrix environments render appropriate delimiters including Bmatrix and Vmatrix', () => {
  const pmat = WNRender.renderLatexToHtml('\\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\end{pmatrix}', true);
  assert.ok(pmat.includes('wn-mparen-l') && pmat.includes('wn-mparen-r'));
  assert.ok(pmat.includes('grid-template-columns:repeat(2,auto)'));

  const bmat = WNRender.renderLatexToHtml('\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}', true);
  assert.ok(bmat.includes('wn-mbracket-l') && bmat.includes('wn-mbracket-r'));

  const vmat = WNRender.renderLatexToHtml('\\begin{vmatrix} a & b \\\\ c & d \\end{vmatrix}', true);
  assert.ok(vmat.includes('wn-mvbar-l') && vmat.includes('wn-mvbar-r'));
  assert.ok(!vmat.includes('wn-mvbar-double-l'));

  const Vmat = WNRender.renderLatexToHtml('\\begin{Vmatrix} a & b \\\\ c & d \\end{Vmatrix}', true);
  assert.ok(Vmat.includes('wn-mvbar-double-l') && Vmat.includes('wn-mvbar-double-r'));

  const Bmat = WNRender.renderLatexToHtml('\\begin{Bmatrix} x & y \\\\ z & w \\end{Bmatrix}', true);
  assert.ok(Bmat.includes('{') && Bmat.includes('}'), `Bmatrix should render curly braces, got: ${Bmat}`);
  assert.ok(Bmat.includes('wn-mbrace-l') && Bmat.includes('wn-mbrace-r'));
  assert.equal((Bmat.match(/class="wn-mcell"/g) || []).length, 4);
});

test('array handles colspec and optional position; nested matrices & escaped & preserve structure', () => {
  const arr = WNRender.renderLatexToHtml('\\begin{array}[t]{cc} 1 & 2 \\\\ 3 & 4 \\end{array}', true);
  assert.ok(arr.includes('grid-template-columns:repeat(2,auto)'));
  assert.equal((arr.match(/class="wn-mcell"/g) || []).length, 4);
  assert.ok(!arr.includes('<i>c</i><i>c</i>'));

  const nested = WNRender.renderLatexToHtml(
    '\\begin{pmatrix} \\begin{bmatrix} 1 & 2 \\\\ 3 & 4 \\end{bmatrix} & 5 \\\\ 6 & 7 \\end{pmatrix}',
    true
  );
  assert.equal((nested.match(/class="wn-mmatrix-wrap"/g) || []).length, 2);
  assert.ok(nested.includes('wn-mparen-l') && nested.includes('wn-mbracket-l'));

  const escapedAmp = WNRender.renderLatexToHtml('\\begin{pmatrix} a \\& b & c \\\\ d & e \\end{pmatrix}', true);
  assert.ok(escapedAmp.includes('grid-template-columns:repeat(2,auto)'));
  assert.ok(escapedAmp.includes('&amp;'));
});

// ── 3. Multi-line Environments ──────────────────────────────────────────────
test('multi-line environments (cases, aligned, split, equation, equation*, multline, multline*) align properly', () => {
  const cases = WNRender.renderLatexToHtml('\\begin{cases} x & x>0 \\\\ -x & x\\le 0 \\end{cases}', true);
  assert.ok(cases.includes('wn-mcases-brace'));
  assert.ok(cases.includes('wn-meqn-grid'));

  const aligned = WNRender.renderLatexToHtml('\\begin{aligned} a &= b + c \\\\ &= d \\end{aligned}', true);
  assert.ok(aligned.includes('wn-meqn-grid'));
  assert.ok(aligned.includes('wn-meqn-col-r') && aligned.includes('wn-meqn-col-l'));

  const split = WNRender.renderLatexToHtml('\\begin{split} f(x) &= x^2 + 2x + 1 \\\\ &= (x+1)^2 \\end{split}', true);
  assert.ok(split.includes('wn-meqn-grid'), `split should render aligned grid, got: ${split}`);
  assert.ok(!split.includes('&amp;'));

  const eq = WNRender.renderLatexToHtml('\\begin{equation} E = mc^2 \\tag{1} \\end{equation}', true);
  assert.ok(eq.includes('wn-meqn-row'));
  assert.ok(eq.includes('wn-meqn-tag') && eq.includes('(1)'));

  const eqStar = WNRender.renderLatexToHtml('\\begin{equation*} a &= b \\\\ c &= d \\end{equation*}', true);
  assert.ok(eqStar.includes('wn-meqn-grid'));
  assert.ok(!eqStar.includes('&amp;'));

  const mult = WNRender.renderLatexToHtml('\\begin{multline} a + b + c \\\\ + d + e \\end{multline}', true);
  assert.equal((mult.match(/class="wn-meqn-row"/g) || []).length, 2);

  const multStar = WNRender.renderLatexToHtml('\\begin{multline*} x_1 + x_2 \\\\ = y_1 + y_2 \\end{multline*}', true);
  assert.equal((multStar.match(/class="wn-meqn-row"/g) || []).length, 2);
});

// ── 4. Common Academic LaTeX Commands ───────────────────────────────────────
test('binom, tbinom, dbinom render tall parentheses without fraction bar', () => {
  for (const cmd of ['binom', 'tbinom', 'dbinom']) {
    const html = WNRender.renderLatexToHtml(`\\${cmd}{n}{k}`, true);
    assert.ok(html.includes('wn-mbinom'), `${cmd} should include wn-mbinom`);
    assert.ok(html.includes('wn-mp-l') && html.includes('wn-mp-r'), `${cmd} should include tall parens`);
    assert.ok(html.includes('border-bottom:none'), `${cmd} must not draw a fraction bar`);
  }
});

test('cancel, boxed, mathfrak, floor/ceil, bmod/pmod render cleanly', () => {
  assert.match(WNRender.renderLatexToHtml('\\cancel{x+1}', false), /wn-mcancel/);
  assert.match(WNRender.renderLatexToHtml('\\boxed{E=mc^2}', true), /wn-mboxed/);

  const frak = WNRender.renderLatexToHtml('\\mathfrak{g} + \\mathfrak{C} + \\mathfrak{H} + \\mathfrak{R} + \\mathfrak{Z}', false);
  assert.ok(frak.includes('wn-mfrak'));
  assert.ok(frak.includes('𝔤'));
  assert.ok(frak.includes('ℭ') && frak.includes('ℌ') && frak.includes('ℜ') && frak.includes('ℨ'));

  const fc = WNRender.renderLatexToHtml('\\lfloor x \\rfloor + \\lceil y \\rceil', false);
  assert.ok(fc.includes('⌊') && fc.includes('⌋') && fc.includes('⌈') && fc.includes('⌉'));

  const fcLeftRight = WNRender.renderLatexToHtml('\\left\\lfloor \\frac{x}{2} \\right\\rfloor + \\left\\lceil \\frac{y}{3} \\right\\rceil', true);
  assert.ok(fcLeftRight.includes('⌊') && fcLeftRight.includes('⌋') && fcLeftRight.includes('⌈') && fcLeftRight.includes('⌉'));

  const mod = WNRender.renderLatexToHtml('a \\bmod n \\equiv b \\pmod{n}', false);
  assert.equal((mod.match(/<span class="wn-mop">mod<\/span>/g) || []).length, 2);
  assert.ok(mod.includes('(') && mod.includes(')'));
});

test('academic symbols (iiint, hbar, Re, Im, aleph, order, turnstile) and substack render properly', () => {
  const syms = [
    ['\\iiint', '∭'],
    ['\\hbar', 'ℏ'],
    ['\\Re', 'ℜ'],
    ['\\Im', 'ℑ'],
    ['\\aleph', 'ℵ'],
    ['\\succ', '≻'],
    ['\\prec', '≺'],
    ['\\succeq', '⪰'],
    ['\\preceq', '⪯'],
    ['\\ll', '≪'],
    ['\\gg', '≫'],
    ['\\models', '⊨'],
    ['\\vdash', '⊢'],
  ];
  for (const [tex, expected] of syms) {
    const html = WNRender.renderLatexToHtml(tex, false);
    assert.ok(html.includes(expected), `Expected ${tex} to render ${expected}, got: ${html}`);
  }

  const sub = WNRender.renderLatexToHtml('\\sum_{\\substack{i=1 \\\\ i \\neq j}}^n', true);
  assert.ok(sub.includes('wn-msubstack'));
  assert.equal((sub.match(/class="wn-mstack-sub"/g) || []).length, 2);
});

// ── 5. Accents on Greek & Multi-char Arguments ──────────────────────────────
test('accents attach inside Greek spans and wrap multi-char or styled expressions', () => {
  const hatX = WNRender.renderLatexToHtml('\\hat{x}', false);
  assert.ok(hatX.includes('<i>x\u0302</i>'));

  const hatTheta = WNRender.renderLatexToHtml('\\hat{\\theta}', false);
  assert.ok(hatTheta.includes('<span class="wn-msym">θ\u0302</span>'), `Expected combining circumflex inside span, got: ${hatTheta}`);

  const barMu = WNRender.renderLatexToHtml('\\bar{\\mu}', false);
  assert.ok(barMu.includes('<span class="wn-msym">μ\u0304</span>'), `Expected combining macron inside span, got: ${barMu}`);

  const tildeAlpha = WNRender.renderLatexToHtml('\\tilde{\\alpha}', false);
  assert.ok(tildeAlpha.includes('<span class="wn-msym">α\u0303</span>'), `Expected combining tilde inside span, got: ${tildeAlpha}`);

  const vecOmega = WNRender.renderLatexToHtml('\\vec{\\omega}', false);
  assert.ok(vecOmega.includes('<span class="wn-msym">ω\u20D7</span>'), `Expected combining vector arrow inside span, got: ${vecOmega}`);

  const hatBareGreek = WNRender.renderLatexToHtml('\\hat{theta}', false);
  assert.ok(hatBareGreek.includes('<span class="wn-msym">θ\u0302</span>'), `Bare Greek inside \\hat should attach inside span, got: ${hatBareGreek}`);

  const vecMulti = WNRender.renderLatexToHtml('\\vec{AB}', false);
  assert.ok(!vecMulti.includes('</i>\u20D7'), `Multi-char \\vec must not leave trailing combining mark after </i>: ${vecMulti}`);
  assert.ok(vecMulti.includes('wn-maccent'));

  const barMulti = WNRender.renderLatexToHtml('\\bar{xy}', false);
  assert.ok(barMulti.includes('wn-moverline'));

  const hatBold = WNRender.renderLatexToHtml('\\hat{\\mathbf{x}}', false);
  assert.ok(!hatBold.includes('</span>\u0302'), `Styled \\hat{\\mathbf{x}} must not leave combining mark outside span: ${hatBold}`);
  assert.ok(hatBold.includes('wn-maccent') && hatBold.includes('wn-mbf'));
});

// ── 6. Bare Greek Preservation ──────────────────────────────────────────────
test('normalizeBareLatexSymbols preserves text, mathrm, texttt, operatorname, and mathfrak', () => {
  const out = WNRender.normalizeBareLatexSymbols(
    'theta + \\text{alpha} + \\mathrm{beta} + \\texttt{gamma} + \\operatorname{sigma} + \\mathfrak{delta}'
  );
  assert.match(out, /^\\theta /);
  assert.ok(out.includes('\\text{alpha}'));
  assert.ok(out.includes('\\mathrm{beta}'));
  assert.ok(out.includes('\\texttt{gamma}'));
  assert.ok(out.includes('\\operatorname{sigma}'));
  assert.ok(out.includes('\\mathfrak{delta}'));
});

// ── 7. Deep Nesting & Malformed Formula Fuzz ────────────────────────────────
test('deep nesting fuzz (50+ levels) and malformed formulas never stack-overflow or throw', () => {
  let deepFrac = 'x';
  for (let i = 0; i < 55; i++) deepFrac = `\\frac{${deepFrac}}{1}`;
  const fracHtml = WNRender.renderLatexToHtml(deepFrac, true);
  assert.equal(typeof fracHtml, 'string');
  assert.ok(fracHtml.includes('wn-mfrac'));
  assert.ok(fracHtml.includes('\\frac{'), 'Depth limit should safely fall back to escaped literal text');

  const deepBraces = '{'.repeat(60) + 'x' + '}'.repeat(60);
  assert.doesNotThrow(() => WNRender.renderLatexToHtml(deepBraces, false));

  let deepBf = 'x';
  for (let i = 0; i < 55; i++) deepBf = `{\\bf ${deepBf}}`;
  assert.doesNotThrow(() => WNRender.renderLatexToHtml(deepBf, false));

  let deepSqrt = 'x';
  for (let i = 0; i < 45; i++) deepSqrt = `\\sqrt[3]{${deepSqrt}}`;
  assert.doesNotThrow(() => WNRender.renderLatexToHtml(deepSqrt, true));

  const malformed = [
    null,
    undefined,
    '',
    '\\begin{',
    '\\begin{matrix} 1 & 2',
    '\\begin{pmatrix} \\begin{bmatrix} 1',
    '\\left( \\frac{a}{b}',
    '\\frac{a',
    '\\sqrt{x',
    '\\sqrt[3{x}',
    '\\tag{unclosed',
    '\\hat{',
    '\\binom{n',
    '\\pmod{',
    '\\substack{a \\\\ b',
    '{'.repeat(120),
    '\\'.repeat(40),
  ];
  for (const input of malformed) {
    assert.doesNotThrow(() => WNRender.renderLatexToHtml(input, true), `Should not throw for: ${String(input)}`);
  }

  // Escaped backslash immediately before closing brace
  const escClose = WNRender.renderLatexToHtml('\\frac{\\text{a \\\\}}{b}', true);
  assert.ok(escClose.includes('wn-mfrac') && escClose.includes('<i>b</i>'));
});

// ── 8. XSS Hardening Suite ──────────────────────────────────────────────────
test('renderLatexToHtml escapes XSS payloads across all command paths', () => {
  const payloads = [
    '<script>alert(1)</script>',
    '<img src=x onerror=alert(1)>',
    '"><svg onload=alert(1)>',
  ];
  const wrappers = [
    p => p,
    p => `\\text{${p}}`,
    p => `\\mathrm{${p}}`,
    p => `\\texttt{${p}}`,
    p => `\\operatorname{${p}}`,
    p => `\\mathcal{${p}}`,
    p => `\\mathbb{${p}}`,
    p => `\\mathfrak{${p}}`,
    p => `\\mathbf{${p}}`,
    p => `\\sqrt{${p}}`,
    p => `\\frac{${p}}{1}\\tag{${p}}`,
    p => `\\boxed{${p}}`,
    p => `\\cancel{${p}}`,
  ];
  for (const payload of payloads) {
    for (const wrap of wrappers) {
      const tex = wrap(payload);
      const html = WNRender.renderLatexToHtml(tex, true);
      assert.equal(hasUnescapedHtmlInjection(html), false, `XSS leaked for ${tex} => ${html}`);
      assert.ok(!html.includes('<script'), `Raw <script leaked for ${tex}`);
      assert.ok(html.includes('&lt;'), `Expected HTML escaping for ${tex}`);
    }
  }
});

test('renderMarkdownToRichHtml blocks dangerous URLs and escapes inline/block XSS', () => {
  const dangerous = [
    '![x](javascript:alert(1))',
    '![x](data:text/html,<script>alert(1)</script>)',
    '![x](vbscript:msgbox(1))',
    '**![x](javascript:alert(1))**',
    '| col |\n| --- |\n| ![x](javascript:alert(1)) |',
    '[click](javascript:alert(1))',
    '[click](data:text/html,hi)',
    '<script>alert(1)</script>',
    '<img src=x onerror=alert(1)>',
    '<small><script>alert(1)</script></small>',
    '![alt](https://example.com/a.png"onerror="alert(1))',
    '$$\n\\text{<script>alert(1)</script>}\n$$',
  ];
  for (const md of dangerous) {
    const html = WNRender.renderMarkdownToRichHtml(md);
    assert.equal(hasUnescapedHtmlInjection(html), false, `XSS leaked for md: ${md} => ${html}`);
  }

  // Valid image URL schemes continue to render
  assert.match(WNRender.renderMarkdownToRichHtml('![ok](https://example.com/a.png)'), /<img class="wn-rich-img" src="https:\/\/example\.com\/a\.png"/);
  assert.match(WNRender.renderMarkdownToRichHtml('![ok](data:image/png;base64,abc)'), /<img class="wn-rich-img" src="data:image\/png;base64,abc"/);
  assert.match(WNRender.renderMarkdownToRichHtml('![ok](blob:https://example.com/123)'), /<img class="wn-rich-img" src="blob:https:\/\/example\.com\/123"/);
  assert.match(WNRender.renderInlineMarkdownToHtml('![inline](https://example.com/b.png)'), /<img class="wn-rich-img" src="https:\/\/example\.com\/b\.png"/);
  assert.ok(!WNRender.renderInlineMarkdownToHtml('![bad](javascript:alert(1))').includes('<img'));

  const quoteBreakout = WNRender.renderMarkdownToRichHtml('![alt](https://example.com/a.png"onerror="alert(1))');
  assert.ok(quoteBreakout.includes('&quot;onerror=&quot;'));
  assert.ok(!/\s+onerror\s*=/i.test(quoteBreakout));
});

// ── 9. Dashboard Viewer Code Fences & Multi-line Display Math ───────────────
test('renderMarkdownToRichHtml supports C++/C#/dot languages, 4-backtick fences, and tilde fences', () => {
  const cpp = WNRender.renderMarkdownToRichHtml('```c++\nint main() { return 0; }\n```');
  assert.equal((cpp.match(/<pre class="wn-rich-pre">/g) || []).length, 1);
  assert.ok(cpp.includes('language-c++'));
  assert.ok(cpp.includes('int main()'));

  const csharp = WNRender.renderMarkdownToRichHtml('```c#\nvar x = 1;\n```');
  assert.equal((csharp.match(/<pre class="wn-rich-pre">/g) || []).length, 1);
  assert.ok(csharp.includes('language-c#'));

  const dotLang = WNRender.renderMarkdownToRichHtml('```node.js\nconsole.log(1);\n```');
  assert.equal((dotLang.match(/<pre class="wn-rich-pre">/g) || []).length, 1);
  assert.ok(dotLang.includes('language-node.js'));

  const fourTicks = WNRender.renderMarkdownToRichHtml(
    '````markdown\n```js\nconst a = 1;\n```\n````'
  );
  assert.equal((fourTicks.match(/<pre class="wn-rich-pre">/g) || []).length, 1);
  assert.ok(fourTicks.includes('```js') && fourTicks.includes('const a = 1;'));

  const tilde = WNRender.renderMarkdownToRichHtml(
    '~~~~python\n~~~\nprint("hi")\n~~~~'
  );
  assert.equal((tilde.match(/<pre class="wn-rich-pre">/g) || []).length, 1);
  assert.ok(tilde.includes('language-python') && tilde.includes('print(&quot;hi&quot;)'));

  // Inline triple-backtick on a single line must not start a fenced block
  const inlineCode = WNRender.renderMarkdownToRichHtml('```inline```');
  assert.ok(!inlineCode.includes('<pre class="wn-rich-pre">'));
});

test('renderMarkdownToRichHtml supports multi-line $$ display math blocks and protects code/unclosed $$', () => {
  const multiMat = WNRender.renderMarkdownToRichHtml(
    'Before\n$$\n\\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\end{pmatrix}\n$$\nAfter'
  );
  assert.equal((multiMat.match(/<div class="wn-rich-mathblk">/g) || []).length, 1);
  assert.ok(multiMat.includes('wn-mmatrix-wrap') && multiMat.includes('wn-mparen-l'));
  assert.ok(multiMat.includes('Before') && multiMat.includes('After'));

  const multiAligned = WNRender.renderMarkdownToRichHtml(
    '$$\n\\begin{aligned}\na &= 1 \\\\\nb &= 2\n\\end{aligned}\n$$'
  );
  assert.ok(multiAligned.includes('wn-rich-mathblk') && multiAligned.includes('wn-meqn-grid'));

  const sameLineOpen = WNRender.renderMarkdownToRichHtml('$$ x = 1 \\\\\ny = 2 $$');
  assert.ok(sameLineOpen.includes('wn-rich-mathblk') && sameLineOpen.includes('wn-meqn-row'));

  // $$ inside fenced code block must remain literal code
  const inCode = WNRender.renderMarkdownToRichHtml('```tex\n$$\nx = 1\n$$\n```');
  assert.ok(inCode.includes('<pre class="wn-rich-pre">'));
  assert.ok(!inCode.includes('wn-rich-mathblk'));

  // Unclosed $$ must not swallow subsequent headings/prose
  const unclosed = WNRender.renderMarkdownToRichHtml('$$\n# Heading After');
  assert.ok(!unclosed.includes('wn-rich-mathblk'));
  assert.ok(unclosed.includes('<h1 class="wn-rich-h wn-rich-h1">Heading After</h1>'));
});
