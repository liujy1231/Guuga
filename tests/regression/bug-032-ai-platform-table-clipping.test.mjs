import test from 'node:test';
import assert from 'node:assert/strict';
import { createClippingModule } from '../../src/content/clipping.js';
import { cleanDomMarkdownOutput, normalizeAiMarkdown } from '../../src/shared/formula-markdown.mjs';
import { parseHtmlTablesToMarkdown, wrapOrphanTableHtml } from '../../src/content/editor/table-extract.js';
import { hooks } from '../../src/content/state.js';

globalThis.location = { href: 'https://chatgpt.com/c/example' };
globalThis.window = { innerWidth: 1280, innerHeight: 800 };

// ── Minimal HTML parser + DOM stub supporting querySelector/closest/cloneNode/DOMParser ──
const VOID_TAGS = new Set(['BR', 'HR', 'IMG', 'INPUT', 'COL', 'META', 'LINK']);

function decodeBasicEntities(s) {
  return String(s ?? '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, '\u00A0')
    .replace(/&amp;/g, '&');
}

function makeText(value) {
  return {
    nodeType: 3,
    textContent: String(value ?? ''),
    parentNode: null,
    get parentElement() { return this.parentNode?.nodeType === 1 ? this.parentNode : null; },
    get previousSibling() {
      const sibs = this.parentNode?.childNodes || [];
      const i = sibs.indexOf(this);
      return i > 0 ? sibs[i - 1] : null;
    },
    get nextSibling() {
      const sibs = this.parentNode?.childNodes || [];
      const i = sibs.indexOf(this);
      return i >= 0 && i + 1 < sibs.length ? sibs[i + 1] : null;
    },
    cloneNode() { return makeText(this.textContent); },
    remove() {
      if (!this.parentNode) return;
      const i = this.parentNode.childNodes.indexOf(this);
      if (i >= 0) this.parentNode.childNodes.splice(i, 1);
      this.parentNode = null;
    },
  };
}

function matchCompound(el, sel) {
  sel = sel.trim();
  if (!el || el.nodeType !== 1 || !sel) return false;
  if (sel.startsWith(':scope > ')) return matchCompound(el, sel.slice(9));
  const attrs = [];
  const rest = sel.replace(/\[([^\]]+)\]/g, (_, body) => { attrs.push(body); return ''; });
  const classes = [];
  let id = null;
  const tag = rest
    .replace(/#([a-zA-Z0-9_-]+)/g, (_, v) => { id = v; return ''; })
    .replace(/\.([a-zA-Z0-9_-]+)/g, (_, v) => { classes.push(v); return ''; })
    .trim();
  if (tag && tag !== '*' && el.tagName !== tag.toUpperCase()) return false;
  if (id && el.getAttribute('id') !== id) return false;
  for (const c of classes) if (!el.classList.contains(c)) return false;
  for (const a of attrs) {
    const m = a.match(/^([a-zA-Z0-9_:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\]]+)))?$/);
    if (!m) return false;
    const val = el.getAttribute(m[1]);
    const expected = m[2] ?? m[3] ?? m[4];
    if (expected === undefined) {
      if (!el.hasAttribute(m[1])) return false;
    } else if (val !== expected) {
      return false;
    }
  }
  return true;
}

function matchSelector(el, selector) {
  return selector.split(',').some((raw) => {
    const s = raw.trim();
    if (!s) return false;
    if (s.startsWith(':scope > ')) return matchCompound(el, s.slice(9));
    const parts = s.split(/\s+/);
    if (!matchCompound(el, parts[parts.length - 1])) return false;
    let cur = el.parentElement;
    for (let i = parts.length - 2; i >= 0; i--) {
      if (parts[i] === '>') {
        i--;
        if (!cur || !matchCompound(cur, parts[i])) return false;
        cur = cur.parentElement;
      } else {
        while (cur && !matchCompound(cur, parts[i])) cur = cur.parentElement;
        if (!cur) return false;
        cur = cur.parentElement;
      }
    }
    return true;
  });
}

function makeEl(tagName, children = [], attrs = {}) {
  const _attrs = new Map();
  for (const [k, v] of Object.entries(attrs)) {
    if (v !== undefined && v !== null) _attrs.set(k.toLowerCase(), String(v));
  }
  const el = {
    nodeType: 1,
    tagName: tagName.toUpperCase(),
    childNodes: [],
    parentNode: null,
    get parentElement() { return this.parentNode?.nodeType === 1 ? this.parentNode : null; },
    get children() { return this.childNodes.filter((c) => c.nodeType === 1); },
    get firstChild() { return this.childNodes[0] || null; },
    get firstElementChild() { return this.children[0] || null; },
    get className() { return _attrs.get('class') || ''; },
    get attributes() { return Array.from(_attrs.entries()).map(([name, value]) => ({ name, value })); },
    get previousSibling() {
      const sibs = this.parentNode?.childNodes || [];
      const i = sibs.indexOf(this);
      return i > 0 ? sibs[i - 1] : null;
    },
    get nextSibling() {
      const sibs = this.parentNode?.childNodes || [];
      const i = sibs.indexOf(this);
      return i >= 0 && i + 1 < sibs.length ? sibs[i + 1] : null;
    },
    get previousElementSibling() {
      const sibs = this.parentNode?.children || [];
      const i = sibs.indexOf(this);
      return i > 0 ? sibs[i - 1] : null;
    },
    get nextElementSibling() {
      const sibs = this.parentNode?.children || [];
      const i = sibs.indexOf(this);
      return i >= 0 && i + 1 < sibs.length ? sibs[i + 1] : null;
    },
    get textContent() { return this.childNodes.map((c) => c.textContent).join(''); },
    set textContent(v) {
      this.childNodes.length = 0;
      if (v !== '' && v != null) this.appendChild(makeText(v));
    },
    getAttribute(k) { return _attrs.has(k.toLowerCase()) ? _attrs.get(k.toLowerCase()) : null; },
    setAttribute(k, v) { _attrs.set(k.toLowerCase(), String(v)); },
    removeAttribute(k) { _attrs.delete(k.toLowerCase()); },
    hasAttribute(k) { return _attrs.has(k.toLowerCase()); },
    classList: {
      contains(cls) { return (_attrs.get('class') || '').split(/\s+/).filter(Boolean).includes(cls); },
    },
    appendChild(child) {
      if (!child) return child;
      if (child.parentNode) child.remove();
      child.parentNode = el;
      el.childNodes.push(child);
      return child;
    },
    insertBefore(newNode, refNode) {
      if (!refNode) return el.appendChild(newNode);
      if (newNode.parentNode) newNode.remove();
      const idx = el.childNodes.indexOf(refNode);
      if (idx < 0) return el.appendChild(newNode);
      newNode.parentNode = el;
      el.childNodes.splice(idx, 0, newNode);
      return newNode;
    },
    remove() {
      if (!this.parentNode) return;
      const i = this.parentNode.childNodes.indexOf(this);
      if (i >= 0) this.parentNode.childNodes.splice(i, 1);
      this.parentNode = null;
    },
    cloneNode(deep = false) {
      const obj = {};
      for (const [k, v] of _attrs.entries()) obj[k] = v;
      const copy = makeEl(el.tagName, [], obj);
      if (deep) {
        for (const ch of el.childNodes) copy.appendChild(ch.cloneNode(true));
      }
      return copy;
    },
    querySelectorAll(selector) {
      const parts = selector.split(',').map((s) => s.trim()).filter(Boolean);
      const out = [];
      const walk = (cur) => {
        for (const ch of cur.children) {
          const matched = parts.some((p) => {
            if (p.startsWith(':scope > ')) return cur === el && matchCompound(ch, p.slice(9));
            return matchSelector(ch, p);
          });
          if (matched) out.push(ch);
          walk(ch);
        }
      };
      walk(el);
      return out;
    },
    querySelector(selector) { return this.querySelectorAll(selector)[0] || null; },
    closest(selector) {
      let cur = el;
      while (cur) {
        if (matchSelector(cur, selector)) return cur;
        cur = cur.parentElement;
      }
      return null;
    },
  };
  for (const ch of children) el.appendChild(typeof ch === 'string' ? makeText(ch) : ch);
  return el;
}

// Simulates HTML5 DOMParser discarding orphan table tags outside <table>
function parseHtmlLikeBrowser(rawHtml) {
  const tokens = [];
  const re = /<!--[\s\S]*?-->|<\/([a-zA-Z0-9-]+)\s*>|<([a-zA-Z0-9-]+)([^>]*)>|([^<]+)/g;
  let m;
  while ((m = re.exec(rawHtml)) !== null) {
    if (m[0].startsWith('<!--')) continue;
    if (m[1]) tokens.push({ type: 'close', tag: m[1].toUpperCase() });
    else if (m[2]) {
      const attrs = {};
      const ar = /([a-zA-Z_:][a-zA-Z0-9_.:-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>/]+)))?/g;
      let am;
      while ((am = ar.exec(m[3] || '')) !== null) {
        attrs[am[1].toLowerCase()] = decodeBasicEntities(am[2] ?? am[3] ?? am[4] ?? '');
      }
      const tag = m[2].toUpperCase();
      tokens.push({ type: 'open', tag, attrs, selfClose: VOID_TAGS.has(tag) || /\/\s*$/.test(m[3] || '') });
    } else if (m[4]) {
      tokens.push({ type: 'text', value: decodeBasicEntities(m[4]) });
    }
  }
  const TABLE_INNER = new Set(['THEAD', 'TBODY', 'TFOOT', 'COLGROUP', 'CAPTION', 'COL', 'TR', 'TH', 'TD']);
  const body = makeEl('BODY');
  const stack = [body];
  const inTable = () => stack.some((n) => n.tagName === 'TABLE');
  for (const tok of tokens) {
    const top = stack[stack.length - 1];
    if (tok.type === 'text') {
      top.appendChild(makeText(tok.value));
    } else if (tok.type === 'open') {
      // Browser HTML5 parser ignores orphan table structure tags outside <table>
      if (TABLE_INNER.has(tok.tag) && !inTable()) continue;
      if (tok.tag === 'TR' && top.tagName === 'TR') stack.pop();
      if ((tok.tag === 'TD' || tok.tag === 'TH') && (top.tagName === 'TD' || top.tagName === 'TH')) stack.pop();
      const parent = stack[stack.length - 1];
      const el = makeEl(tok.tag, [], tok.attrs);
      parent.appendChild(el);
      if (!tok.selfClose) stack.push(el);
    } else if (tok.type === 'close') {
      if (TABLE_INNER.has(tok.tag) && !inTable()) continue;
      for (let i = stack.length - 1; i > 0; i--) {
        if (stack[i].tagName === tok.tag) {
          stack.length = i;
          break;
        }
      }
    }
  }
  return { body };
}

globalThis.DOMParser = class MockDOMParser {
  parseFromString(html) { return parseHtmlLikeBrowser(html); }
};

globalThis.document = {
  createElement: (tag) => makeEl(tag),
  hasFocus: () => true,
  contains: () => false,
  querySelector: () => null,
};

const USER_TSV = [
  '方式\t玩家付款时得到什么\t你们得到什么\t主要风险',
  'Steam 预购\t未来才能玩的完整游戏\t提前获得销售收入\t游戏延期、承诺无法兑现、信任受损',
  'Steam Early Access\t当下就能玩的未完成游戏\t销售收入、持续反馈\t玩家对不完整产品不满意、差评影响后续销售',
  '众筹\t对项目的支持，通常承诺未来交付奖励\t达到目标后获得开发资金\t融资失败、交付压力、奖励履约',
  'Steam Coming Soon + Demo\t免费试玩，不需要购买\t愿望单、曝光、玩家反馈\t无法直接获得开发资金',
].join('\n');

const USER_GFM = [
  '| 方式 | 玩家付款时得到什么 | 你们得到什么 | 主要风险 |',
  '| :--- | :--- | :--- | :--- |',
  '| Steam 预购 | 未来才能玩的完整游戏 | 提前获得销售收入 | 游戏延期、承诺无法兑现、信任受损 |',
  '| Steam Early Access | 当下就能玩的未完成游戏 | 销售收入、持续反馈 | 玩家对不完整产品不满意、差评影响后续销售 |',
  '| 众筹 | 对项目的支持，通常承诺未来交付奖励 | 达到目标后获得开发资金 | 融资失败、交付压力、奖励履约 |',
  '| Steam Coming Soon + Demo | 免费试玩，不需要购买 | 愿望单、曝光、玩家反馈 | 无法直接获得开发资金 |',
].join('\n');

const USER_ROWS = USER_TSV.split('\n').map((line) => line.split('\t'));

function makeHtmlTableSections() {
  const [hdr, ...body] = USER_ROWS;
  return [
    makeEl('thead', [makeEl('tr', hdr.map((c) => makeEl('th', [makeText(c)])))]),
    makeEl('tbody', body.map((r) => makeEl('tr', r.map((c) => makeEl('td', [makeText(c)]))))),
  ];
}

const capturedNotes = [];
const clip = createClippingModule({
  state: {
    notes: capturedNotes,
    globalNotes: [],
    activeNoteId: null,
    lastClipTriggerAt: 0,
    isPointerInPage: true,
    pageNotesHidden: false,
    shadow: { querySelector: () => null },
  },
  applyPageNotesVisibility: () => {},
  applyStyle: () => {},
  clearSelectedFormulaBox: () => {},
  completeOnboardingShortcutTry: () => {},
  createNote: (opts) => {
    const n = { id: `n-${capturedNotes.length + 1}`, url: 'https://chatgpt.com/c/example', title: opts.title || 'Note', content: '' };
    capturedNotes.push(n);
    return n;
  },
  defaultNoteTitle: () => 'Note',
  ensureHostAttached: () => {},
  ensureTourDemoNoteData: () => null,
  findFormulaElement: () => null,
  getDeepWebpageSelection: () => null,
  getShadowSelection: () => null,
  isWebNoteFormulaOrFallbackImg: () => false,
  positionNote: () => {},
  renderNote: () => {},
  resolveHoveredTargetsAtPoint: () => ({ formulaEl: null, imgEl: null }),
  saveNote: () => {},
  showToast: () => {},
  updateBadge: () => {},
  updateSidebarList: () => {},
});

hooks.extractFormulaTexFromElement = clip.extractFormulaTexFromElement;
hooks.parseHtmlTablesToMarkdown = parseHtmlTablesToMarkdown;

test('BUG-032 V1: orphan thead+tbody fragment (ChatGPT 5x4 selection) converts to exact GFM table', () => {
  const wrap = makeEl('div', makeHtmlTableSections());
  assert.equal(cleanDomMarkdownOutput(clip.domNodeToMarkdown(wrap)), USER_GFM);
});

test('BUG-032 V2: partial table selections (orphan tr/td runs) convert while single td stays plain text', () => {
  const orphanRows = makeEl('div', [
    makeEl('tr', [makeEl('td', ['A']), makeEl('td', ['B'])]),
    makeEl('tr', [makeEl('td', ['1']), makeEl('td', ['2'])]),
    makeEl('tr', [makeEl('td', ['3']), makeEl('td', ['4'])]),
  ]);
  assert.equal(
    cleanDomMarkdownOutput(clip.domNodeToMarkdown(orphanRows)),
    '| A | B |\n| :--- | :--- |\n| 1 | 2 |\n| 3 | 4 |',
  );

  const orphanCells = makeEl('div', [
    makeEl('td', ['X']),
    makeEl('td', ['Y']),
    makeEl('td', ['Z']),
  ]);
  assert.equal(
    cleanDomMarkdownOutput(clip.domNodeToMarkdown(orphanCells)),
    '| X | Y | Z |\n| :--- | :--- | :--- |\n|  |  |  |',
  );

  const singleCell = makeEl('div', [makeEl('td', ['单格文本'])]);
  assert.equal(cleanDomMarkdownOutput(clip.domNodeToMarkdown(singleCell)), '单格文本');
});

test('BUG-032 V3: strips table wrapper & cell UI chrome while preserving content and long role=button cards', () => {
  const katexFormula = makeEl('span', [
    makeEl('span', [
      makeEl('math', [
        makeEl('semantics', [
          makeEl('annotation', ['|x| + 1'], { encoding: 'application/x-tex' }),
        ]),
      ]),
    ], { class: 'katex-mathml' }),
    makeEl('span', ['|x| + 1'], { class: 'katex-html', 'aria-hidden': 'true' }),
  ], { class: 'katex' });

  const wrapped = makeEl('div', [
    makeEl('div', [
      makeEl('button', ['Copy table']),
      makeEl('div', ['Export to Sheets'], { role: 'button' }),
      makeEl('div', [makeEl('span', ['CSV'])], { role: 'toolbar' }),
      makeEl('span', ['Copy'], { class: 'sr-only' }),
    ]),
    makeEl('table', [
      makeEl('thead', [
        makeEl('tr', [
          makeEl('th', ['方式', makeEl('button', ['Sort'])]),
          makeEl('th', ['表达']),
        ]),
      ]),
      makeEl('tbody', [
        makeEl('tr', [
          makeEl('td', [makeEl('strong', ['Steam ']), '预购']),
          makeEl('td', [katexFormula, ' ', makeEl('code', ['a | b'])]),
        ]),
      ]),
    ]),
    makeEl('div', [makeEl('p', ['这是一段位于可点击卡片中的正文说明，不应被当作工具栏按钮剥离。'])], { role: 'button' }),
  ]);

  const md = cleanDomMarkdownOutput(clip.domNodeToMarkdown(wrapped));
  assert.equal(
    md,
    [
      '| 方式 | 表达 |',
      '| :--- | :--- |',
      '| **Steam** 预购 | $|x| + 1$ `a | b` |',
      '',
      '这是一段位于可点击卡片中的正文说明，不应被当作工具栏按钮剥离。',
    ].join('\n'),
  );
});

test('BUG-032 V4: wrapOrphanTableHtml and parseHtmlTablesToMarkdown handle clipboard & subframe fragments', () => {
  const theadTbodyHtml = '<!--StartFragment--><thead><tr><th>方式</th><th>风险</th></tr></thead><tbody><tr><td>众筹</td><td>交付压力</td></tr></tbody><!--EndFragment-->';
  assert.equal(
    parseHtmlTablesToMarkdown(theadTbodyHtml)?.gfm,
    '| 方式 | 风险 |\n| :--- | :--- |\n| 众筹 | 交付压力 |',
  );

  const prosePlusOrphan = '<p>说明</p><thead><tr><th>A</th><th>B</th></tr></thead><tbody><tr><td>1</td><td>2</td></tr></tbody>';
  const wrappedProse = wrapOrphanTableHtml(prosePlusOrphan);
  assert.match(wrappedProse, /^<p>说明<\/p><table><thead>[\s\S]*<\/tbody><\/table>$/);
  assert.equal(
    parseHtmlTablesToMarkdown(prosePlusOrphan)?.gfm,
    '| A | B |\n| :--- | :--- |\n| 1 | 2 |',
  );

  const bareTr = '<tr><td>K</td><td>V</td></tr><tr><td>env</td><td>prod</td></tr>';
  assert.equal(
    parseHtmlTablesToMarkdown(bareTr)?.gfm,
    '| K | V |\n| :--- | :--- |\n| env | prod |',
  );

  const bareCells = '<td>C1</td><td>C2</td><td>C3</td>';
  assert.equal(
    parseHtmlTablesToMarkdown(bareCells)?.gfm,
    '| C1 | C2 | C3 |\n| :--- | :--- | :--- |\n|  |  |  |',
  );

  assert.equal(wrapOrphanTableHtml('<td>单格</td>'), '<td>单格</td>');
  assert.equal(parseHtmlTablesToMarkdown('<td>单格</td>'), null);
});

test('BUG-032 V5: W3C ARIA tables/grids and orphan role=row convert while button-only grid widgets are rejected', () => {
  const ariaTable = makeEl('div', [
    makeEl('div', [
      makeEl('div', [
        makeEl('div', ['方式'], { role: 'columnheader', 'aria-colspan': '1' }),
        makeEl('div', ['详情'], { role: 'columnheader', 'aria-colspan': '2' }),
      ], { role: 'row' }),
    ], { role: 'rowgroup' }),
    makeEl('div', [
      makeEl('div', [
        makeEl('div', ['众筹'], { role: 'cell', 'aria-rowspan': '2' }),
        makeEl('div', ['目标'], { role: 'cell' }),
        makeEl('div', ['资金'], { role: 'cell' }),
      ], { role: 'row' }),
      makeEl('div', [
        makeEl('div', ['风险'], { role: 'cell' }),
        makeEl('div', ['延期'], { role: 'cell' }),
      ], { role: 'row' }),
    ], { role: 'rowgroup' }),
  ], { role: 'table' });

  assert.equal(
    cleanDomMarkdownOutput(clip.domNodeToMarkdown(ariaTable)),
    [
      '| 方式 | 详情 | 详情 |',
      '| :--- | :--- | :--- |',
      '| 众筹 | 目标 | 资金 |',
      '|  | 风险 | 延期 |',
    ].join('\n'),
  );

  const ariaGrid = makeEl('div', [
    makeEl('div', [
      makeEl('div', ['列1'], { role: 'columnheader' }),
      makeEl('div', ['列2'], { role: 'columnheader' }),
    ], { role: 'row' }),
    makeEl('div', [
      makeEl('div', ['v1'], { role: 'gridcell' }),
      makeEl('div', ['v2'], { role: 'gridcell' }),
    ], { role: 'row' }),
  ], { role: 'grid' });
  assert.equal(
    cleanDomMarkdownOutput(clip.domNodeToMarkdown(ariaGrid)),
    '| 列1 | 列2 |\n| :--- | :--- |\n| v1 | v2 |',
  );

  const orphanAriaRows = makeEl('div', [
    makeEl('div', [
      makeEl('div', ['A'], { role: 'columnheader' }),
      makeEl('div', ['B'], { role: 'columnheader' }),
    ], { role: 'row' }),
    makeEl('div', [
      makeEl('div', ['1'], { role: 'cell' }),
      makeEl('div', ['2'], { role: 'cell' }),
    ], { role: 'row' }),
  ]);
  assert.equal(
    cleanDomMarkdownOutput(clip.domNodeToMarkdown(orphanAriaRows)),
    '| A | B |\n| :--- | :--- |\n| 1 | 2 |',
  );

  const calendarWidget = makeEl('div', [
    makeEl('div', [
      makeEl('div', [makeEl('button', ['1'])], { role: 'gridcell' }),
      makeEl('div', [makeEl('button', ['2'])], { role: 'gridcell' }),
    ], { role: 'row' }),
    makeEl('div', [
      makeEl('div', [makeEl('button', ['3'])], { role: 'gridcell' }),
      makeEl('div', [makeEl('button', ['4'])], { role: 'gridcell' }),
    ], { role: 'row' }),
  ], { role: 'grid' });
  assert.equal(cleanDomMarkdownOutput(clip.domNodeToMarkdown(calendarWidget)), '');
});

test('BUG-032 V6: clipboard TSV beats flattened non-table HTML, while rich HTML table preserves formatting', () => {
  const flatHtml = '<div><strong>方式</strong> 玩家付款时得到什么</div><div>Steam 预购 未来才能玩的完整游戏</div>';
  assert.equal(clip.resolveClipboardTextsToMarkdown(USER_TSV, flatHtml), USER_GFM);

  const richHtml = [
    '<table><thead><tr><th>方式</th><th>链接</th><th>公式</th></tr></thead>',
    '<tbody><tr><td><strong>Steam</strong> 预购</td><td><a href="https://store.steampowered.com/">官网</a></td>',
    '<td><span class="katex"><span class="katex-mathml"><math><semantics><annotation encoding="application/x-tex">x^2</annotation></semantics></math></span><span class="katex-html" aria-hidden="true">x²</span></span></td></tr></tbody></table>',
  ].join('');
  assert.equal(
    clip.resolveClipboardTextsToMarkdown(USER_TSV, richHtml),
    [
      '| 方式 | 链接 | 公式 |',
      '| :--- | :--- | :--- |',
      '| **Steam** 预购 | [官网](https://store.steampowered.com/) | $x^2$ |',
    ].join('\n'),
  );
});

test('BUG-032 V7: multi-AI-platform Markdown table variants normalize idempotently with zero CR', () => {
  const samples = [
    ['方式 | 风险\r\n- | -\r\n预购 | 延期', '方式 | 风险\n- | -\n预购 | 延期'],
    ['| 方式 | 风险 | 收益 |\r\n| :- | :-: | -: |\r\n| 众筹 | 高 | 中 |', '| 方式 | 风险 | 收益 |\n| :- | :-: | -: |\n| 众筹 | 高 | 中 |'],
    ['方式 ｜ 风险\r\n--- ｜ ---\r\n预购 ｜ 延期', '方式 | 风险\n--- | ---\n预购 | 延期'],
    ['| 方式 | 风险 |\r\n| — | – |\r\n| 预购 | 延期 |', '| 方式 | 风险 |\n| -- | -- |\n| 预购 | 延期 |'],
    ['| A | B |\r\n| --- | --- |\r\n\r\n| 1 | 2 |', '| A | B |\n| --- | --- |\n| 1 | 2 |'],
    ['```markdown\r\n方式 | 风险\r\n- | -\r\n预购 | 延期\r\n```', '方式 | 风险\n- | -\n预购 | 延期'],
    ['```python\r\nx = "a | b"\r\ny = "k\tv"\r\n```', '```python\nx = "a | b"\ny = "k\tv"\n```'],
  ];

  for (const [input, expected] of samples) {
    const once = normalizeAiMarkdown(input);
    assert.equal(once.includes('\r'), false);
    assert.equal(once, expected);
    assert.equal(normalizeAiMarkdown(once), once);
  }

  const mathAndCodeCell = '<table><thead><tr><th>公式</th><th>代码</th><th>强调</th></tr></thead><tbody><tr><td>\\(|x| + |y|\\)</td><td><code>a | b</code></td><td><strong>Steam </strong>预购</td></tr></tbody></table>';
  assert.equal(
    parseHtmlTablesToMarkdown(mathAndCodeCell)?.gfm,
    '| 公式 | 代码 | 强调 |\n| :--- | :--- | :--- |\n| \\(\\|x\\| + \\|y\\|\\) | `a | b` | **Steam** 预购 |',
  );
});

test('BUG-032 V8: Rule D direct clipping normalizes form-field and context-menu TSV/AI Markdown', async () => {
  capturedNotes.length = 0;
  let mockSel = { range: null, text: USER_TSV };
  const directClip = createClippingModule({
    state: {
      notes: capturedNotes,
      globalNotes: [],
      activeNoteId: null,
      lastClipTriggerAt: 0,
      isPointerInPage: true,
      pageNotesHidden: false,
      shadow: { querySelector: () => null },
    },
    applyPageNotesVisibility: () => {},
    applyStyle: () => {},
    clearSelectedFormulaBox: () => {},
    completeOnboardingShortcutTry: () => {},
    createNote: () => {
      const n = { id: `d-${capturedNotes.length + 1}`, url: 'https://chatgpt.com/c/example', title: 'Direct', content: '' };
      capturedNotes.push(n);
      return n;
    },
    defaultNoteTitle: () => 'Direct',
    ensureHostAttached: () => {},
    ensureTourDemoNoteData: () => null,
    findFormulaElement: () => null,
    getDeepWebpageSelection: () => mockSel,
    getShadowSelection: () => null,
    isWebNoteFormulaOrFallbackImg: () => false,
    positionNote: () => {},
    renderNote: () => {},
    resolveHoveredTargetsAtPoint: () => ({ formulaEl: null, imgEl: null }),
    saveNote: () => {},
    showToast: () => {},
    updateBadge: () => {},
    updateSidebarList: () => {},
  });

  await directClip.clipToActiveNote({});
  assert.equal(capturedNotes[0].content, USER_GFM);

  mockSel = null;
  await directClip.clipToActiveNote({
    fromContextMenu: true,
    text: '公式 \\[E = mc^2\\]\r\n\r\n' + USER_TSV,
  });
  assert.equal(
    capturedNotes[0].content,
    `${USER_GFM}\n\n公式 \n$$E = mc^2$$\n\n${USER_GFM}`,
  );
});
