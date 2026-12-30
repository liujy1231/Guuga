import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MATH_SYMBOL_UNICODE_TO_TEX,
  convertUnicodeMathText,
} from '../../src/content/parsers.js';
import {
  stripTexDelimiters,
  cleanExtractedTex,
  wrapBareLatexEnvs,
  isPlausibleEmbeddedTex,
  normalizeAiMarkdown,
  looksLikeRawMarkdownSource,
  wrapInlineMarker,
  cleanDomMarkdownOutput,
} from '../../src/shared/formula-markdown.mjs';

test('stripTexDelimiters handles $$, \\[\\], \\(\\), $, and \\displaystyle', () => {
  assert.deepEqual(stripTexDelimiters('$$\\displaystyle x^2$$'), {
    tex: 'x^2',
    explicitBlock: true,
    hadDelimiters: true,
  });
  assert.deepEqual(stripTexDelimiters('\\[a+b\\]'), {
    tex: 'a+b',
    explicitBlock: true,
    hadDelimiters: true,
  });
  assert.deepEqual(stripTexDelimiters('\\(a+b\\)'), {
    tex: 'a+b',
    explicitBlock: false,
    hadDelimiters: true,
  });
  assert.deepEqual(stripTexDelimiters('$y$'), {
    tex: 'y',
    explicitBlock: false,
    hadDelimiters: true,
  });
});

test('cleanExtractedTex strips unescaped comments, keeps \\%, and normalizes unicode minus', () => {
  const input = 'x \u2212 1 % trailing comment\r\n+ 50\\% % second comment\r\n= y';
  assert.equal(cleanExtractedTex(input), 'x - 1 + 50\\% = y');
});

test('cleanExtractedTex preserves % inside \\text{}, handles \\\\% row breaks, and normalizes dashes/primes', () => {
  // % inside text-mode braces preserved while trailing comment outside is stripped
  assert.equal(cleanExtractedTex('\\text{50%} + \\textrm{25%} % summary'), '\\text{50%} + \\textrm{25%}');
  assert.equal(cleanExtractedTex('\\text{gain: {10%}} + x % note'), '\\text{gain: {10%}} + x');
  // \\% is a TeX line break followed by a comment (even number of backslashes), NOT escaped \%
  assert.equal(cleanExtractedTex('a &= b \\\\% row 1\nc &= d % row 2'), 'a &= b \\\\ c &= d');
  // 3 backslashes: \\ line break + literal \%
  assert.equal(cleanExtractedTex('a = 10\\\\\\% keep'), 'a = 10\\\\\\% keep');
  // Unicode dashes/minus and primes
  assert.equal(cleanExtractedTex('f\u2032(x) = x\u20131 \u2010 y\u2012z \uFF0D w\uFE63v'), "f'(x) = x-1 - y-z - w-v");
  assert.equal(cleanExtractedTex('g\u2033(t) + h\u2034(t) + k\u2057(t) + m\u02B9(t)'), "g''(t) + h'''(t) + k''''(t) + m'(t)");
});

test('wrapBareLatexEnvs wraps nested environments and survives unclosed envs', () => {
  const nested = 'Intro\n\\begin{aligned}\nf(x) &= \\begin{cases} 1 & x>0 \\\\ 0 & x\\le 0 \\end{cases}\n\\end{aligned}\nOutro';
  const wrapped = wrapBareLatexEnvs(nested);
  assert.match(wrapped, /\$\$\\begin\{aligned\}[\s\S]*\\begin\{cases\}[\s\S]*\\end\{cases\}[\s\S]*\\end\{aligned\}\$\$/);

  const unclosed = 'text \\begin{aligned} x = 1';
  assert.equal(wrapBareLatexEnvs(unclosed), unclosed);
});

test('isPlausibleEmbeddedTex filters out URLs, JSON, UUIDs, prices, shell vars, and HTML', () => {
  assert.equal(isPlausibleEmbeddedTex('https://example.com/$x$', true), false);
  assert.equal(isPlausibleEmbeddedTex('{"k":"v"}', true), false);
  assert.equal(isPlausibleEmbeddedTex('{ "k": "v" }', true), false);
  assert.equal(isPlausibleEmbeddedTex('{\n  "alpha": 1\n}', true), false);
  assert.equal(isPlausibleEmbeddedTex('[{"k": "v"}]', true), false);
  assert.equal(isPlausibleEmbeddedTex('<b>x</b>', true), false);
  assert.equal(isPlausibleEmbeddedTex('$100 to $200', true), false);
  assert.equal(isPlausibleEmbeddedTex('$5 - $10', true), false);
  assert.equal(isPlausibleEmbeddedTex('$5 - $10$', true), false);
  assert.equal(isPlausibleEmbeddedTex('$5.00 + $10.00', true), false);
  assert.equal(isPlausibleEmbeddedTex('US$100 to US$200', true), false);
  assert.equal(isPlausibleEmbeddedTex('US$100 - US$200', true), false);
  assert.equal(isPlausibleEmbeddedTex('$HOME', true), false);
  assert.equal(isPlausibleEmbeddedTex('$PATH', true), false);
  assert.equal(isPlausibleEmbeddedTex('$HOME/bin', true), false);
  assert.equal(isPlausibleEmbeddedTex('550e8400-e29b-41d4-a716-446655440000', true), false);
  assert.equal(isPlausibleEmbeddedTex('#4f46e5', true), false);
  assert.equal(isPlausibleEmbeddedTex('x^2 + y^2 = r^2', false), false);
  assert.equal(isPlausibleEmbeddedTex('x^2 + y^2 = r^2', true), true);
  assert.equal(isPlausibleEmbeddedTex('$\\alpha + \\beta$', false), true);
  assert.equal(isPlausibleEmbeddedTex('$x+y$', false), true);
  assert.equal(isPlausibleEmbeddedTex('$\\alpha$', false), true);
  assert.equal(isPlausibleEmbeddedTex('$E=mc^2$', false), true);
  assert.equal(isPlausibleEmbeddedTex('$n \\ge 1$', false), true);
  assert.equal(isPlausibleEmbeddedTex('$\\$5 + \\$10$', false), true);
});

test('normalizeAiMarkdown converts soft-wrapped inline \\(...\\) without crossing blank lines or code', () => {
  const input = [
    'One break: \\(a +',
    'b = c\\) end.',
    'Two breaks: \\(x^2',
    '+ 2x',
    '+ 1\\) done.',
    'Code stays: `\\(u +\nv\\)` and `\\(p + q\\)`.',
    'Too many breaks: \\(a',
    'b',
    'c',
    'd\\) stays.',
    'Unclosed \\( stray text',
    'still valid \\(m + n\\) here.',
  ].join('\n');
  const out = normalizeAiMarkdown(input);
  assert.ok(out.includes('One break: $a + b = c$ end.'), out);
  assert.ok(out.includes('Two breaks: $x^2 + 2x + 1$ done.'), out);
  assert.ok(out.includes('`\\(p + q\\)`'), out);
  assert.ok(out.includes('Too many breaks: \\(a\nb\nc\nd\\) stays.'), out);
  assert.ok(out.includes('still valid $m + n$ here.'), out);
  assert.equal(normalizeAiMarkdown(out), out);
});

test('normalizeAiMarkdown preserves blockquote prefix and list indent on \\[...\\] and $$...$$', () => {
  const bq = [
    '> Intro:',
    '> \\[',
    '> x > 0',
    '> \\]',
    '> Outro',
  ].join('\n');
  assert.equal(
    normalizeAiMarkdown(bq),
    '> Intro:\n> $$x > 0$$\n> Outro',
  );

  const bqDollars = [
    '> $$',
    '> a = 1 % comment',
    '> b = 2',
    '> $$',
  ].join('\n');
  assert.equal(
    normalizeAiMarkdown(bqDollars),
    '> $$a = 1 b = 2$$',
  );

  const indented = [
    '- Step 1:',
    '  \\[',
    '  E = mc^2',
    '  \\]',
    '- Step 2',
  ].join('\n');
  assert.equal(
    normalizeAiMarkdown(indented),
    '- Step 1:\n  $$E = mc^2$$\n- Step 2',
  );

  const indentedDollars = [
    '- Formula:',
    '  $$',
    '  y = mx + b',
    '  $$',
  ].join('\n');
  assert.equal(
    normalizeAiMarkdown(indentedDollars),
    '- Formula:\n  $$y = mx + b$$',
  );

  // Unprefixed multiline math with inequality starting with > must NOT strip >
  const ineq = '\\\\[\nx\n> 0\n\\\\]'.replace('\\\\[', '\\[').replace('\\\\]', '\\]');
  assert.ok(normalizeAiMarkdown(ineq).includes('$$x > 0$$'), normalizeAiMarkdown(ineq));

  // Idempotency across all variants
  for (const sample of [bq, bqDollars, indented, indentedDollars, ineq]) {
    const once = normalizeAiMarkdown(sample);
    assert.equal(normalizeAiMarkdown(once), once);
  }
});

test('normalizeAiMarkdown converts math, bullets, protects code fences, and cleans tables', () => {
  const raw = [
    '* item one',
    '* **bold** stays bold',
    'inline \\(a + b\\) here',
    '\\[',
    'x = 1 % comment',
    '\\]',
    '```latex',
    '\\[keep_me\\]',
    '* keep_bullet',
    '```',
    '| A ｜ B |',
    '',
    '| :--- | :--- |',
    '| 1 &amp; 2 | 3 |',
  ].join('\r\n');

  const out = normalizeAiMarkdown(raw);
  assert.equal(out.includes('\r'), false);
  assert.match(out, /^- item one/m);
  assert.match(out, /^- \*\*bold\*\* stays bold/m);
  assert.match(out, /inline \$a \+ b\$ here/);
  assert.match(out, /\$\$x = 1\$\$/);
  assert.match(out, /```latex\n\\\[keep_me\\\]\n\* keep_bullet\n```/);
  assert.match(out, /\| A \| B \|\n\| :--- \| :--- \|\n\| 1 & 2 \| 3 \|/);
});

test('property invariant: normalizeAiMarkdown is idempotent and emits zero CR chars', () => {
  const corpus = [
    'Simple text\r\nwith CRLF',
    '* one\r\n* two\r\n\t- nested',
    '\\[\r\nE = mc^2 % einstein\r\n\\]\r\nAnd \\(a_i\\).',
    '\\begin{cases} x & x > 0 \\\\ -x & x \\le 0 \\end{cases}',
    '```md\n* raw\n\\(raw\\)\n```',
    '| H1 | H2 |\n\n| --- | --- |\n| &lt;x&gt; | $|y|$ |',
    '$$\na = 1\nb = 2\n$$',
  ];
  for (const sample of corpus) {
    const once = normalizeAiMarkdown(sample);
    const twice = normalizeAiMarkdown(once);
    assert.equal(once.includes('\r'), false, `CR leaked in: ${JSON.stringify(sample)}`);
    assert.equal(twice, once, `Not idempotent for: ${JSON.stringify(sample)}`);
  }
});

test('looksLikeRawMarkdownSource, wrapInlineMarker, and cleanDomMarkdownOutput', () => {
  assert.equal(looksLikeRawMarkdownSource('plain sentence'), false);
  assert.equal(looksLikeRawMarkdownSource('# Title'), true);
  assert.equal(wrapInlineMarker('  hello  ', '**', '**'), '  **hello**  ');
  assert.equal(wrapInlineMarker('**already**', '**', '**'), '**already**');
  assert.equal(cleanDomMarkdownOutput('  text  \r\n  - nested\r\n```\n  keep indent\n```'), 'text\n  - nested\n```\n  keep indent\n```');
});

test('BUG-032: looksLikeRawMarkdownSource and normalizeAiMarkdown support pipeless, single-dash, fullwidth, and spaced GFM tables', () => {
  assert.equal(looksLikeRawMarkdownSource('方式 | 风险\n- | -\n预购 | 延期'), true);
  assert.equal(looksLikeRawMarkdownSource('方式 ｜ 风险\n--- ｜ ---\n预购 ｜ 延期'), true);
  assert.equal(looksLikeRawMarkdownSource('```md\n方式 | 风险\n- | -\n```'), true);
  assert.equal(looksLikeRawMarkdownSource('a | b\nplain text'), false);

  const raw = '方式 ｜ 风险\r\n— ｜ –\r\n\r\n预购 ｜ A &amp; B';
  const expected = '方式 | 风险\n-- | --\n预购 | A & B';
  assert.equal(normalizeAiMarkdown(raw), expected);
  assert.equal(normalizeAiMarkdown(expected), expected);
});

test('parsers.js exports MATH_SYMBOL_UNICODE_TO_TEX and convertUnicodeMathText runs without ReferenceError', () => {
  assert.equal(MATH_SYMBOL_UNICODE_TO_TEX['α'], '\\alpha');
  assert.equal(MATH_SYMBOL_UNICODE_TO_TEX['⊨'], '\\models');
  assert.equal(MATH_SYMBOL_UNICODE_TO_TEX['∬'], '\\iint');
  assert.equal(convertUnicodeMathText('α+β≤γ'), '\\alpha+\\beta\\le\\gamma');
  // Italic Greek (0x1D6FC..0x1D714), bold Greek (0x1D6A8..0x1D6E1), bold-italic Latin/Greek
  assert.equal(convertUnicodeMathText('𝛼𝛽𝜔'), '\\alpha\\beta\\omega');
  assert.equal(convertUnicodeMathText('𝚪𝛂'), '\\mathbf{\\Gamma}\\boldsymbol{\\alpha}');
  assert.equal(convertUnicodeMathText('𝒙𝒚𝜶'), '\\boldsymbol{x}\\boldsymbol{y}\\boldsymbol{\\alpha}');
  assert.equal(convertUnicodeMathText('ℝ∈ℕ'), '\\mathbb{R}\\in\\mathbb{N}');
});
