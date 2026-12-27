import test from 'node:test';
import assert from 'node:assert/strict';
import {
  startFixtureServer,
  launchExtensionContext,
  waitForWebNote,
  expandDrawbar,
} from './harness.mjs';

async function drawRectAt(page, x1, y1, x2, y2) {
  await expandDrawbar(page);
  await page.evaluate(() => {
    const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
    const shapeBtn = sh.querySelector('#db-shape-menu');
    shapeBtn.click();
    const rectBtn = sh.querySelector('#db-shape-popup [data-tool="rect"]');
    if (rectBtn) rectBtn.click();
  });
  await page.waitForTimeout(80);
  await page.mouse.move(x1, y1);
  await page.mouse.down();
  await page.mouse.move(x2, y2, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(150);
}

test('Drawing scroll sync (window & SPA inner container) and multi-node highlights', async (t) => {
  const srv = await startFixtureServer();
  const ext = await launchExtensionContext({ headless: 'new' });
  t.after(async () => {
    await ext.cleanup();
    await srv.close();
  });

  await t.test('Normal page: rectangle tracks window.scrollY and persists on reload', async () => {
    const page = await ext.context.newPage();
    await page.goto(`${srv.baseUrl}/normal.html`);
    await waitForWebNote(page);

    await drawRectAt(page, 260, 260, 480, 380);
    const before = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const rect = sh.querySelector('#webnote-drawing-board g.wn-draw-group rect');
      return rect ? rect.getBoundingClientRect().top : null;
    });
    assert.notEqual(before, null, 'Drawn rectangle should exist');

    await page.evaluate(() => window.scrollTo(0, 500));
    await page.waitForTimeout(150);
    const after = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const rect = sh.querySelector('#webnote-drawing-board g.wn-draw-group rect');
      return rect ? rect.getBoundingClientRect().top : null;
    });
    assert.ok(Math.abs((before - after) - 500) <= 3, `Expected rect to move up 500px, moved ${before - after}px`);

    await page.reload();
    await waitForWebNote(page);
    await page.waitForTimeout(200);
    const restoredCount = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      return sh.querySelectorAll('#webnote-drawing-board g.wn-draw-group rect').length;
    });
    assert.equal(restoredCount, 1, 'Rectangle should persist after reload');
    await page.close();
  });

  await t.test('SPA inner scroll container (ChatGPT/Feishu): rectangle follows #chat-scroll', async () => {
    const page = await ext.context.newPage();
    await page.goto(`${srv.baseUrl}/spa-inner-scroll.html`);
    await waitForWebNote(page);

    // Draw inside #chat-scroll (which starts around x=220..1280)
    await drawRectAt(page, 380, 220, 620, 360);
    const before = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const rect = sh.querySelector('#webnote-drawing-board g.wn-draw-group rect');
      return rect ? { top: rect.getBoundingClientRect().top, winY: window.scrollY } : null;
    });
    assert.notEqual(before, null, 'Drawn rectangle should exist inside SPA container');

    // Scroll inner container while window.scrollY stays 0
    await page.evaluate(() => {
      document.getElementById('chat-scroll').scrollTop = 400;
    });
    await page.waitForTimeout(200);
    const after = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const rect = sh.querySelector('#webnote-drawing-board g.wn-draw-group rect');
      return rect ? { top: rect.getBoundingClientRect().top, winY: window.scrollY } : null;
    });
    assert.equal(after.winY, 0, 'window.scrollY should remain 0 on inner-scroll SPA');
    assert.ok(Math.abs((before.top - after.top) - 400) <= 4, `Expected SPA rect to move up 400px with #chat-scroll, moved ${before.top - after.top}px`);

    // Streaming DOM updates should stay fast
    const t0 = Date.now();
    await page.evaluate(() => window.__simulateStream(40));
    await page.waitForTimeout(100);
    assert.ok(Date.now() - t0 < 2000, 'Streaming updates must not stall the page');
    await page.close();
  });

  await t.test('Multi-node webpage highlight succeeds across <strong> and <em> and persists', async () => {
    const page = await ext.context.newPage();
    await page.goto(`${srv.baseUrl}/normal.html`);
    await waitForWebNote(page);
    await expandDrawbar(page);

    // Select highlight tool
    await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      sh.querySelector('.db-tool[data-tool="highlight"]').click();
    });
    await page.waitForTimeout(80);

    // Create a cross-node range covering "跨节点高亮和选区"
    const hlInfo = await page.evaluate(() => {
      const p = document.getElementById('hl-paragraph');
      const strong = p.querySelector('strong');
      const em = p.querySelector('em');
      const r = document.createRange();
      r.setStart(strong.firstChild, 0);
      r.setEnd(em.firstChild, 2);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(r);
      document.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
      return { count: document.querySelectorAll('.webnote-hl').length, text: sel.toString() };
    });
    await page.waitForTimeout(150);

    assert.ok(hlInfo.count >= 2, `Cross-node highlight should wrap multiple text segments, got ${JSON.stringify(hlInfo)}`);

    await page.reload();
    await waitForWebNote(page);
    await page.waitForTimeout(950);
    const restoredHl = await page.evaluate(() => document.querySelectorAll('.webnote-hl').length);
    assert.ok(restoredHl >= 1, 'Highlight should restore after reload');
    await page.close();
  });

  await t.test('Highlighter works when host stops mouseup propagation and on pre-selected text click (BUG-017)', async () => {
    // Previous subtest persists a highlight on the same fixture URL; start from a clean page state.
    await ext.sw.evaluate(() => chrome.storage.local.remove('highlights'));
    const page = await ext.context.newPage();
    await page.goto(`${srv.baseUrl}/normal.html`);
    await waitForWebNote(page);
    await expandDrawbar(page);

    // 1. Pre-select text BEFORE clicking highlighter button -> clicking button should immediately highlight it
    const preSelCount = await page.evaluate(() => {
      const p = document.getElementById('hl-paragraph');
      const strong = p.querySelector('strong');
      const r = document.createRange();
      r.selectNodeContents(strong.firstChild);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(r);
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const hlBtn = sh.querySelector('.db-tool[data-tool="highlight"]');
      hlBtn.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
      hlBtn.click();
      return document.querySelectorAll('.webnote-hl').length;
    });
    assert.ok(preSelCount >= 1, `Pre-selected text should highlight immediately on tool click, got ${preSelCount}`);

    // 2. Host element calling e.stopPropagation() on mouseup must NOT block capture-phase highlighter
    const stopPropCount = await page.evaluate(() => {
      const p = document.getElementById('hl-paragraph');
      const em = p.querySelector('em');
      em.addEventListener('mouseup', (e) => e.stopPropagation());
      const r = document.createRange();
      r.selectNodeContents(em.firstChild);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(r);
      em.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
      return document.querySelectorAll('.webnote-hl').length;
    });
    await page.waitForTimeout(120);
    assert.ok(stopPropCount > preSelCount, `Capture-phase highlighter must succeed even when host stops mouseup propagation, got ${stopPropCount} vs ${preSelCount}`);
    await page.close();
  });
});
