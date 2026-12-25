import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createHighlightId,
  normalizeHighlightColor,
  makeHighlightEl,
  findHighlightMatchSpan,
  isSkippableHighlightParent,
} from '../../src/content/highlighter.js';

test('BUG-017: createHighlightId produces unique IDs even within the same millisecond', () => {
  const ids = new Set();
  for (let i = 0; i < 20; i++) {
    ids.add(createHighlightId(1700000000000));
  }
  assert.equal(ids.size, 20, 'Rapid consecutive highlights must never collide on Date.now()');
});

test('BUG-017: makeHighlightEl sets !important background-color so host page CSS cannot hide highlights', () => {
  const recorded = [];
  globalThis.document = {
    createElement: () => ({
      className: '',
      dataset: {},
      title: '',
      style: {
        setProperty(prop, val, priority) {
          recorded.push({ prop, val, priority });
        },
      },
    }),
  };
  const el = makeHighlightEl({ id: 'hl-1', color: normalizeHighlightColor('#ef4444') });
  assert.equal(el.className, 'webnote-hl');
  assert.equal(el.dataset.wn, 'hl-1');
  assert.deepEqual(recorded, [{ prop: 'background-color', val: '#ef444480', priority: 'important' }]);
});

test('BUG-017: findHighlightMatchSpan restores multi-paragraph and irregular-whitespace highlights', () => {
  // Variant 1: selection text has \n\n between paragraphs while raw DOM textContent has single spaces/tabs
  const domText = 'Intro text.   First paragraph.\t\n   Second paragraph!   Outro text.';
  const span1 = findHighlightMatchSpan(domText, {
    text: 'First paragraph.\n\nSecond paragraph!',
    prefix: 'Intro text.',
    suffix: 'Outro text.',
  });
  assert.ok(span1, 'Whitespace-normalized fallback must locate multi-paragraph selection');
  assert.equal(domText.slice(span1.start, span1.end), 'First paragraph.\t\n   Second paragraph!');

  // Variant 2: duplicate phrase disambiguated by prefix/suffix context
  const repeated = 'Alpha target beta. Gamma target delta.';
  const span2 = findHighlightMatchSpan(repeated, {
    text: 'target',
    prefix: 'Gamma ',
    suffix: ' delta.',
  });
  assert.ok(span2);
  assert.equal(span2.start, repeated.lastIndexOf('target'));
  assert.equal(repeated.slice(span2.start, span2.end), 'target');

  // Variant 3: whitespace-only highlight returns null
  assert.equal(findHighlightMatchSpan(domText, { text: '   \n\t  ' }), null);
});

test('BUG-017: isSkippableHighlightParent skips SVG, already-highlighted marks, and WebNote shadow host', () => {
  assert.equal(isSkippableHighlightParent({ tagName: 'SVG', closest: () => null }), true);
  assert.equal(isSkippableHighlightParent({ tagName: 'SCRIPT', closest: () => null }), true);
  assert.equal(isSkippableHighlightParent({ tagName: 'SPAN', closest: (s) => (s.includes('.webnote-hl') ? {} : null) }), true);
  assert.equal(isSkippableHighlightParent({ tagName: 'SPAN', dataset: { wn: '123' }, closest: () => null }), true);
  assert.equal(isSkippableHighlightParent({ tagName: 'P', dataset: {}, closest: () => null }), false);
});
