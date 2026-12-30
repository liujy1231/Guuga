import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createContextMenuModule } from '../../src/content/editor/context-menu.js';
import { normalizeShortcutKey } from '../../src/content/state.js';

function makeEl(tag, { attrs = {}, classes = [], text = '' } = {}) {
  const attrMap = new Map(Object.entries(attrs));
  const classSet = new Set(classes);
  const children = [];
  const listeners = new Map();
  let _text = text;
  const el = {
    nodeType: 1,
    tagName: tag.toUpperCase(),
    childNodes: children,
    parentNode: null,
    isConnected: true,
    dataset: {},
    style: { setProperty() {}, removeProperty() {} },
    classList: {
      add: (...cs) => cs.forEach((c) => classSet.add(c)),
      remove: (...cs) => cs.forEach((c) => classSet.delete(c)),
      contains: (c) => classSet.has(c),
    },
    get children() { return children.filter((c) => c.nodeType === 1); },
    get firstChild() { return children[0] || null; },
    get firstElementChild() { return this.children[0] || null; },
    get lastElementChild() { const cs = this.children; return cs[cs.length - 1] || null; },
    get textContent() {
      if (children.length > 0) return children.map((c) => c.textContent || '').join('');
      return _text;
    },
    set textContent(v) { children.length = 0; _text = String(v ?? ''); },
    get innerHTML() { return ''; },
    set innerHTML(v) {
      children.length = 0;
      _text = '';
      if (typeof v === 'string' && v.includes('data-cmd=')) {
        const re = /data-cmd="([^"]+)"([^>]*)>/g;
        let m;
        while ((m = re.exec(v)) !== null) {
          const btn = makeEl('button', { attrs: { 'data-cmd': m[1] } });
          btn.dataset.cmd = m[1];
          btn.disabled = /\bdisabled\b/.test(m[2]);
          el.appendChild(btn);
        }
      }
    },
    getAttribute: (k) => (attrMap.has(k) ? attrMap.get(k) : null),
    setAttribute: (k, v) => attrMap.set(k, String(v)),
    removeAttribute: (k) => attrMap.delete(k),
    appendChild(n) { n.parentNode = el; n.parentElement = el; children.push(n); return n; },
    append(...ns) { ns.forEach((n) => el.appendChild(typeof n === 'string' ? makeText(n) : n)); },
    after(n) {
      if (!el.parentNode) return;
      const arr = el.parentNode.childNodes;
      const i = arr.indexOf(el);
      if (i >= 0) { n.parentNode = el.parentNode; n.parentElement = el.parentNode; arr.splice(i + 1, 0, n); }
    },
    before(n) {
      if (!el.parentNode) return;
      const arr = el.parentNode.childNodes;
      const i = arr.indexOf(el);
      if (i >= 0) { n.parentNode = el.parentNode; n.parentElement = el.parentNode; arr.splice(i, 0, n); }
    },
    replaceWith(...ns) {
      if (!el.parentNode) return;
      const arr = el.parentNode.childNodes;
      const i = arr.indexOf(el);
      if (i >= 0) {
        ns.forEach((n) => { n.parentNode = el.parentNode; n.parentElement = el.parentNode; });
        arr.splice(i, 1, ...ns);
      }
    },
    remove() {
      if (!el.parentNode) return;
      const arr = el.parentNode.childNodes;
      const i = arr.indexOf(el);
      if (i >= 0) arr.splice(i, 1);
      el.parentNode = null;
    },
    contains(n) {
      let cur = n;
      while (cur) { if (cur === el) return true; cur = cur.parentNode; }
      return false;
    },
    closest(sel) {
      let cur = el;
      while (cur) {
        if (matchesSimple(cur, sel)) return cur;
        cur = cur.parentNode;
      }
      return null;
    },
    querySelector(sel) { return el.querySelectorAll(sel)[0] || null; },
    querySelectorAll(sel) {
      const out = [];
      const walk = (node) => {
        for (const ch of node.childNodes || []) {
          if (ch.nodeType === 1) {
            if (matchesSimple(ch, sel)) out.push(ch);
            walk(ch);
          }
        }
      };
      walk(el);
      return out;
    },
    getBoundingClientRect: () => ({ left: 10, top: 10, right: 100, bottom: 30, width: 90, height: 20 }),
    focus() {},
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    dispatchEvent(ev) {
      (listeners.get(ev.type) || []).forEach((fn) => fn(ev));
      return true;
    },
    offsetWidth: 200,
    offsetHeight: 300,
  };
  return el;
}

function makeText(s) {
  return {
    nodeType: 3,
    textContent: s,
    parentNode: null,
    parentElement: null,
    replaceWith(...ns) {
      if (!this.parentNode) return;
      const arr = this.parentNode.childNodes;
      const i = arr.indexOf(this);
      if (i >= 0) {
        ns.forEach((n) => { n.parentNode = this.parentNode; n.parentElement = this.parentNode; });
        arr.splice(i, 1, ...ns);
      }
    },
    closest(sel) { return this.parentElement?.closest?.(sel) || null; },
  };
}

function matchesSimple(el, selGroup) {
  return selGroup.split(',').map((s) => s.trim()).some((sel) => {
    if (sel === '[data-cmd]') return el.getAttribute('data-cmd') !== null;
    if (sel === '[data-sub]') return el.getAttribute('data-sub') !== null;
    const dataCmdM = sel.match(/^\[data-cmd="([^"]+)"\]$/);
    if (dataCmdM) return el.getAttribute('data-cmd') === dataCmdM[1];
    if (sel.startsWith('#')) return el.id === sel.slice(1);
    if (sel.startsWith('.')) return sel.slice(1).split('.').every((c) => el.classList.contains(c));
    return el.tagName === sel.toUpperCase();
  });
}

function setupFakeEnv() {
  const origDoc = globalThis.document;
  const origWin = globalThis.window;
  const origNav = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  let currentRange = null;
  const sel = {
    get rangeCount() { return currentRange ? 1 : 0; },
    get isCollapsed() { return !currentRange || currentRange.collapsed; },
    getRangeAt: () => currentRange,
    removeAllRanges() { currentRange = null; },
    addRange(r) { currentRange = r; },
  };
  const shadow = makeEl('div');
  shadow._wnCtxListenersBound = true;
  globalThis.window = { innerWidth: 1280, innerHeight: 800 };
  globalThis.document = {
    createElement: (tag) => makeEl(tag),
    createTextNode: (t) => makeText(t),
    createDocumentFragment: () => makeEl('fragment'),
    createRange: () => ({
      startContainer: null,
      startOffset: 0,
      endContainer: null,
      endOffset: 0,
      collapsed: true,
      commonAncestorContainer: null,
      selectNodeContents(node) {
        this.startContainer = node;
        this.startOffset = 0;
        this.endContainer = node;
        this.endOffset = node.childNodes.length;
        this.commonAncestorContainer = node;
        this.collapsed = node.childNodes.length === 0;
      },
      setStart(c, o) { this.startContainer = c; this.startOffset = o; this.collapsed = false; },
      setEnd(c, o) { this.endContainer = c; this.endOffset = o; this.collapsed = false; },
      collapse() { this.collapsed = true; },
      toString() { return this._text ?? ''; },
      deleteContents() { this._deleted = true; },
      insertNode(n) {
        if (this.startContainer?.appendChild) this.startContainer.appendChild(n);
      },
    }),
    querySelector: () => null,
    addEventListener() {},
  };
  return {
    shadow,
    sel,
    setRange(r) { currentRange = r; },
    restore() {
      globalThis.document = origDoc;
      globalThis.window = origWin;
      if (origNav) Object.defineProperty(globalThis, 'navigator', origNav);
    },
  };
}

function makeDeps(shadow, sel, extra = {}) {
  return {
    state: { shadow, lastShadowCopySeq: 0, lastShadowCutSeq: 0 },
    clipFromClipboardToActiveNote: async () => {},
    closeDropdowns: () => {},
    compressImageBlob: async (b) => b,
    getShadowSelection: () => sel,
    showToast: () => {},
    ...extra,
  };
}

test('BUG-034 V1: toggleInlineToken rejects cross-block, table, and nb-anchored ranges without mutating DOM', () => {
  const env = setupFakeEnv();
  try {
    const mod = createContextMenuModule(makeDeps(env.shadow, env.sel));
    const nb = makeEl('div', { classes: ['nb'] });
    const p0 = makeEl('div', { attrs: { 'data-block': 'p' }, classes: ['wn-line'] });
    const t0 = makeText('hello');
    p0.appendChild(t0);
    const tbl = makeEl('div', { attrs: { 'data-block': 'table' }, classes: ['wn-line', 'wn-table-block'] });
    const td = makeEl('td');
    const tdText = makeText('cell');
    td.appendChild(tdText);
    tbl.appendChild(td);
    const p2 = makeEl('div', { attrs: { 'data-block': 'p' }, classes: ['wn-line'] });
    const t2 = makeText('world');
    p2.appendChild(t2);
    nb.append(p0, tbl, p2);

    let persistCalls = 0;
    let histCalls = 0;
    let deleteCalled = false;
    const mkRange = (sc, ec, cac, text = 'hello world') => ({
      startContainer: sc,
      startOffset: 0,
      endContainer: ec,
      endOffset: 5,
      commonAncestorContainer: cac,
      collapsed: false,
      toString: () => text,
      deleteContents() { deleteCalled = true; },
      insertNode() {},
    });

    // Cross-block range
    assert.equal(mod.toggleInlineToken(nb, 'bold', () => { persistCalls++; }, mkRange(t0, t2, nb), () => { histCalls++; }), false);
    // Inside table (atomic block)
    assert.equal(mod.toggleInlineToken(nb, 'bold', () => { persistCalls++; }, mkRange(tdText, tdText, td, 'cell'), () => { histCalls++; }), false);
    // nb-anchored range
    assert.equal(mod.toggleInlineToken(nb, 'bold', () => { persistCalls++; }, mkRange(nb, nb, nb), () => { histCalls++; }), false);
    assert.equal(deleteCalled, false, 'deleteContents must never run on rejected ranges');
    assert.equal(persistCalls, 0);
    assert.equal(histCalls, 0);
    assert.equal(nb.children.length, 3);

    // Single editable line selection succeeds and records history
    const singleR = mkRange(t0, t0, p0, 'hello');
    assert.equal(mod.toggleInlineToken(nb, 'bold', () => { persistCalls++; }, singleR, () => { histCalls++; }), true);
    assert.equal(deleteCalled, true);
    assert.equal(histCalls, 1);
    assert.equal(persistCalls, 1);
  } finally {
    env.restore();
  }
});

test('BUG-034 V2: clearSelectionInEditor unwraps tokens across non-atomic lines while preserving atomic tables', () => {
  const env = setupFakeEnv();
  try {
    const mod = createContextMenuModule(makeDeps(env.shadow, env.sel));
    const nb = makeEl('div', { classes: ['nb'] });
    const p0 = makeEl('div', { attrs: { 'data-block': 'p' }, classes: ['wn-line'] });
    const boldTok = makeEl('span', { attrs: { 'data-kind': 'bold', 'data-md': '**bold**' }, classes: ['wn-lp-token'] });
    const boldBody = makeEl('span', { classes: ['wn-tok-body'], text: 'bold' });
    boldTok.appendChild(boldBody);
    p0.append(boldTok, makeText(' text'));

    const tbl = makeEl('div', { attrs: { 'data-block': 'table' }, classes: ['wn-line', 'wn-table-block'] });
    const tblTok = makeEl('span', { attrs: { 'data-kind': 'bold', 'data-md': '**keep**' }, classes: ['wn-lp-token'] });
    tblTok.appendChild(makeEl('span', { classes: ['wn-tok-body'], text: 'keep' }));
    tbl.appendChild(tblTok);

    const p2 = makeEl('div', { attrs: { 'data-block': 'p' }, classes: ['wn-line'] });
    const codeTok = makeEl('span', { attrs: { 'data-kind': 'code', 'data-md': '`code`' }, classes: ['wn-lp-token'] });
    codeTok.appendChild(makeEl('span', { classes: ['wn-tok-body'], text: 'code' }));
    p2.append(codeTok, makeText(' end'));
    nb.append(p0, tbl, p2);

    let deleteCalled = false;
    let histCalls = 0;
    let persistCalls = 0;
    const fullNbRange = {
      startContainer: nb,
      startOffset: 0,
      endContainer: nb,
      endOffset: 3,
      commonAncestorContainer: nb,
      collapsed: false,
      toString: () => 'bold text keep code end',
      deleteContents() { deleteCalled = true; },
      insertNode() {},
    };

    const res = mod.clearSelectionInEditor(nb, () => { persistCalls++; }, fullNbRange, () => { histCalls++; });
    assert.equal(res, true);
    assert.equal(deleteCalled, false, 'cross-block clear must never call deleteContents');
    assert.equal(nb.children.length, 3, 'table and lines must remain intact');
    assert.equal(nb.children[1], tbl, 'table element must be preserved');
    assert.equal(p0.querySelectorAll('.wn-lp-token').length, 0, 'bold token in p0 must be unwrapped');
    assert.equal(p2.querySelectorAll('.wn-lp-token').length, 0, 'code token in p2 must be unwrapped');
    assert.equal(tbl.querySelectorAll('.wn-lp-token').length, 1, 'tokens inside atomic table must not be touched');
    assert.equal(histCalls, 1);
    assert.equal(persistCalls, 1);
  } finally {
    env.restore();
  }
});

test('BUG-034 V3: setLineBlockType guards atomic blocks and converts todo to clean heading', () => {
  const env = setupFakeEnv();
  try {
    const mod = createContextMenuModule(makeDeps(env.shadow, env.sel));
    const nb = makeEl('div', { classes: ['nb'] });
    const tbl = makeEl('div', { attrs: { 'data-block': 'table' }, classes: ['wn-line', 'wn-table-block'] });
    const todo = makeEl('div', { attrs: { 'data-block': 'todo', 'data-checked': 'false' }, classes: ['wn-line'] });
    const cb = makeEl('input', { attrs: { type: 'checkbox' }, classes: ['wn-todo-cb'] });
    const todoTxt = makeEl('div', { classes: ['wn-todo-text'] });
    todoTxt.appendChild(makeText('Task item'));
    todo.append(cb, todoTxt);
    nb.append(tbl, todo);

    let histCalls = 0;
    let persistCalls = 0;
    mod.setLineBlockType(nb, tbl, 'h1', () => { persistCalls++; }, () => { histCalls++; });
    assert.equal(tbl.getAttribute('data-block'), 'table', 'atomic table block must not be changed to h1');
    assert.equal(histCalls, 0);
    assert.equal(persistCalls, 0);

    mod.setLineBlockType(nb, todo, 'h1', () => { persistCalls++; }, () => { histCalls++; });
    assert.equal(nb.children[1].getAttribute('data-block'), 'h1');
    assert.equal(nb.children[1].querySelector('.wn-todo-cb'), null, 'todo checkbox must be removed');
    assert.equal(histCalls, 1);
    assert.equal(persistCalls, 1);
  } finally {
    env.restore();
  }
});

test('BUG-034 V4: openRichContextMenu supports copy, cut, and paste inside codeblock textarea', async () => {
  const env = setupFakeEnv();
  try {
    let copiedText = '';
    const inserted = [];
    Object.defineProperty(globalThis, 'navigator', {
      configurable: true,
      value: { clipboard: { writeText: async (txt) => { copiedText = txt; } } },
    });
    const mod = createContextMenuModule(makeDeps(env.shadow, env.sel, {
      insertPlainTextIntoControl: (ctrl, txt) => { inserted.push({ ctrl, txt }); },
      readRawClipboardPayload: async () => ({ plain: 'PASTED_CODE' }),
    }));
    const noteEl = makeEl('div', { classes: ['webnote-sticky'] });
    noteEl._wnIsAllSelected = () => false;
    const nb = makeEl('div', { classes: ['nb'] });
    const codeInput = makeEl('textarea', { classes: ['wn-code-input'] });
    codeInput.value = 'const x = 1;';
    codeInput.selectionStart = 6;
    codeInput.selectionEnd = 11;
    codeInput.setRangeText = (rep, s, e) => {
      codeInput.value = codeInput.value.slice(0, s) + rep + codeInput.value.slice(e);
    };
    let inputFired = false;
    codeInput.addEventListener('input', () => { inputFired = true; });

    mod.openRichContextMenu(20, 20, {
      nb,
      savedRange: null,
      persist: () => {},
      pushHistory: () => {},
      noteEl,
      note: { id: 'n1' },
      cellEl: null,
      lineEl: null,
      codeInput,
    });

    const menu = env.shadow.querySelector('#wn-ctx-menu');
    const copyBtn = menu.querySelector('[data-cmd="edit-copy"]');
    const cutBtn = menu.querySelector('[data-cmd="edit-cut"]');
    const pasteBtn = menu.querySelector('[data-cmd="edit-paste"]');
    assert.ok(copyBtn && !copyBtn.disabled, 'edit-copy must be enabled for textarea selection');
    assert.ok(cutBtn && !cutBtn.disabled, 'edit-cut must be enabled for textarea selection');

    await copyBtn.onmousedown({ preventDefault() {}, stopPropagation() {} });
    await new Promise((r) => setTimeout(r, 10));
    assert.equal(copiedText, 'x = 1');

    codeInput.selectionStart = 6;
    codeInput.selectionEnd = 11;
    await cutBtn.onmousedown({ preventDefault() {}, stopPropagation() {} });
    await new Promise((r) => setTimeout(r, 10));
    assert.equal(codeInput.value, 'const ;');
    assert.equal(inputFired, true);

    await pasteBtn.onmousedown({ preventDefault() {}, stopPropagation() {} });
    await new Promise((r) => setTimeout(r, 10));
    assert.deepEqual(inserted, [{ ctrl: codeInput, txt: 'PASTED_CODE' }]);
  } finally {
    env.restore();
  }
});

test('BUG-034 V5: normalizeShortcutKey & static contract checks for IME, hr selection, allSel lifecycle, blur guard, and single-line paste', () => {
  assert.equal(normalizeShortcutKey({ key: 'A' }), 'a');
  assert.equal(normalizeShortcutKey({ key: 'Process', code: 'KeyA' }), 'a');
  assert.equal(normalizeShortcutKey({ key: 'Process', code: 'KeyC' }), 'c');
  assert.equal(normalizeShortcutKey({ key: 'Process', code: 'Digit1' }), '1');
  assert.equal(normalizeShortcutKey({ key: 'Process', code: 'Digit0' }), '0');
  assert.equal(normalizeShortcutKey({ key: 'Process', code: '' }), '');
  assert.equal(normalizeShortcutKey(null), '');

  const me = fs.readFileSync(new URL('../../src/content/editor/mount-editor.js', import.meta.url), 'utf8');
  const ch = fs.readFileSync(new URL('../../src/content/editor/caret-history.js', import.meta.url), 'utf8');
  const po = fs.readFileSync(new URL('../../src/content/editor/paste-ops.js', import.meta.url), 'utf8');
  const ka = fs.readFileSync(new URL('../../src/content/editor/keyboard-atomic.js', import.meta.url), 'utf8');
  const ks = fs.readFileSync(new URL('../../src/content/editor/keyboard-shortcuts.js', import.meta.url), 'utf8');
  const idx = fs.readFileSync(new URL('../../src/content/index.js', import.meta.url), 'utf8');

  assert.match(me, /const kLow = normalizeShortcutKey\(e\);/, 'mount-editor.js must delegate kLow to normalizeShortcutKey');
  assert.match(me, /\.wn-line\[data-block="hr"\]\.is-selected/, 'clearAtomicSelections must cover hr');
  assert.match(ka, /\.wn-line\[data-block="hr"\]\.is-selected/, '0e. must cover hr');
  assert.match(ch, /function restoreFromMarkdown\(entry\)\s*\{\s*allSel\.clear\(\);/, 'restoreFromMarkdown must clear allSel');
  assert.match(me, /compositionstart[\s\S]{0,160}allSel\.isActive\(\)/, 'compositionstart must clear/replace active allSel');
  assert.match(me, /if \(st\.shadow\?\.activeElement === nb \|\| nb\.contains\(st\.shadow\?\.activeElement\)\) return;/, 'blur 60ms timer must guard activeElement');
  assert.match(po, /if \(range && range\.collapsed && range\.startContainer === nb\)/, 'paste nb-anchored check must require range.collapsed');
  const shortcutSection = ks.slice(ks.indexOf('// 1. Standard Markdown & IDE Shortcuts'), ks.indexOf('if (!range) return'));
  assert.doesNotMatch(shortcutSection, /const k = e\.key\.toLowerCase\(\)/, 'section 1 shortcuts must use kLow instead of e.key.toLowerCase()');
  assert.match(idx, /normalizeShortcutKey\(e\) === 'c'/, 'index.js formula Ctrl+C must use normalizeShortcutKey');
});
