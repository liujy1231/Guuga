import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeAiMarkdown, cleanExtractedTex } from '../../src/shared/formula-markdown.mjs';

// BUG-002 Triangulation: >= 3 distinct surface variants for CRLF/comment/bare-env math normalization.
test('BUG-002 triangulation: CRLF + % comments vs literal \\%, nested envs, and code-fence isolation', () => {
  // Variant 1: CRLF with comment stripping and literal \% preservation
  assert.equal(
    cleanExtractedTex('rate = 12\\% % annual\r\n- 2\\% % fee'),
    'rate = 12\\% - 2\\%',
  );

  // Variant 2: Bare nested aligned + cases environment outside delimiters
  const bareNested = [
    'Result:',
    '\\begin{aligned}',
    'y &= \\begin{cases} 1 & x > 0 \\\\ 0 & x \\le 0 \\end{cases} % piecewise',
    '\\end{aligned}',
  ].join('\r\n');
  const out2 = normalizeAiMarkdown(bareNested);
  assert.equal(out2.includes('\r'), false);
  assert.ok(out2.includes('$$\\begin{aligned} y &= \\begin{cases} 1 & x > 0 \\\\ 0 & x \\le 0 \\end{cases} \\end{aligned}$$'));

  // Variant 3: Fenced code block must NOT be rewritten as math
  const fenced = '```tex\r\n\\begin{aligned}\r\na &= b % keep comment\r\n\\end{aligned}\r\n```';
  const out3 = normalizeAiMarkdown(fenced);
  assert.equal(out3, '```tex\n\\begin{aligned}\na &= b % keep comment\n\\end{aligned}\n```');

  // Variant 4: Explicit hook injection for HTML table parsing inside normalizeAiMarkdown
  const withTable = '```html\n<table><tr><td>x</td></tr></table>\n```';
  const out4 = normalizeAiMarkdown(withTable, {
    parseHtmlTable: () => ({ gfm: '| x |\n| :--- |' }),
  });
  assert.equal(out4, '| x |\n| :--- |');

  // Variant 5: Single-line $$ with % inside \text{} and literal \% must be preserved untouched
  const pctSingle = '$$\\text{accuracy = 98.5%} + 1.5\\%$$';
  assert.equal(normalizeAiMarkdown(pctSingle), '$$\\text{accuracy = 98.5%} + 1.5\\%$$');

  // Variant 6: Blockquote-wrapped multi-line \[...\] with CRLF, \text{50%}, and trailing comment
  const bqWrapped = [
    '> Summary:',
    '> \\[',
    '> p = \\text{50%} % midpoint',
    '> + 10\\%',
    '> \\]',
  ].join('\r\n');
  assert.equal(
    normalizeAiMarkdown(bqWrapped),
    '> Summary:\n> $$p = \\text{50%} + 10\\%$$',
  );

  // Variant 7: Soft-wrapped inline \(...\) inside blockquote with CRLF and Unicode prime/minus
  const bqInline = '> Derivative \\(f\u2032(x) =\r\n> x \u2212 1\\) holds.';
  const out7 = normalizeAiMarkdown(bqInline);
  assert.equal(out7, "> Derivative $f'(x) = x - 1$ holds.");
  assert.equal(normalizeAiMarkdown(out7), out7);
});
