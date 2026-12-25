import test from 'node:test';
import assert from 'node:assert/strict';
import {
  startFixtureServer,
  launchExtensionContext,
  waitForWebNote,
  triggerExtensionClip,
} from './harness.mjs';

test('Webpage selection/formula clipping and offscreen clipboard reading', async (t) => {
  const srv = await startFixtureServer();
  const ext = await launchExtensionContext({ headless: 'new' });
  t.after(async () => {
    await ext.cleanup();
    await srv.close();
  });

  await t.test('Clips webpage selection with KaTeX formula into active note', async () => {
    const page = await ext.context.newPage();
    await page.goto(`${srv.baseUrl}/normal.html`);
    await waitForWebNote(page);

    await page.evaluate(() => {
      const p = document.getElementById('formula-paragraph');
      const r = document.createRange();
      r.selectNodeContents(p);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(r);
    });
    await triggerExtensionClip(ext.sw, 'normal.html');
    await page.waitForTimeout(300);

    const noteContent = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const nb = sh.querySelector('.webnote-sticky .nb');
      return nb ? nb.innerHTML + '||' + nb.textContent : '';
    });
    assert.ok(noteContent.includes('E = mc^2') || noteContent.includes('mc'), `Clipped note should contain formula, got: ${noteContent.slice(0, 200)}`);
    await page.close();
  });

  await t.test('Service worker offscreen clipboard reader works when webpage tab is unfocused', async () => {
    const page = await ext.context.newPage();
    await page.goto(`${srv.baseUrl}/normal.html`);
    await waitForWebNote(page);

    // Put known text in clipboard via page while focused
    const sentinel = 'OFFSCREEN_SIDEBAR_CLIP_98765';
    await page.evaluate(async (txt) => {
      await navigator.clipboard.writeText(txt);
    }, sentinel);

    // Open a blank second tab so normal.html is unfocused (simulating sidebar AI panel focus)
    const other = await ext.context.newPage();
    await other.goto('about:blank');
    await other.bringToFront();
    await page.waitForTimeout(100);

    // Ask manifest & sw whether offscreen permission & reader are available
    const res = await ext.sw.evaluate(async () => {
      const hasPerm = chrome.runtime.getManifest().permissions.includes('offscreen');
      if (!hasPerm || !chrome.offscreen) return { hasPerm, hasApi: !!chrome.offscreen, ok: false };
      try {
        const ctxs = await chrome.runtime.getContexts({ contextTypes: ['OFFSCREEN_DOCUMENT'] });
        if (!ctxs.length) {
          await chrome.offscreen.createDocument({
            url: 'offscreen.html',
            reasons: ['CLIPBOARD'],
            justification: 'Read clipboard for WebNote clipping when side panel is focused',
          });
        }
        const reply = await chrome.runtime.sendMessage({ target: 'offscreen', action: 'READ_CLIPBOARD' });
        const tabs = await chrome.tabs.query({});
        const webTab = tabs.find((t) => (t.url || '').includes('normal.html'));
        if (webTab?.id && reply && (reply.plain || reply.html || reply.imageDataUrl)) {
          await chrome.tabs.sendMessage(webTab.id, { action: 'CLIP_TO_NOTE', offscreenClipboard: reply });
        }
        return { hasPerm: true, hasApi: true, ok: true, reply };
      } catch (e) {
        return { hasPerm: true, hasApi: true, ok: false, error: e.message };
      }
    });
    await page.waitForTimeout(250);
    const noteText = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host')?.shadowRoot;
      const nb = sh?.querySelector('.webnote-sticky .nb');
      return nb ? nb.textContent : '';
    });

    await other.close();
    await page.close();
    assert.equal(res.hasPerm, true, 'manifest.json must include "offscreen" permission');
    assert.equal(res.ok, true, `Offscreen clipboard read must succeed: ${JSON.stringify(res)}`);
    assert.ok((res.reply?.plain || '').includes(sentinel), `Offscreen clipboard should read "${sentinel}", got: ${JSON.stringify(res.reply)}`);
    assert.ok(noteText.includes(sentinel), `Unfocused tab note should receive offscreen clipboard content, got: ${noteText}`);
  });
});
