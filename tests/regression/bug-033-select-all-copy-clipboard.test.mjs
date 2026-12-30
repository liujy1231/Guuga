import test from 'node:test';
import assert from 'node:assert/strict';
import {
  serializeSelectionToMarkdown,
  writePlainTextToClipboard,
  getFullNoteMarkdownForCopy,
  createAllNoteSelectionState,
  resolveEditorCopyPayload,
  scheduleShadowClipboardKeydownFallback,
} from '../../src/content/editor/selection-ops.js';

function makeLine(block, { md = '', text = '', attrs = {} } = {}) {
  const _attrs = new Map([['data-block', block], ...Object.entries(attrs)]);
  const classes = new Set(['wn-line']);
  const children = [];
  const el = {
    nodeType: 1,
    tagName: 'DIV',
    childNodes: children,
    parentNode: null,
    isConnected: true,
    classList: {
      add: (...cs) => cs.forEach((c) => classes.add(c)),
      remove: (...cs) => cs.forEach((c) => classes.delete(c)),
      contains: (c) => classes.has(c),
    },
    getAttribute: (k) => (_attrs.has(k) ? _attrs.get(k) : null),
    setAttribute: (k, v) => _attrs.set(k, String(v)),
    get textContent() { return text || this.childNodes.map((c) => c.textContent || '').join(''); },
    set textContent(v) { text = String(v ?? ''); },
    get innerHTML() { return ''; },
    set innerHTML(_v) { children.length = 0; text = ''; },
    appendChild(n) { n.parentNode = el; children.push(n); return n; },
    querySelector: () => null,
    querySelectorAll: () => [],
    closest: () => null,
    _mockMd: md,
  };
  return el;
}

function makeFakeNb(lines) {
  const nb = {
    nodeType: 1,
    tagName: 'DIV',
    childNodes: [...lines],
    get children() { return this.childNodes; },
    get firstElementChild() { return this.childNodes[0] || null; },
    get lastElementChild() { return this.childNodes[this.childNodes.length - 1] || null; },
    get innerHTML() { return ''; },
    set innerHTML(_v) { this.childNodes = []; },
    appendChild(n) { n.parentNode = nb; this.childNodes.push(n); return n; },
    contains(n) {
      let cur = n;
      while (cur) { if (cur === nb) return true; cur = cur.parentNode; }
      return false;
    },
    querySelector: () => null,
    querySelectorAll: () => [],
  };
  lines.forEach((l) => { l.parentNode = nb; });
  return nb;
}

function makeTableBlock(md) {
  const th = { nodeType: 1, tagName: 'TH', textContent: 'A', _md: 'A', dataset: { md: 'A' }, classList: { contains: () => false }, querySelectorAll: () => [], getAttribute: () => null };
  const td = { nodeType: 1, tagName: 'TD', textContent: '1', _md: '1', dataset: { md: '1' }, classList: { contains: () => false }, querySelectorAll: () => [], getAttribute: () => null };
  const tr = { querySelectorAll: (s) => (s === 'td' ? [td] : []) };
  const el = makeLine('table', { attrs: { 'data-aligns': '["left"]' } });
  el.classList.add('wn-table-block');
  el.querySelectorAll = (sel) => {
    if (sel === 'thead tr th') return [th];
    if (sel === 'tbody tr') return [tr];
    return [];
  };
  el._expectedMd = md;
  return el;
}

function makeCodeBlock(lang, code) {
  const el = makeLine('code', { attrs: { 'data-lang': lang, 'data-code': code } });
  el.classList.add('wn-code-block');
  el.querySelector = (sel) => (sel === '.wn-code-input' ? { value: code } : null);
  return el;
}

function makeImageBlock(src, alt = 'image') {
  const item = {
    nodeType: 1,
    classList: { contains: (c) => c === 'wn-img-item' },
    getAttribute: (k) => (k === 'data-src' ? src : (k === 'data-alt' ? alt : '')),
    querySelector: () => null,
  };
  const el = makeLine('image', { attrs: { 'data-src': src, 'data-alt': alt } });
  el.classList.add('wn-img-block');
  el.querySelectorAll = (sel) => (sel === ':scope > .wn-img-item' ? [item] : []);
  return el;
}

test('BUG-033 V1: createAllNoteSelectionState survives Blink collapsing Ctrl+A across leading atomic blocks', () => {
  const tbl = makeTableBlock('| A |\n| :--- |\n| 1 |');
  const guardP = makeLine('p', { text: '' });
  const nb = makeFakeNb([tbl, guardP]);

  let currentRange = null;
  globalThis.document = {
    createRange: () => ({
      startContainer: null,
      startOffset: 0,
      endContainer: null,
      endOffset: 0,
      collapsed: false,
      selectNodeContents(node) { this.target = node; },
      collapse() { this.collapsed = true; },
      setStart(c, o) { this.startContainer = c; this.startOffset = o; },
    }),
    createElement: () => makeLine('p'),
  };
  const sel = {
    get rangeCount() { return currentRange ? 1 : 0; },
    get isCollapsed() { return !currentRange || currentRange.collapsed; },
    getRangeAt: () => currentRange,
    removeAllRanges() { currentRange = null; },
    // Simulate Blink silently collapsing addRange(selectNodeContents(nb)) onto trailing (guardP, 0)
    addRange() {
      currentRange = { startContainer: guardP, startOffset: 0, endContainer: guardP, endOffset: 0, collapsed: true };
    },
  };

  const allSel = createAllNoteSelectionState(nb, () => sel);
  allSel.activate();
  assert.equal(allSel.isActive(), true, 'allSel must stay active even when Blink collapses addRange');
  assert.equal(allSel.syncOnSelectionChange(), true, 'matching post-Ctrl+A selectionchange must keep allSel active');

  // Moving caret to offset 1 clears allSel cleanly
  currentRange = { startContainer: guardP, startOffset: 1, endContainer: guardP, endOffset: 1, collapsed: true };
  assert.equal(allSel.syncOnSelectionChange(), false, 'moving selection must clear allSel');
  assert.equal(allSel.isActive(), false);
});

test('BUG-033 V2: getFullNoteMarkdownForCopy returns exact Markdown without synthetic trailing guard newline', () => {
  const tbl = makeTableBlock('| A |\n| :--- |\n| 1 |');
  const guardP = makeLine('p', { text: '' });
  assert.equal(getFullNoteMarkdownForCopy(makeFakeNb([tbl, guardP])), '| A |\n| :--- |\n| 1 |');

  const notesP = makeLine('p', { text: 'notes' });
  const textNode = { nodeType: 3, textContent: 'notes', parentNode: notesP };
  notesP.childNodes = [textNode];
  assert.equal(getFullNoteMarkdownForCopy(makeFakeNb([tbl, notesP])), '| A |\n| :--- |\n| 1 |\nnotes');

  const h3 = makeLine('h3', { text: 'Title' });
  const h3Text = { nodeType: 3, textContent: 'Title', parentNode: h3 };
  h3.childNodes = [h3Text];
  const code = makeCodeBlock('js', 'const x = 1;');
  assert.equal(
    getFullNoteMarkdownForCopy(makeFakeNb([h3, code, makeLine('p', { text: '' })])),
    '### Title\n```js\nconst x = 1;\n```',
  );

  assert.equal(getFullNoteMarkdownForCopy(makeFakeNb([makeLine('p', { text: '' })])), '');
  assert.equal(
    getFullNoteMarkdownForCopy(makeFakeNb([makeImageBlock('https://example.com/a.png'), makeLine('p', { text: '' })])),
    '![image](https://example.com/a.png)',
  );
});

test('BUG-033 V3: resolveEditorCopyPayload prioritizes allSel over Blink-collapsed or truncated range', () => {
  const tbl = makeTableBlock('| A |\n| :--- |\n| 1 |');
  const p = makeLine('p', { text: 'notes' });
  const tn = { nodeType: 3, textContent: 'notes', parentNode: p, parentElement: p };
  p.childNodes = [tn];
  const nb = makeFakeNb([tbl, p]);

  const allPayload = resolveEditorCopyPayload(nb, {
    allSel: { isActive: () => true },
    activeCell: null,
    range: null,
    serializeTableBlockToMarkdown: () => '| A |\n| :--- |\n| 1 |',
    serializeTableBlockToHtml: () => '<table></table>',
    serializeImageItemMarkdown: () => '',
  });
  assert.deepEqual(allPayload, { kind: 'all', md: '| A |\n| :--- |\n| 1 |\nnotes', html: '' });

  // When allSel is inactive, partial range serializes only the range
  globalThis.document.createRange = () => ({
    selectNodeContents() {},
    setStart() {},
    setEnd() {},
    toString: () => '',
    cloneContents: () => ({ childNodes: [{ nodeType: 3, textContent: 'no' }] }),
  });
  const partialRange = {
    collapsed: false,
    startContainer: tn,
    startOffset: 0,
    endContainer: tn,
    endOffset: 2,
    commonAncestorContainer: tn,
    cloneContents: () => ({ childNodes: [{ nodeType: 3, textContent: 'no' }] }),
    toString: () => 'no',
  };
  const partialPayload = resolveEditorCopyPayload(nb, {
    allSel: { isActive: () => false },
    activeCell: null,
    range: partialRange,
    serializeTableBlockToMarkdown: () => '| A |\n| :--- |\n| 1 |',
    serializeTableBlockToHtml: () => '<table></table>',
    serializeImageItemMarkdown: () => '',
  });
  assert.equal(partialPayload?.kind, 'range');
  assert.equal(partialPayload?.md, 'no');
});

test('BUG-033 V4: writePlainTextToClipboard uses navigator.clipboard and falls back to execCommand copy', async () => {
  const origNav = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const origDoc = globalThis.document;
  try {
    let wrote = null;
    Object.defineProperty(globalThis, 'navigator', {
      configurable: true,
      value: { clipboard: { writeText: async (t) => { wrote = t; } } },
    });
    assert.equal(await writePlainTextToClipboard('hello'), true);
    assert.equal(wrote, 'hello');

    // Fallback when navigator.clipboard is unavailable (HTTP page)
    Object.defineProperty(globalThis, 'navigator', { configurable: true, value: {} });
    let execCopied = '';
    const fakeTa = {
      value: '',
      style: {},
      setAttribute() {},
      focus() {},
      select() {},
      setSelectionRange() {},
      remove() {},
    };
    globalThis.document = {
      createElement: () => fakeTa,
      body: { appendChild() {} },
      execCommand: (cmd) => {
        if (cmd === 'copy') { execCopied = fakeTa.value; return true; }
        return false;
      },
    };
    assert.equal(await writePlainTextToClipboard('fallback-text'), true);
    assert.equal(execCopied, 'fallback-text');
  } finally {
    if (origNav) Object.defineProperty(globalThis, 'navigator', origNav);
    globalThis.document = origDoc;
  }
});

test('BUG-033 V5: scheduleShadowClipboardKeydownFallback runs only when native copy/cut seq did not advance', async () => {
  let copyCalls = 0;
  let cutCalls = 0;
  const st = { lastShadowPasteSeq: 0, lastShadowCopySeq: 0, lastShadowCutSeq: 0 };
  const noteEl = {
    _wnCopySelection: async () => { copyCalls += 1; },
    _wnCutSelection: async () => { cutCalls += 1; },
  };
  const shActive = {
    isConnected: true,
    isContentEditable: true,
    tagName: 'DIV',
    closest: (s) => (s === '.webnote-sticky' ? noteEl : null),
  };
  const makeKey = (key) => ({ key, ctrlKey: true, metaKey: false, altKey: false, shiftKey: false });
  const ctx = { st, shActive, inShadowHost: true, getShadowSelection: () => null, readRawClipboardPayload: async () => ({}), insertPlainTextIntoControl: () => {} };

  // Case 1: Host blocked copy -> seq stays 0 -> fallback fires
  scheduleShadowClipboardKeydownFallback(makeKey('c'), ctx);
  await new Promise((r) => setTimeout(r, 45));
  assert.equal(copyCalls, 1);

  // Case 2: Native copy succeeded -> seq incremented before timer -> NO double write
  scheduleShadowClipboardKeydownFallback(makeKey('c'), ctx);
  st.lastShadowCopySeq += 1;
  await new Promise((r) => setTimeout(r, 45));
  assert.equal(copyCalls, 1);

  // Case 3: Host blocked cut -> seq stays 0 -> fallback fires
  scheduleShadowClipboardKeydownFallback(makeKey('x'), ctx);
  await new Promise((r) => setTimeout(r, 45));
  assert.equal(cutCalls, 1);
});

test('BUG-033 V6: serializeSelectionToMarkdown resolves nb-anchored sub-ranges accurately', () => {
  const p0 = makeLine('p', { text: 'alpha' });
  p0.appendChild({ nodeType: 3, textContent: 'alpha', parentNode: p0 });
  const tbl = makeTableBlock('| A |\n| :--- |\n| 1 |');
  const p2 = makeLine('p', { text: 'omega' });
  p2.appendChild({ nodeType: 3, textContent: 'omega', parentNode: p2 });
  const nb = makeFakeNb([p0, tbl, p2]);

  const origDoc = globalThis.document;
  try {
    globalThis.document = {
      createRange: () => ({
        selectNodeContents() {},
        setStart() {},
        setEnd() {},
        toString: () => '',
        cloneContents: () => ({ childNodes: [{ nodeType: 3, textContent: 'alpha' }] }),
      }),
    };
    const rTableOnly = {
      collapsed: false,
      startContainer: nb,
      startOffset: 1,
      endContainer: nb,
      endOffset: 2,
      commonAncestorContainer: nb,
    };
    assert.equal(serializeSelectionToMarkdown(nb, rTableOnly), '| A |\n| :--- |\n| 1 |');

    const rFirstTwo = {
      collapsed: false,
      startContainer: nb,
      startOffset: 0,
      endContainer: nb,
      endOffset: 2,
      commonAncestorContainer: nb,
    };
    assert.equal(serializeSelectionToMarkdown(nb, rFirstTwo), 'alpha\n| A |\n| :--- |\n| 1 |');
  } finally {
    globalThis.document = origDoc;
  }
});

test('BUG-033 V7: createAllNoteSelectionState falls back to visual editable-line range when Blink collapses Ctrl+A', () => {
  const tbl = makeTableBlock('| A |\n| :--- |\n| 1 |');
  const p = makeLine('p', { text: 'trailing text' });
  p.childNodes.push({ nodeType: 3, textContent: 'trailing text', parentNode: p });
  const nb = makeFakeNb([tbl, p]);

  let currentRange = null;
  const origDoc = globalThis.document;
  try {
    globalThis.document = {
      createRange: () => ({
        target: null,
        startContainer: null,
        startOffset: 0,
        endContainer: null,
        endOffset: 0,
        collapsed: false,
        selectNodeContents(node) { this.target = node; },
        setStart(c, o) { this.startContainer = c; this.startOffset = o; },
        setEnd(c, o) { this.endContainer = c; this.endOffset = o; },
      }),
      createElement: () => makeLine('p'),
    };
    const sel = {
      get rangeCount() { return currentRange ? 1 : 0; },
      get isCollapsed() { return !currentRange || currentRange.collapsed; },
      getRangeAt: () => currentRange,
      removeAllRanges() { currentRange = null; },
      addRange(r) {
        if (r.target === nb) {
          currentRange = { startContainer: p, startOffset: 0, endContainer: p, endOffset: 0, collapsed: true };
        } else {
          currentRange = {
            startContainer: r.startContainer,
            startOffset: r.startOffset,
            endContainer: r.endContainer,
            endOffset: r.endOffset,
            collapsed: false,
          };
        }
      },
    };

    const allSel = createAllNoteSelectionState(nb, () => sel);
    allSel.activate();
    assert.equal(allSel.isActive(), true, 'allSel must stay active');
    assert.equal(sel.isCollapsed, false, 'visual selection must fall back to editable line range');
    assert.equal(currentRange.startContainer, p);
    assert.equal(currentRange.endContainer, p);
    assert.equal(allSel.syncOnSelectionChange(), true, 'syncOnSelectionChange must keep allSel active');
  } finally {
    globalThis.document = origDoc;
  }
});

test('BUG-033 V8: scheduleShadowClipboardKeydownFallback recognizes Ctrl+C/X/V under IME Process/229 via e.code', async () => {
  let copyCalls = 0;
  let cutCalls = 0;
  let pasteCalls = 0;
  const st = { lastShadowPasteSeq: 0, lastShadowCopySeq: 0, lastShadowCutSeq: 0 };
  const noteEl = {
    _wnCopySelection: async () => { copyCalls += 1; },
    _wnCutSelection: async () => { cutCalls += 1; },
    _wnPasteFromClipboard: async () => { pasteCalls += 1; },
  };
  const shActive = {
    isConnected: true,
    isContentEditable: true,
    tagName: 'DIV',
    closest: (s) => (s === '.webnote-sticky' ? noteEl : null),
  };
  const ctx = { st, shActive, inShadowHost: true, getShadowSelection: () => null, readRawClipboardPayload: async () => ({}), insertPlainTextIntoControl: () => {} };

  const makeImeKey = (code) => ({ key: 'Process', keyCode: 229, code, ctrlKey: true, metaKey: false, altKey: false, shiftKey: false });
  scheduleShadowClipboardKeydownFallback(makeImeKey('KeyC'), ctx);
  scheduleShadowClipboardKeydownFallback(makeImeKey('KeyX'), ctx);
  scheduleShadowClipboardKeydownFallback(makeImeKey('KeyV'), ctx);
  await new Promise((r) => setTimeout(r, 45));
  assert.equal(copyCalls, 1, 'IME Ctrl+C must trigger fallback');
  assert.equal(cutCalls, 1, 'IME Ctrl+X must trigger fallback');
  assert.equal(pasteCalls, 1, 'IME Ctrl+V must trigger fallback');
});

test('BUG-033 V9: writePlainTextToClipboard isolates execCommand fallback in Shadow DOM and restores focus & selection', async () => {
  const origNav = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const origDoc = globalThis.document;
  try {
    Object.defineProperty(globalThis, 'navigator', {
      configurable: true,
      value: { clipboard: { writeText: async () => { throw Object.assign(new Error('denied'), { name: 'NotAllowedError' }); } } },
    });

    const bodyChildren = [];
    const shadowChildren = [];
    const shadowFocusCalls = [];
    const restoredRanges = [];
    const savedRange = { id: 'saved-range', cloneRange() { return savedRange; } };
    const prevNb = {
      isConnected: true,
      focus(opts) { shadowFocusCalls.push(opts || true); },
    };
    const fakeSel = {
      rangeCount: 1,
      getRangeAt: () => savedRange,
      removeAllRanges() {},
      addRange(r) { restoredRanges.push(r); },
    };
    let stoppedProp = false;
    let prevented = false;
    const clipData = new Map();
    const copyListeners = [];
    const fakeTa = {
      value: '',
      style: {},
      setAttribute() {},
      focus() {},
      select() {},
      setSelectionRange() {},
      addEventListener(type, fn) { if (type === 'copy') copyListeners.push(fn); },
      removeEventListener(type, fn) {
        const idx = copyListeners.indexOf(fn);
        if (idx >= 0) copyListeners.splice(idx, 1);
      },
      remove() {
        const bi = bodyChildren.indexOf(fakeTa);
        if (bi >= 0) bodyChildren.splice(bi, 1);
        const si = shadowChildren.indexOf(fakeTa);
        if (si >= 0) shadowChildren.splice(si, 1);
      },
    };
    const shadowRoot = {
      activeElement: prevNb,
      appendChild(el) { shadowChildren.push(el); },
      getSelection: () => fakeSel,
    };
    let mountedInShadow = false;
    globalThis.document = {
      activeElement: { id: 'shadow-host', isConnected: true, focus() {} },
      createElement: () => fakeTa,
      body: { appendChild(el) { bodyChildren.push(el); } },
      execCommand(cmd) {
        if (cmd !== 'copy') return false;
        mountedInShadow = shadowChildren.includes(fakeTa) && !bodyChildren.includes(fakeTa);
        const ev = {
          defaultPrevented: false,
          clipboardData: { setData: (k, v) => clipData.set(k, v) },
          preventDefault() { prevented = true; this.defaultPrevented = true; },
          stopPropagation() { stoppedProp = true; },
        };
        for (const fn of [...copyListeners]) fn(ev);
        return true;
      },
    };

    const ok = await writePlainTextToClipboard('shadow-md', { shadowRoot, html: '<p>shadow-md</p>' });
    assert.equal(ok, true);
    assert.equal(mountedInShadow, true, 'temp textarea must be mounted inside shadowRoot, not document.body');
    assert.equal(prevented, true);
    assert.equal(stoppedProp, true, 'copy listener must stopPropagation so host bubble handlers cannot hijack');
    assert.equal(clipData.get('text/plain'), 'shadow-md');
    assert.equal(clipData.get('text/html'), '<p>shadow-md</p>');
    assert.equal(shadowChildren.length, 0, 'temp textarea must be cleaned up');
    assert.equal(shadowFocusCalls.length, 1, 'focus must be restored to shadowRoot activeElement');
    assert.deepEqual(restoredRanges, [savedRange], 'shadow selection range must be restored');
  } finally {
    if (origNav) Object.defineProperty(globalThis, 'navigator', origNav);
    globalThis.document = origDoc;
  }
});

test('BUG-033 V10: writePlainTextToClipboard falls back to offscreen write when host capture-phase hijacks copy event', async () => {
  const origNav = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const origDoc = globalThis.document;
  const origChrome = globalThis.chrome;
  try {
    Object.defineProperty(globalThis, 'navigator', { configurable: true, value: {} });
    const sent = [];
    globalThis.chrome = {
      runtime: {
        sendMessage: async (msg) => { sent.push(msg); return { ok: true }; },
      },
    };
    const copyListeners = [];
    const fakeTa = {
      value: '',
      style: {},
      setAttribute() {},
      focus() {},
      select() {},
      setSelectionRange() {},
      addEventListener(type, fn) { if (type === 'copy') copyListeners.push(fn); },
      removeEventListener(type, fn) {
        const idx = copyListeners.indexOf(fn);
        if (idx >= 0) copyListeners.splice(idx, 1);
      },
      remove() {},
    };
    globalThis.document = {
      activeElement: null,
      createElement: () => fakeTa,
      body: { appendChild() {} },
      execCommand(cmd) {
        if (cmd !== 'copy') return false;
        // Host capture-phase already prevented default and hijacked clipboard!
        const ev = {
          defaultPrevented: true,
          clipboardData: { setData() {} },
          preventDefault() {},
          stopPropagation() {},
        };
        for (const fn of [...copyListeners]) fn(ev);
        return true;
      },
    };

    const ok = await writePlainTextToClipboard('offscreen-md', { html: '<p>offscreen-md</p>' });
    assert.equal(ok, true);
    assert.deepEqual(sent, [{ action: 'WRITE_CLIPBOARD_OFFSCREEN', text: 'offscreen-md', html: '<p>offscreen-md</p>' }]);
  } finally {
    if (origNav) Object.defineProperty(globalThis, 'navigator', origNav);
    globalThis.document = origDoc;
    globalThis.chrome = origChrome;
  }
});

test('BUG-033 V11: mount-editor lets native copy/cut fire on non-collapsed allSel and clipboard-copy delegates fallback', async () => {
  const fs = await import('node:fs');
  const me = fs.readFileSync(new URL('../../src/content/editor/mount-editor.js', import.meta.url), 'utf8');
  const cc = fs.readFileSync(new URL('../../src/content/editor/clipboard-copy.js', import.meta.url), 'utf8');
  assert.match(me, /hasNativeRange[\s\S]{0,200}if \(hasNativeRange\) return;/, 'allSel Ctrl+C/X must pass through native copy/cut when non-collapsed range exists');
  assert.match(cc, /writePlainTextToClipboard\(payload\.md,\s*\{\s*shadowRoot:\s*st\.shadow,\s*html:\s*payload\.html\s*\|\|\s*''\s*\}\)/, 'writeCopyPayloadAsync must pass shadowRoot and html');
  assert.match(cc, /await writePlainTextToClipboard\(md,\s*\{\s*shadowRoot:\s*st\.shadow,\s*html\s*\}\)/, 'copyTableBlockToClipboard must fall back to writePlainTextToClipboard');
  assert.match(cc, /await writePlainTextToClipboard\(md,\s*\{\s*shadowRoot:\s*st\.shadow\s*\}\)/, 'copyImageBlockToClipboard must fall back to writePlainTextToClipboard');
});
