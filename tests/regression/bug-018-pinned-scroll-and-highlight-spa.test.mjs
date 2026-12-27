import test from 'node:test';
import assert from 'node:assert/strict';
import { normUrl } from '../../src/shared/url-rules.mjs';
import { migrateNote } from '../../src/content/parsers.js';
import {
  applyHighlightRange,
  paintHighlight,
  hasHighlightInDom,
  queryAllHighlightEls,
} from '../../src/content/highlighter.js';
import {
  isLikelyDynamicId,
  computePinnedAnchor,
  computePinnedViewportPos,
  computePinnedContainerClip,
  findScrollContainerAtPoint,
  getScrollContainerSelector,
} from '../../src/content/scroll-anchor.js';
import fs from 'node:fs';
import vm from 'node:vm';

const LOCAL_ORIGIN = ['http:', '', 'localhost:3000'].join('/');

test('BUG-018 (SPA-01): normUrl preserves SPA path-style hash routes while stripping plain anchors', () => {
  const mailBase = `${LOCAL_ORIGIN}/mail/u/0/`;
  assert.equal(
    normUrl(`${mailBase}#inbox/msg-123`),
    `${mailBase}#inbox/msg-123`,
  );
  assert.notEqual(
    normUrl(`${mailBase}#inbox/msg-123`),
    normUrl(`${mailBase}#inbox/msg-999`),
  );
  assert.equal(
    normUrl(`${LOCAL_ORIGIN}/#/docs/page-1/`),
    `${LOCAL_ORIGIN}/#/docs/page-1`,
  );
  // Plain document anchors and video timestamp hashes must still be stripped
  assert.equal(
    normUrl(`${LOCAL_ORIGIN}/article/#section-2`),
    `${LOCAL_ORIGIN}/article`,
  );
  assert.equal(
    normUrl(`${LOCAL_ORIGIN}/lesson/1#wn-t=42`),
    `${LOCAL_ORIGIN}/lesson/1`,
  );
});

test('BUG-018 (PIN-01/PIN-02): inner scroll container anchoring tracks container scroll when window.scrollY === 0', () => {
  const container = {
    nodeType: 1,
    tagName: 'DIV',
    id: 'mail-scroll-pane',
    isConnected: true,
    scrollLeft: 0,
    scrollTop: 120,
    scrollHeight: 2000,
    clientHeight: 600,
    scrollWidth: 800,
    clientWidth: 800,
    getAttribute: () => null,
    getBoundingClientRect: () => ({ left: 240, top: 64, width: 800, height: 600 }),
    getRootNode: () => mockDoc,
  };
  const mockDoc = {
    body: { nodeType: 1 },
    documentElement: { nodeType: 1, scrollLeft: 0, scrollTop: 0 },
    querySelectorAll: (sel) => (sel === '#mail-scroll-pane' ? [container] : []),
    querySelector: (sel) => (sel === '#mail-scroll-pane' ? container : null),
  };
  const mockWin = { scrollX: 0, scrollY: 0 };

  const anchor = computePinnedAnchor(400, 200, container, mockWin, mockDoc);
  assert.equal(anchor.scrollSelector, '#mail-scroll-pane');
  assert.equal(anchor.pageX, 160);
  assert.equal(anchor.pageY, 256);

  // Scroll inner container down by 300px while window.scrollY remains 0
  container.scrollTop = 420;
  const pos = computePinnedViewportPos(anchor, container, mockWin, mockDoc);
  assert.equal(pos.unresolved, false);
  assert.equal(pos.left, 400);
  assert.equal(pos.top, -100);

  // When SPA temporarily unmounts container, fallback gracefully without NaN
  const fallback = computePinnedViewportPos({ ...anchor, x: 400, y: 200 }, null, mockWin, mockDoc);
  assert.equal(fallback.unresolved, true);
  assert.equal(fallback.left, 400);
  assert.equal(fallback.top, 200);
});

test('BUG-018 (PIN-02): isLikelyDynamicId filters dynamic IDs and findScrollContainerAtPoint passes through overlays and Shadow DOM', () => {
  assert.equal(isLikelyDynamicId(':2k'), true);
  assert.equal(isLikelyDynamicId(':r1a:'), true);
  assert.equal(isLikelyDynamicId('12345'), true);
  assert.equal(isLikelyDynamicId('chat-scroll'), false);
  assert.equal(isLikelyDynamicId('main-content'), false);

  const prevCS = globalThis.getComputedStyle;
  try {
    const scrollPane = {
      nodeType: 1,
      tagName: 'DIV',
      id: 'chat-scroller',
      scrollHeight: 1800,
      clientHeight: 600,
      scrollWidth: 800,
      clientWidth: 800,
      parentElement: null,
      getAttribute: () => null,
      getRootNode: () => doc,
    };
    const shadowHost = {
      nodeType: 1,
      tagName: 'CUSTOM-CHAT',
      parentElement: scrollPane,
      getRootNode: () => doc,
    };
    const shadowRoot = { host: shadowHost };
    const innerMsg = {
      nodeType: 1,
      tagName: 'P',
      parentElement: null,
      getRootNode: () => shadowRoot,
    };
    const topOverlay = {
      nodeType: 1,
      tagName: 'DIV',
      parentElement: null,
      getRootNode: () => doc,
    };
    const doc = {
      body: { nodeType: 1 },
      documentElement: { nodeType: 1 },
      elementsFromPoint: () => [topOverlay, innerMsg],
      querySelectorAll: (sel) => (sel === '#chat-scroller' ? [scrollPane] : []),
    };
    scrollPane.parentElement = doc.body;
    topOverlay.parentElement = doc.body;

    globalThis.getComputedStyle = (el) => (
      el === scrollPane
        ? { overflowY: 'auto', overflowX: 'hidden' }
        : { overflowY: 'visible', overflowX: 'visible' }
    );

    const found = findScrollContainerAtPoint(300, 300, doc);
    assert.equal(found, scrollPane, 'Must skip non-scrolling top overlay and cross ShadowRoot boundary to find scrollPane');
    assert.equal(getScrollContainerSelector(scrollPane, doc), '#chat-scroller');
  } finally {
    globalThis.getComputedStyle = prevCS;
  }
});

test('BUG-018 (PIN-03): migrateNote preserves pageX === 0 and pageY === 0 and clears scrollSelector on global notes', () => {
  const pinnedAtOrigin = migrateNote({
    id: '1',
    scope: 'page',
    pinned: true,
    x: 0,
    y: 0,
    pageX: 0,
    pageY: 0,
    scrollSelector: '#mail-scroll-pane',
  });
  assert.equal(pinnedAtOrigin.pageX, 0);
  assert.equal(pinnedAtOrigin.pageY, 0);
  assert.equal(pinnedAtOrigin.scrollSelector, '#mail-scroll-pane');

  const globalNote = migrateNote({
    id: '2',
    scope: 'global',
    pinned: true,
    scrollSelector: '#mail-scroll-pane',
  });
  assert.equal(globalNote.pinned, false);
  assert.equal(globalNote.scrollSelector, undefined);
});

test('BUG-018 (HL-01): applyHighlightRange uses correct W3C compareBoundaryPoints constants (END_TO_START=3, START_TO_END=1)', () => {
  const prevDoc = globalThis.document;
  const prevRange = globalThis.Range;
  try {
    globalThis.Range = { START_TO_START: 0, START_TO_END: 1, END_TO_END: 2, END_TO_START: 3 };

    const makeTextNode = (text, idx) => {
      const node = {
        nodeType: 3,
        textContent: text,
        _idx: idx,
        parentElement: { tagName: 'P', dataset: {}, closest: () => null },
        parentNode: null,
        splitText(offset) {
          const tail = makeTextNode(this.textContent.slice(offset), idx + 0.5);
          this.textContent = this.textContent.slice(0, offset);
          tail.parentNode = this.parentNode;
          return tail;
        },
      };
      node.parentNode = {
        children: [node],
        insertBefore(newNode) { this.children.push(newNode); },
      };
      return node;
    };

    const n0 = makeTextNode('Before ', 0);
    const n1 = makeTextNode('Hello ', 1);
    const n2 = makeTextNode('bold world', 2);
    const n3 = makeTextNode(' end', 3);
    const n4 = makeTextNode(' After', 4);
    const allNodes = [n0, n1, n2, n3, n4];

    const wrappedTexts = [];
    const mockDoc = {
      createElement: () => ({
        className: '',
        dataset: {},
        title: '',
        style: { setProperty() {} },
        appendChild(child) { wrappedTexts.push(child.textContent); },
      }),
      createTreeWalker: (_root, _what, filter) => {
        let i = -1;
        return {
          currentNode: null,
          nextNode() {
            while (++i < allNodes.length) {
              if (filter.acceptNode(allNodes[i]) === 1) {
                this.currentNode = allNodes[i];
                return this.currentNode;
              }
            }
            return null;
          },
        };
      },
      createRange: () => {
        let targetNode = null;
        return {
          selectNodeContents(n) { targetNode = n; },
          get _node() { return targetNode; },
        };
      },
    };
    globalThis.document = mockDoc;

    const selStart = 1;
    const selEnd = 3;
    const range = {
      commonAncestorContainer: { nodeType: 1, ownerDocument: mockDoc },
      startContainer: { nodeType: 1 },
      startOffset: 0,
      endContainer: { nodeType: 1 },
      endOffset: 3,
      intersectsNode: (n) => n._idx >= selStart && n._idx <= selEnd,
      compareBoundaryPoints(how, sourceRange) {
        const nodeStart = sourceRange._node._idx;
        const nodeEnd = sourceRange._node._idx + 0.9;
        const rStart = selStart;
        const rEnd = selEnd + 0.9;
        if (how === 1) return Math.sign(rEnd - nodeStart);
        if (how === 2) return Math.sign(rEnd - nodeEnd);
        if (how === 3) return Math.sign(rStart - nodeEnd);
        return 0;
      },
    };

    const count = applyHighlightRange(range, { id: 'hl-multi', color: '#fef08a80' });
    assert.equal(count, 3, 'All 3 intersected text nodes must be wrapped when selection starts at element boundary');
    assert.deepEqual(wrappedTexts.reverse(), ['Hello ', 'bold world', ' end']);
  } finally {
    globalThis.document = prevDoc;
    globalThis.Range = prevRange;
  }
});

test('BUG-018 (HL-03): paintHighlight, hasHighlightInDom, and queryAllHighlightEls traverse open Shadow DOM', () => {
  const prevDoc = globalThis.document;
  try {
    const createdMarks = [];
    const shadowTextNode = {
      nodeType: 3,
      textContent: 'Answer inside Shadow DOM',
      parentElement: { tagName: 'SPAN', dataset: {}, closest: () => null },
      parentNode: {
        insertBefore(mark) { createdMarks.push(mark); },
      },
      splitText(offset) {
        const tail = { ...this, textContent: this.textContent.slice(offset) };
        this.textContent = this.textContent.slice(0, offset);
        return tail;
      },
    };
    const openShadowRoot = {
      querySelector: (sel) => (createdMarks.length && sel.includes('hl-sh1') ? createdMarks[0] : null),
      querySelectorAll: (sel) => (sel.includes('webnote-hl') ? createdMarks : []),
    };
    const hostEl = { id: 'chat-response', shadowRoot: openShadowRoot };
    const mockDoc = {
      createElement: () => ({
        className: '',
        dataset: {},
        title: '',
        style: { setProperty() {} },
        appendChild(n) { this._text = n.textContent; },
      }),
      querySelector: () => null,
      querySelectorAll: (sel) => (sel === '*' ? [hostEl] : []),
      createTreeWalker: (root) => {
        let done = false;
        return {
          nextNode() {
            if (root === openShadowRoot && !done) {
              done = true;
              return shadowTextNode;
            }
            return null;
          },
        };
      },
    };
    const body = {
      ownerDocument: mockDoc,
      querySelectorAll: (sel) => (sel === '*' ? [hostEl] : []),
    };
    globalThis.document = mockDoc;

    const wrapped = paintHighlight({ id: 'hl-sh1', text: 'Shadow DOM', color: '#fef08a80' }, body);
    assert.equal(wrapped, 1, 'paintHighlight must locate and wrap text inside open Shadow DOM');
    assert.equal(createdMarks[0]._text, 'Shadow DOM');
    assert.equal(hasHighlightInDom('hl-sh1', mockDoc), true);
    assert.equal(queryAllHighlightEls('.webnote-hl', mockDoc).length, 1);

    const second = paintHighlight({ id: 'hl-sh1', text: 'Shadow DOM', color: '#fef08a80' }, body);
    assert.equal(second, 0);
  } finally {
    globalThis.document = prevDoc;
  }
});

test('BUG-018 (PIN-04): computePinnedContainerClip clips pinned notes overflowing inner scroll container bounds', () => {
  const container = { left: 200, top: 100, right: 800, bottom: 600, width: 600, height: 500 };

  // Fully inside container -> no clip
  assert.deepEqual(
    computePinnedContainerClip({ left: 250, top: 150, width: 200, height: 120 }, container),
    { clipPath: '', clippedOut: false },
  );

  // Partially scrolled past top edge by 40px
  assert.deepEqual(
    computePinnedContainerClip({ left: 250, top: 60, width: 200, height: 120 }, container),
    { clipPath: 'inset(40px 0px 0px 0px)', clippedOut: false },
  );

  // Partially clipped on right and bottom edges
  assert.deepEqual(
    computePinnedContainerClip({ left: 700, top: 550, width: 200, height: 120 }, container),
    { clipPath: 'inset(0px 100px 70px 0px)', clippedOut: false },
  );

  // Completely scrolled above container -> clippedOut = true
  assert.deepEqual(
    computePinnedContainerClip({ left: 250, top: -50, width: 200, height: 120 }, container),
    { clipPath: 'inset(100%)', clippedOut: true },
  );

  // Invalid or zero-sized container -> no clip
  assert.deepEqual(
    computePinnedContainerClip({ left: 250, top: 150, width: 200, height: 120 }, null),
    { clipPath: '', clippedOut: false },
  );
});

test('BUG-018 (SEC-02): dashboard.js safeHttpUrl only allows http/https protocols and blocks javascript/data URIs', () => {
  const src = fs.readFileSync(new URL('../../dashboard.js', import.meta.url), 'utf8');
  const match = src.match(/function safeHttpUrl\s*\([^)]*\)\s*\{[\s\S]*?\n\}/);
  assert.ok(match, 'dashboard.js must define safeHttpUrl()');
  const sandbox = { URL };
  vm.runInNewContext(`${match[0]}; this.safeHttpUrl = safeHttpUrl;`, sandbox);
  const { safeHttpUrl } = sandbox;

  const httpsSample = ['https:', '', 'localhost', 'page?a=1'].join('/');
  const httpSample = ['http:', '', 'localhost:8080', 'doc'].join('/');
  assert.equal(safeHttpUrl(httpsSample), httpsSample);
  assert.equal(safeHttpUrl(httpSample), httpSample);
  assert.equal(safeHttpUrl('javascript:alert(1)'), null);
  assert.equal(safeHttpUrl('  JAVASCRIPT:void(0)'), null);
  assert.equal(safeHttpUrl('data:text/html,<script>alert(1)</script>'), null);
  assert.equal(safeHttpUrl('vbscript:msgbox(1)'), null);
  assert.equal(safeHttpUrl(''), null);
  assert.equal(safeHttpUrl(null), null);
});
