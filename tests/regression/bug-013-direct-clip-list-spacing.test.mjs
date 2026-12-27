import test from 'node:test';
import assert from 'node:assert/strict';
import { createClippingModule } from '../../src/content/clipping.js';
import { cleanDomMarkdownOutput, normalizeAiMarkdown } from '../../src/shared/formula-markdown.mjs';

globalThis.location = { href: 'https://example.com/article' };

function text(value) {
  return { nodeType: 3, textContent: value, parentElement: null };
}

function element(tagName, children = [], attrs = {}) {
  const node = {
    nodeType: 1,
    tagName: tagName.toUpperCase(),
    className: attrs.class || '',
    childNodes: children,
    children: [],
    attributes: Object.entries(attrs).map(([name, value]) => ({ name, value })),
    getAttribute(name) { return attrs[name] ?? null; },
    hasAttribute(name) { return name in attrs; },
    classList: { contains: () => false },
    querySelector: () => null,
    querySelectorAll: () => [],
    closest: () => null,
    get textContent() { return children.map((child) => child.textContent).join(''); },
  };
  node.children = children.filter((child) => child.nodeType === 1);
  children.forEach((child) => { child.parentElement = node; });
  return node;
}

function listItem(marker, content, nested = [], attrs = {}) {
  return element('li', [
    element('div', [element('span', [text(marker)]), element('p', [text(content)])]),
    ...nested,
  ], attrs);
}

const clip = createClippingModule({ state: {} });

test('BUG-013: direct HTML clips match pasted Markdown spacing and numbered-list output', async (t) => {
  const cases = [
    {
      name: 'paragraph marker nodes and nested verification bullets',
      html: element('body', [
        element('p', [text('家庭组设置')]),
        element('ol', [
          listItem('1.', '打开 Google One'),
          listItem('2.', '开启家庭共享', [
            element('ul', [element('li', [element('p', [text('验证成功：开关显示为开启')])])]),
          ]),
          listItem('3.', '邀请家人'),
        ]),
        element('p', [text('成员接受邀请后即可加入。')]),
      ]),
      pasted: [
        '家庭组设置',
        '',
        '1. 打开 Google One',
        '2. 开启家庭共享',
        '  - 验证成功：开关显示为开启',
        '3. 邀请家人',
        '',
        '成员接受邀请后即可加入。',
      ].join('\n'),
    },
    {
      name: 'non-default ordered-list start with an inline duplicate marker',
      html: element('ol', [
        element('li', [element('p', [text('4. 管理员开启共享')])]),
        element('li', [element('p', [text('5. 成员接受邀请')])]),
      ], { start: '4' }),
      pasted: '4. 管理员开启共享\n5. 成员接受邀请',
    },
    {
      name: 'separate text nodes and surrounding prose keep a single list flow',
      html: element('div', [
        element('p', [text('操作步骤：')]),
        element('ol', [
          listItem('1.', '打开设置'),
          listItem('2.', '启用共享'),
        ]),
        element('p', [text('完成后发送邀请。')]),
      ]),
      pasted: '操作步骤：\n\n1. 打开设置\n2. 启用共享\n\n完成后发送邀请。',
    },
    {
      name: 'selected third item keeps its li[value] ordinal and nested bullet hierarchy',
      html: element('ol', [
        listItem('3.', '点击 ', [
          element('ul', [
            element('li', [element('p', [text('验证成功：邀请邮件已送达')])]),
          ]),
        ], { value: '3' }),
      ]),
      pasted: '3. 点击\n  - 验证成功：邀请邮件已送达',
    },
    {
      name: 'li[value] overrides container start and advances following items',
      html: element('ol', [
        listItem('6.', '管理员确认设置', [], { value: '6' }),
        listItem('7.', '成员接受邀请'),
      ], { start: '1' }),
      pasted: '6. 管理员确认设置\n7. 成员接受邀请',
    },
    {
      name: 'li[value] resets numbering in the middle of a list',
      html: element('ol', [
        listItem('4.', '打开设置'),
        listItem('7.', '开启共享', [], { value: '7' }),
        listItem('8.', '邀请成员'),
      ], { start: '4' }),
      pasted: '4. 打开设置\n7. 开启共享\n8. 邀请成员',
    },
    {
      name: 'separate marker and rich paragraph content stay on one list line',
      html: element('ol', [
        element('li', [
          element('div', [
            element('span', [text('8.')]),
            element('p', [element('strong', [text('确认设置')])]),
          ]),
        ], { value: '8' }),
      ], { start: '1' }),
      pasted: '8. **确认设置**',
    },
    {
      name: 'nested ordered and unordered lists retain numbering, emphasis, and indentation',
      html: element('ol', [
        element('li', [
          element('p', [element('strong', [text('开启共享')])]),
          element('ol', [
            element('li', [element('p', [text('确认管理员账号')])]),
            element('li', [element('p', [element('em', [text('核对地区')])])]),
          ], { start: '2' }),
          element('ul', [element('li', [element('p', [text('确认开关状态')])])]),
        ]),
      ]),
      pasted: [
        '1. **开启共享**',
        '  2. 确认管理员账号',
        '  3. *核对地区*',
        '  - 确认开关状态',
      ].join('\n'),
    },
    {
      name: 'ordered-list start zero is not coerced to one',
      html: element('ol', [
        listItem('0.', '零号步骤'),
        listItem('1.', '下一步骤'),
      ], { start: '0' }),
      pasted: '0. 零号步骤\n1. 下一步骤',
    },
    {
      name: 'ordered-list negative start remains signed and increments',
      html: element('ol', [
        listItem('-2.', '负二步骤'),
        listItem('-1.', '负一步骤'),
      ], { start: '-2' }),
      pasted: '-2. 负二步骤\n-1. 负一步骤',
    },
    {
      name: 'reversed ordered list counts down from its explicit start',
      html: element('ol', [
        listItem('5.', '第三步'),
        listItem('4.', '第二步'),
        listItem('3.', '第一步'),
      ], { reversed: '', start: '5' }),
      pasted: '5. 第三步\n4. 第二步\n3. 第一步',
    },
    {
      name: 'reversed ordered list defaults to the item count and continues after li[value]',
      html: element('ol', [
        listItem('3.', '第一步'),
        listItem('8.', '编号重置', [], { value: '8' }),
        listItem('7.', '反向递减'),
      ], { reversed: '' }),
      pasted: '3. 第一步\n8. 编号重置\n7. 反向递减',
    },
    {
      name: 'invalid partial start value uses the ordered-list default',
      html: element('ol', [
        listItem('1.', '默认步骤'),
        listItem('2.', '下一步骤'),
      ], { start: '4oops' }),
      pasted: '1. 默认步骤\n2. 下一步骤',
    },
  ];

  for (const { name, html, pasted } of cases) {
    await t.test(name, () => {
      const direct = cleanDomMarkdownOutput(clip.domNodeToMarkdown(html));
      const pastedNormalized = normalizeAiMarkdown(pasted);
      assert.equal(direct, pastedNormalized);
    });
  }
});
