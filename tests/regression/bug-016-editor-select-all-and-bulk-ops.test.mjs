import test from 'node:test';
import assert from 'node:assert/strict';
import { hooks } from '../../src/content/state.js';
import * as blocks from '../../src/content/editor/blocks.js';
import * as codeBlocks from '../../src/content/editor/code-blocks.js';

function createFakeEl(tagName = 'DIV') {
  const listeners = new Map();
  const attrs = new Map();
  const classes = new Set();
  const el = {
    nodeType: 1,
    tagName: tagName.toUpperCase(),
    childNodes: [],
    parentNode: null,
    parentElement: null,
    style: {
      setProperty() {},
      removeProperty() {},
    },
    classList: {
      add: (...cs) => cs.forEach((c) => classes.add(c)),
      remove: (...cs) => cs.forEach((c) => classes.delete(c)),
      contains: (c) => classes.has(c),
    },
    get className() { return Array.from(classes).join(' '); },
    set className(v) {
      classes.clear();
      String(v || '').split(/\s+/).filter(Boolean).forEach((c) => classes.add(c));
    },
    get children() { return this.childNodes.filter((n) => n.nodeType === 1); },
    get firstChild() { return this.childNodes[0] || null; },
    get firstElementChild() { return this.children[0] || null; },
    setAttribute(k, v) { attrs.set(k, String(v)); },
    getAttribute(k) { return attrs.has(k) ? attrs.get(k) : null; },
    removeAttribute(k) { attrs.delete(k); },
    hasAttribute(k) { return attrs.has(k); },
    append(...nodes) {
      for (const n of nodes) this.appendChild(n);
    },
    appendChild(node) {
      if (!node) return node;
      if (node.nodeType === 11) {
        const list = [...node.childNodes];
        list.forEach((c) => this.appendChild(c));
        node.childNodes = [];
        return node;
      }
      node.parentNode = this;
      node.parentElement = this;
      this.childNodes.push(node);
      return node;
    },
    prepend(node) {
      if (!node) return;
      node.parentNode = this;
      node.parentElement = this;
      this.childNodes.unshift(node);
    },
    remove() {
      if (!this.parentNode) return;
      const idx = this.parentNode.childNodes.indexOf(this);
      if (idx >= 0) this.parentNode.childNodes.splice(idx, 1);
      this.parentNode = null;
      this.parentElement = null;
    },
    querySelector(sel) {
      if (sel === ':scope > .wn-block-prefix') {
        return this.children.find((c) => c.classList.contains('wn-block-prefix')) || null;
      }
      if (sel.startsWith('.')) {
        const cls = sel.slice(1);
        for (const ch of this.children) {
          if (ch.classList.contains(cls)) return ch;
          const nested = ch.querySelector?.(sel);
          if (nested) return nested;
        }
      }
      return null;
    },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    dispatchEvent(ev) {
      for (const fn of listeners.get(ev.type) || []) fn(ev);
    },
    focus() {},
    get textContent() {
      return this.childNodes.map((c) => c.textContent || '').join('');
    },
    set textContent(v) {
      this.childNodes = v ? [{ nodeType: 3, textContent: String(v), parentNode: this, parentElement: this }] : [];
    },
  };
  return el;
}

function setupFakeDom() {
  globalThis.requestAnimationFrame = (cb) => { cb(); return 1; };
  globalThis.document = {
    createElement: (tag) => createFakeEl(tag),
    createTextNode: (t) => ({ nodeType: 3, textContent: String(t), parentNode: null, parentElement: null }),
    createDocumentFragment: () => ({
      nodeType: 11,
      childNodes: [],
      appendChild(n) { this.childNodes.push(n); return n; },
    }),
  };
}

test('BUG-016: syncBlockSourcePrefix preserves non-collapsed Ctrl+A selection starting at formatted line 0', () => {
  setupFakeDom();
  const formattedSamples = [
    '### 方法一：强制开启客户端系统代理识别',
    '1. 完全退出桌面端',
    '- 无序列表项',
    '> 引用内容',
    '- [ ] 待办事项',
  ];

  for (const sample of formattedSamples) {
    const line = blocks.createLineElement(sample);
    let collapsedCalled = false;
    let range = {
      startContainer: line,
      startOffset: 0,
      endContainer: line,
      endOffset: 1,
      collapsed: false,
      setStartAfter() {},
      collapse() {
        collapsedCalled = true;
        this.collapsed = true;
      },
    };
    hooks.getShadowSelection = () => ({
      rangeCount: 1,
      getRangeAt: () => range,
      removeAllRanges() {},
      addRange(r) { range = r; },
    });

    blocks.syncBlockSourcePrefix(line, true);
    assert.equal(collapsedCalled, false, `syncBlockSourcePrefix must NOT collapse non-collapsed selection on "${sample}"`);
    assert.equal(range.collapsed, false, `Selection must remain non-collapsed on "${sample}"`);
  }
});

test('BUG-016: code block textarea supports progressive Ctrl+A (1st selects code, 2nd escalates to whole note)', () => {
  setupFakeDom();
  const wrap = codeBlocks.createCodeBlockElement({ lang: 'json', code: '{"a": 1}' });
  const ta = wrap.querySelector('.wn-code-input');
  let escalated = 0;
  wrap._wnSelectAllNote = () => { escalated += 1; };

  // First Ctrl+A: partial selection inside textarea -> do NOT escalate yet
  ta.selectionStart = 2;
  ta.selectionEnd = 2;
  let prevented1 = false;
  ta.dispatchEvent({
    type: 'keydown',
    key: 'a',
    ctrlKey: true,
    metaKey: false,
    altKey: false,
    shiftKey: false,
    isComposing: false,
    preventDefault() { prevented1 = true; },
    stopPropagation() {},
  });
  assert.equal(escalated, 0, 'First Ctrl+A inside non-fully-selected code block must not escalate');
  assert.equal(prevented1, false, 'First Ctrl+A should let native textarea select all code');

  // Second Ctrl+A: entire textarea is already selected -> escalate to whole note
  ta.selectionStart = 0;
  ta.selectionEnd = ta.value.length;
  let prevented2 = false;
  ta.dispatchEvent({
    type: 'keydown',
    key: 'a',
    ctrlKey: true,
    metaKey: false,
    altKey: false,
    shiftKey: false,
    isComposing: false,
    preventDefault() { prevented2 = true; },
    stopPropagation() {},
  });
  assert.equal(escalated, 1, 'Second Ctrl+A inside fully selected code block must escalate to whole note');
  assert.equal(prevented2, true, 'Escalating Ctrl+A must prevent default textarea behavior');
});
