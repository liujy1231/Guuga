import test from 'node:test';
import assert from 'node:assert/strict';
import { canonicalJson } from '../../src/shared/stable-json.mjs';

test('canonicalJson ignores object key order restored by chrome.storage clones', () => {
  const inMemory = { id: 'hl-1', url: 'https://a.test/', text: '跨节点', color: '#ef444480', prefix: 'pre', suffix: 'suf' };
  // chrome.storage structured clones serialize keys alphabetically
  const fromStorage = { color: '#ef444480', id: 'hl-1', prefix: 'pre', suffix: 'suf', text: '跨节点', url: 'https://a.test/' };
  assert.notEqual(JSON.stringify(inMemory), JSON.stringify(fromStorage));
  assert.equal(canonicalJson(inMemory), canonicalJson(fromStorage));

  // Nested objects (rules / toolbarState) also become key-order independent
  const toolbarA = { x: 10, y: 20, min: true, vert: false };
  const toolbarB = { hidden: undefined, min: true, vert: false, y: 20, x: 10 };
  assert.equal(canonicalJson(toolbarA), canonicalJson(toolbarB));

  // Rapid consecutive highlight saves must produce a stable signature
  const highlights = [
    { id: 'hl-1', url: 'https://a.test/', text: 'one' },
    { id: 'hl-2', url: 'https://a.test/', text: 'two' },
    { id: 'hl-3', url: 'https://b.test/', text: 'other page' },
  ];
  const cloned = JSON.parse(JSON.stringify(highlights), (key, value) => (
    value && typeof value === 'object' && !Array.isArray(value)
      ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)))
      : value
  ));
  assert.equal(canonicalJson(highlights), canonicalJson(cloned));
});

test('canonicalJson keeps real differences and array order significant', () => {
  assert.notEqual(canonicalJson({ text: 'a' }), canonicalJson({ text: 'b' }));
  assert.notEqual(canonicalJson({ hiddenUrls: ['x', 'y'] }), canonicalJson({ hiddenUrls: ['y', 'x'] }));
  assert.notEqual(canonicalJson({ list: [{ a: 1, b: 2 }] }), canonicalJson({ list: [{ a: 1, b: 3 }] }));

  // undefined values behave like JSON.stringify (omitted from objects, null in arrays)
  assert.equal(canonicalJson({ a: 1, b: undefined }), canonicalJson({ a: 1 }));
  assert.equal(canonicalJson([1, undefined]), '[1,null]');
  assert.equal(canonicalJson(undefined), 'undefined');
});
