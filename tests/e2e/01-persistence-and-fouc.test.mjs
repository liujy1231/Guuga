import test from 'node:test';
import assert from 'node:assert/strict';
import {
  startFixtureServer,
  launchExtensionContext,
  waitForWebNote,
  expandDrawbar,
  sendMessageToActiveTab,
} from './harness.mjs';

test('Persistence, UI layering, cascade, global header, and FOUC protection', async (t) => {
  const srv = await startFixtureServer();
  const ext = await launchExtensionContext({ headless: 'new' });
  t.after(async () => {
    await ext.cleanup();
    await srv.close();
  });

  await t.test('Creates page & global notes and persists across reload', async () => {
    const page = await ext.context.newPage();
    await page.goto(`${srv.baseUrl}/normal.html`);
    await waitForWebNote(page);
    await expandDrawbar(page);

    // Click '+' twice to verify cascade & page note creation
    await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      sh.querySelector('.db-btn-new').click();
    });
    await page.waitForTimeout(100);
    await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      sh.querySelector('.db-btn-new').click();
    });
    await page.waitForTimeout(150);

    const cascadeOk = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const notes = Array.from(sh.querySelectorAll('.webnote-sticky'));
      if (notes.length < 2) return false;
      const a = notes[0].getBoundingClientRect();
      const b = notes[1].getBoundingClientRect();
      return Math.hypot(b.left - a.left, b.top - a.top) >= 20;
    });
    assert.equal(cascadeOk, true, 'Consecutive new notes should cascade apart by >= 20px');

    // Type content into first note & change color
    const typedText = '持久化回归测试内容_ABC123';
    await page.evaluate((txt) => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const nb = sh.querySelector('.webnote-sticky .nb');
      nb.focus();
      const line = nb.querySelector('.wn-line') || nb;
      line.textContent = txt;
      nb.dispatchEvent(new InputEvent('input', { bubbles: true, data: txt }));
    }, typedText);
    await page.waitForTimeout(250);

    // Create a global note via direct message or storage check (verify global header has no pin/globe)
    await sendMessageToActiveTab(ext.sw, 'normal.html', { action: 'ADD_NOTE', text: '全局或页面便签校验' });
    await page.waitForTimeout(150);

    // Reload and confirm typed text persisted
    await page.reload();
    await waitForWebNote(page);
    await page.waitForTimeout(250);
    const hasPersisted = await page.evaluate((txt) => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const nbs = Array.from(sh.querySelectorAll('.webnote-sticky .nb'));
      return nbs.some((el) => el.textContent.includes(txt));
    }, typedText);
    assert.equal(hasPersisted, true, 'Note content must persist after reload');

    // Check global note header invariant (create via sw storage seed)
    await ext.sw.evaluate(async () => {
      await chrome.storage.local.set({
        global_notes: [{
          id: 'g-test-1',
          url: 'global://',
          scope: 'global',
          title: '全局测试',
          content: '跨页保留',
          x: 200,
          y: 120,
          width: 280,
          height: 200,
          pinned: false,
          opacity: 0.76,
          displayMode: 'full',
          tags: [],
        }],
      });
    });
    await page.waitForTimeout(250);
    const globalHeaderOk = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const el = sh.querySelector('#note-g-test-1');
      if (!el) return { ok: false, reason: 'missing' };
      return {
        ok: !el.querySelector('.p-btn') && !el.querySelector('.wn-global-badge'),
        hasPin: !!el.querySelector('.p-btn'),
      };
    });
    assert.equal(globalHeaderOk.ok, true, `Global note header must not show pin button: ${JSON.stringify(globalHeaderOk)}`);

    // Check z-index layering: drawbar > sidebar
    await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      sh.querySelector('.db-btn-list')?.click();
    });
    await page.waitForTimeout(150);
    const zInfo = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const barZ = Number(getComputedStyle(sh.querySelector('#webnote-drawbar')).zIndex);
      const sideZ = Number(getComputedStyle(sh.querySelector('.webnote-sidebar')).zIndex);
      return { barZ, sideZ };
    });
    assert.ok(zInfo.barZ > zInfo.sideZ, `Drawbar z-index (${zInfo.barZ}) must exceed sidebar (${zInfo.sideZ})`);

    // Check palette dropdown toggle & bounds
    const paletteInfo = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const noteEl = sh.querySelector('.webnote-sticky');
      const btn = noteEl.querySelector('.c-btn');
      btn.click();
      const dp = sh.querySelector('.nc-dp');
      const opened = !!dp && !dp.classList.contains('hidden');
      const noteRect = noteEl.getBoundingClientRect();
      const dpRect = dp ? dp.getBoundingClientRect() : null;
      btn.click();
      const closed = !dp || dp.classList.contains('hidden');
      return { opened, closed, noteRect: { l: noteRect.left, r: noteRect.right }, dpRect: dpRect ? { l: dpRect.left, r: dpRect.right } : null };
    });
    assert.equal(paletteInfo.opened, true, 'Palette dropdown should open');
    assert.equal(paletteInfo.closed, true, 'Palette dropdown should close on second click');
    await page.close();
  });

  await t.test('FOUC: host remains hidden when content.css is delayed 450ms', async () => {
    const page = await ext.context.newPage();
    let intercepted = false;
    await ext.context.route('**/content.css*', async (route) => {
      intercepted = true;
      await new Promise((r) => setTimeout(r, 450));
      await route.continue();
    });

    await page.goto(`${srv.baseUrl}/normal.html`, { waitUntil: 'domcontentloaded' });
    // Sample between 200ms and 340ms (after old 150ms forced reveal, before 450ms CSS arrives)
    await page.waitForTimeout(240);
    const midState = await page.evaluate(() => {
      const host = document.querySelector('#webnote-shadow-host');
      if (!host) return { exists: false };
      const cs = getComputedStyle(host);
      const sticky = host.shadowRoot?.querySelector('.webnote-sticky');
      const stickyRect = sticky ? sticky.getBoundingClientRect() : null;
      return {
        exists: true,
        visibility: cs.visibility,
        opacity: cs.opacity,
        stickyVisible: sticky ? getComputedStyle(sticky).display !== 'none' : false,
        stickyWidth: stickyRect ? stickyRect.width : 0,
      };
    });

    await page.waitForTimeout(450);
    await waitForWebNote(page);
    const finalVis = await page.evaluate(() => {
      const host = document.querySelector('#webnote-shadow-host');
      return host ? getComputedStyle(host).visibility : 'missing';
    });
    await ext.context.unroute('**/content.css*');
    await page.close();

    assert.equal(intercepted, true, 'Route interceptor must hit content.css request to validate FOUC');
    if (midState.exists) {
      const isProtected = midState.visibility === 'hidden' || midState.opacity === '0' || (!midState.stickyVisible);
      assert.equal(isProtected, true, `Host must stay hidden or protect sticky notes while content.css is delayed (got ${JSON.stringify(midState)})`);
    }
    assert.equal(finalVis, 'visible', 'Host should become visible once content.css finishes loading');
  });
});
