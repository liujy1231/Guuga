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

test('Editor stability (inline, IME, undo/redo) and new features (codeblock, nested todo)', async (t) => {
  const srv = await startFixtureServer();
  const ext = await launchExtensionContext({ headless: 'new' });
  t.after(async () => {
    await ext.cleanup();
    await srv.close();
  });

  await t.test('Bold auto-close, Tab exit, and Tab does not escape paragraph', async () => {
    const page = await ext.context.newPage();
    await page.goto(`${srv.baseUrl}/normal.html`);
    await waitForWebNote(page);
    await openFreshNote(page);

    await page.keyboard.type('** 测试**');
    await page.waitForTimeout(120);
    // Clear and test exact ** + space + word + **
    const res = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
      return { text: nb.textContent, hasBold: !!nb.querySelector('.wn-lp-token[data-kind="bold"]') };
    });
    assert.ok(res.text.includes('测试'));

    // Tab in plain paragraph keeps focus inside .nb
    await page.keyboard.press('Enter');
    await page.keyboard.type('普通段落');
    await page.keyboard.press('Tab');
    const stillFocused = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const ae = sh.activeElement;
      return !!(ae && ae.classList.contains('nb'));
    });
    assert.equal(stillFocused, true, 'Tab inside plain paragraph must not escape note focus');
    await page.close();
  });

  await t.test('Inline and block Markdown markers are editable and removable by keyboard', async () => {
    const page = await ext.context.newPage();
    await page.goto(`${srv.baseUrl}/normal.html`);
    await waitForWebNote(page);
    await openFreshNote(page);

    await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
      const dt = new DataTransfer();
      dt.setData('text/plain', '**粗体文本** **编辑标记**\n> 引用文本\n# 标题\n- 列表\n1. 有序\n- [ ] 待办');
      nb.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: dt }));
    });

    const markerState = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
      const bold = nb.querySelector('.wn-lp-token[data-kind="bold"]');
      bold?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
      const boldOpen = nb.querySelector('.wn-lp-token.is-src[data-kind="bold"] .wn-d-open');
      return {
        boldTokenExists: !!bold,
        boldMarkerAttribute: boldOpen?.getAttribute('contenteditable') ?? null,
        boldMarkerEditable: boldOpen?.getAttribute('contenteditable') === 'true',
      };
    });
    assert.deepEqual(markerState, {
      boldTokenExists: true,
      boldMarkerAttribute: 'true',
      boldMarkerEditable: true,
    }, 'Markdown syntax markers should be visible and directly editable');

    const boldBodyExists = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
      const body = nb.querySelector('.wn-lp-token.is-src[data-kind="bold"] .wn-tok-body');
      if (!body) return false;
      const range = document.createRange();
      range.selectNodeContents(body);
      range.collapse(true);
      const selection = sh.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      return true;
    });
    assert.equal(boldBodyExists, true, 'Expanded token should expose its editable body');
    await page.keyboard.press('ArrowLeft');
    const focusedOpeningMarker = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const selection = sh.getSelection();
      const node = selection?.anchorNode?.nodeType === 1 ? selection.anchorNode : selection?.anchorNode?.parentElement;
      return !!node?.closest?.('.wn-d-open');
    });
    assert.equal(focusedOpeningMarker, true, 'ArrowLeft from the token body should reach the opening marker');
    await page.keyboard.press('Backspace');
    const boldAfterDelete = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
      return {
        boldTokenCount: nb.querySelectorAll('.wn-lp-token[data-kind="bold"]').length,
        text: nb.textContent.replace(/\u200B/g, ''),
      };
    });
    assert.equal(boldAfterDelete.boldTokenCount, 1, 'Removing one delimiter should remove only that inline format');
    assert.ok(boldAfterDelete.text.includes('粗体文本'), 'Removing delimiters must preserve formatted text');

    const editableMarkerSelected = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
      const token = nb.querySelector('.wn-lp-token[data-kind="bold"]');
      token?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
      const marker = nb.querySelector('.wn-lp-token.is-src[data-kind="bold"] .wn-d-open');
      if (!marker) return false;
      const range = document.createRange();
      range.selectNodeContents(marker);
      const selection = sh.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      return true;
    });
    assert.equal(editableMarkerSelected, true);
    await page.keyboard.type('!!');
    const editedMarkerText = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
      return {
        boldTokenCount: nb.querySelectorAll('.wn-lp-token[data-kind="bold"]').length,
        text: nb.textContent.replace(/\u200B/g, ''),
      };
    });
    assert.equal(editedMarkerText.boldTokenCount, 0, 'Editing a delimiter should materialize source text, not restore its old format');
    assert.ok(editedMarkerText.text.includes('!!编辑标记**'), 'Edited delimiter characters must remain editable text');

    const headingEditState = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
      const h1 = nb.querySelector('.wn-line[data-block="h1"]');
      h1?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
      const marker = h1?.querySelector('.wn-block-prefix');
      if (!marker) return { exists: false, text: '', editable: false };
      const range = document.createRange();
      range.selectNodeContents(marker);
      const selection = sh.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      return {
        exists: true,
        text: marker.textContent,
        editable: marker.getAttribute('contenteditable') === 'true',
      };
    });
    assert.deepEqual(headingEditState, { exists: true, text: '# ', editable: true }, 'Active heading should keep an editable # prefix');
    await page.keyboard.type('## ');
    const headingAfterUpgrade = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
      const h2 = nb.querySelector('.wn-line[data-block="h2"]');
      const marker = h2?.querySelector('.wn-block-prefix');
      if (marker) {
        const range = document.createRange();
        range.selectNodeContents(marker);
        const selection = sh.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
      }
      return { exists: !!h2, prefix: marker?.textContent || '', text: h2?.textContent.replace(/\u200B/g, '') || '' };
    });
    assert.equal(headingAfterUpgrade.exists, true, 'Editing heading prefix "# " to "## " should switch block to h2');
    assert.equal(headingAfterUpgrade.prefix, '## ');
    assert.ok(headingAfterUpgrade.text.includes('标题'));
    await page.keyboard.press('Backspace');
    const headingAfterDelete = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
      return {
        h2Count: nb.querySelectorAll('.wn-line[data-block="h2"]').length,
        text: nb.textContent.replace(/\u200B/g, ''),
      };
    });
    assert.equal(headingAfterDelete.h2Count, 0, 'Deleting heading prefix should unwrap heading to paragraph');
    assert.ok(headingAfterDelete.text.includes('标题'), 'Unwrapping heading must preserve heading text');

    const seamlessBlockStates = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
      return ['quote', 'ul', 'ol', 'todo'].map((type) => {
        const line = nb.querySelector(`.wn-line[data-block="${type}"]`);
        line?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
        const marker = line?.querySelector('.wn-block-prefix');
        const cb = type === 'todo' ? line?.querySelector('.wn-todo-cb') : null;
        return {
          type,
          prefix: marker?.textContent || '',
          checkboxVisible: cb ? getComputedStyle(cb).display !== 'none' : null,
        };
      });
    });
    assert.deepEqual(seamlessBlockStates, [
      { type: 'quote', prefix: '', checkboxVisible: null },
      { type: 'ul', prefix: '', checkboxVisible: null },
      { type: 'ol', prefix: '', checkboxVisible: null },
      { type: 'todo', prefix: '', checkboxVisible: true },
    ], 'Lists, quotes, and todos must stay rendered seamlessly without editable source prefixes');

    // Backspace at content start of quote unwraps it to a paragraph while preserving text
    const quoteReady = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
      const quote = nb.querySelector('.wn-line[data-block="quote"]');
      if (!quote) return false;
      const range = document.createRange();
      range.setStart(quote, 0);
      range.collapse(true);
      const selection = sh.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      return true;
    });
    assert.equal(quoteReady, true);
    await page.keyboard.press('Backspace');
    const quoteAfterDelete = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
      return {
        quoteCount: nb.querySelectorAll('.wn-line[data-block="quote"]').length,
        text: nb.textContent.replace(/\u200B/g, ''),
      };
    });
    assert.equal(quoteAfterDelete.quoteCount, 0, 'Backspace at quote start should unwrap quote to paragraph');
    assert.ok(quoteAfterDelete.text.includes('引用文本'), 'Unwrapping quote must preserve quote text');
    await page.close();
  });

  await t.test('Chinese IME composition does not trigger premature Enter/Backspace or double input', async () => {
    const page = await ext.context.newPage();
    await page.goto(`${srv.baseUrl}/normal.html`);
    await waitForWebNote(page);
    await openFreshNote(page);

    const result = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
      nb.focus();
      const line = nb.querySelector('.wn-line');
      line.innerHTML = '';
      const tn = document.createTextNode('');
      line.appendChild(tn);
      const r = document.createRange();
      r.setStart(tn, 0);
      r.collapse(true);
      const sel = sh.getSelection ? sh.getSelection() : window.getSelection();
      sel.removeAllRanges();
      sel.addRange(r);

      nb.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true, data: '' }));
      // Pressing Enter during IME (keyCode 229) must NOT split line
      const enterEv = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
      Object.defineProperty(enterEv, 'keyCode', { value: 229 });
      Object.defineProperty(enterEv, 'isComposing', { value: true });
      nb.dispatchEvent(enterEv);
      const lineCountDuringIme = nb.querySelectorAll('.wn-line').length;

      tn.textContent = '中文输入测试';
      nb.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: '中文输入测试' }));
      nb.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertCompositionText', data: '中文输入测试' }));

      return {
        lineCountDuringIme,
        text: nb.textContent.replace(/\u200B/g, ''),
        enterPrevented: enterEv.defaultPrevented,
      };
    });
    assert.equal(result.lineCountDuringIme, 1, 'Enter with keyCode 229 during IME must not split line');
    assert.equal(result.enterPrevented, false, 'IME Enter must not be swallowed/prevented');
    assert.equal(result.text, '中文输入测试', 'IME text must not duplicate');
    await page.close();
  });

  await t.test('Cross-token delete and undo/redo (with CRLF paste)', async () => {
    const page = await ext.context.newPage();
    await page.goto(`${srv.baseUrl}/normal.html`);
    await waitForWebNote(page);
    await openFreshNote(page);

    const res = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
      nb.focus();
      const dt = new DataTransfer();
      dt.setData('text/plain', '第一行 **粗体**\r\n第二行 $x^2$ 结束');
      const pasteEv = new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: dt });
      nb.dispatchEvent(pasteEv);
      const afterPaste = nb.textContent.replace(/\u200B/g, '');
      const hasCR = afterPaste.includes('\r');
      // Select across lines and delete
      const r = document.createRange();
      r.selectNodeContents(nb);
      const sel = sh.getSelection ? sh.getSelection() : window.getSelection();
      sel.removeAllRanges();
      sel.addRange(r);
      nb.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true, cancelable: true }));
      const afterDel = nb.textContent.replace(/\u200B/g, '').trim();
      const zombies = nb.querySelectorAll('.wn-lp-token.is-src:not(:has(.wn-tok-body))').length;
      // Undo should restore pasted content
      nb.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true, cancelable: true }));
      const afterUndo = nb.textContent.replace(/\u200B/g, '');
      return { afterPaste, hasCR, afterDel, zombies, afterUndo };
    });
    assert.equal(res.hasCR, false, 'Pasted CRLF must not leave raw \\r');
    assert.equal(res.zombies, 0, 'Cross-token delete must not leave zombie tokens');
    assert.ok(res.afterUndo.includes('粗体') && res.afterUndo.includes('结束'), `Undo should restore deleted lines, got: ${res.afterUndo}`);
    await page.close();
  });

  await t.test('Generic fenced codeblock creation, indent, persistence, and serialization', async () => {
    const page = await ext.context.newPage();
    await page.goto(`${srv.baseUrl}/normal.html`);
    await waitForWebNote(page);
    await openFreshNote(page);

    await page.keyboard.type('```js ');
    await page.waitForTimeout(150);
    const hasCodeBlock = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const block = sh.querySelector('.wn-code-block[data-block="code"]');
      return !!(block && block.querySelector('.wn-code-input'));
    });
    assert.equal(hasCodeBlock, true, 'Typing "```js " should create a .wn-code-block element');

    await page.keyboard.type('function hi() {');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    await page.keyboard.type('return 1;');
    await page.keyboard.press('Enter');
    await page.keyboard.type('}');
    await page.waitForTimeout(250);

    await page.reload();
    await waitForWebNote(page);
    await page.waitForTimeout(250);
    const restored = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const block = sh.querySelector('.wn-code-block[data-block="code"]');
      const ta = block?.querySelector('.wn-code-input');
      return {
        exists: !!block,
        lang: block?.getAttribute('data-lang') || '',
        code: ta ? ta.value : '',
      };
    });
    assert.equal(restored.exists, true, 'Codeblock must persist across reload');
    assert.equal(restored.lang, 'js', 'Codeblock language must persist');
    assert.ok(restored.code.includes('return 1;'), `Codeblock content must persist, got: ${restored.code}`);
    await page.close();
  });

  await t.test('Nested todo indentation and ordered list renumbering', async () => {
    const page = await ext.context.newPage();
    await page.goto(`${srv.baseUrl}/normal.html`);
    await waitForWebNote(page);
    await openFreshNote(page);

    await page.keyboard.type('- [ ] 父待办');
    await page.keyboard.press('Enter');
    await page.keyboard.type('子待办');
    await page.keyboard.press('Tab');
    await page.waitForTimeout(150);

    const todoState = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
      const todos = Array.from(nb.querySelectorAll('.wn-line[data-block="todo"]'));
      return todos.map((t) => ({
        indent: Number(t.getAttribute('data-indent') || 0),
        text: t.querySelector('.wn-todo-text')?.textContent || '',
        prefix: t.querySelector('.wn-block-prefix')?.textContent || '',
      }));
    });
    assert.deepEqual(todoState.map((item) => item.indent), [0, 1], `Nested todo should support [0, 1], got ${JSON.stringify(todoState)}`);

    // Check reload preserves nested todo indent
    await page.reload();
    await waitForWebNote(page);
    await page.waitForTimeout(200);
    const reloadedIndent = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const nb = Array.from(sh.querySelectorAll('.webnote-sticky .nb'))
        .find((editor) => editor.textContent.includes('父待办') && editor.textContent.includes('子待办'));
      const todos = Array.from(nb?.querySelectorAll('.wn-line[data-block="todo"]') || []);
      return todos.map((t) => Number(t.getAttribute('data-indent') || 0));
    });
    assert.deepEqual(reloadedIndent, [0, 1], 'Nested todo indent must persist after reload');
    await page.close();
  });

  await t.test('User bulk selection: Ctrl+A + Backspace/Type/Copy/Cut and progressive codeblock Ctrl+A', async () => {
    const page = await ext.context.newPage();
    await page.goto(`${srv.baseUrl}/normal.html`);
    await waitForWebNote(page);
    await openFreshNote(page);

    // Paste mixed note starting with heading + paragraph + list + code block
    await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
      nb.focus();
      const dt = new DataTransfer();
      dt.setData('text/plain', '### 标题行\n正文段落\n1. 第一项\n2. 第二项\n```js\nconst x = 1;\n```');
      nb.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: dt }));
    });
    await page.waitForTimeout(150);

    // 1. Ctrl+A + Copy must preserve first line heading prefix and code block
    await page.keyboard.press('Control+a');
    const copiedMd = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
      const dt = new DataTransfer();
      nb.dispatchEvent(new ClipboardEvent('copy', { bubbles: true, cancelable: true, clipboardData: dt }));
      return dt.getData('text/plain');
    });
    assert.ok(copiedMd.startsWith('### 标题行'), `Ctrl+A Copy must keep heading prefix, got: ${copiedMd}`);
    assert.ok(copiedMd.includes('const x = 1;'), `Ctrl+A Copy must include code block, got: ${copiedMd}`);

    // 2. Ctrl+A + Backspace clears entire note in one shot to a clean paragraph, Ctrl+Z restores
    await page.keyboard.press('Backspace');
    await page.waitForTimeout(120);
    const afterClear = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
      return {
        lineCount: nb.children.length,
        blockType: nb.firstElementChild?.getAttribute('data-block') || '',
        text: nb.textContent.replace(/\u200B/g, '').trim(),
      };
    });
    assert.equal(afterClear.lineCount, 1, 'Ctrl+A + Backspace must collapse note to 1 line');
    assert.equal(afterClear.blockType, 'p', 'Cleared heading line must reset to paragraph');
    assert.equal(afterClear.text, '', 'Cleared note must have empty text');

    await page.keyboard.press('Control+z');
    await page.waitForTimeout(120);
    const afterUndo = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
      return {
        hasHeading: !!nb.querySelector('.wn-line[data-block="h3"]'),
        hasCode: !!nb.querySelector('.wn-code-block'),
      };
    });
    assert.deepEqual(afterUndo, { hasHeading: true, hasCode: true }, 'Ctrl+Z must restore cleared multi-block note');

    // 3. Progressive Ctrl+A inside codeblock textarea: 1st selects code, 2nd selects whole note
    await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const ta = sh.querySelector('[data-e2e-active-note="true"] .wn-code-input');
      ta.focus();
      ta.setSelectionRange(0, 0);
    });
    await page.keyboard.press('Control+a');
    const firstSelectAll = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const ta = sh.querySelector('[data-e2e-active-note="true"] .wn-code-input');
      return { start: ta.selectionStart, end: ta.selectionEnd, len: ta.value.length };
    });
    assert.equal(firstSelectAll.start, 0);
    assert.equal(firstSelectAll.end, firstSelectAll.len, '1st Ctrl+A inside codeblock should select all code');

    await page.keyboard.press('Control+a');
    await page.keyboard.press('Delete');
    await page.waitForTimeout(120);
    const afterSecondSelectAllDelete = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
      return nb.textContent.replace(/\u200B/g, '').trim();
    });
    assert.equal(afterSecondSelectAllDelete, '', '2nd Ctrl+A inside codeblock + Delete should clear entire note');

    // 4. Ctrl+A + direct character typing replaces content cleanly
    await page.keyboard.type('旧内容');
    await page.keyboard.press('Control+a');
    await page.keyboard.type('新');
    await page.waitForTimeout(100);
    const afterReplace = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
      return nb.textContent.replace(/\u200B/g, '').trim();
    });
    assert.equal(afterReplace, '新', 'Ctrl+A + typing must replace existing text cleanly');
    await page.close();
  });

  await t.test('BUG-033: real Ctrl+A + Ctrl+C copies to OS clipboard across atomic-only, leading-atomic, and host-blocked pages', async () => {
    const F = String.fromCharCode(96).repeat(3);
    const tinyPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const cases = [
      {
        name: 'table-only-from-nb',
        md: '| 方式 | 风险 |\n| :--- | :--- |\n| 众筹 | 交付压力 |',
        expected: '| 方式 | 风险 |\n| :--- | :--- |\n| 众筹 | 交付压力 |',
        focusNb: true,
        pressACount: 1,
      },
      {
        name: 'table-only-from-cell-3xA',
        md: '| 方式 | 风险 |\n| :--- | :--- |\n| 众筹 | 交付压力 |',
        expected: '| 方式 | 风险 |\n| :--- | :--- |\n| 众筹 | 交付压力 |',
        pressACount: 3,
      },
      {
        name: 'leading-table-with-trailing-prose',
        md: '| A | B |\n| :--- | :--- |\n| 1 | 2 |\n后续说明',
        expected: '| A | B |\n| :--- | :--- |\n| 1 | 2 |\n后续说明',
        focusNb: true,
      },
      {
        name: 'codeblock-only',
        md: `${F}js\nconst a = 1;\n${F}`,
        expected: `${F}js\nconst a = 1;\n${F}`,
        focusNb: true,
      },
      {
        name: 'image-only',
        md: `![image](${tinyPng})`,
        expected: `![image](${tinyPng})`,
        focusNb: true,
      },
      {
        name: 'host-blocks-copy-event',
        md: '第一行文本\n第二行文本',
        expected: '第一行文本\n第二行文本',
        hostBlocksCopy: true,
      },
      {
        name: 'host-blocks-keydown-ctrl-c',
        md: '宿主拦截按键测试\n第二行',
        expected: '宿主拦截按键测试\n第二行',
        hostBlocksKeydown: true,
      },
    ];

    const page = await ext.context.newPage();
    for (const c of cases) {
      await page.goto(`${srv.baseUrl}/normal.html`);
      await waitForWebNote(page);
      await openFreshNote(page);
      await page.evaluate(async ({ md, hostBlocksCopy, hostBlocksKeydown, focusNb }) => {
        await navigator.clipboard.writeText('SENTINEL_OLD');
        if (hostBlocksCopy) {
          document.addEventListener('copy', (e) => { e.preventDefault(); e.stopImmediatePropagation(); }, true);
        }
        if (hostBlocksKeydown) {
          window.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c') {
              e.preventDefault();
              e.stopImmediatePropagation();
            }
          }, true);
        }
        const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
        const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
        nb.focus();
        const dt = new DataTransfer();
        dt.setData('text/plain', md);
        nb.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: dt }));
        if (focusNb) {
          const tail = nb.lastElementChild;
          if (tail && tail.getAttribute('data-block') === 'p') {
            const r = document.createRange();
            r.selectNodeContents(tail);
            r.collapse(true);
            const sel = sh.getSelection();
            sel.removeAllRanges();
            sel.addRange(r);
          }
          nb.focus();
        }
      }, { md: c.md, hostBlocksCopy: !!c.hostBlocksCopy, hostBlocksKeydown: !!c.hostBlocksKeydown, focusNb: !!c.focusNb });
      await page.waitForTimeout(150);

      for (let i = 0; i < (c.pressACount || 1); i++) {
        await page.keyboard.press('Control+a');
        await page.waitForTimeout(60);
      }
      await page.keyboard.press('Control+c');
      await page.waitForTimeout(180);

      const clip = (await page.evaluate(() => navigator.clipboard.readText())).replace(/\r\n/g, '\n');
      assert.equal(clip, c.expected, `[${c.name}] Ctrl+A + Ctrl+C clipboard mismatch`);

      if (c.name === 'table-only-from-nb') {
        await page.keyboard.press('Backspace');
        await page.waitForTimeout(120);
        const cleared = await page.evaluate(() => {
          const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
          const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
          return { hasTbl: !!nb.querySelector('.wn-table-block'), text: nb.textContent.replace(/\u200B/g, '').trim() };
        });
        assert.deepEqual(cleared, { hasTbl: false, text: '' }, 'Ctrl+A + Backspace must clear table-only note');
      }
    }
    await page.close();
  });

  await t.test('All-format-types matrix: real Ctrl+A + Right-click Copy and Ctrl+A + Ctrl+C preserve note & copy Markdown', async () => {
    const F = String.fromCharCode(96).repeat(3);
    const tinyPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const pasteIntoActiveNote = async (page, md, { focusNb = true, hostBlocksCopy = false, hostBlocksKeydown = false } = {}) => {
      return await page.evaluate(async ({ md, focusNb, hostBlocksCopy, hostBlocksKeydown }) => {
        if (hostBlocksCopy) {
          document.addEventListener('copy', (e) => { e.preventDefault(); e.stopImmediatePropagation(); }, true);
        }
        if (hostBlocksKeydown) {
          window.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c') {
              e.preventDefault();
              e.stopImmediatePropagation();
            }
          }, true);
        }
        const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
        const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
        nb.focus();
        const dt = new DataTransfer();
        dt.setData('text/plain', md);
        nb.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: dt }));
        await new Promise((r) => setTimeout(r, 120));
        if (focusNb) {
          const tail = nb.lastElementChild;
          if (tail && tail.getAttribute('data-block') === 'p') {
            const r = document.createRange();
            r.selectNodeContents(tail);
            r.collapse(true);
            const sel = sh.getSelection();
            sel.removeAllRanges();
            sel.addRange(r);
          }
          nb.focus();
        }
        return { childCount: nb.children.length, hasTbl: !!nb.querySelector('.wn-table-block') };
      }, { md, focusNb, hostBlocksCopy, hostBlocksKeydown });
    };

    const readClipboardViaTextarea = async (page) => {
      return await page.evaluate(async () => {
        let ta = document.getElementById('wn-e2e-paste-probe');
        if (!ta) {
          ta = document.createElement('textarea');
          ta.id = 'wn-e2e-paste-probe';
          ta.style.cssText = 'position:fixed;top:0;left:0;width:40px;height:40px;opacity:0.01;z-index:1;';
          document.body.appendChild(ta);
        }
        ta.value = '';
        ta.focus();
        return true;
      }).then(async () => {
        await page.keyboard.press('Control+v');
        await page.waitForTimeout(80);
        const val = await page.evaluate(() => {
          const ta = document.getElementById('wn-e2e-paste-probe');
          return ta ? ta.value : '';
        });
        return val.replace(/\r\n/g, '\n');
      });
    };

    const rightClickAndCopy = async (page, targetSelector, label) => {
      const before = await page.evaluate((sel) => {
        const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
        const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
        const el = sel ? nb.querySelector(sel) : nb;
        if (!el) return null;
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) return null;
        const s = sh.getSelection();
        return {
          x: r.left + Math.min(24, r.width / 2),
          y: r.top + Math.min(12, r.height / 2),
          rangeCount: s.rangeCount,
          isCollapsed: s.isCollapsed,
          strLen: s.toString().length,
        };
      }, targetSelector);
      assert.ok(before, `[${label}] right-click target ${targetSelector || '.nb'} must have non-zero rect`);

      await page.mouse.click(before.x, before.y, { button: 'right' });
      await page.waitForTimeout(80);

      const menuState = await page.evaluate(() => {
        const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
        const copyBtn = sh.querySelector('#wn-ctx-menu [data-cmd="edit-copy"]');
        const rect = copyBtn ? copyBtn.getBoundingClientRect() : null;
        const s = sh.getSelection();
        return {
          copyExists: !!copyBtn,
          copyDisabled: copyBtn ? !!copyBtn.disabled : true,
          rangeCount: s.rangeCount,
          isCollapsed: s.isCollapsed,
          strLen: s.toString().length,
          x: rect ? rect.left + rect.width / 2 : 0,
          y: rect ? rect.top + rect.height / 2 : 0,
        };
      });
      if (!before.isCollapsed) {
        assert.equal(menuState.isCollapsed, false, `[${label}] right-click must NOT collapse active selection`);
        assert.ok(menuState.rangeCount > 0, `[${label}] right-click must keep selection range`);
      }
      assert.equal(menuState.copyExists, true, `[${label}] context menu Copy button must exist`);
      assert.equal(menuState.copyDisabled, false, `[${label}] context menu Copy button must not be disabled`);

      await page.mouse.click(menuState.x, menuState.y);
      await page.waitForTimeout(180);
      return await readClipboardViaTextarea(page);
    };

    const formatCases = [
      {
        name: '1-plain-text',
        md: '纯文字第一行\n纯文字第二行',
        targets: ['.wn-line'],
        check: (clip) => clip.includes('纯文字第一行') && clip.includes('纯文字第二行'),
      },
      {
        name: '2-rich-blocks-and-inline-tokens',
        md: '# 标题一\n> 引用段落\n- 无序项\n1. 有序项\n- [ ] 待办未完成\n- [x] 待办已完成\n**加粗** *斜体* ~~删除~~ `代码` $x^2$ [链接](https://example.com)\n$$E = mc^2$$\n---',
        targets: ['.wn-line'],
        check: (clip) => clip.includes('# 标题一') && clip.includes('> 引用段落') && clip.includes('- 无序项')
          && clip.includes('1. 有序项') && clip.includes('[ ] 待办未完成') && clip.includes('[x] 待办已完成')
          && clip.includes('**加粗**') && clip.includes('`代码`') && clip.includes('$x^2$')
          && clip.includes('[链接](https://example.com)') && clip.includes('E = mc^2') && clip.includes('---'),
      },
      {
        name: '3-table-only',
        md: '| 方式 | 风险 |\n| :--- | :--- |\n| 众筹 | 交付压力 |',
        targets: ['.wn-tbl td'],
        check: (clip) => clip.includes('| 方式 | 风险 |') && clip.includes('交付压力'),
        verifyTableCellMultiA: true,
      },
      {
        name: '4-text-plus-table',
        md: '前言说明\n| 指标 | 数值 |\n| :--- | :--- |\n| 准确率 | 95% |',
        targets: ['.wn-line[data-block="p"]', '.wn-tbl td'],
        check: (clip) => clip.includes('前言说明') && clip.includes('| 指标 | 数值 |') && clip.includes('95%'),
      },
      {
        name: '5-table-plus-text',
        md: '| A | B |\n| :--- | :--- |\n| 1 | 2 |\n后续说明文本',
        targets: ['.wn-tbl td'],
        check: (clip) => clip.includes('| A | B |') && clip.includes('| 1 | 2 |') && clip.includes('后续说明文本'),
        checkVisualHighlight: true,
      },
      {
        name: '6-text-plus-table-plus-text',
        md: '开头文字\n| 维度 | 描述 |\n| :--- | :--- |\n| 风险 | 延期 |\n结尾文字',
        targets: ['.wn-tbl td'],
        check: (clip) => clip.includes('开头文字') && clip.includes('| 维度 | 描述 |') && clip.includes('延期') && clip.includes('结尾文字'),
      },
      {
        name: '7a-codeblock-only',
        md: `${F}js\nconst onlyCode = 7;\n${F}`,
        targets: ['.wn-code-input'],
        check: (clip) => clip.includes(`${F}js`) && clip.includes('const onlyCode = 7;'),
      },
      {
        name: '7b-text-plus-codeblock-plus-text',
        md: `说明文字\n${F}js\nconst v = 42;\n${F}\n末尾文字`,
        targets: ['.wn-code-input'],
        check: (clip) => clip.includes('说明文字') && clip.includes(`${F}js`) && clip.includes('const v = 42;') && clip.includes('末尾文字'),
      },
      {
        name: '8a-image-only',
        md: `![image](${tinyPng})`,
        targets: ['.wn-img-frame'],
        check: (clip) => clip.includes(`![image](${tinyPng})`),
      },
      {
        name: '8b-text-plus-image-plus-caption-plus-text',
        md: `图片前\n![image](${tinyPng})\n<small>图注说明</small>\n图片后`,
        targets: ['.wn-img-frame'],
        check: (clip) => clip.includes('图片前') && clip.includes('![image](') && clip.includes('图注说明') && clip.includes('图片后'),
      },
      {
        name: '9-all-formats-kitchen-sink',
        md: `# 综合测试\n- 列表项\n> 引用\n| A | B |\n| :--- | :--- |\n| 1 | 2 |\n${F}py\nprint(1)\n${F}\n$$a+b=c$$\n![image](${tinyPng})\n结束`,
        targets: ['.wn-tbl td'],
        check: (clip) => clip.includes('# 综合测试') && clip.includes('| A | B |') && clip.includes('print(1)') && clip.includes('a+b=c') && clip.includes('结束'),
        verifyCutAndUndo: true,
      },
      {
        name: '10-host-blocks-copy-and-keydown-on-mixed',
        md: '宿主拦截前文\n| K | V |\n| :--- | :--- |\n| 1 | 2 |\n宿主拦截后文',
        targets: [],
        hostBlocksCopy: true,
        hostBlocksKeydown: true,
        check: (clip) => clip.includes('宿主拦截前文') && clip.includes('| K | V |') && clip.includes('宿主拦截后文'),
      },
    ];

    const page = await ext.context.newPage();
    for (const c of formatCases) {
      await page.goto(`${srv.baseUrl}/normal.html`);
      await waitForWebNote(page);
      await openFreshNote(page);
      await page.evaluate(() => navigator.clipboard.writeText('SENTINEL_FORMAT_MATRIX'));

      const initialSnapshot = await pasteIntoActiveNote(page, c.md, {
        focusNb: true,
        hostBlocksCopy: !!c.hostBlocksCopy,
        hostBlocksKeydown: !!c.hostBlocksKeydown,
      });

      // A) Real Ctrl+A + Ctrl+C shortcut
      await page.keyboard.press('Control+a');
      await page.waitForTimeout(80);
      if (c.checkVisualHighlight) {
        const vis = await page.evaluate(() => {
          const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
          const sel = sh.getSelection();
          return { rangeCount: sel.rangeCount, isCollapsed: sel.isCollapsed, strLen: sel.toString().length };
        });
        assert.equal(vis.isCollapsed, false, `[${c.name}] Ctrl+A must visually highlight trailing editable text`);
        assert.ok(vis.strLen > 0, `[${c.name}] Ctrl+A visual selection text must be non-empty`);
      }
      await page.keyboard.press('Control+c');
      await page.waitForTimeout(180);
      const shortcutClip = await readClipboardViaTextarea(page);
      const afterShortcut = await page.evaluate(() => {
        const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
        const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
        return { childCount: nb.children.length, hasTbl: !!nb.querySelector('.wn-table-block') };
      });
      assert.equal(afterShortcut.childCount, initialSnapshot.childCount, `[${c.name}] Ctrl+C must not clear note lines`);
      assert.equal(afterShortcut.hasTbl, initialSnapshot.hasTbl, `[${c.name}] Ctrl+C must preserve table block`);
      assert.equal(c.check(shortcutClip), true, `[${c.name}] Ctrl+C clipboard mismatch: ${shortcutClip}`);

      // B) Real mouse right-click on each target + real mouse click on #wn-ctx-menu [data-cmd="edit-copy"]
      for (const targetSel of c.targets) {
        await page.evaluate(async () => {
          await navigator.clipboard.writeText('SENTINEL_CTX_COPY');
          const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
          sh.querySelector('[data-e2e-active-note="true"] .nb')?.focus();
        });
        await page.keyboard.press('Control+a');
        await page.waitForTimeout(80);
        const ctxClip = await rightClickAndCopy(page, targetSel, `${c.name}:${targetSel}`);
        const afterCtx = await page.evaluate(() => {
          const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
          const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
          return { childCount: nb.children.length, hasTbl: !!nb.querySelector('.wn-table-block') };
        });
        assert.equal(afterCtx.childCount, initialSnapshot.childCount, `[${c.name}:${targetSel}] right-click Copy must not clear note lines`);
        assert.equal(afterCtx.hasTbl, initialSnapshot.hasTbl, `[${c.name}:${targetSel}] right-click Copy must preserve table block`);
        assert.equal(c.check(ctxClip), true, `[${c.name}:${targetSel}] right-click Copy clipboard mismatch: ${ctxClip}`);
      }

      // C) Table-only cell 2x Ctrl+A + Ctrl+C race test (must copy full table, never "") and 3x Ctrl+A + Ctrl+C
      if (c.verifyTableCellMultiA) {
        await page.evaluate(async () => {
          await navigator.clipboard.writeText('SENTINEL_2XA');
          const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
          const cell = sh.querySelector('[data-e2e-active-note="true"] .wn-tbl td');
          const r = document.createRange();
          r.selectNodeContents(cell);
          r.collapse(false);
          const sel = sh.getSelection();
          sel.removeAllRanges();
          sel.addRange(r);
          sh.querySelector('[data-e2e-active-note="true"] .nb')?.focus();
        });
        await page.keyboard.press('Control+a');
        await page.waitForTimeout(60);
        await page.keyboard.press('Control+a');
        await page.waitForTimeout(60);
        await page.keyboard.press('Control+c');
        await page.waitForTimeout(200);
        const clip2xA = await readClipboardViaTextarea(page);
        assert.equal(c.check(clip2xA), true, `[${c.name}] cell 2x Ctrl+A + Ctrl+C must copy full table (never empty): ${JSON.stringify(clip2xA)}`);

        await page.evaluate(() => navigator.clipboard.writeText('SENTINEL_3XA'));
        await page.keyboard.press('Control+a');
        await page.waitForTimeout(60);
        await page.keyboard.press('Control+c');
        await page.waitForTimeout(200);
        const clip3xA = await readClipboardViaTextarea(page);
        assert.equal(c.check(clip3xA), true, `[${c.name}] cell 3x Ctrl+A + Ctrl+C must copy full table: ${JSON.stringify(clip3xA)}`);
      }

      // D) Kitchen-sink Ctrl+A + Ctrl+X copies & clears, Ctrl+Z restores
      if (c.verifyCutAndUndo) {
        await page.evaluate(async () => {
          await navigator.clipboard.writeText('SENTINEL_CUT');
          const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
          sh.querySelector('[data-e2e-active-note="true"] .nb')?.focus();
        });
        await page.keyboard.press('Control+a');
        await page.waitForTimeout(80);
        await page.keyboard.press('Control+x');
        await page.waitForTimeout(200);
        const afterCut = await page.evaluate(() => {
          const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
          const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
          return { text: nb.textContent.replace(/\u200B/g, '').trim(), hasTbl: !!nb.querySelector('.wn-table-block') };
        });
        assert.deepEqual(afterCut, { text: '', hasTbl: false }, `[${c.name}] Ctrl+A + Ctrl+X must clear note`);
        const cutClip = await readClipboardViaTextarea(page);
        assert.equal(c.check(cutClip), true, `[${c.name}] Ctrl+A + Ctrl+X clipboard mismatch: ${cutClip}`);

        await page.evaluate(() => {
          const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
          sh.querySelector('[data-e2e-active-note="true"] .nb')?.focus();
        });
        await page.keyboard.press('Control+z');
        await page.waitForTimeout(150);
        const afterUndo = await page.evaluate(() => {
          const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
          const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
          return { hasTbl: !!nb.querySelector('.wn-table-block'), text: nb.textContent.replace(/\u200B/g, '') };
        });
        assert.equal(afterUndo.hasTbl, true, `[${c.name}] Ctrl+Z after Ctrl+X must restore table`);
        assert.equal(afterUndo.text.includes('综合测试'), true, `[${c.name}] Ctrl+Z after Ctrl+X must restore heading text`);
      }
    }

    // E) Empty-clipboard Ctrl+A + Paste must NOT wipe mixed text + table note
    await page.goto(`${srv.baseUrl}/normal.html`);
    await waitForWebNote(page);
    await openFreshNote(page);
    const preserved = await page.evaluate(async () => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
      nb.focus();
      const dt = new DataTransfer();
      dt.setData('text/plain', '保留文本\n| A | B |\n| :--- | :--- |\n| 1 | 2 |');
      nb.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: dt }));
      await new Promise((r) => setTimeout(r, 120));
      nb.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', ctrlKey: true, bubbles: true, cancelable: true }));
      const emptyDt = new DataTransfer();
      nb.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: emptyDt }));
      await new Promise((r) => setTimeout(r, 80));
      return { hasTbl: !!nb.querySelector('.wn-table-block'), text: nb.textContent.replace(/\u200B/g, '') };
    });
    assert.equal(preserved.hasTbl, true, 'empty paste after Ctrl+A must not wipe table');
    assert.equal(preserved.text.includes('保留文本'), true, 'empty paste after Ctrl+A must not wipe text');
    await page.close();
  });

  await t.test('BUG-034: shortcut × format permutation safety (inline guards, code/hr arrows, cross-block paste, codeblock ctx menu, IME & undo)', async () => {
    const F = String.fromCharCode(96).repeat(3);
    const tinyPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const page = await ext.context.newPage();

    const resetWithMd = async (md) => {
      await page.goto(`${srv.baseUrl}/normal.html`);
      await waitForWebNote(page);
      await openFreshNote(page);
      await page.evaluate(async (text) => {
        const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
        const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
        nb.focus();
        const dt = new DataTransfer();
        dt.setData('text/plain', text);
        nb.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: dt }));
        await new Promise((r) => setTimeout(r, 120));
      }, md);
    };

    // 1) Mixed text + table + text + Ctrl+A + Ctrl+B / Ctrl+I / Ctrl+1 must NOT corrupt or drop table
    await resetWithMd('前文\n| A | B |\n| :--- | :--- |\n| 1 | 2 |\n后文');
    await page.keyboard.press('Control+a');
    await page.keyboard.press('Control+b');
    await page.keyboard.press('Control+i');
    await page.keyboard.press('Control+1');
    await page.waitForTimeout(100);
    const afterFmt = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
      return {
        hasTbl: !!nb.querySelector('.wn-table-block'),
        tblBlockAttr: nb.querySelector('.wn-table-block')?.getAttribute('data-block'),
        txt: nb.textContent.replace(/\u200B/g, ''),
      };
    });
    assert.equal(afterFmt.hasTbl, true, 'Ctrl+A + Ctrl+B/I/1 on mixed note must preserve table');
    assert.equal(afterFmt.tblBlockAttr, 'table', 'table data-block must stay table');
    assert.ok(afterFmt.txt.includes('前文') && afterFmt.txt.includes('后文'), 'surrounding text must stay intact');

    // 2) Mixed **bold** + table + `code` + Ctrl+A + Ctrl+\ unwraps inline tokens while keeping table intact
    await resetWithMd('**加粗** 文本\n| K | V |\n| :--- | :--- |\n| 1 | 2 |\n`代码` 结尾');
    await page.keyboard.press('Control+a');
    await page.keyboard.press('Control+\\');
    await page.waitForTimeout(120);
    const afterClearFmt = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
      const nonTblToks = Array.from(nb.querySelectorAll('.wn-line:not(.wn-table-block) .wn-lp-token')).length;
      return { hasTbl: !!nb.querySelector('.wn-table-block'), nonTblToks, txt: nb.textContent.replace(/\u200B/g, '') };
    });
    assert.equal(afterClearFmt.hasTbl, true, 'Ctrl+\\ must keep table intact');
    assert.equal(afterClearFmt.nonTblToks, 0, 'Ctrl+\\ must unwrap inline tokens on non-atomic lines');
    assert.ok(afterClearFmt.txt.includes('加粗') && afterClearFmt.txt.includes('代码'), 'unwrapped text must remain');

    // 3) ArrowDown from paragraph into Code Block focuses .wn-code-input cleanly
    await resetWithMd(`顶部段落\n${F}js\nconst a = 1;\n${F}\n底部段落`);
    await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const p0 = sh.querySelector('[data-e2e-active-note="true"] .nb .wn-line[data-block="p"]');
      const r = document.createRange(); r.selectNodeContents(p0); r.collapse(true);
      const sel = sh.getSelection(); sel.removeAllRanges(); sel.addRange(r);
      sh.querySelector('[data-e2e-active-note="true"] .nb').focus();
    });
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(80);
    const codeFocused = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      return sh.activeElement?.classList?.contains('wn-code-input') || false;
    });
    assert.equal(codeFocused, true, 'ArrowDown into codeblock must focus .wn-code-input');

    // 4) ArrowDown onto HR moves past HR cleanly; ArrowUp -> Backspace deletes HR without freezing
    await resetWithMd('上方段落\n---\n下方段落');
    await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const p0 = sh.querySelector('[data-e2e-active-note="true"] .nb .wn-line[data-block="p"]');
      const r = document.createRange(); r.selectNodeContents(p0); r.collapse(true);
      const sel = sh.getSelection(); sel.removeAllRanges(); sel.addRange(r);
      sh.querySelector('[data-e2e-active-note="true"] .nb').focus();
    });
    await page.keyboard.press('ArrowDown'); // selects HR
    await page.keyboard.press('ArrowDown'); // exits to paragraph below
    await page.waitForTimeout(60);
    const pastHr = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const s = sh.getSelection();
      const el = s.anchorNode?.nodeType === 1 ? s.anchorNode : s.anchorNode?.parentElement;
      return el?.closest?.('.wn-line')?.textContent?.trim() || '';
    });
    assert.equal(pastHr, '下方段落', 'ArrowDown past selected HR must land on paragraph below');
    await page.keyboard.press('ArrowUp'); // selects HR
    await page.keyboard.press('Backspace'); // deletes HR
    await page.waitForTimeout(80);
    const afterDelHr = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      return { hasHr: !!sh.querySelector('[data-e2e-active-note="true"] .nb [data-block="hr"]'), activeTag: sh.activeElement?.tagName };
    });
    assert.equal(afterDelHr.hasHr, false, 'Backspace on selected HR must remove it');

    // 5) Cross-block partial selection + single-line Ctrl+V paste replaces cleanly & Ctrl+Z restores table
    await resetWithMd('开始文本\n| X | Y |\n| :--- | :--- |\n| 1 | 2 |\n结束文本');
    await page.evaluate(async () => {
      await navigator.clipboard.writeText('单行替换');
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
      const lines = Array.from(nb.children);
      const r = document.createRange();
      r.setStart(lines[0], 0);
      r.setEnd(lines[2], lines[2].childNodes.length);
      const sel = sh.getSelection(); sel.removeAllRanges(); sel.addRange(r);
      nb.focus();
    });
    await page.keyboard.press('Control+v');
    await page.waitForTimeout(150);
    const afterCrossPaste = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
      return { hasTbl: !!nb.querySelector('.wn-table-block'), txt: nb.textContent.replace(/\u200B/g, '') };
    });
    assert.equal(afterCrossPaste.hasTbl, false, 'cross-block single-line paste must replace spanned table');
    assert.ok(afterCrossPaste.txt.includes('单行替换'), 'pasted text must appear');
    await page.keyboard.press('Control+z');
    await page.waitForTimeout(120);
    const afterPasteUndo = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      return !!sh.querySelector('[data-e2e-active-note="true"] .nb .wn-table-block');
    });
    assert.equal(afterPasteUndo, true, 'Ctrl+Z after cross-block paste must restore table');

    // 6) Code Block <textarea> right-click menu Copy / Cut / Paste
    await resetWithMd(`${F}js\nconst hello = 123;\n${F}`);
    const taRect = await page.evaluate(async () => {
      await navigator.clipboard.writeText('OLD_TA_CLIP');
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const ta = sh.querySelector('[data-e2e-active-note="true"] .wn-code-input');
      ta.focus();
      ta.setSelectionRange(6, 11); // 'hello'
      const r = ta.getBoundingClientRect();
      return { x: r.left + 20, y: r.top + 10 };
    });
    await page.mouse.click(taRect.x, taRect.y, { button: 'right' });
    await page.waitForTimeout(80);
    const taMenu = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const copyBtn = sh.querySelector('#wn-ctx-menu [data-cmd="edit-copy"]');
      const cutBtn = sh.querySelector('#wn-ctx-menu [data-cmd="edit-cut"]');
      const cr = copyBtn?.getBoundingClientRect();
      return { copyOk: !!(copyBtn && !copyBtn.disabled), cutOk: !!(cutBtn && !cutBtn.disabled), x: cr ? cr.left + cr.width / 2 : 0, y: cr ? cr.top + cr.height / 2 : 0 };
    });
    assert.equal(taMenu.copyOk, true, 'codeblock textarea right-click Copy must be enabled');
    assert.equal(taMenu.cutOk, true, 'codeblock textarea right-click Cut must be enabled');
    await page.mouse.click(taMenu.x, taMenu.y);
    await page.waitForTimeout(150);
    const taCopied = (await page.evaluate(() => navigator.clipboard.readText())).replace(/\r\n/g, '\n');
    assert.equal(taCopied, 'hello', 'codeblock textarea right-click Copy must copy selected substring');

    // Paste back into codeblock via right-click menu
    await page.evaluate(async () => {
      await navigator.clipboard.writeText('WORLD');
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const ta = sh.querySelector('[data-e2e-active-note="true"] .wn-code-input');
      ta.focus();
      ta.setSelectionRange(6, 11);
    });
    await page.mouse.click(taRect.x, taRect.y, { button: 'right' });
    await page.waitForTimeout(80);
    const pasteBtnBox = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const btn = sh.querySelector('#wn-ctx-menu [data-cmd="edit-paste"]');
      const r = btn?.getBoundingClientRect();
      return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
    });
    assert.ok(pasteBtnBox, 'context menu Paste button must exist');
    await page.mouse.click(pasteBtnBox.x, pasteBtnBox.y);
    await page.waitForTimeout(180);
    const taAfterPaste = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
      return { code: nb.querySelector('.wn-code-input')?.value || '', outsideHasWorld: Array.from(nb.querySelectorAll('.wn-line[data-block="p"]')).some((p) => p.textContent.includes('WORLD')) };
    });
    assert.equal(taAfterPaste.code.includes('WORLD'), true, 'context menu Paste inside codeblock must paste into textarea');
    assert.equal(taAfterPaste.outsideHasWorld, false, 'context menu Paste inside codeblock must not leak outside into .nb');

    // 7) Ctrl+A + Ctrl+Z + Backspace must NOT wipe restored note (allSel cleared by undo)
    await resetWithMd('第一版内容\n| A | B |\n| :--- | :--- |\n| 1 | 2 |');
    await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
      const p = nb.querySelector('.wn-line[data-block="p"]');
      const r = document.createRange(); r.selectNodeContents(p); r.collapse(false);
      const sel = sh.getSelection(); sel.removeAllRanges(); sel.addRange(r);
      nb.focus();
    });
    await page.keyboard.type('X');
    await page.waitForTimeout(80);
    await page.keyboard.press('Control+a');
    await page.keyboard.press('Control+z');
    await page.waitForTimeout(100);
    await page.keyboard.press('Backspace');
    await page.waitForTimeout(100);
    const afterUndoBs = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
      return { hasTbl: !!nb.querySelector('.wn-table-block'), txt: nb.textContent.replace(/\u200B/g, '') };
    });
    assert.equal(afterUndoBs.hasTbl, true, 'Backspace after Ctrl+A + Ctrl+Z must NOT wipe entire note');

    // 8) Ctrl+A + IME compositionstart on mixed text + table clears/replaces table
    await resetWithMd('待替换文本\n| A | B |\n| :--- | :--- |\n| 1 | 2 |');
    await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
      const p0 = nb.querySelector('.wn-line[data-block="p"]');
      const r = document.createRange(); r.selectNodeContents(p0); r.collapse(true);
      const sel = sh.getSelection(); sel.removeAllRanges(); sel.addRange(r);
      nb.focus();
    });
    await page.keyboard.press('Control+a');
    await page.waitForTimeout(60);
    await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
      nb.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true, cancelable: true, data: '新' }));
      nb.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, cancelable: true, data: '新' }));
    });
    await page.waitForTimeout(80);
    const afterImeAll = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      return !!sh.querySelector('[data-e2e-active-note="true"] .nb .wn-table-block');
    });
    assert.equal(afterImeAll, false, 'compositionstart during active allSel must clear/replace previous table');

    // 9) Selected image Alt+ArrowUp / Alt+ArrowDown vertical reorder
    await resetWithMd(`段落甲\n![image](${tinyPng})\n段落乙`);
    const imgBox = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const fr = sh.querySelector('[data-e2e-active-note="true"] .wn-img-frame');
      const r = fr.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
    await page.mouse.click(imgBox.x, imgBox.y);
    await page.waitForTimeout(60);
    await page.keyboard.press('Alt+ArrowUp');
    await page.waitForTimeout(80);
    const firstAfterUp = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      return sh.querySelector('[data-e2e-active-note="true"] .nb').firstElementChild?.getAttribute('data-block');
    });
    assert.equal(firstAfterUp, 'image', 'Alt+ArrowUp on selected image must move it above first paragraph');
    await page.keyboard.press('Alt+ArrowDown');
    await page.waitForTimeout(80);
    const secondAfterDown = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      return sh.querySelector('[data-e2e-active-note="true"] .nb').children[1]?.getAttribute('data-block');
    });
    assert.equal(secondAfterDown, 'image', 'Alt+ArrowDown on selected image must move it back below first paragraph');

    await page.close();
  });

  await t.test('Mid-line multi-line paste preserves tail text, caret, and host DOM (BUG-029)', async () => {
    const page = await ext.context.newPage();
    const pageErrors = [];
    page.on('pageerror', (err) => pageErrors.push(String(err)));

    await page.goto(`${srv.baseUrl}/normal.html`);
    await waitForWebNote(page);

    // Helper: set collapsed caret at text offset inside first .wn-line (or text node)
    const setCaretInFirstLine = async (offset) => {
      await page.evaluate((off) => {
        const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
        const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
        nb.focus();
        const line = nb.firstElementChild;
        const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT, null);
        let acc = 0;
        let node;
        while ((node = walker.nextNode())) {
          const txt = node.textContent || '';
          let cleanLen = 0;
          for (let i = 0; i < txt.length; i++) {
            if (txt[i] !== '\u200B') cleanLen++;
          }
          if (acc + cleanLen >= off) {
            let need = off - acc;
            let domOff = 0;
            while (domOff < txt.length && need > 0) {
              if (txt[domOff] !== '\u200B') need--;
              domOff++;
            }
            const r = document.createRange();
            r.setStart(node, domOff);
            r.collapse(true);
            const sel = sh.getSelection();
            sel.removeAllRanges();
            sel.addRange(r);
            return;
          }
          acc += cleanLen;
        }
        throw new Error(`Offset ${off} not found in first line`);
      }, offset);
    };

    const dispatchPaste = async (text) => {
      await page.evaluate((t) => {
        const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
        const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
        const dt = new DataTransfer();
        dt.setData('text/plain', t);
        nb.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: dt }));
      }, text);
      await page.waitForTimeout(100);
    };

    const getLineTexts = async () => page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
      return Array.from(nb.children).map((el) => (el.textContent || '').replace(/\u200B/g, ''));
    });

    // Variant 1: Plain paragraph mid-line paste with st.lastTarget === null
    await openFreshNote(page);
    await page.keyboard.type('AlphaBeta');
    await page.waitForTimeout(80);
    await setCaretInFirstLine(5);
    await dispatchPaste('One\nTwo');

    assert.equal(pageErrors.length, 0, `Variant 1 should not throw pageerror: ${pageErrors.join('; ')}`);
    assert.deepEqual(await getLineTexts(), ['AlphaOne', 'TwoBeta'], 'Variant 1 must preserve both pasted lines and tail text');

    await page.keyboard.type('!');
    await page.waitForTimeout(150);
    assert.deepEqual(await getLineTexts(), ['AlphaOne', 'Two!Beta'], 'Variant 1 caret must land right before tail text');

    // Confirm persistence via reload
    await page.reload();
    await waitForWebNote(page);
    const persistedAfterReload = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const notes = Array.from(sh.querySelectorAll('.webnote-sticky .nb'));
      return notes.map((nb) => Array.from(nb.children).map((el) => (el.textContent || '').replace(/\u200B/g, '')));
    });
    assert.ok(
      persistedAfterReload.some((lines) => lines.length === 2 && lines[0] === 'AlphaOne' && lines[1] === 'Two!Beta'),
      `Variant 1 must persist to storage; got ${JSON.stringify(persistedAfterReload)}`,
    );

    // Variant 2: Multi-line paste ending with trailing empty line (\n)
    await openFreshNote(page);
    await page.keyboard.type('HeadTail');
    await page.waitForTimeout(80);
    await setCaretInFirstLine(4);
    await dispatchPaste('Mid\n');

    assert.equal(pageErrors.length, 0, `Variant 2 should not throw pageerror: ${pageErrors.join('; ')}`);
    assert.deepEqual(await getLineTexts(), ['HeadMid', 'Tail'], 'Variant 2 must clear trailing <br> and append tail cleanly');

    // Variant 3: Multi-line paste ending with todo item + inline bold token in tail
    await openFreshNote(page);
    await dispatchPaste('Prefix **keep**');
    await page.waitForTimeout(80);
    await setCaretInFirstLine(7);
    await dispatchPaste('Intro\n- [ ] Task ');

    assert.equal(pageErrors.length, 0, `Variant 3 should not throw pageerror: ${pageErrors.join('; ')}`);
    const v3State = await page.evaluate(() => {
      const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
      const nb = sh.querySelector('[data-e2e-active-note="true"] .nb');
      const lines = Array.from(nb.children);
      const todoLine = lines[1];
      const todoTextEl = todoLine?.querySelector('.wn-todo-text');
      return {
        line0: (lines[0]?.textContent || '').replace(/\u200B/g, ''),
        todoBlock: todoLine?.getAttribute('data-block') || '',
        todoText: (todoTextEl?.textContent || '').replace(/\u200B/g, ''),
        hasStrongInTodo: !!todoTextEl?.querySelector('strong'),
        strongText: todoTextEl?.querySelector('strong')?.textContent || '',
      };
    });
    assert.deepEqual(v3State, {
      line0: 'Prefix Intro',
      todoBlock: 'todo',
      todoText: 'Task keep',
      hasStrongInTodo: true,
      strongText: 'keep',
    }, 'Variant 3 must append tail bold token inside .wn-todo-text');

    // Variant 4: Host webpage previously right-clicked (st.lastTarget is a host DOM element)
    const hostCheck = await page.evaluate(() => {
      const hostEl = document.querySelector('h1, p');
      if (!hostEl) throw new Error('No host element found on normal.html');
      const beforeHtml = hostEl.innerHTML;
      hostEl.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
      return { beforeHtml };
    });
    await openFreshNote(page);
    await page.keyboard.type('LeftRight');
    await page.waitForTimeout(80);
    await setCaretInFirstLine(4);
    await dispatchPaste('P1\nP2');

    assert.equal(pageErrors.length, 0, `Variant 4 should not throw pageerror: ${pageErrors.join('; ')}`);
    assert.deepEqual(await getLineTexts(), ['LeftP1', 'P2Right'], 'Variant 4 must keep tail inside note even after host contextmenu');
    const hostAfterHtml = await page.evaluate(() => document.querySelector('h1, p')?.innerHTML || '');
    assert.equal(hostAfterHtml, hostCheck.beforeHtml, 'Variant 4 must not mutate host webpage DOM');

    await page.close();
  });

  await t.test('BUG-033 E2E: Ctrl+A + Ctrl+C succeeds under Permissions-Policy clipboard-write=() and host copy hijack', async () => {
    const httpMod = await import('node:http');
    const mkSrv = (headers, body) => new Promise((resolve) => {
      const s = httpMod.createServer((_req, res) => {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', ...headers });
        res.end(body);
      });
      s.listen(0, '127.0.0.1', () => resolve({ s, port: s.address().port }));
    });
    const hostHijackHtml = '<!doctype html><html><body><p>Host</p><textarea id="e2e-out"></textarea><script>document.addEventListener("copy", (e) => { e.preventDefault(); e.clipboardData && e.clipboardData.setData("text/plain", "HOST_HIJACKED"); });</script></body></html>';
    const policyOnlyHtml = '<!doctype html><html><body><p>Host</p><textarea id="e2e-out"></textarea></body></html>';
    const sHijack = await mkSrv({ 'Permissions-Policy': 'clipboard-write=()' }, hostHijackHtml);
    const sPolicy = await mkSrv({ 'Permissions-Policy': 'clipboard-write=()' }, policyOnlyHtml);
    const page = await ext.context.newPage();

    const readOut = async () => {
      await page.locator('#e2e-out').fill('');
      await page.locator('#e2e-out').focus();
      await page.keyboard.press('Control+v');
      await page.waitForTimeout(80);
      return page.locator('#e2e-out').inputValue();
    };

    try {
      // 1) Permissions-Policy + host bubble copy hijacker
      await page.goto(`http://127.0.0.1:${sHijack.port}/`);
      await waitForWebNote(page);
      await openFreshNote(page);
      await page.locator('#webnote-shadow-host .nb').last().click();
      await page.keyboard.type('Protected Note Alpha');
      await page.waitForTimeout(100);
      await page.keyboard.press('Control+a');
      await page.waitForTimeout(80);
      await page.keyboard.press('Control+c');
      await page.waitForTimeout(150);
      assert.equal(await readOut(), 'Protected Note Alpha');

      // 2) Focus stays inside .nb so immediate ArrowRight + Enter + Ctrl+V pastes back
      await page.goto(`http://127.0.0.1:${sPolicy.port}/`);
      await waitForWebNote(page);
      await openFreshNote(page);
      await page.locator('#webnote-shadow-host .nb').last().click();
      await page.keyboard.type('Same Note Beta');
      await page.waitForTimeout(100);
      await page.keyboard.press('Control+a');
      await page.waitForTimeout(80);
      await page.keyboard.press('Control+c');
      await page.waitForTimeout(150);
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('Enter');
      await page.keyboard.press('Control+v');
      await page.waitForTimeout(150);
      const sameNoteText = await page.evaluate(() => {
        const sh = document.querySelector('#webnote-shadow-host').shadowRoot;
        const nbs = sh.querySelectorAll('.nb');
        return (nbs[nbs.length - 1]?.innerText || '').trim();
      });
      assert.match(sameNoteText, /Same Note Beta[\s\S]*Same Note Beta/);

      // 3) Selected table (2x Ctrl+A) + Ctrl+C succeeds under Permissions-Policy + host copy hijacker
      await page.goto(`http://127.0.0.1:${sHijack.port}/`);
      await waitForWebNote(page);
      await openFreshNote(page);
      await page.locator('#webnote-shadow-host .nb').last().click();
      await page.keyboard.type('| H1 | H2 |');
      await page.keyboard.press('Enter');
      await page.keyboard.type('| --- | --- |');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(120);
      await page.keyboard.type('cellVal');
      await page.keyboard.press('Control+a');
      await page.waitForTimeout(60);
      await page.keyboard.press('Control+a');
      await page.waitForTimeout(60);
      await page.keyboard.press('Control+c');
      await page.waitForTimeout(150);
      const tblClip = await readOut();
      assert.match(tblClip, /\|\s*H1\s*\|\s*H2\s*\|/);
      assert.match(tblClip, /cellVal/);
    } finally {
      await page.close();
      sHijack.s.closeAllConnections?.();
      sPolicy.s.closeAllConnections?.();
      sHijack.s.close();
      sPolicy.s.close();
    }
  });
});
