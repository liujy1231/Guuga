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

test('WNRender exposes core rendering functions', () => {
  assert.ok(WNRender, 'WNRender should be attached to global scope');
  assert.equal(typeof WNRender.renderLatexToHtml, 'function');
  assert.equal(typeof WNRender.normalizeBareLatexSymbols, 'function');
});

test('WNRender normalizes bare Greek symbols in LaTeX', () => {
  const out = WNRender.normalizeBareLatexSymbols('theta + alpha = pi');
  assert.match(out, /\\theta/);
  assert.match(out, /\\alpha/);
  assert.match(out, /\\pi/);
});

test('WNRender preserves text inside \\text{} when normalizing', () => {
  const out = WNRender.normalizeBareLatexSymbols('theta + \\text{alpha}');
  assert.match(out, /\\theta/);
  assert.match(out, /\\text\{alpha\}/);
});

test('WNRender renders fractions, roots, bold, and cases without throwing', () => {
  const html = WNRender.renderLatexToHtml('\\frac{\\sqrt{x^2+1}}{\\mathbf{y}}', false);
  assert.ok(html.includes('wn-frac') || html.includes('wn-sqrt') || html.length > 10);
  const casesHtml = WNRender.renderLatexToHtml('\\begin{cases} x & x>0 \\\\ -x & x\\le 0 \\end{cases}', true);
  assert.ok(casesHtml.length > 20);
});
