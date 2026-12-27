import test from 'node:test';
import assert from 'node:assert/strict';

// ── Lightweight DOM stub sufficient to exercise real editor ES modules in Node ──
function parseSimpleHtml(html) {
  const tokens = [];
  const re = /<!--[\s\S]*?-->|<\/([a-zA-Z0-9-]+)>|<([a-zA-Z0-9-]+)([^>]*)>|([^<]+)/g;
  let m;
  while ((m = re.exec(html)) !== null) {
    if (m[1]) tokens.push({ type: 'close', tag: m[1].toUpperCase() });
    else if (m[2]) {
      const attrs = {};
      const attrRe = /([a-zA-Z_:][a-zA-Z0-9_.:-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
      let am;
      const rawAttrs = m[3] || '';
      const selfClose = /\/\s*$/.test(rawAttrs) || ['BR', 'HR', 'IMG', 'INPUT', 'COL', 'META', 'LINK'].includes(m[2].toUpperCase());
      while ((am = attrRe.exec(rawAttrs)) !== null) {
        attrs[am[1].toLowerCase()] = am[2] ?? am[3] ?? am[4] ?? '';
      }
      tokens.push({ type: 'open', tag: m[2].toUpperCase(), attrs, selfClose });
    } else if (m[4]) {
      tokens.push({ type: 'text', value: m[4] });
    }
  }
  const root = createEl('DIV');
  const stack = [root];
  for (const tok of tokens) {
    const top = stack[stack.length - 1];
    if (tok.type === 'text') {
      top.appendChild(createText(tok.value));
    } else if (tok.type === 'open') {
      const el = createEl(tok.tag);
      for (const [k, v] of Object.entries(tok.attrs)) el.setAttribute(k, v);
      top.appendChild(el);
      if (!tok.selfClose) stack.push(el);
    } else if (tok.type === 'close') {
      for (let i = stack.length - 1; i > 0; i--) {
        if (stack[i].tagName === tok.tag) {
          stack.length = i;
          break;
        }
      }
    }
  }
  return root;
}

function matchesSimpleSelector(el, sel) {
  if (!el || el.nodeType !== 1) return false;
  sel = sel.trim();
  if (!sel) return false;
  if (sel.includes(',')) return sel.split(',').some((s) => matchesSimpleSelector(el, s));
  if (sel.startsWith(':scope > ')) return matchesSimpleSelector(el, sel.slice(9));
  const parts = sel.split(/\s+/);
  if (parts.length > 1) {
    if (!matchesSimpleSelector(el, parts[parts.length - 1])) return false;
    let cur = el.parentElement;
    for (let i = parts.length - 2; i >= 0; i--) {
      if (parts[i] === '>') {
        i--;
        if (!cur || !matchesSimpleSelector(cur, parts[i])) return false;
        cur = cur.parentElement;
      } else {
        while (cur && !matchesSimpleSelector(cur, parts[i])) cur = cur.parentElement;
        if (!cur) return false;
        cur = cur.parentElement;
      }
    }
    return true;
  }
  const attrMatches = [];
  const base = sel.replace(/\[([^\]]+)\]/g, (_, body) => {
    attrMatches.push(body);
    return '';
  });
  const classMatches = [];
  let idMatch = null;
  const tagPart = base
    .replace(/#([a-zA-Z0-9_-]+)/g, (_, id) => { idMatch = id; return ''; })
    .replace(/\.([a-zA-Z0-9_-]+)/g, (_, c) => { classMatches.push(c); return ''; })
    .trim();
  if (tagPart && tagPart !== '*' && el.tagName !== tagPart.toUpperCase()) return false;
  if (idMatch && el.getAttribute('id') !== idMatch) return false;
  for (const c of classMatches) if (!el.classList.contains(c)) return false;
  for (const am of attrMatches) {
    const eq = am.indexOf('=');
    if (eq === -1) {
      if (!el.hasAttribute(am.trim())) return false;
    } else {
      const k = am.slice(0, eq).trim();
      const v = am.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
      if (el.getAttribute(k) !== v) return false;
    }
  }
  return true;
}

function createClassList(el) {
  const getSet = () => new Set((el.getAttribute('class') || '').split(/\s+/).filter(Boolean));
  const save = (set) => {
    const val = Array.from(set).join(' ');
    if (val) el._attrs.set('class', val);
    else el._attrs.delete('class');
  };
  return {
    add(...cls) { const s = getSet(); cls.forEach((c) => c && s.add(c)); save(s); },
    remove(...cls) { const s = getSet(); cls.forEach((c) => s.delete(c)); save(s); },
    toggle(c, force) {
      const s = getSet();
      const next = force === undefined ? !s.has(c) : !!force;
      if (next) s.add(c); else s.delete(c);
      save(s);
      return next;
    },
    contains(c) { return getSet().has(c); },
  };
}

function createText(text) {
  return {
    nodeType: 3,
    textContent: String(text ?? ''),
    parentNode: null,
    get parentElement() { return this.parentNode && this.parentNode.nodeType === 1 ? this.parentNode : null; },
    get previousSibling() {
      if (!this.parentNode) return null;
      const i = this.parentNode.childNodes.indexOf(this);
      return i > 0 ? this.parentNode.childNodes[i - 1] : null;
    },
    get nextSibling() {
      if (!this.parentNode) return null;
      const i = this.parentNode.childNodes.indexOf(this);
      return i >= 0 && i + 1 < this.parentNode.childNodes.length ? this.parentNode.childNodes[i + 1] : null;
    },
    cloneNode() { return createText(this.textContent); },
    after(...nodes) {
      if (!this.parentNode) return;
      const p = this.parentNode;
      let idx = p.childNodes.indexOf(this) + 1;
      for (const n of nodes) {
        const node = typeof n === 'string' ? createText(n) : n;
        node.parentNode = p;
        p.childNodes.splice(idx++, 0, node);
      }
    },
    remove() {
      if (!this.parentNode) return;
      const idx = this.parentNode.childNodes.indexOf(this);
      if (idx >= 0) this.parentNode.childNodes.splice(idx, 1);
      this.parentNode = null;
    },
    replaceWith(...nodes) {
      if (!this.parentNode) return;
      const p = this.parentNode;
      const idx = p.childNodes.indexOf(this);
      if (idx < 0) return;
      p.childNodes.splice(idx, 1);
      this.parentNode = null;
      let at = idx;
      for (const n of nodes) {
        const node = typeof n === 'string' ? createText(n) : n;
        if (node.nodeType === 11) {
          for (const ch of [...node.childNodes]) {
            ch.parentNode = p;
            p.childNodes.splice(at++, 0, ch);
          }
          node.childNodes.length = 0;
        } else {
          node.parentNode = p;
          p.childNodes.splice(at++, 0, node);
        }
      }
    },
  };
}

function createFragment() {
  const frag = {
    nodeType: 11,
    childNodes: [],
    appendChild(child) {
      if (!child) return child;
      if (child.nodeType === 11) {
        const list = [...child.childNodes];
        child.childNodes.length = 0;
        list.forEach((c) => frag.appendChild(c));
        return child;
      }
      child.parentNode = frag;
      frag.childNodes.push(child);
      return child;
    },
    append(...nodes) { nodes.forEach((n) => frag.appendChild(typeof n === 'string' ? createText(n) : n)); },
  };
  return frag;
}

function createEl(tagName) {
  const _attrs = new Map();
  const _listeners = new Map();
  const _style = {
    setProperty(name, value) { this[name] = String(value); },
    removeProperty(name) { delete this[name]; },
  };
  let _innerHTML = '';
  const el = {
    nodeType: 1,
    tagName: tagName.toUpperCase(),
    _attrs,
    childNodes: [],
    parentNode: null,
    isConnected: false,
    style: _style,
    offsetWidth: 0,
    offsetHeight: 0,
    offsetLeft: 0,
    offsetTop: 0,
    draggable: false,
    title: '',
    type: '',
    target: '',
    rel: '',
    alt: '',
    _rect: { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 },
    get className() { return _attrs.get('class') || ''; },
    set className(v) { if (v) _attrs.set('class', String(v)); else _attrs.delete('class'); },
    get id() { return _attrs.get('id') || ''; },
    set id(v) { if (v) _attrs.set('id', String(v)); else _attrs.delete('id'); },
    get href() { return _attrs.get('href') || ''; },
    set href(v) { _attrs.set('href', String(v)); },
    get src() { return _attrs.get('src') || ''; },
    set src(v) { _attrs.set('src', String(v)); },
    get dataset() {
      return new Proxy({}, {
        get(_, key) {
          const attr = 'data-' + String(key).replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
          return _attrs.has(attr) ? _attrs.get(attr) : undefined;
        },
        set(_, key, val) {
          const attr = 'data-' + String(key).replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
          _attrs.set(attr, String(val));
          return true;
        },
      });
    },
    get parentElement() { return this.parentNode && this.parentNode.nodeType === 1 ? this.parentNode : null; },
    get children() { return this.childNodes.filter((n) => n.nodeType === 1); },
    get previousSibling() {
      if (!this.parentNode) return null;
      const i = this.parentNode.childNodes.indexOf(this);
      return i > 0 ? this.parentNode.childNodes[i - 1] : null;
    },
    get nextSibling() {
      if (!this.parentNode) return null;
      const i = this.parentNode.childNodes.indexOf(this);
      return i >= 0 && i + 1 < this.parentNode.childNodes.length ? this.parentNode.childNodes[i + 1] : null;
    },
    get previousElementSibling() {
      let cur = this.previousSibling;
      while (cur && cur.nodeType !== 1) cur = cur.previousSibling;
      return cur;
    },
    get nextElementSibling() {
      let cur = this.nextSibling;
      while (cur && cur.nodeType !== 1) cur = cur.nextSibling;
      return cur;
    },
    get textContent() { return this.childNodes.map((c) => c.textContent).join(''); },
    set textContent(v) {
      this.childNodes.length = 0;
      if (v !== '' && v !== null && v !== undefined) this.appendChild(createText(String(v)));
    },
    get innerHTML() { return _innerHTML; },
    set innerHTML(html) {
      _innerHTML = String(html ?? '');
      this.childNodes.length = 0;
      if (!_innerHTML) return;
      const parsed = parseSimpleHtml(_innerHTML);
      for (const ch of [...parsed.childNodes]) this.appendChild(ch);
    },
    getAttribute(k) { return _attrs.has(k.toLowerCase()) ? _attrs.get(k.toLowerCase()) : null; },
    setAttribute(k, v) { _attrs.set(k.toLowerCase(), String(v)); },
    removeAttribute(k) { _attrs.delete(k.toLowerCase()); },
    hasAttribute(k) { return _attrs.has(k.toLowerCase()); },
    getBoundingClientRect() { return { ...el._rect }; },
    appendChild(child) {
      if (!child) return child;
      if (child.nodeType === 11) {
        const list = [...child.childNodes];
        child.childNodes.length = 0;
        list.forEach((c) => el.appendChild(c));
        return child;
      }
      if (child.parentNode) child.remove();
      child.parentNode = el;
      if (el.isConnected) markConnected(child, true);
      el.childNodes.push(child);
      return child;
    },
    append(...nodes) { nodes.forEach((n) => el.appendChild(typeof n === 'string' ? createText(n) : n)); },
    prepend(child) {
      const node = typeof child === 'string' ? createText(child) : child;
      if (node.parentNode) node.remove();
      node.parentNode = el;
      if (el.isConnected) markConnected(node, true);
      el.childNodes.unshift(node);
    },
    before(...nodes) {
      if (!el.parentNode) return;
      const p = el.parentNode;
      let idx = p.childNodes.indexOf(el);
      for (const n of nodes) {
        const node = typeof n === 'string' ? createText(n) : n;
        if (node.parentNode) node.remove();
        node.parentNode = p;
        if (p.isConnected) markConnected(node, true);
        p.childNodes.splice(idx++, 0, node);
      }
    },
    after(...nodes) {
      if (!el.parentNode) return;
      const p = el.parentNode;
      let idx = p.childNodes.indexOf(el) + 1;
      for (const n of nodes) {
        const node = typeof n === 'string' ? createText(n) : n;
        if (node.parentNode) node.remove();
        node.parentNode = p;
        if (p.isConnected) markConnected(node, true);
        p.childNodes.splice(idx++, 0, node);
      }
    },
    after(...nodes) {
      if (!this.parentNode) return;
      const p = this.parentNode;
      let idx = p.childNodes.indexOf(this) + 1;
      for (const n of nodes) {
        const node = typeof n === 'string' ? createText(n) : n;
        node.parentNode = p;
        p.childNodes.splice(idx++, 0, node);
      }
    },
    remove() {
      if (!el.parentNode) return;
      const idx = el.parentNode.childNodes.indexOf(el);
      if (idx >= 0) el.parentNode.childNodes.splice(idx, 1);
      el.parentNode = null;
      markConnected(el, false);
    },
    replaceWith(...nodes) {
      if (!el.parentNode) return;
      const p = el.parentNode;
      const idx = p.childNodes.indexOf(el);
      if (idx < 0) return;
      p.childNodes.splice(idx, 1);
      el.parentNode = null;
      markConnected(el, false);
      let at = idx;
      for (const n of nodes) {
        const node = typeof n === 'string' ? createText(n) : n;
        if (node.nodeType === 11) {
          for (const ch of [...node.childNodes]) {
            ch.parentNode = p;
            if (p.isConnected) markConnected(ch, true);
            p.childNodes.splice(at++, 0, ch);
          }
          node.childNodes.length = 0;
        } else {
          if (node.parentNode) node.remove();
          node.parentNode = p;
          if (p.isConnected) markConnected(node, true);
          p.childNodes.splice(at++, 0, node);
        }
      }
    },
    contains(target) {
      if (!target) return false;
      if (target === el) return true;
      for (const ch of el.childNodes) {
        if (ch === target || (ch.nodeType === 1 && ch.contains(target))) return true;
      }
      return false;
    },
    closest(sel) {
      let cur = el;
      while (cur && cur.nodeType === 1) {
        if (matchesSimpleSelector(cur, sel)) return cur;
        cur = cur.parentElement;
      }
      return null;
    },
    querySelectorAll(sel) {
      const results = [];
      const directScope = sel.trim().startsWith(':scope > ');
      const innerSel = directScope ? sel.trim().slice(9) : sel;
      const walk = (node, depth) => {
        for (const ch of node.childNodes) {
          if (ch.nodeType !== 1) continue;
          if (matchesSimpleSelector(ch, innerSel)) results.push(ch);
          if (!directScope) walk(ch, depth + 1);
        }
      };
      walk(el, 0);
      return results;
    },
    querySelector(sel) { return el.querySelectorAll(sel)[0] || null; },
    cloneNode(deep = false) {
      const copy = createEl(el.tagName);
      for (const [k, v] of _attrs.entries()) copy._attrs.set(k, v);
      Object.assign(copy.style, _style);
      if (deep) {
        for (const ch of el.childNodes) copy.appendChild(ch.cloneNode(true));
      }
      return copy;
    },
    addEventListener(type, fn, opts) {
      const capture = !!(opts === true || opts?.capture);
      if (!_listeners.has(type)) _listeners.set(type, []);
      _listeners.get(type).push({ fn, capture });
    },
    dispatchEvent(ev) {
      ev.target = ev.target || el;
      const list = _listeners.get(ev.type) || [];
      let stopped = false;
      const origStop = ev.stopPropagation?.bind(ev);
      ev.stopPropagation = () => { stopped = true; origStop?.(); };
      for (const item of list.filter((x) => x.capture)) {
        item.fn(ev);
        if (stopped) return false;
      }
      for (const item of list.filter((x) => !x.capture)) {
        item.fn(ev);
        if (stopped) return false;
      }
      return !ev.defaultPrevented;
    },
  };
  el.classList = createClassList(el);
  return el;
}

function markConnected(node, val) {
  if (!node || node.nodeType !== 1) return;
  node.isConnected = val;
  for (const ch of node.childNodes) markConnected(ch, val);
}

// Install globals before importing editor modules
const docListeners = new Map();
const observerInstances = [];
const toastLog = [];
const promptQueue = [];
const rafQueue = [];

class FakeResizeObserver {
  constructor(cb) {
    this.cb = cb;
    this.observed = [];
    this.disconnected = false;
    observerInstances.push(this);
  }
  observe(el) { this.observed.push(el); }
  disconnect() { this.disconnected = true; }
}

const fakeDoc = {
  title: 'Test Page',
  body: createEl('BODY'),
  createElement: (tag) => createEl(tag),
  createTextNode: (txt) => createText(txt),
  createDocumentFragment: () => createFragment(),
  createRange() {
    return {
      collapsed: true,
      startContainer: null,
      startOffset: 0,
      endContainer: null,
      endOffset: 0,
      commonAncestorContainer: null,
      _selectedText: '',
      setStart(node, off) { this.startContainer = node; this.startOffset = off; this.commonAncestorContainer = node; },
      setEnd(node, off) { this.endContainer = node; this.endOffset = off; this.collapsed = false; },
      collapse() { this.collapsed = true; },
      selectNodeContents(node) { this.startContainer = node; this.endContainer = node; },
      deleteContents() {},
      insertNode(node) {
        if (this.startContainer?.nodeType === 1) this.startContainer.appendChild(node);
        else if (this.startContainer?.parentNode) this.startContainer.after(node);
      },
      toString() { return this._selectedText; },
    };
  },
  querySelector: (sel) => fakeDoc.body.querySelector(sel),
  addEventListener(type, fn, opts) {
    const capture = !!(opts === true || opts?.capture);
    if (!docListeners.has(type)) docListeners.set(type, []);
    docListeners.get(type).push({ fn, capture });
  },
  dispatchEvent(ev) {
    const list = docListeners.get(ev.type) || [];
    let stopped = false;
    ev.stopPropagation = () => { stopped = true; };
    for (const item of list.filter((x) => x.capture)) {
      item.fn(ev);
      if (stopped) return;
    }
    for (const item of list.filter((x) => !x.capture)) {
      item.fn(ev);
      if (stopped) return;
    }
  },
};
fakeDoc.body.isConnected = true;

globalThis.document = fakeDoc;
globalThis.window = {
  innerWidth: 1024,
  innerHeight: 768,
  WNRender: {
    normalizeBareLatexSymbols: (t) => t,
    splitTopLevelLatex: (s, sep) => s.split(sep),
    renderLatexToHtml: (tex, disp) => `<span class="wn-math" data-disp="${disp}">${tex}</span>`,
  },
};
globalThis.location = { href: 'https://example.com/article' };
globalThis.DOMParser = class {
  parseFromString(html) {
    const body = parseSimpleHtml(html);
    return { body };
  }
};
globalThis.ResizeObserver = FakeResizeObserver;
globalThis.requestAnimationFrame = (fn) => { rafQueue.push(fn); return rafQueue.length; };
globalThis.prompt = () => promptQueue.shift() ?? '';

const { state, hooks } = await import('../../src/content/state.js');
hooks.showToast = (msg) => toastLog.push(msg);
hooks.extractFormulaTexFromElement = () => null;
hooks.getShadowSelection = () => null;
hooks.domNodeToMarkdown = () => '';

const tables = await import('../../src/content/editor/tables.js');
const images = await import('../../src/content/editor/images.js');
const inlineTokens = await import('../../src/content/editor/inline-tokens.js');
const blocks = await import('../../src/content/editor/blocks.js');
const codeBlocks = await import('../../src/content/editor/code-blocks.js');
const sourceMarkers = await import('../../src/content/editor/source-markers.js');
const { createContextMenuModule } = await import('../../src/content/editor/context-menu.js');

function resetEnv() {
  toastLog.length = 0;
  promptQueue.length = 0;
  rafQueue.length = 0;
  observerInstances.length = 0;
  docListeners.clear();
  fakeDoc.body.childNodes.length = 0;
  const shadow = createEl('SHADOW');
  shadow.isConnected = true;
  shadow.activeElement = null;
  state.shadow = shadow;
  globalThis.window.innerWidth = 1024;
  globalThis.window.innerHeight = 768;
  return shadow;
}

// ── 1. tables.js triangulation tests ─────────────────────────────────────────
test('tables.readTableCellMd falls back safely without dataset.md and preserves <br> and token data-md', () => {
  resetEnv();
  const cell1 = createEl('TD');
  cell1.innerHTML = 'Line 1<br>Line 2';
  assert.equal(tables.readTableCellMd(cell1), 'Line 1<br>Line 2');

  const cell2 = createEl('TD');
  const tok = inlineTokens.createRenderedToken('$x^2$');
  cell2.appendChild(tok);
  assert.equal(tables.readTableCellMd(cell2), '$x^2$');

  const cell3 = createEl('TD');
  cell3.textContent = 'a | b';
  assert.equal(tables.readTableCellMd(cell3), 'a \\| b');
});

test('tables.convertHtmlTableElementToGfm keeps header metadata aligned across empty/hidden rows', () => {
  resetEnv();
  const html = `<table>
    <tr hidden><td hidden>skip</td><td hidden>skip</td></tr>
    <tr><th>Name</th><th>Score</th></tr>
    <tr style="display:none"><td>hidden</td><td>0</td></tr>
    <tr><td>Alice</td><td>95</td></tr>
    <tr><td>Bob</td><td>88</td></tr>
  </table>`;
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const res = tables.convertHtmlTableElementToGfm(doc.body.querySelector('table'), 'https://example.com');
  assert.equal(res.gfm, '| Name | Score |\n| :--- | :--- |\n| Alice | 95 |\n| Bob | 88 |');

  // Empty spacer <tr> before body row must not misclassify body row as header
  const html2 = `<table>
    <tr><th>H1</th><th>H2</th></tr>
    <tr></tr>
    <tr><td>A</td><td>B</td></tr>
    <tr><td>C</td><td>D</td></tr>
  </table>`;
  const doc2 = new DOMParser().parseFromString(html2, 'text/html');
  const res2 = tables.convertHtmlTableElementToGfm(doc2.body.querySelector('table'), 'https://example.com');
  assert.equal(res2.gfm, '| H1 | H2 |\n| :--- | :--- |\n| A | B |\n| C | D |');

  // Oversized table guard (>30 cols)
  const wideCols = Array.from({ length: 31 }, (_, i) => `<th>C${i}</th>`).join('');
  const wideBody = Array.from({ length: 31 }, (_, i) => `<td>V${i}</td>`).join('');
  const res3 = tables.parseHtmlTablesToMarkdown(`<table><tr>${wideCols}</tr><tr>${wideBody}</tr></table>`);
  assert.equal(res3.oversized, true);
  assert.equal(res3.cols, 31);
});

test('tables.serializeTableBlockToHtml preserves alignment, preserves GFM <br>, and escapes XSS tags', () => {
  resetEnv();
  const blk = tables.createTableBlockElement({
    headers: ['Col L', 'Col C', 'Col R'],
    aligns: ['left', 'center', 'right'],
    rows: [['line1<br>line2', '<script>alert(1)</script>', '42']],
  });
  const html = tables.serializeTableBlockToHtml(blk);
  assert.ok(html.includes('style="text-align:center"'), `expected center align in ${html}`);
  assert.ok(html.includes('style="text-align:right"'), `expected right align in ${html}`);
  assert.ok(html.includes('line1<br>line2'), `expected GFM <br> preserved in ${html}`);
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'), `expected XSS escaped in ${html}`);
  assert.ok(!html.includes('<script>'), 'raw script tag must not appear');

  const roundTrip = tables.parseHtmlTablesToMarkdown(html, 'https://example.com');
  assert.equal(
    roundTrip.gfm,
    '| Col L | Col C | Col R |\n| :--- | :---: | ---: |\n| line1<br>line2 | <script>alert(1)</script> | 42 |',
  );
});

test('tables.syncTableHandles disconnects ResizeObserver only after connected table is removed', () => {
  const shadow = resetEnv();
  const blk = tables.createTableBlockElement({ headers: ['A'], rows: [['1']] });
  const ro = blk._wnTblRO;
  assert.ok(ro, 'ResizeObserver created');

  // Pre-mount rAF must NOT prematurely disconnect the observer
  tables.syncTableHandles(blk);
  assert.equal(ro.disconnected, false);

  // Mount, sync, then remove
  shadow.appendChild(blk);
  tables.syncTableHandles(blk);
  assert.equal(ro.disconnected, false);

  blk.remove();
  tables.syncTableHandles(blk);
  assert.equal(ro.disconnected, true);
  assert.equal(blk._wnTblRO, null);
});

// ── 2. images.js triangulation tests ─────────────────────────────────────────
test('images.createImageItemElement and serializeImageItemMarkdown block unsafe src and tsUrl protocols', () => {
  resetEnv();
  const badSchemes = [
    'javascript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'vbscript:msgbox(1)',
  ];
  for (const bad of badSchemes) {
    const el = images.createImageItemElement({ src: bad, alt: 'x', tsLabel: '01:02', tsUrl: bad });
    assert.equal(el.getAttribute('data-src'), '');
    assert.equal(el.querySelector('img').src, '');
    assert.equal(el.querySelector('a.wn-img-ts'), null);
    assert.equal(images.serializeImageItemMarkdown(el, true), '');
  }

  const validSchemes = [
    'https://example.com/a.png',
    'http://example.com/b.jpg',
    'data:image/png;base64,iVBORw0KGgo=',
    'blob:https://example.com/1234',
  ];
  for (const okSrc of validSchemes) {
    const el = images.createImageItemElement({ src: okSrc, alt: 'ok' });
    assert.equal(el.getAttribute('data-src'), okSrc);
    assert.equal(el.querySelector('img').src, okSrc);
    assert.equal(images.serializeImageItemMarkdown(el, true), `![ok](${okSrc})`);
  }
});

test('images width normalization, pipe alt round-trip, and timestamp single vs multi-row serialization', () => {
  resetEnv();
  const elPx = images.createImageItemElement({ src: 'https://example.com/a.png', alt: 'a|b', widthPx: '320px' });
  assert.equal(elPx.getAttribute('data-width'), '320');
  assert.equal(elPx.querySelector('.wn-img-frame').style.width, '320px');
  assert.equal(images.serializeImageItemMarkdown(elPx, true), '![a|b|320](https://example.com/a.png)');

  const elBadW = images.createImageItemElement({ src: 'https://example.com/b.png', alt: 'foo]\nbar', widthPx: '-10' });
  assert.equal(elBadW.getAttribute('data-width'), null);
  assert.equal(images.serializeImageItemMarkdown(elBadW, true), '![foo bar](https://example.com/b.png)');

  const elTs = images.createImageItemElement({
    src: 'https://example.com/c.png',
    alt: 'frame',
    tsLabel: '02:15',
    tsUrl: 'https://video.example.com/watch?t=135',
  });
  assert.equal(images.serializeImageItemMarkdown(elTs, true), '[02:15](https://video.example.com/watch?t=135)\n![frame](https://example.com/c.png)');
  assert.equal(images.serializeImageItemMarkdown(elTs, false), '[02:15](https://video.example.com/watch?t=135) ![frame](https://example.com/c.png)');
});

test('image and code actions use existing iconography without visible labels', () => {
  resetEnv();
  const image = images.createImageItemElement({ src: 'https://example.com/a.png' });
  for (const action of ['copy', 'reset', 'del']) {
    const button = image.querySelector(`.wn-img-btn.${action}`);
    assert.ok(button, `${action} action exists`);
    assert.equal(button.textContent, '', `${action} action has no visible text label`);
    assert.ok(button.querySelector('svg'), `${action} action renders an icon`);
    assert.ok(button.getAttribute('title'), `${action} action retains an accessible tooltip`);
  }

  const code = codeBlocks.createCodeBlockElement({ code: 'const x = 1;' });
  const copy = code.querySelector('.wn-code-copy');
  assert.equal(copy.textContent, '', 'code copy action has no visible text label');
  assert.ok(copy.querySelector('svg'), 'code copy action renders an icon');
  assert.equal(copy.getAttribute('title'), '复制代码');
});

test('caption markup with attributes and across image rows renders as caption blocks', () => {
  resetEnv();
  const cases = [
    {
      input: '<small class="caption">A caption.</small>',
      expected: ['<small>A caption.</small>'],
    },
    {
      input: '<small data-kind="note">\nFigure 2.\n![sample](https://example.com/a.png)\n</small>',
      expected: ['<small>Figure 2.</small>', '![sample](https://example.com/a.png)'],
    },
    {
      input: '<SMALL aria-label="figure note">Gradient at one location.</SMALL>',
      expected: ['<small>Gradient at one location.</small>'],
    },
  ];

  for (const { input, expected } of cases) {
    const parsed = blocks.createBlockElementsFromMarkdown(input);
    assert.deepEqual(
      parsed.map(blocks.serializeLineToMarkdown),
      expected,
      `caption/image blocks should round-trip for ${input}`,
    );
    assert.deepEqual(
      parsed.map((block) => block.getAttribute('data-block')),
      expected.map((md) => md.startsWith('![') ? 'image' : 'caption'),
    );
  }
});

test('caption normalization leaves fenced and unbalanced small markup unchanged', () => {
  resetEnv();
  const fenced = blocks.createBlockElementsFromMarkdown('```html\n<small>literal</small>\n```');
  assert.equal(fenced[0].getAttribute('data-block'), 'code');
  assert.equal(fenced[0].getAttribute('data-code'), '<small>literal</small>');

  const unbalanced = blocks.createBlockElementsFromMarkdown('<small>unfinished');
  assert.equal(blocks.serializeLineToMarkdown(unbalanced[0]), '<small>unfinished');
});

// ── 3. inline-tokens.js triangulation tests ──────────────────────────────────
test('inline-tokens blocks XSS image src and keeps collapseTokenEl image/link rules consistent', () => {
  resetEnv();
  const badImgs = [
    '![x](javascript:alert(1))',
    '![x](data:text/html,<script>alert(1)</script>)',
    '![x](vbscript:msgbox(1))',
  ];
  for (const raw of badImgs) {
    const html = inlineTokens.buildRenderedTokenHtml(raw);
    assert.ok(!html.includes('<img'), `must not render unsafe img for ${raw}, got ${html}`);
    assert.equal(new RegExp(inlineTokens.INLINE_TOKEN_RE.source).test(raw), false);
  }

  // Link with data:image must NOT re-collapse as a link token
  const fakeLink = createEl('SPAN');
  fakeLink.className = 'wn-lp-token is-src';
  fakeLink.textContent = '[click](data:image/png;base64,abc)';
  const parent = createEl('DIV');
  parent.appendChild(fakeLink);
  const collapsedLink = inlineTokens.collapseTokenEl(fakeLink);
  assert.equal(collapsedLink.nodeType, 3);

  // Blob image MUST collapse back to rendered img token
  const blobTok = createEl('SPAN');
  blobTok.className = 'wn-lp-token is-src';
  blobTok.textContent = '![shot](blob:https://example.com/uuid)';
  parent.appendChild(blobTok);
  const collapsedImg = inlineTokens.collapseTokenEl(blobTok);
  assert.equal(collapsedImg.getAttribute('data-kind'), 'img');
  assert.equal(collapsedImg.getAttribute('data-md'), '![shot](blob:https://example.com/uuid)');
});

test('inline-tokens avoids bare symbol misfires, supports nested $/code in bold, and preserves lossless data-md', () => {
  resetEnv();
  // Bare math multiplication / whitespace-only bold must NOT become tokens
  for (const plain of ['2 * 3 * 4', 'a * b * c', '**   **', '* *', 'bare ** here']) {
    const frag = inlineTokens.renderInlineTextToNodes(plain);
    const hasTok = frag.childNodes.some((n) => n.nodeType === 1 && n.classList.contains('wn-lp-token'));
    assert.equal(hasTok, false, `unexpected token match for: ${plain}`);
  }

  // Overlapping short delimiters must return null kind
  for (const short of ['**', '***', '$$', '$$$', '$', '*']) {
    assert.equal(inlineTokens.detectTokenKind(short)[0], null, `unexpected kind for ${short}`);
  }

  // Nested math and code inside bold round-trip losslessly
  const samples = [
    '**sum $x+1$ ok**',
    '**run `a|b` now**',
    '**see [docs](https://example.com)**',
    '*italic*',
  ];
  for (const md of samples) {
    const host = createEl('DIV');
    const tok = inlineTokens.createRenderedToken(md);
    host.appendChild(tok);
    assert.equal(tok.getAttribute('data-md'), md);
    const expanded = inlineTokens.expandTokenEl(tok);
    assert.ok(expanded.classList.contains('is-src'));
    const collapsed = inlineTokens.collapseTokenEl(expanded);
    assert.equal(collapsed.getAttribute('data-md'), md);
  }

  const boldMathHtml = inlineTokens.buildRenderedTokenHtml('**sum $x+1$ ok**');
  assert.equal(boldMathHtml, '<strong>sum <span class="wn-math" data-disp="false">x+1</span> ok</strong>');
});

test('all auto-completed inline token delimiters are editable in source mode', () => {
  resetEnv();
  for (const [kind, spec] of Object.entries(inlineTokens.TOKEN_SPEC)) {
    const token = inlineTokens.createActiveEditableToken(kind, 'x');
    assert.equal(token.querySelector('.wn-d-open').textContent, spec.open);
    assert.equal(token.querySelector('.wn-d-open').getAttribute('contenteditable'), 'true');
    assert.equal(token.querySelector('.wn-d-close').textContent, spec.close);
    assert.equal(token.querySelector('.wn-d-close').getAttribute('contenteditable'), 'true');
  }
});

test('only headings expose editable block prefixes while lists, quotes, and todos render seamlessly', () => {
  resetEnv();
  const headingCases = [
    ['# heading', '# '],
    ['## subheading', '## '],
    ['###### tiny', '###### '],
  ];
  for (const [markdown, expectedPrefix] of headingCases) {
    const line = blocks.createLineElement(markdown);
    const marker = blocks.syncBlockSourcePrefix(line, true);
    assert.ok(marker, `expected editable prefix for ${markdown}`);
    assert.equal(marker.textContent, expectedPrefix);
    assert.equal(marker.getAttribute('contenteditable'), 'true');
    assert.equal(blocks.serializeLineToMarkdown(line), markdown);
  }

  const seamlessCases = [
    '> quote',
    '- item',
    '3. ordered',
    '- [ ] todo',
  ];
  for (const markdown of seamlessCases) {
    const line = blocks.createLineElement(markdown);
    const marker = blocks.syncBlockSourcePrefix(line, true);
    assert.equal(marker, null, `seamless block must not inject .wn-block-prefix for ${markdown}`);
    assert.equal(line.querySelector(':scope > .wn-block-prefix'), null);
    assert.equal(blocks.serializeLineToMarkdown(line), markdown);
  }
});

test('applyBlockPrefixEdit updates heading level, removes prefix on seamless blocks, and unwraps empty prefix', () => {
  resetEnv();
  const hLine = blocks.createLineElement('# title');
  const hMarker = blocks.syncBlockSourcePrefix(hLine, true);
  hMarker.textContent = '## ';
  sourceMarkers.applyBlockPrefixEdit(hLine, hMarker);
  assert.equal(hLine.getAttribute('data-block'), 'h2');
  assert.equal(hLine.querySelector(':scope > .wn-block-prefix')?.textContent, '## ');
  assert.equal(blocks.serializeLineToMarkdown(hLine), '## title');

  const conversions = [
    ['- ', 'ul', '- title'],
    ['2. ', 'ol', '2. title'],
    ['> ', 'quote', '> title'],
    ['- [ ] ', 'todo', '- [ ] title'],
  ];
  for (const [newPrefix, expectedBlock, expectedMd] of conversions) {
    const line = blocks.createLineElement('# title');
    const marker = blocks.syncBlockSourcePrefix(line, true);
    marker.textContent = newPrefix;
    sourceMarkers.applyBlockPrefixEdit(line, marker);
    assert.equal(line.getAttribute('data-block'), expectedBlock, `convert # -> ${newPrefix}`);
    assert.equal(line.querySelector(':scope > .wn-block-prefix'), null, `must remove prefix after converting to ${expectedBlock}`);
    assert.equal(blocks.serializeLineToMarkdown(line), expectedMd);
  }

  const clearLine = blocks.createLineElement('# keep me');
  const clearMarker = blocks.syncBlockSourcePrefix(clearLine, true);
  clearMarker.textContent = '';
  sourceMarkers.applyBlockPrefixEdit(clearLine, clearMarker);
  assert.equal(clearLine.getAttribute('data-block'), 'p');
  assert.equal(clearLine.querySelector(':scope > .wn-block-prefix'), null);
  assert.equal(blocks.serializeLineToMarkdown(clearLine), 'keep me');
});

// ── 4. context-menu.js triangulation tests ───────────────────────────────────
test('context-menu.sortTableByCol sorts negatives, decimals numerically, and pushes empty cells last', () => {
  resetEnv();
  const cm = createContextMenuModule({
    state,
    clipFromClipboardToActiveNote: async () => {},
    closeDropdowns: () => {},
    compressImageBlob: async () => '',
    getShadowSelection: () => null,
    showToast: (m) => toastLog.push(m),
  });
  const tbl = tables.createTableBlockElement({
    headers: ['Val'],
    rows: [['-2'], [''], ['1.10'], ['-10'], ['1.2'], ['0']],
  });
  const ctx = {
    pushHistory: () => {},
    focusTableCell: () => {},
    persist: () => {},
  };
  const getCol = () => Array.from(tbl.querySelectorAll('tbody tr')).map((tr) => tr.children[0].dataset.md);

  cm.sortTableByCol(tbl.querySelector('thead tr th'), 1, ctx);
  assert.deepEqual(getCol(), ['-10', '-2', '0', '1.10', '1.2', '']);

  cm.sortTableByCol(tbl.querySelector('thead tr th'), -1, ctx);
  assert.deepEqual(getCol(), ['1.2', '1.10', '0', '-2', '-10', '']);
});

test('context-menu clamps main and submenu inside narrow/short viewports and closes on capture-phase Escape', () => {
  const shadow = resetEnv();
  globalThis.window.innerWidth = 240;
  globalThis.window.innerHeight = 180;
  const cm = createContextMenuModule({
    state,
    clipFromClipboardToActiveNote: async () => {},
    closeDropdowns: () => {},
    compressImageBlob: async () => '',
    getShadowSelection: () => null,
    showToast: (m) => toastLog.push(m),
  });
  const nb = createEl('DIV');
  const line = createEl('DIV');
  line.setAttribute('data-block', 'p');
  nb.appendChild(line);

  cm.openRichContextMenu(-20, -15, {
    nb,
    savedRange: null,
    persist: () => {},
    pushHistory: () => {},
    noteEl: createEl('DIV'),
    note: {},
    cellEl: null,
    lineEl: line,
    ensureTrailingEditableLine: () => line,
    focusTableCell: () => {},
    recordCaretLine: () => {},
  });

  const menu = shadow.querySelector('#wn-ctx-menu');
  const sub = shadow.querySelector('#wn-ctx-submenu');
  assert.equal(menu.style.left, '8px');
  assert.equal(menu.style.top, '8px');

  // Trigger submenu with simulated wide offsetWidth and out-of-bounds anchor
  sub.offsetWidth = 210;
  sub.offsetHeight = 200;
  const fmtBtn = menu.querySelector('[data-sub="format"]');
  fmtBtn._rect = { left: 200, right: 235, top: -30, bottom: -10, width: 35, height: 20 };
  fmtBtn.dispatchEvent({ type: 'mouseenter' });
  assert.equal(sub.style.left, '8px');
  assert.equal(sub.style.top, '8px');

  // Capture-phase Escape closes menu even if a bubble listener stops propagation
  fakeDoc.addEventListener('keydown', (e) => e.stopPropagation());
  fakeDoc.dispatchEvent({ type: 'keydown', key: 'Escape' });
  assert.ok(menu.classList.contains('hidden'));
  assert.ok(sub.classList.contains('hidden'));
});

test('context-menu rejects javascript:/data: URLs in insertInlineLink and handles insertBlockAtCaret without lineEl', async () => {
  const shadow = resetEnv();
  const cm = createContextMenuModule({
    state,
    clipFromClipboardToActiveNote: async () => {},
    closeDropdowns: () => {},
    compressImageBlob: async () => '',
    getShadowSelection: () => null,
    showToast: (m) => toastLog.push(m),
  });
  const nb = createEl('DIV');
  const textNode = createText('hello');
  const p = createEl('DIV');
  p.setAttribute('data-block', 'p');
  p.appendChild(textNode);
  nb.appendChild(p);
  const savedRange = fakeDoc.createRange();
  savedRange.setStart(textNode, 0);
  savedRange.collapse(true);
  const appended = [];

  cm.openRichContextMenu(10, 10, {
    nb,
    savedRange,
    persist: () => {},
    pushHistory: () => {},
    noteEl: { _wnAppendMarkdown: (md) => appended.push(md) },
    note: {},
    cellEl: null,
    lineEl: null, // forces getLineOfNode path inside insertBlockAtCaret
    ensureTrailingEditableLine: () => p,
    focusTableCell: () => {},
    recordCaretLine: () => {},
  });

  const menu = shadow.querySelector('#wn-ctx-menu');

  // 1) Unsafe URLs rejected
  for (const badUrl of ['javascript:alert(1)', 'data:text/html,<script>', 'vbscript:msgbox(1)']) {
    promptQueue.push(badUrl);
    menu.querySelector('[data-cmd="link-external"]').onmousedown({ preventDefault() {}, stopPropagation() {} });
  }
  assert.equal(appended.length, 0);
  assert.equal(toastLog.length, 3);

  // 2) Insert HR with lineEl=null must not throw ReferenceError: getLineOfNode is not defined
  cm.openRichContextMenu(10, 10, {
    nb,
    savedRange,
    persist: () => {},
    pushHistory: () => {},
    noteEl: createEl('DIV'),
    note: {},
    cellEl: null,
    lineEl: null,
    ensureTrailingEditableLine: () => p,
    focusTableCell: () => {},
    recordCaretLine: () => {},
  });
  const insHrBtn = shadow.querySelector('#wn-ctx-menu').querySelector('[data-sub="insert"]');
  insHrBtn.dispatchEvent({ type: 'mouseenter' });
  const hrCmd = shadow.querySelector('#wn-ctx-submenu').querySelector('[data-cmd="ins-hr"]');
  hrCmd.onmousedown({ preventDefault() {}, stopPropagation() {} });
  await new Promise((r) => setImmediate(r));
  assert.ok(nb.querySelector('[data-block="hr"]'));
});
