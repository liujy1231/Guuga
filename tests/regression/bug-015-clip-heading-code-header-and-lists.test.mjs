import test from 'node:test';
import assert from 'node:assert/strict';
import { createClippingModule } from '../../src/content/clipping.js';
import { cleanDomMarkdownOutput } from '../../src/shared/formula-markdown.mjs';

globalThis.location = { href: 'https://example.com/guide' };

function text(value) {
  return { nodeType: 3, textContent: value, parentElement: null };
}

function matchesSimpleSelector(node, selector) {
  const sel = selector.trim();
  if (sel.startsWith(':scope > ')) {
    return false;
  }
  if (/^[a-z0-9-]+$/i.test(sel)) {
    return node.tagName === sel.toUpperCase();
  }
  if (sel.startsWith('.')) {
    return node.classList.contains(sel.slice(1));
  }
  const attrM = sel.match(/^\[([a-z0-9-]+)(?:="([^"]*)")?\]$/i);
  if (attrM) {
    const val = node.getAttribute(attrM[1]);
    return attrM[2] === undefined ? val !== null : val === attrM[2];
  }
  return false;
}

function element(tagName, children = [], attrs = {}) {
  const classes = (attrs.class || '').split(/\s+/).filter(Boolean);
  const node = {
    nodeType: 1,
    tagName: tagName.toUpperCase(),
    className: attrs.class || '',
    childNodes: children,
    children: [],
    attributes: Object.entries(attrs).map(([name, value]) => ({ name, value })),
    parentElement: null,
    get previousSibling() {
      const siblings = this.parentElement?.childNodes || [];
      const idx = siblings.indexOf(this);
      return idx > 0 ? siblings[idx - 1] : null;
    },
    get nextSibling() {
      const siblings = this.parentElement?.childNodes || [];
      const idx = siblings.indexOf(this);
      return idx >= 0 && idx + 1 < siblings.length ? siblings[idx + 1] : null;
    },
    get previousElementSibling() {
      const siblings = this.parentElement?.children || [];
      const idx = siblings.indexOf(this);
      return idx > 0 ? siblings[idx - 1] : null;
    },
    get nextElementSibling() {
      const siblings = this.parentElement?.children || [];
      const idx = siblings.indexOf(this);
      return idx >= 0 && idx + 1 < siblings.length ? siblings[idx + 1] : null;
    },
    get firstElementChild() { return this.children[0] || null; },
    getAttribute(name) { return attrs[name] ?? null; },
    hasAttribute(name) { return name in attrs; },
    classList: { contains: (cls) => classes.includes(cls) },
    querySelectorAll(selector) {
      const parts = selector.split(',').map((s) => s.trim()).filter(Boolean);
      const out = [];
      const walk = (cur, directOnly) => {
        for (const ch of cur.children) {
          for (const part of parts) {
            if (part.startsWith(':scope > ')) {
              const inner = part.slice(':scope > '.length);
              if (cur === node && matchesSimpleSelector(ch, inner)) {
                out.push(ch);
                break;
              }
            } else if (!directOnly && matchesSimpleSelector(ch, part)) {
              out.push(ch);
              break;
            }
          }
          if (!directOnly) walk(ch, false);
        }
      };
      walk(node, false);
      return out;
    },
    querySelector(selector) {
      return this.querySelectorAll(selector)[0] || null;
    },
    closest(selector) {
      const parts = selector.split(',').map((s) => s.trim()).filter(Boolean);
      let cur = node;
      while (cur) {
        if (parts.some((p) => matchesSimpleSelector(cur, p))) return cur;
        cur = cur.parentElement;
      }
      return null;
    },
    get textContent() { return children.map((child) => child.textContent).join(''); },
  };
  node.children = children.filter((child) => child.nodeType === 1);
  children.forEach((child) => { child.parentElement = node; });
  return node;
}

const clip = createClippingModule({ state: {} });

test('BUG-015: headings do not emit extra blank lines before immediate body content', () => {
  const dom = element('body', [
    element('h3', [text('方法一（推荐，无需开 TUN）：强制开启客户端系统代理识别')]),
    element('p', [text('在配置目录下添加开关。')]),
    element('ol', [
      element('li', [element('p', [text('完全退出桌面端')])]),
      element('li', [element('p', [text('打开配置目录')])]),
    ]),
    element('h2', [text('方法二')]),
    element('blockquote', [element('p', [text('注意：请先备份配置。')])]),
  ]);

  const md = cleanDomMarkdownOutput(clip.domNodeToMarkdown(dom));
  assert.equal(
    md,
    [
      '### 方法一（推荐，无需开 TUN）：强制开启客户端系统代理识别',
      '在配置目录下添加开关。',
      '',
      '1. 完全退出桌面端',
      '2. 打开配置目录',
      '',
      '## 方法二',
      '> 注意：请先备份配置。',
    ].join('\n'),
  );
  assert.equal(cleanDomMarkdownOutput(md), md, 'cleanDomMarkdownOutput must remain idempotent');
});

test('BUG-015: code-block container promotes sibling language header and strips copy controls without site hardcoding', () => {
  const plaintextBlock = element('code-block', [
    element('div', [
      element('span', [text('Plaintext')]),
      element('button', [text('Copy')]),
    ]),
    element('div', [
      element('pre', [
        element('code', [text('%LOCALAPPDATA%\\Google\\Gemini\\Config')]),
      ]),
    ]),
  ]);

  const jsonBlock = element('div', [
    element('header', [
      element('span', [text('JSON')]),
      element('div', [text('Copy code')], { role: 'button' }),
    ]),
    element('pre', [
      element('code', [text('{\n  "EnableProxyResolver": true\n}')]),
    ]),
  ]);

  const gutterBlock = element('div', [
    element('div', [
      element('span', [text('1')]),
      element('span', [text('2')]),
    ], { 'aria-hidden': 'true' }),
    element('pre', [
      element('code', [text('x = 1\ny = 2')], { class: 'language-python' }),
    ]),
  ]);

  assert.equal(
    cleanDomMarkdownOutput(clip.domNodeToMarkdown(plaintextBlock)),
    '```plaintext\n%LOCALAPPDATA%\\Google\\Gemini\\Config\n```',
  );
  assert.equal(
    cleanDomMarkdownOutput(clip.domNodeToMarkdown(jsonBlock)),
    '```json\n{\n  "EnableProxyResolver": true\n}\n```',
  );
  assert.equal(
    cleanDomMarkdownOutput(clip.domNodeToMarkdown(gutterBlock)),
    '```python\nx = 1\ny = 2\n```',
  );
});

test('BUG-015: negative guard preserves real prose before code blocks', () => {
  const section = element('section', [
    element('p', [text('JSON')]),
    element('p', [text('下面是示例配置：')]),
    element('pre', [element('code', [text('{"ok": true}')])]),
  ]);
  const md = cleanDomMarkdownOutput(clip.domNodeToMarkdown(section));
  assert.ok(md.includes('JSON\n\n下面是示例配置：'), 'Real prose paragraphs before <pre> must not be stripped');
  assert.ok(md.includes('```\n{"ok": true}\n```'));
});

test('BUG-015: nested list inside li wrapper div containing both p and ul preserves indentation', () => {
  const dom = element('ol', [
    element('li', [
      element('div', [
        element('p', [text('新建或修改 '), element('code', [text('sys_preferences.json')])]),
        element('ul', [
          element('li', [element('p', [text('如果目录下没有该文件，新建一个。')])]),
          element('li', [element('p', [text('如果目录下已有该文件，请先备份。')])]),
        ]),
      ]),
    ]),
    element('li', [element('p', [text('重启并重新登录')])]),
  ]);

  const md = cleanDomMarkdownOutput(clip.domNodeToMarkdown(dom));
  assert.equal(
    md,
    [
      '1. 新建或修改 `sys_preferences.json`',
      '  - 如果目录下没有该文件，新建一个。',
      '  - 如果目录下已有该文件，请先备份。',
      '2. 重启并重新登录',
    ].join('\n'),
  );
});
