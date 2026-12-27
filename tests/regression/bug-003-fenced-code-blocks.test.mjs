import test from 'node:test';
import assert from 'node:assert/strict';
import {
  matchFenceOpen,
  isFenceClose,
  chooseCodeFence,
} from '../../src/shared/table-core.mjs';
import {
  normalizeAiMarkdown,
  cleanDomMarkdownOutput,
} from '../../src/shared/formula-markdown.mjs';
import {
  extractCodeBlockLanguage,
  formatFencedCodeBlock,
  tryExtractLineNumberCodeTable,
  createCodeBlockElement,
} from '../../src/content/editor/code-blocks.js';

// BUG-003 Triangulation: >= 4 distinct variants for long fenced code block normalization & preservation.
test('BUG-003 triangulation: fence protocol helpers handle 3+, 4+, and tilde fences', () => {
  assert.deepEqual(matchFenceOpen('```python'), { char: '`', len: 3, lang: 'python' });
  assert.deepEqual(matchFenceOpen('````markdown title="a.md"'), { char: '`', len: 4, lang: 'markdown' });
  assert.deepEqual(matchFenceOpen('~~~js'), { char: '~', len: 3, lang: 'js' });
  assert.equal(matchFenceOpen('``notafence'), null);
  assert.equal(matchFenceOpen('```a`b'), null); // CommonMark: backtick info string may not contain backticks

  assert.equal(isFenceClose('```', '`', 3), true);
  assert.equal(isFenceClose('````', '`', 3), true);
  assert.equal(isFenceClose('```', '`', 4), false);
  assert.equal(isFenceClose('```python', '`', 3), false);
  assert.equal(isFenceClose('~~~', '`', 3), false);
  assert.equal(isFenceClose('~~~', '~', 3), true);

  assert.equal(chooseCodeFence('const x = 1;'), '```');
  assert.equal(chooseCodeFence('```js\nconst x = 1;\n```'), '````');
  assert.equal(chooseCodeFence('````\ninner\n````'), '`````');
});

test('BUG-003 triangulation: long 100-line code block preserves indentation, PEP8 double blank lines, and special chars', () => {
  const codeLines = ['def compute(x, y):'];
  for (let i = 1; i <= 40; i++) {
    codeLines.push(`    val_${i} = x | y  # $price = ${i} > 0`);
  }
  codeLines.push('', ''); // Intentional 2 consecutive blank lines (PEP8)
  codeLines.push('def helper():');
  for (let i = 1; i <= 55; i++) {
    codeLines.push(`    # line ${i}: \\(a + b\\) * item | >75`);
  }
  codeLines.push('    return "$done"');

  const raw = [
    'Intro text',
    '',
    '```python',
    ...codeLines,
    '```',
    '',
    'Outro with \\(x^2\\)',
  ].join('\r\n');

  const out = normalizeAiMarkdown(raw);
  assert.equal(out.includes('\r'), false);
  assert.ok(out.includes('val_40 = x | y  # $price = 40 > 0\n\n\ndef helper():'), 'Must preserve 2 consecutive blank lines inside code fence');
  assert.ok(out.includes('    # line 55: \\(a + b\\) * item | >75'), 'Must not rewrite math/bullets/pipes inside code fence');
  assert.ok(out.includes('Outro with $x^2$'), 'Must still normalize math outside code fence');
  assert.equal(normalizeAiMarkdown(out), out, 'Must be idempotent');

  const domCleaned = cleanDomMarkdownOutput(raw);
  assert.equal(domCleaned.includes('\r'), false);
  assert.ok(domCleaned.includes('val_40 = x | y  # $price = 40 > 0\n\n\ndef helper():'), 'cleanDomMarkdownOutput must preserve blank lines inside code fence');
  assert.ok(domCleaned.includes('    val_1 = x | y'), 'cleanDomMarkdownOutput must preserve leading indentation inside code fence');
  assert.equal(cleanDomMarkdownOutput(domCleaned), domCleaned, 'cleanDomMarkdownOutput must be idempotent');
});

test('BUG-003 triangulation: 4-backtick outer fence protects inner 3-backtick fence and trailing spaces', () => {
  const inner = [
    '````markdown',
    'Example doc with trailing space  ',
    '```python',
    'print("hello")  ',
    '```',
    '',
    '',
    '![demo](https://example.com/a.png)',
    '````',
    '',
    'After: \\(y = 1\\)',
  ].join('\r\n');

  const out = normalizeAiMarkdown(inner);
  assert.equal(out.includes('\r'), false);
  assert.ok(out.includes('```python\nprint("hello")  \n```'), 'Inner 3-backtick fence must remain intact');
  assert.ok(out.includes('\n\n\n![demo](https://example.com/a.png)'), 'Double blank line inside 4-backtick fence must remain intact');
  assert.ok(out.includes('After: $y = 1$'), 'Math after 4-backtick fence must still normalize');
  assert.equal(normalizeAiMarkdown(out), out, '4-backtick fence normalization must be idempotent');

  const domOut = cleanDomMarkdownOutput(inner);
  assert.ok(domOut.includes('Example doc with trailing space  \n```python\nprint("hello")  \n```'), 'cleanDomMarkdownOutput must preserve trailing spaces and nested fence');
  assert.equal(cleanDomMarkdownOutput(domOut), domOut);
});

test('BUG-003 triangulation: tilde fence and unclosed fence do not corrupt surrounding markdown', () => {
  const withTilde = [
    '~~~bash',
    'echo "$HOME"   ',
    '* not a bullet',
    '',
    '',
    'echo done',
    '~~~',
    '',
    '* real bullet',
  ].join('\n');
  const out = normalizeAiMarkdown(withTilde);
  assert.ok(out.includes('* not a bullet\n\n\necho done'), 'Tilde fence must protect content & blank lines');
  assert.ok(out.includes('\n- real bullet'), 'Bullet outside tilde fence must normalize');
  assert.equal(normalizeAiMarkdown(out), out);

  const unclosed = ['```js', 'const a = 1;  ', '', '', 'const b = 2;'].join('\n');
  const outUnclosed = normalizeAiMarkdown(unclosed);
  assert.equal(outUnclosed, unclosed, 'Unclosed fence must remain intact without losing blank lines');
  assert.equal(cleanDomMarkdownOutput(unclosed), unclosed);
});

test('BUG-003 triangulation: HTML pre/code language extraction, dynamic fence wrapping, and line-number table wrapper', () => {
  const mkEl = (tag, attrs = {}, textContent = '', children = [], parentElement = null) => ({
    tagName: tag.toUpperCase(),
    className: attrs.class || '',
    textContent,
    children,
    childNodes: children.length ? children : (textContent ? [{ nodeType: 3, textContent }] : []),
    parentElement,
    getAttribute: (k) => (k in attrs ? attrs[k] : null),
    querySelector: (sel) => {
      if (sel === 'code') return children.find((c) => c.tagName === 'CODE') || null;
      if (sel === 'pre') return children.find((c) => c.tagName === 'PRE') || null;
      return null;
    },
    querySelectorAll: (sel) => {
      if (sel === 'table, th') return [];
      if (sel === 'pre') return children.flatMap((c) => (c.tagName === 'PRE' ? [c] : c.querySelectorAll('pre')));
      if (sel === 'tr') return children.filter((c) => c.tagName === 'TR');
      return [];
    },
  });

  // Variant 1: class="language-python" on <code>
  const codePy = mkEl('code', { class: 'hljs language-python' }, 'def f():\r\n    return 1\n');
  const prePy = mkEl('pre', {}, codePy.textContent, [codePy]);
  assert.equal(extractCodeBlockLanguage(prePy, codePy), 'python');
  assert.equal(formatFencedCodeBlock('python', codePy.textContent), '\n```python\ndef f():\n    return 1\n```\n');

  // Variant 2: data-lang on <pre> + lang-ts on parent + inner triple backticks
  const wrapTs = mkEl('div', { class: 'highlight lang-ts' });
  const preTs = mkEl('pre', { 'data-lang': 'typescript' }, '', [], wrapTs);
  assert.equal(extractCodeBlockLanguage(preTs, null), 'typescript');
  assert.equal(
    formatFencedCodeBlock('md', '```js\nconst a = 1;\n```'),
    '\n````md\n```js\nconst a = 1;\n```\n````\n',
  );

  // Variant 3: <table> line-number gutter + <pre> code cell extracts as fenced code block, not GFM table
  const codeCellPre = mkEl('pre', {}, '', [mkEl('code', { class: 'language-js' }, 'const x = 1;\n  const y = 2;\n')]);
  codeCellPre.children[0].parentElement = codeCellPre;
  const tdGutter = mkEl('td', {}, '1\n2');
  const tdCode = mkEl('td', {}, 'const x = 1;\n  const y = 2;\n', [codeCellPre]);
  const tr = mkEl('tr', {}, '', [tdGutter, tdCode]);
  const tbl = mkEl('table', {}, '', [tr]);
  const extracted = tryExtractLineNumberCodeTable(tbl, (n) => (n.nodeType === 3 ? n.textContent : n.textContent));
  assert.equal(extracted, '\n```js\nconst x = 1;\n  const y = 2;\n```\n');

  // Variant 4: Regular 2-column data table (non-numeric left cell) MUST return null
  const dataRow = mkEl('tr', {}, '', [mkEl('td', {}, 'Name'), mkEl('td', {}, 'Value', [mkEl('pre', {}, 'x')])]);
  const dataTbl = mkEl('table', {}, '', [dataRow]);
  assert.equal(tryExtractLineNumberCodeTable(dataTbl, (n) => n.textContent || ''), null);
});

test('BUG-003 triangulation: code block autoResize guards hidden scrollHeight=0, caps at 300px, and accounts for horizontal scrollbar', () => {
  const prevDoc = globalThis.document;
  const prevRaf = globalThis.requestAnimationFrame;
  const rafQueue = [];
  const created = [];
  globalThis.requestAnimationFrame = (cb) => rafQueue.push(cb);
  globalThis.document = {
    createElement: (tag) => {
      const attrs = {};
      const listeners = {};
      const el = {
        tagName: tag.toUpperCase(),
        className: '',
        style: {},
        scrollHeight: 0,
        scrollWidth: 100,
        clientWidth: 100,
        clientHeight: 0,
        offsetHeight: 0,
        value: '',
        rows: 1,
        setAttribute: (k, v) => { attrs[k] = String(v); },
        getAttribute: (k) => attrs[k] ?? null,
        addEventListener: (ev, fn) => { (listeners[ev] ||= []).push(fn); },
        dispatch: (ev) => (listeners[ev] || []).forEach((fn) => fn({})),
        append: (...nodes) => { el._children = nodes; },
        focus: () => {},
      };
      created.push(el);
      return el;
    },
  };
  try {
    // 1. Hidden mount (scrollHeight === 0) with 20 lines: must NOT lock height=28px or overflowY=hidden
    const longCode = Array.from({ length: 20 }, (_, i) => `line_${i}`).join('\n');
    const wrap = createCodeBlockElement({ lang: 'py', code: longCode });
    const ta = created.find((e) => e.tagName === 'TEXTAREA');
    assert.equal(ta.style.maxHeight, '300px');
    assert.equal(ta.style.overflowY, 'auto');
    rafQueue.shift()();
    assert.equal(ta.style.height, undefined, 'Hidden scrollHeight=0 must not lock height to 28px');
    assert.equal(ta.style.overflowY, 'auto', 'Hidden long code block must stay overflowY=auto');

    // 2. Revealed tall block (scrollHeight=900) caps at 300px with overflowY=auto
    ta.scrollHeight = 900;
    wrap._wnFocusInput();
    assert.equal(ta.style.height, '300px');
    assert.equal(ta.style.overflowY, 'auto');

    // 3. Short wide block (scrollHeight=60, hScrollbar=15px) expands to 75px so bottom line is not clipped
    ta.scrollHeight = 60;
    ta.scrollWidth = 500;
    ta.clientWidth = 200;
    ta.offsetHeight = 75;
    ta.clientHeight = 60;
    ta.dispatch('focus');
    assert.equal(ta.style.height, '75px');
    assert.equal(ta.style.overflowY, 'hidden');
  } finally {
    globalThis.document = prevDoc;
    globalThis.requestAnimationFrame = prevRaf;
  }
});
