import test from 'node:test';
import assert from 'node:assert/strict';
import {
  startFixtureServer,
  launchExtensionContext,
  waitForWebNote,
  expandDrawbar,
} from './harness.mjs';

async function openFreshNote(page) {
  await expandDrawbar(page);
  await page.evaluate(() => {
    const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
    const previousNotes = new Set(sh.querySelectorAll('.webnote-sticky'));
    sh.querySelector('.db-btn-new').click();
    const createdNote = Array.from(sh.querySelectorAll('.webnote-sticky')).find((note) => !previousNotes.has(note));
    if (!createdNote) throw new Error('New note was not created');
    sh.querySelectorAll('[data-e2e-active-note]').forEach((note) => note.removeAttribute('data-e2e-active-note'));
    createdNote.setAttribute('data-e2e-active-note', 'true');
    createdNote.querySelector('.nb').focus();
  });
  await page.waitForTimeout(150);
}

const editorSnapshot = (page) => page.evaluate(() => {
  const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
  const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
  return {
    lines: Array.from(nb.children).map((line) => {
      const style = getComputedStyle(line);
      const before = getComputedStyle(line, '::before');
      const prefix = line.querySelector(':scope > .wn-block-prefix');
      const clone = line.cloneNode(true);
      clone.querySelectorAll(':scope > .wn-block-prefix').forEach((el) => el.remove());
      return {
        block: line.getAttribute('data-block') || '',
        indent: Number(line.getAttribute('data-indent') || 0),
        olNum: line.getAttribute('data-ol-num') || '',
        active: line.classList.contains('is-active'),
        prefix: prefix?.textContent || '',
        prefixColor: prefix ? getComputedStyle(prefix).color : '',
        prefixWeight: prefix ? getComputedStyle(prefix).fontWeight : '',
        body: (clone.textContent || '').replace(/\u200B/g, '').replace(/\u00A0/g, ' '),
        text: (line.textContent || '').replace(/\u200B/g, '').replace(/\u00A0/g, ' '),
        color: style.color,
        paddingLeft: style.paddingLeft,
        markerContent: before.content,
        markerColor: before.color,
        markerWeight: before.fontWeight,
        markerFontSize: before.fontSize,
        markerFontFamily: before.fontFamily,
        markerLeft: before.left,
        markerOpacity: before.opacity,
        lineOpacity: style.opacity,
      };
    }),
  };
});

async function copyAllMarkdown(page) {
  await page.keyboard.press('Control+a');
  return page.evaluate(() => {
    const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
    const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
    const dt = new DataTransfer();
    nb.dispatchEvent(new ClipboardEvent('copy', { bubbles: true, cancelable: true, clipboardData: dt }));
    return dt.getData('text/plain');
  });
}

function parseRgb(color) {
  const m = String(color).match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  assert.ok(m, `Expected rgb() color, got ${color}`);
  return m.slice(1, 4).map(Number);
}

function relativeLuminance(color) {
  const [r, g, b] = parseRgb(color).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(foreground, background = 'rgb(255, 255, 255)') {
  const a = relativeLuminance(foreground);
  const b = relativeLuminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

test('Editor lists: ghost prefixes, shortcut consistency, contrast/alignment, and IME composition boundaries', async (t) => {
  const srv = await startFixtureServer();
  const ext = await launchExtensionContext({ headless: 'new' });
  t.after(async () => {
    await ext.cleanup();
    await srv.close();
  });

  async function withNote(run) {
    const page = await ext.context.newPage();
    await page.goto(`${srv.baseUrl}/normal.html`);
    await waitForWebNote(page);
    await openFreshNote(page);
    try {
      await run(page);
    } finally {
      await page.close();
    }
  }

  await t.test('ordered list after Enter keeps only the real marker and readable body text', async () => {
    await withNote(async (page) => {
      await page.keyboard.type('1. 大致');
      await page.keyboard.press('Enter');
      await page.keyboard.type('不会');
      await page.waitForTimeout(80);
      let snap = await editorSnapshot(page);
      assert.equal(snap.lines.length, 2, JSON.stringify(snap));
      assert.equal(snap.lines[0].block, 'ol');
      assert.equal(snap.lines[0].active, false);
      assert.equal(snap.lines[0].prefix, '', 'inactive ordered item must not keep a stale editable prefix');
      assert.equal(snap.lines[0].text, '大致');
      assert.equal(snap.lines[0].markerContent, '"1."');
      assert.equal(snap.lines[1].block, 'ol');
      assert.equal(snap.lines[1].active, true);
      assert.equal(snap.lines[1].prefix, '', 'active ordered item must render seamlessly without raw prefix');
      assert.equal(snap.lines[1].markerContent, '"2."');
      assert.equal(snap.lines[1].body, '不会');

      // Move focus to a plain paragraph below: both ordered items are now inactive.
      await page.keyboard.press('Enter');
      await page.keyboard.press('Enter');
      await page.keyboard.type('正文');
      await page.waitForTimeout(80);
      snap = await editorSnapshot(page);
      assert.deepEqual(snap.lines.slice(0, 2).map((l) => l.prefix), ['', '']);
      assert.deepEqual(snap.lines.slice(0, 2).map((l) => l.body), ['大致', '不会']);
      assert.equal(snap.lines[0].markerContent, '"1."');
      assert.equal(snap.lines[1].markerContent, '"2."');
    });
  });

  await t.test('ordered markers match unordered contrast and never tint body text', async () => {
    await withNote(async (page) => {
      await page.keyboard.type('- 无序项');
      await page.keyboard.press('Enter');
      await page.keyboard.type('普通');
      await page.keyboard.press('Enter');
      await page.keyboard.press('Enter');
      await page.keyboard.type('1. 有序项');
      await page.keyboard.press('Enter');
      await page.keyboard.type('第二项');
      await page.keyboard.press('Enter');
      await page.keyboard.press('Enter');
      await page.keyboard.type('尾段');
      await page.waitForTimeout(100);
      const snap = await editorSnapshot(page);
      const ul = snap.lines[0];
      const ol = snap.lines.find((l) => l.block === 'ol' && l.body === '有序项');
      assert.ok(ul && ol, JSON.stringify(snap.lines));
      assert.equal(ul.active, false);
      assert.equal(ol.active, false);
      assert.equal(ol.prefix, '', 'inactive ordered item must render only its CSS marker');
      assert.equal(ol.markerColor, ul.markerColor, 'ordered and unordered markers must share the same contrast color');
      assert.equal(ol.markerWeight, ul.markerWeight, 'ordered and unordered markers must share visual weight');
      assert.equal(ol.markerFontSize, ul.markerFontSize, 'ordered numbers must not be rendered smaller than bullets');
      assert.ok(contrastRatio(ol.markerColor) >= 4.5, `ordered marker contrast too low: ${ol.markerColor}`);
      assert.ok(contrastRatio(ul.markerColor) >= 4.5, `unordered marker contrast too low: ${ul.markerColor}`);
      assert.equal(ol.color, 'rgb(30, 41, 59)', 'inactive list body must keep the normal body color');
      assert.equal(ol.lineOpacity, '1');
      for (const line of snap.lines) {
        assert.equal(line.prefix, '', 'no inactive line may retain an editable prefix');
        assert.ok(!/^(?:- |\d+\. )/.test(line.body), `marker leaked into body text: ${JSON.stringify(line.body)}`);
      }
    });
  });

  await t.test('active ordered and unordered markers render immediately with zero Enter jump and full readability', async () => {
    await withNote(async (page) => {
      await page.keyboard.type('1. ');
      await page.waitForTimeout(80);
      let snap = await editorSnapshot(page);
      assert.equal(snap.lines[0].block, 'ol');
      assert.equal(snap.lines[0].prefix, '');
      assert.equal(snap.lines[0].markerContent, '"1."');
      assert.ok(contrastRatio(snap.lines[0].markerColor) >= 4.5, `active ordered marker too pale: ${snap.lines[0].markerColor}`);

      await page.keyboard.type('大致');
      await page.waitForTimeout(80);
      const beforeEnter = (await editorSnapshot(page)).lines[0];
      assert.equal(beforeEnter.body, '大致');

      await page.keyboard.press('Enter');
      await page.keyboard.type('列表');
      await page.waitForTimeout(80);
      snap = await editorSnapshot(page);
      const afterEnterLine0 = snap.lines[0];
      const activeLine1 = snap.lines[1];
      assert.equal(afterEnterLine0.markerFontSize, beforeEnter.markerFontSize, 'ordered number size must not change on Enter');
      assert.equal(afterEnterLine0.markerFontFamily, beforeEnter.markerFontFamily, 'ordered number font must not change on Enter');
      assert.equal(afterEnterLine0.markerWeight, beforeEnter.markerWeight, 'ordered number weight must not change on Enter');
      assert.equal(afterEnterLine0.markerColor, beforeEnter.markerColor, 'ordered number color must not change on Enter');
      assert.equal(afterEnterLine0.markerLeft, beforeEnter.markerLeft, 'ordered number position must not jump on Enter');
      assert.equal(activeLine1.block, 'ol');
      assert.equal(activeLine1.prefix, '');
      assert.equal(activeLine1.markerContent, '"2."');
      assert.equal(activeLine1.markerFontSize, afterEnterLine0.markerFontSize);
      assert.equal(activeLine1.markerFontFamily, afterEnterLine0.markerFontFamily);

      await page.keyboard.press('Enter');
      await page.keyboard.press('Enter');
      await page.keyboard.type('- ');
      await page.waitForTimeout(80);
      snap = await editorSnapshot(page);
      const ulActive = snap.lines.find((l) => l.block === 'ul' && l.active);
      assert.ok(ulActive, JSON.stringify(snap.lines));
      assert.equal(ulActive.prefix, '', 'typing "- " must immediately render bullet without raw prefix');
      assert.equal(ulActive.markerContent, '"•"');
      assert.ok(contrastRatio(ulActive.markerColor) >= 4.5, `active unordered marker too pale: ${ulActive.markerColor}`);
      await page.keyboard.type('无序');
      await page.waitForTimeout(60);
      snap = await editorSnapshot(page);
      const ulAfterType = snap.lines.find((l) => l.block === 'ul' && l.active);
      assert.equal(ulAfterType.markerContent, '"•"');
      assert.equal(ulAfterType.body, '无序');
    });
  });

  await t.test('unordered Enter continuation never duplicates bullets or retains raw dashes', async () => {
    await withNote(async (page) => {
      await page.keyboard.type('- 但是');
      await page.keyboard.press('Enter');
      await page.keyboard.type('只有');
      await page.waitForTimeout(80);
      let snap = await editorSnapshot(page);
      assert.equal(snap.lines.length, 2);
      assert.deepEqual(snap.lines.map((l) => l.block), ['ul', 'ul']);
      assert.deepEqual(snap.lines.map((l) => l.prefix), ['', '']);
      assert.deepEqual(snap.lines.map((l) => l.markerContent), ['"•"', '"•"']);
      assert.deepEqual(snap.lines.map((l) => l.body), ['但是', '只有']);
      assert.equal(snap.lines[0].text, '但是', 'inactive unordered item must not contain the raw "- " marker');

      await page.keyboard.press('Enter');
      await page.keyboard.type('第三');
      await page.waitForTimeout(80);
      snap = await editorSnapshot(page);
      assert.deepEqual(snap.lines.map((l) => l.prefix), ['', '', '']);
      assert.deepEqual(snap.lines.map((l) => l.markerContent), ['"•"', '"•"', '"•"']);
      assert.deepEqual(snap.lines.map((l) => l.body), ['但是', '只有', '第三']);
      for (const line of snap.lines.filter((l) => !l.active)) {
        assert.equal(line.text, line.body);
        assert.ok(!line.body.startsWith('-') && !line.body.startsWith('•'), `duplicate bullet leaked: ${JSON.stringify(line.body)}`);
      }
    });
  });

  await t.test('unordered and ordered list bodies share the same left edge with consistent marker spacing', async () => {
    await withNote(async (page) => {
      await page.keyboard.type('- 无序');
      await page.keyboard.press('Enter');
      await page.keyboard.press('Enter');
      await page.keyboard.type('1. 有序');
      await page.keyboard.press('Enter');
      await page.keyboard.type('编号');
      await page.waitForTimeout(100);
      const geom = await page.evaluate(() => {
        const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
        const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
        const lines = Array.from(nb.querySelectorAll('.wn-line'));
        const bodyLeft = (line) => {
          const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT, {
            acceptNode: (n) => n.parentElement?.closest('.wn-block-prefix') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
          });
          const node = walker.nextNode();
          const range = document.createRange();
          range.setStart(node, 0);
          range.setEnd(node, 1);
          return range.getBoundingClientRect().left;
        };
        return lines.map((line) => {
          const style = getComputedStyle(line);
          const before = getComputedStyle(line, '::before');
          const prefix = line.querySelector(':scope > .wn-block-prefix');
          const lr = line.getBoundingClientRect();
          return {
            block: line.getAttribute('data-block'),
            active: line.classList.contains('is-active'),
            lineLeft: lr.left,
            bodyLeft: bodyLeft(line),
            paddingLeft: parseFloat(style.paddingLeft),
            marginTop: style.marginTop,
            marginBottom: style.marginBottom,
            markerLeft: parseFloat(before.left),
            prefixLeft: prefix ? prefix.getBoundingClientRect().left - lr.left : null,
            prefixRight: prefix ? prefix.getBoundingClientRect().right - lr.left : null,
          };
        });
      });
      const inactiveUl = geom[0];
      const inactiveOl = geom.find((g) => g.block === 'ol' && !g.active);
      const activeOl = geom.find((g) => g.block === 'ol' && g.active);
      assert.ok(inactiveUl && inactiveOl && activeOl, JSON.stringify(geom));
      assert.equal(inactiveOl.paddingLeft, inactiveUl.paddingLeft, 'ul/ol must reserve the same marker gutter');
      assert.equal(inactiveOl.marginTop, inactiveUl.marginTop);
      assert.equal(inactiveOl.marginBottom, inactiveUl.marginBottom);
      assert.equal(activeOl.paddingLeft, inactiveOl.paddingLeft, 'activating an ordered item must not shift its body');
      assert.ok(Math.abs(inactiveOl.bodyLeft - inactiveUl.bodyLeft) <= 0.6, `ul/ol body start differs: ${JSON.stringify(geom)}`);
      assert.ok(Math.abs(activeOl.bodyLeft - inactiveOl.bodyLeft) <= 0.6, `ordered body shifts while active: ${JSON.stringify(geom)}`);
      assert.ok(inactiveOl.markerLeft < inactiveUl.markerLeft, 'wider ordered marker should start left of the centered bullet');
      assert.equal(activeOl.markerLeft, inactiveOl.markerLeft, `active ordered marker must stay at same slot: ${JSON.stringify(geom)}`);
      assert.equal(activeOl.prefixLeft, null, 'active ordered item must not inject .wn-block-prefix');
      assert.ok(activeOl.bodyLeft - activeOl.lineLeft - inactiveOl.markerLeft <= 24, `ordered marker-to-text gap too large: ${JSON.stringify(geom)}`);
      assert.ok(inactiveOl.bodyLeft - inactiveOl.lineLeft - inactiveOl.markerLeft <= 24, `inactive ordered marker-to-text gap too large: ${JSON.stringify(geom)}`);
    });
  });

  await t.test('seamless todo/quote, Obsidian-style heading continuous typing, and inline live-preview styles', async () => {
    await withNote(async (page) => {
      // Todo keeps checkbox visible while active and inactive
      await page.keyboard.type('- [ ] 任务');
      await page.waitForTimeout(80);
      const todoActive = await page.evaluate(() => {
        const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
        const line = sh.querySelector('[data-e2e-active-note="true"] .nb .wn-line[data-block="todo"]');
        const cb = line?.querySelector('.wn-todo-cb');
        return {
          exists: !!line,
          prefix: line?.querySelector(':scope > .wn-block-prefix')?.textContent || '',
          cbDisplay: cb ? getComputedStyle(cb).display : 'missing',
        };
      });
      assert.equal(todoActive.exists, true);
      assert.equal(todoActive.prefix, '');
      assert.notEqual(todoActive.cbDisplay, 'none', 'todo checkbox must stay visible while active');

      // Quote keeps identical body left coordinate when active vs inactive (0px shift)
      await page.keyboard.press('Enter');
      await page.keyboard.press('Enter');
      await page.keyboard.type('> 引用内容');
      await page.waitForTimeout(80);
      const quoteActive = await page.evaluate(() => {
        const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
        const line = sh.querySelector('[data-e2e-active-note="true"] .nb .wn-line[data-block="quote"]');
        const r = document.createRange();
        r.setStart(line.firstChild, 0);
        r.setEnd(line.firstChild, 1);
        return {
          prefix: line.querySelector(':scope > .wn-block-prefix')?.textContent || '',
          bodyLeft: r.getBoundingClientRect().left,
        };
      });
      await page.keyboard.press('Enter');
      await page.keyboard.press('Enter');
      await page.keyboard.type('下一段');
      await page.waitForTimeout(80);
      const quoteInactive = await page.evaluate(() => {
        const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
        const line = sh.querySelector('[data-e2e-active-note="true"] .nb .wn-line[data-block="quote"]');
        const r = document.createRange();
        r.setStart(line.firstChild, 0);
        r.setEnd(line.firstChild, 1);
        return {
          prefix: line.querySelector(':scope > .wn-block-prefix')?.textContent || '',
          bodyLeft: r.getBoundingClientRect().left,
        };
      });
      assert.equal(quoteActive.prefix, '');
      assert.equal(quoteInactive.prefix, '');
      assert.ok(Math.abs(quoteActive.bodyLeft - quoteInactive.bodyLeft) <= 0.1, `quote shifted horizontally: ${quoteActive.bodyLeft} vs ${quoteInactive.bodyLeft}`);

      // Obsidian-style heading: continuous typing "# 标题" keeps h1 and editable prefix, Enter clears prefix
      await page.keyboard.press('Enter');
      await page.keyboard.type('# 标题');
      await page.waitForTimeout(80);
      let snap = await editorSnapshot(page);
      const h1Active = snap.lines.find((l) => l.block === 'h1');
      assert.ok(h1Active, JSON.stringify(snap.lines));
      assert.equal(h1Active.active, true);
      assert.equal(h1Active.prefix, '# ');
      assert.equal(h1Active.body, '标题');
      await page.keyboard.press('Enter');
      await page.keyboard.type('正文');
      await page.waitForTimeout(80);
      snap = await editorSnapshot(page);
      const h1Inactive = snap.lines.find((l) => l.block === 'h1');
      assert.equal(h1Inactive.active, false);
      assert.equal(h1Inactive.prefix, '', 'heading must remove # prefix when inactive');
      assert.equal(h1Inactive.body, '标题');
    });

    await withNote(async (page) => {
      await page.evaluate(() => {
        const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
        const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
        const dt = new DataTransfer();
        dt.setData('text/plain', '**粗体** *斜体* ~~删除线~~ ==高亮== `code` $x^2$');
        nb.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: dt }));
      });
      await page.waitForTimeout(120);
      const inspectKind = (kind) => page.evaluate((k) => {
        const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
        const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
        const tok = nb.querySelector(`.wn-lp-token[data-kind="${k}"]`);
        tok?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
        const active = nb.querySelector(`.wn-lp-token.is-src[data-kind="${k}"]`);
        const line = active?.closest('.wn-line');
        const s = active ? getComputedStyle(active) : null;
        const ls = line ? getComputedStyle(line) : null;
        return s ? {
          bg: s.backgroundColor,
          pl: s.paddingLeft,
          pr: s.paddingRight,
          fontFamily: s.fontFamily,
          fontSize: s.fontSize,
          lineFontFamily: ls.fontFamily,
          lineFontSize: ls.fontSize,
        } : null;
      }, kind);

      for (const proseKind of ['bold', 'italic', 'strike', 'highlight']) {
        const info = await inspectKind(proseKind);
        assert.ok(info, `expected active ${proseKind} token`);
        assert.equal(info.bg, 'rgba(0, 0, 0, 0)', `${proseKind} edit mode must have transparent bg`);
        assert.equal(info.pl, '0px', `${proseKind} edit mode must not add left padding`);
        assert.equal(info.pr, '0px', `${proseKind} edit mode must not add right padding`);
        assert.equal(info.fontFamily, info.lineFontFamily, `${proseKind} edit mode must keep body fontFamily`);
        assert.equal(info.fontSize, info.lineFontSize, `${proseKind} edit mode must keep body fontSize`);
      }

      const codeInfo = await inspectKind('code');
      assert.ok(codeInfo && /mono|jetbrains|consolas/i.test(codeInfo.fontFamily), `code should keep monospace: ${JSON.stringify(codeInfo)}`);
      const mathInfo = await inspectKind('math');
      assert.ok(mathInfo && /mono|jetbrains|consolas/i.test(mathInfo.fontFamily), `math should keep monospace: ${JSON.stringify(mathInfo)}`);
    });
  });

  await t.test('list shortcuts fire on space in inherited list lines and strip the typed marker', async () => {
    await withNote(async (page) => {
      await page.keyboard.type('- 第一项');
      await page.keyboard.press('Enter');
      await page.keyboard.type('- ');
      await page.waitForTimeout(80);
      let snap = await editorSnapshot(page);
      assert.equal(snap.lines.length, 2);
      assert.equal(snap.lines[1].block, 'ul');
      assert.equal(snap.lines[1].prefix, '');
      assert.equal(snap.lines[1].markerContent, '"•"');
      assert.equal(snap.lines[1].body, '', 'typing "- " inside an inherited unordered item must be consumed as a command');
      await page.keyboard.type('第二项');
      await page.waitForTimeout(80);
      snap = await editorSnapshot(page);
      assert.equal(snap.lines[1].body, '第二项');

      // Cross-type conversion: unordered -> ordered on the inherited line.
      await page.keyboard.press('Enter');
      await page.keyboard.type('1. ');
      await page.waitForTimeout(80);
      snap = await editorSnapshot(page);
      assert.equal(snap.lines.length, 3);
      assert.equal(snap.lines[2].block, 'ol');
      assert.equal(snap.lines[2].olNum, '1');
      assert.equal(snap.lines[2].prefix, '');
      assert.equal(snap.lines[2].markerContent, '"1."');
      assert.equal(snap.lines[2].body, '', 'typed "1. " must not remain as literal body text');
      await page.keyboard.type('有序接续');
      await page.waitForTimeout(80);
      snap = await editorSnapshot(page);
      assert.equal(snap.lines[2].body, '有序接续');
      assert.equal(snap.lines[2].olNum, '1');
    });
  });

  await t.test('ordered continuation strips repeated or different list markers without literal leftovers', async () => {
    await withNote(async (page) => {
      await page.keyboard.type('1. 甲');
      await page.keyboard.press('Enter');
      // Inherited ordered line carries prefix "2. ". Typing "2. " again must not become body text.
      await page.keyboard.type('2. ');
      await page.waitForTimeout(80);
      let snap = await editorSnapshot(page);
      assert.equal(snap.lines.length, 2);
      assert.equal(snap.lines[1].block, 'ol');
      assert.equal(snap.lines[1].prefix, '');
      assert.equal(snap.lines[1].markerContent, '"2."');
      assert.equal(snap.lines[1].body, '', 'repeated ordered marker must be consumed, not appended');
      await page.keyboard.type('乙');
      await page.waitForTimeout(80);
      snap = await editorSnapshot(page);
      assert.equal(snap.lines[1].body, '乙');

      // Convert the inherited ordered line to unordered, then to a renumbered ordered item.
      await page.keyboard.press('Enter');
      await page.keyboard.type('- ');
      await page.waitForTimeout(80);
      snap = await editorSnapshot(page);
      assert.equal(snap.lines.length, 3);
      assert.equal(snap.lines[2].block, 'ul');
      assert.equal(snap.lines[2].olNum, '');
      assert.equal(snap.lines[2].prefix, '');
      assert.equal(snap.lines[2].markerContent, '"•"');
      assert.equal(snap.lines[2].body, '');
      await page.keyboard.type('丙');
      await page.keyboard.press('Enter');
      await page.keyboard.type('5. ');
      await page.waitForTimeout(80);
      snap = await editorSnapshot(page);
      assert.equal(snap.lines.length, 4);
      assert.equal(snap.lines[3].block, 'ol');
      assert.equal(snap.lines[3].olNum, '5');
      assert.equal(snap.lines[3].prefix, '');
      assert.equal(snap.lines[3].markerContent, '"5."');
      assert.equal(snap.lines[3].body, '');
      await page.keyboard.type('丁');
      await page.waitForTimeout(80);
      snap = await editorSnapshot(page);
      assert.deepEqual(snap.lines.map((l) => [l.block, l.body]), [['ol', '甲'], ['ol', '乙'], ['ul', '丙'], ['ol', '丁']]);
    });
  });

  await t.test('shortcut consistency holds after Backspace exits a list and after indentation changes', async () => {
    await withNote(async (page) => {
      await page.keyboard.type('1. 第一');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(60);
      // Empty inherited item: Backspace at its content start exits to a clean paragraph.
      await page.keyboard.press('Backspace');
      await page.waitForTimeout(80);
      let snap = await editorSnapshot(page);
      assert.equal(snap.lines.length, 2);
      assert.equal(snap.lines[1].block, 'p');
      assert.equal(snap.lines[1].prefix, '', 'exiting a list must remove its editable marker');
      assert.equal(snap.lines[1].text, '');
      await page.keyboard.type('2. ');
      await page.waitForTimeout(80);
      snap = await editorSnapshot(page);
      assert.equal(snap.lines[1].block, 'ol', 'list shortcut must still fire immediately after list exit');
      assert.equal(snap.lines[1].olNum, '2');
      assert.equal(snap.lines[1].body, '');
      await page.keyboard.type('第二');
      await page.waitForTimeout(80);
      snap = await editorSnapshot(page);
      assert.equal(snap.lines[1].body, '第二');

      // Tab / Shift+Tab indent changes followed by marker typing keep one canonical prefix.
      await page.keyboard.press('Tab');
      await page.waitForTimeout(60);
      snap = await editorSnapshot(page);
      assert.equal(snap.lines[1].indent, 1);
      assert.equal(snap.lines[1].olNum, '1', 'nested ordered items start their own level counter at 1');
      assert.equal(snap.lines[1].prefix, '');
      assert.equal(snap.lines[1].markerContent, '"1."');
      await page.keyboard.press('Shift+Tab');
      await page.waitForTimeout(60);
      snap = await editorSnapshot(page);
      assert.equal(snap.lines[1].indent, 0);
      assert.equal(snap.lines[1].prefix, '');
      assert.equal(snap.lines[1].markerContent, '"2."');
    });
  });

  await t.test('asterisk is not a list shortcut and mid-line markers still stay literal', async () => {
    await withNote(async (page) => {
      await page.keyboard.type('说明 1. 乙');
      await page.waitForTimeout(60);
      let snap = await editorSnapshot(page);
      assert.equal(snap.lines[0].block, 'p');
      assert.equal(snap.lines[0].body, '说明 1. 乙');
      await page.keyboard.press('Enter');
      await page.keyboard.type('* ');
      await page.keyboard.type('甲');
      await page.waitForTimeout(80);
      snap = await editorSnapshot(page);
      assert.equal(snap.lines[1].block, 'p', 'asterisk must never become an unordered list');
      assert.equal(snap.lines[1].prefix, '');
    });
  });

  await t.test('undo restores pre-conversion source; export and reload keep single canonical markers', async () => {
    await withNote(async (page) => {
      await page.keyboard.type('1. ');
      await page.waitForTimeout(80);
      await page.keyboard.press('Control+z');
      await page.waitForTimeout(120);
      let snap = await editorSnapshot(page);
      assert.equal(snap.lines[0].block, 'p');
      assert.equal(snap.lines[0].prefix, '');
      assert.equal(snap.lines[0].text, '1.');
      await page.keyboard.press('Control+y');
      await page.waitForTimeout(120);
      snap = await editorSnapshot(page);
      assert.equal(snap.lines[0].block, 'ol');
      assert.equal(snap.lines[0].prefix, '');
      assert.equal(snap.lines[0].markerContent, '"1."');
      await page.keyboard.type('甲');
      await page.keyboard.press('Enter');
      await page.keyboard.type('乙');
      await page.keyboard.press('Enter');
      await page.keyboard.press('Enter');
      await page.keyboard.type('- ');
      await page.keyboard.type('丙');
      await page.keyboard.press('Enter');
      await page.keyboard.type('丁');
      await page.waitForTimeout(100);
      const md = await copyAllMarkdown(page);
      assert.equal(md, '1. 甲\n2. 乙\n- 丙\n- 丁');
    });

    // Paste round-trip must not double markers either.
    await withNote(async (page) => {
      await page.evaluate(() => {
        const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
        const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
        const dt = new DataTransfer();
        dt.setData('text/plain', '- - 甲\n1. 1. 乙\n  2. 丙');
        nb.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: dt }));
      });
      await page.waitForTimeout(180);
      const snap = await editorSnapshot(page);
      assert.deepEqual(
        snap.lines.map((l) => [l.block, l.indent, l.olNum, l.body]),
        [['ul', 0, '', '- 甲'], ['ol', 0, '1', '1. 乙'], ['ol', 1, '2', '丙']],
        'paste parses each source marker exactly once, even when the literal text starts with marker-like characters',
      );
      for (const line of snap.lines.filter((l) => !l.active)) {
        assert.equal(line.prefix, '', 'pasted inactive lines must not show editable prefixes');
      }
      const md = await copyAllMarkdown(page);
      assert.equal(md, '- - 甲\n1. 1. 乙\n  2. 丙', 'literal doubled markers from source must round-trip unchanged');
    });

    // Persisted lists must restore the same structure, indentation and numbering.
    await withNote(async (page) => {
      await page.keyboard.type('1. 父项');
      await page.keyboard.press('Enter');
      await page.keyboard.type('子项');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await page.keyboard.type('- 子无序');
      await page.keyboard.press('Enter');
      await page.keyboard.type('孙项');
      await page.keyboard.press('Tab');
      await page.waitForTimeout(650);
      const before = await editorSnapshot(page);
      assert.deepEqual(before.lines.map((l) => [l.block, l.indent, l.olNum]), [['ol', 0, '1'], ['ol', 1, '1'], ['ul', 1, ''], ['ul', 2, '']]);
      assert.deepEqual(before.lines.map((l) => l.prefix), ['', '', '', ''], 'seamless lists never inject editable prefixes');
      await page.waitForTimeout(700); // let the write queue flush to chrome.storage.local
      await page.reload();
      await waitForWebNote(page);
      await page.waitForTimeout(350);
      const restored = await page.evaluate(() => {
        const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
        const nb = Array.from(sh.querySelectorAll('.webnote-sticky .nb')).find((ed) => ed.textContent.includes('父项'));
        return Array.from(nb?.querySelectorAll('.wn-line') || []).map((line) => ({
          block: line.getAttribute('data-block'),
          indent: Number(line.getAttribute('data-indent') || 0),
          olNum: line.getAttribute('data-ol-num') || '',
          prefix: line.querySelector(':scope > .wn-block-prefix')?.textContent || '',
          body: (line.textContent || '').replace(/\u200B/g, ''),
        }));
      });
      assert.deepEqual(restored.filter((l) => l.block !== 'p').map((l) => [l.block, l.indent, l.olNum]), [['ol', 0, '1'], ['ol', 1, '1'], ['ul', 1, ''], ['ul', 2, '']]);
      assert.deepEqual(restored.filter((l) => l.block !== 'p').map((l) => l.body), ['父项', '子项', '子无序', '孙项']);
      for (const line of restored) assert.equal(line.prefix, '', 'restored inactive lines must not contain editable prefixes');
    });
  });

  await t.test('IME commit during composition never runs triggers or rewrites DOM before compositionend', async () => {
    await withNote(async (page) => {
      for (const sample of [
        { text: '1. ', kind: 'ordered marker' },
        { text: '- ', kind: 'unordered marker' },
        { text: '**粗体**', kind: 'inline format' },
      ]) {
        const during = await page.evaluate(({ text }) => {
          const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
          const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
          nb.focus();
          nb.innerHTML = '<div class="wn-line is-active" data-block="p"><br></div>';
          const line = nb.firstElementChild;
          line.innerHTML = '';
          const tn = document.createTextNode('');
          line.appendChild(tn);
          const r = document.createRange();
          r.setStart(tn, 0);
          r.collapse(true);
          const sel = sh.getSelection();
          sel.removeAllRanges();
          sel.addRange(r);
          nb.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true, data: '' }));
          // Emulate a browser that updates the composed DOM and reports the final input
          // with isComposing:false before delivering compositionend. Contenteditable keeps
          // a trailing space as NBSP so the caret can stay after it (a raw trailing space is clamped).
          tn.textContent = text.replace(/ $/, '\u00A0');
          const committed = document.createRange();
          committed.setStart(tn, text.length);
          committed.collapse(true);
          sel.removeAllRanges();
          sel.addRange(committed);
          nb.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: text, isComposing: false }));
          // A second non-composing input and a non-IME Enter before compositionend must stay inert too.
          nb.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: text, isComposing: false }));
          const enterDuring = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true, isComposing: false });
          nb.dispatchEvent(enterDuring);
          return {
            block: line.getAttribute('data-block'),
            hasPrefix: !!line.querySelector('.wn-block-prefix'),
            hasToken: !!line.querySelector('.wn-lp-token'),
            sameLine: nb.firstElementChild === line,
            lineCount: nb.querySelectorAll('.wn-line').length,
            enterPrevented: enterDuring.defaultPrevented,
            text: line.textContent.replace(/\u00A0/g, ' '),
          };
        }, sample);
        assert.deepEqual(
          { sameLine: during.sameLine, lineCount: during.lineCount, enterPrevented: during.enterPrevented },
          { sameLine: true, lineCount: 1, enterPrevented: false },
          `editor restructured the line during active composition (${sample.kind}): ${JSON.stringify(during)}`,
        );
        if (sample.kind === 'inline format') {
          assert.deepEqual(
            { hasToken: during.hasToken, sameLine: during.sameLine },
            { hasToken: false, sameLine: true },
            `editor rewrote DOM during active composition (${sample.kind}): ${JSON.stringify(during)}`,
          );
        } else {
          assert.deepEqual(
            { block: during.block, hasPrefix: during.hasPrefix, text: during.text },
            { block: 'p', hasPrefix: false, text: sample.text },
            `editor triggered block conversion during active composition (${sample.kind}): ${JSON.stringify(during)}`,
          );
        }
        // Once compositionend arrives the deferred processing must still apply the shortcut once.
        const after = await page.evaluate(({ text }) => {
          const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
          const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
          nb.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: text }));
          const line = nb.firstElementChild;
        const clone = line.cloneNode(true);
        clone.querySelectorAll(':scope > .wn-block-prefix').forEach((el) => el.remove());
          return {
            block: line.getAttribute('data-block'),
            prefix: line.querySelector('.wn-block-prefix')?.textContent || '',
            hasToken: !!line.querySelector('.wn-lp-token'),
          body: (clone.textContent || '').replace(/\u200B/g, '').replace(/\u00A0/g, ' '),
            tokenCount: nb.querySelectorAll('.wn-lp-token').length,
          };
        }, sample);
        if (sample.kind === 'inline format') {
        assert.deepEqual(
          { block: after.block, prefix: after.prefix, hasToken: after.hasToken, tokenCount: after.tokenCount },
          { block: 'p', prefix: '', hasToken: true, tokenCount: 1 },
        );
        assert.ok(after.body.includes('粗体'), `inline token lost committed text: ${JSON.stringify(after)}`);
        } else if (sample.kind === 'ordered marker') {
          assert.deepEqual(after, { block: 'ol', prefix: '', hasToken: false, body: '', tokenCount: 0 });
        } else {
          assert.deepEqual(after, { block: 'ul', prefix: '', hasToken: false, body: '', tokenCount: 0 });
        }
        await page.evaluate(() => {
          const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
          const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
          nb.innerHTML = '<div class="wn-line is-active" data-block="p"><br></div>';
          nb.focus();
        });
      }
    });
  });

  await t.test('CDP IME composition into list items commits exact Chinese text without leaked Latin letters', async () => {
    await withNote(async (page) => {
      const cdp = await ext.context.newCDPSession(page);
      const compose = async (steps, finalText) => {
        for (const step of steps) {
          await cdp.send('Input.imeSetComposition', { text: step, selectionStart: step.length, selectionEnd: step.length });
          await page.waitForTimeout(25);
        }
        await cdp.send('Input.insertText', { text: finalText });
        await page.waitForTimeout(80);
      };
      await page.keyboard.type('1. ');
      await compose(['da', 'dazhi'], '大致');
      let snap = await editorSnapshot(page);
      assert.equal(snap.lines[0].block, 'ol');
      assert.equal(snap.lines[0].prefix, '');
      assert.equal(snap.lines[0].markerContent, '"1."');
      assert.equal(snap.lines[0].body, '大致');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(60);
      await compose(['bu', 'buhui'], '不会');
      await page.keyboard.type('a');
      await page.waitForTimeout(80);
      snap = await editorSnapshot(page);
      assert.equal(snap.lines.length, 2);
      assert.deepEqual(snap.lines.map((l) => l.body), ['大致', '不会a']);
      assert.deepEqual(snap.lines.map((l) => l.prefix), ['', '']);
      assert.deepEqual(snap.lines.map((l) => l.markerContent), ['"1."', '"2."']);
      // Real Enter after a committed composition must split only once and preserve both items.
      await page.keyboard.type('变化');
      await page.waitForTimeout(60);
      snap = await editorSnapshot(page);
      assert.equal(snap.lines[1].body, '不会a变化');
      await cdp.detach();
    });
  });
});
