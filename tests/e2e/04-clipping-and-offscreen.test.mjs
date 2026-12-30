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

  await t.test('Clips real Chromium HTML table, ChatGPT-style wrapped 5x4 table, and ARIA table as structured tables', async () => {
    const readLastTable = async (page) => page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host')?.shadowRoot;
      const tbls = sh?.querySelectorAll('.webnote-sticky .nb .wn-table-block table.wn-tbl');
      if (!tbls || !tbls.length) return null;
      const tbl = tbls[tbls.length - 1];
      const headers = Array.from(tbl.querySelectorAll('thead th')).map((c) => c.textContent.trim());
      const rows = Array.from(tbl.querySelectorAll('tbody tr')).map((tr) =>
        Array.from(tr.querySelectorAll('td')).map((c) => c.textContent.trim()),
      );
      return { count: tbls.length, headers, rows, rawText: tbl.textContent };
    });

    const selectNodeEndpoints = async (page, startSel, endSel) => {
      await page.evaluate(({ s, e }) => {
        const startEl = document.querySelector(s);
        const endEl = document.querySelector(e);
        const startTxt = startEl.firstChild;
        const endTxt = endEl.lastChild;
        const r = document.createRange();
        r.setStart(startTxt, 0);
        r.setEnd(endTxt, endTxt.textContent.length);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(r);
      }, { s: startSel, e: endSel });
    };

    const page = await ext.context.newPage();
    await page.goto(`${srv.baseUrl}/normal.html`);
    await waitForWebNote(page);

    // 1. Existing #sample-table selected from first <th> text node to last <td> text node
    await selectNodeEndpoints(page, '#sample-table thead th:first-child', '#sample-table tbody tr:last-child td:last-child');
    await triggerExtensionClip(ext.sw, 'normal.html');
    await page.waitForTimeout(350);
    const t1 = await readLastTable(page);
    assert.deepEqual(t1?.headers, ['名称', '数值']);
    assert.deepEqual(t1?.rows, [['Alpha', '42'], ['Beta', '99']]);

    // 2. ChatGPT-style wrapped 5x4 table with toolbar/Copy button
    await page.evaluate(() => {
      const wrap = document.createElement('div');
      wrap.id = 'chatgpt-sim';
      wrap.innerHTML = [
        '<div role="toolbar"><button>Copy table</button><div role="button">Export</div><span class="sr-only">Copy</span></div>',
        '<table><thead><tr>',
        '<th>方式<button>Sort</button></th><th>玩家付款时得到什么</th><th>你们得到什么</th><th>主要风险</th>',
        '</tr></thead><tbody>',
        '<tr><td>Steam 预购</td><td>未来才能玩的完整游戏</td><td>提前获得销售收入</td><td>游戏延期、承诺无法兑现、信任受损</td></tr>',
        '<tr><td>Steam Early Access</td><td>当下就能玩的未完成游戏</td><td>销售收入、持续反馈</td><td>玩家对不完整产品不满意、差评影响后续销售</td></tr>',
        '<tr><td>众筹</td><td>对项目的支持，通常承诺未来交付奖励</td><td>达到目标后获得开发资金</td><td>融资失败、交付压力、奖励履约</td></tr>',
        '<tr><td>Steam Coming Soon + Demo</td><td>免费试玩，不需要购买</td><td>愿望单、曝光、玩家反馈</td><td>无法直接获得开发资金</td></tr>',
        '</tbody></table>',
      ].join('');
      document.querySelector('article').appendChild(wrap);
    });
    await selectNodeEndpoints(page, '#chatgpt-sim thead th:first-child', '#chatgpt-sim tbody tr:last-child td:last-child');
    await triggerExtensionClip(ext.sw, 'normal.html');
    await page.waitForTimeout(450);
    const t2 = await readLastTable(page);
    assert.equal(t2?.count, 2);
    assert.deepEqual(t2?.headers, ['方式', '玩家付款时得到什么', '你们得到什么', '主要风险']);
    assert.deepEqual(t2?.rows, [
      ['Steam 预购', '未来才能玩的完整游戏', '提前获得销售收入', '游戏延期、承诺无法兑现、信任受损'],
      ['Steam Early Access', '当下就能玩的未完成游戏', '销售收入、持续反馈', '玩家对不完整产品不满意、差评影响后续销售'],
      ['众筹', '对项目的支持，通常承诺未来交付奖励', '达到目标后获得开发资金', '融资失败、交付压力、奖励履约'],
      ['Steam Coming Soon + Demo', '免费试玩，不需要购买', '愿望单、曝光、玩家反馈', '无法直接获得开发资金'],
    ]);
    assert.equal(t2?.rawText.includes('Copy'), false);
    assert.equal(t2?.rawText.includes('Sort'), false);

    // 3. W3C ARIA role="table" selected from first columnheader to last cell
    await page.evaluate(() => {
      const aria = document.createElement('div');
      aria.id = 'aria-sim';
      aria.setAttribute('role', 'table');
      aria.innerHTML = [
        '<div role="rowgroup"><div role="row"><div role="columnheader" id="aria-s">平台</div><div role="columnheader">格式</div></div></div>',
        '<div role="rowgroup"><div role="row"><div role="cell">Claude</div><div role="cell">GFM</div></div>',
        '<div role="row"><div role="cell">Gemini</div><div role="cell" id="aria-e">TSV</div></div></div>',
      ].join('');
      document.querySelector('article').appendChild(aria);
    });
    await selectNodeEndpoints(page, '#aria-s', '#aria-e');
    await triggerExtensionClip(ext.sw, 'normal.html');
    await page.waitForTimeout(450);
    const t3 = await readLastTable(page);
    assert.equal(t3?.count, 3);
    assert.deepEqual(t3?.headers, ['平台', '格式']);
    assert.deepEqual(t3?.rows, [['Claude', 'GFM'], ['Gemini', 'TSV']]);

    await page.close();
  });
});
