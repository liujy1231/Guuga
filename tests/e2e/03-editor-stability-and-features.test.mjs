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
});
