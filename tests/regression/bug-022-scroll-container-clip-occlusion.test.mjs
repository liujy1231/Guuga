import test from 'node:test';
import assert from 'node:assert/strict';

import {
  isScrollableContainer,
  isDocumentWindowScrollable,
  findScrollContainerAtPoint,
  findScrollContainerForRect,
  promoteDrawingIfCrossesContainer,
} from '../../src/content/scroll-anchor.js';

test('BUG-022 (V1): horizontal-only overflow containers (code/math/tables) never bind scroll-container clipping', () => {
  const prevCS = globalThis.getComputedStyle;
  try {
    const mathBlock = {
      nodeType: 1,
      tagName: 'DIV',
      id: 'wide-equation',
      scrollHeight: 80,
      clientHeight: 80,
      scrollWidth: 1200,
      clientWidth: 640,
      parentElement: null,
      getAttribute: () => null,
      getRootNode: () => doc,
    };
    const doc = {
      body: { nodeType: 1 },
      documentElement: { nodeType: 1, scrollHeight: 800, clientHeight: 800 },
      elementsFromPoint: () => [mathBlock],
    };
    mathBlock.parentElement = doc.body;
    globalThis.getComputedStyle = () => ({ overflowY: 'visible', overflowX: 'auto' });

    assert.equal(isScrollableContainer(mathBlock, { doc }), false, 'Horizontal-only overflow container must not be treated as a vertical scroll container');
    assert.equal(findScrollContainerAtPoint(300, 200, doc), null);
    assert.equal(findScrollContainerForRect({ left: 260, top: 180, width: 320, height: 220 }, doc), null);
  } finally {
    globalThis.getComputedStyle = prevCS;
  }
});

test('BUG-022 (V2): auxiliary narrow TOC sidebar on a window-scrolling page does not hijack drawings or pinned notes', () => {
  const prevCS = globalThis.getComputedStyle;
  const prevWin = globalThis.window;
  try {
    const tocSidebar = {
      nodeType: 1,
      tagName: 'ASIDE',
      id: 'book-toc',
      scrollHeight: 2400,
      clientHeight: 820,
      scrollWidth: 260,
      clientWidth: 260,
      parentElement: null,
      getAttribute: () => null,
      getRootNode: () => doc,
      getBoundingClientRect: () => ({ left: 0, top: 0, right: 260, bottom: 820, width: 260, height: 820 }),
    };
    const doc = {
      body: { nodeType: 1, scrollHeight: 4200 },
      documentElement: { nodeType: 1, scrollHeight: 4200, clientHeight: 900 },
      elementsFromPoint: () => [tocSidebar],
    };
    tocSidebar.parentElement = doc.body;
    globalThis.window = { innerWidth: 1440, innerHeight: 900, scrollX: 0, scrollY: 400 };
    globalThis.getComputedStyle = (el) => (
      el === tocSidebar
        ? { overflowY: 'auto', overflowX: 'hidden' }
        : { overflowY: 'visible', overflowX: 'visible' }
    );

    assert.equal(isDocumentWindowScrollable(doc, globalThis.window), true);
    assert.equal(findScrollContainerAtPoint(120, 240, doc), null, 'Narrow sidebar on window-scrolling doc must fall back to window');
    assert.equal(findScrollContainerForRect({ left: 40, top: 180, width: 320, height: 260 }, doc), null);
  } finally {
    globalThis.getComputedStyle = prevCS;
    globalThis.window = prevWin;
  }
});

test('BUG-022 (V3): tiny scrollable widgets are ignored while large SPA main panes still anchor', () => {
  const prevCS = globalThis.getComputedStyle;
  const prevWin = globalThis.window;
  try {
    const tinyBox = {
      nodeType: 1,
      tagName: 'DIV',
      id: 'mini-dropdown',
      scrollHeight: 400,
      clientHeight: 140,
      scrollWidth: 180,
      clientWidth: 180,
      parentElement: null,
      getAttribute: () => null,
      getRootNode: () => doc,
    };
    const spaMain = {
      nodeType: 1,
      tagName: 'MAIN',
      id: 'spa-main',
      scrollHeight: 3200,
      clientHeight: 820,
      scrollWidth: 960,
      clientWidth: 960,
      parentElement: null,
      getAttribute: () => null,
      getRootNode: () => doc,
    };
    const doc = {
      body: { nodeType: 1, scrollHeight: 900 },
      documentElement: { nodeType: 1, scrollHeight: 900, clientHeight: 900 },
      elementsFromPoint: (x) => (x < 250 ? [tinyBox] : [spaMain]),
    };
    tinyBox.parentElement = doc.body;
    spaMain.parentElement = doc.body;
    globalThis.window = { innerWidth: 1440, innerHeight: 900, scrollX: 0, scrollY: 0 };
    globalThis.getComputedStyle = () => ({ overflowY: 'auto', overflowX: 'hidden' });

    assert.equal(findScrollContainerAtPoint(100, 100, doc), null, 'Tiny 180x140 scrollable widget must not hijack anchoring');
    assert.equal(findScrollContainerAtPoint(600, 300, doc), spaMain, 'Large SPA main scroll pane must still anchor normally');
  } finally {
    globalThis.getComputedStyle = prevCS;
    globalThis.window = prevWin;
  }
});

test('BUG-022 (V4): cross-container drawings (path/line/arrow/rect/ellipse) promote to window coords without clip truncation', () => {
  const container = {
    isConnected: true,
    scrollLeft: 0,
    scrollTop: 100,
    getBoundingClientRect: () => ({ left: 0, top: 0, right: 260, bottom: 800, width: 260, height: 800 }),
  };
  const win = { scrollX: 0, scrollY: 300 };
  const doc = { documentElement: { scrollLeft: 0, scrollTop: 300 }, body: { scrollLeft: 0, scrollTop: 300 } };

  // Freehand path crossing from sidebar (x=100) into main content (x=420)
  const crossPath = {
    id: 'd1',
    type: 'path',
    scrollSelector: '#book-toc',
    data: 'M 100 200 L 420 250',
  };
  const promotedPath = promoteDrawingIfCrossesContainer(crossPath, container, win, doc);
  assert.equal(promotedPath, true);
  assert.equal(crossPath.scrollSelector, undefined);
  // container y=200 with scrollTop=100 => viewport y=100 => window y = 100 + 300 = 400
  assert.equal(crossPath.data, 'M 100 400 L 420 450');

  // Arrow crossing container right edge
  const crossArrow = {
    id: 'd2',
    type: 'arrow',
    scrollSelector: '#book-toc',
    x1: '120',
    y1: '180',
    x2: '500',
    y2: '220',
  };
  assert.equal(promoteDrawingIfCrossesContainer(crossArrow, container, win, doc), true);
  assert.equal(crossArrow.scrollSelector, undefined);
  assert.equal(Number(crossArrow.x1), 120);
  assert.equal(Number(crossArrow.y1), 380);
  assert.equal(Number(crossArrow.x2), 500);
  assert.equal(Number(crossArrow.y2), 420);

  // Rect completely inside container stays anchored to container
  const insideRect = {
    id: 'd3',
    type: 'rect',
    scrollSelector: '#book-toc',
    x: '20',
    y: '150',
    w: '180',
    h: '90',
  };
  assert.equal(promoteDrawingIfCrossesContainer(insideRect, container, win, doc), false);
  assert.equal(insideRect.scrollSelector, '#book-toc');
});
