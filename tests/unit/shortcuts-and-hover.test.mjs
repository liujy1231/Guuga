import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { createAnnotationUndoController } from '../../src/content/annotation-history.js';
import { analyzeBoundCommands } from '../../src/shared/url-rules.mjs';
import { t as sharedT } from '../../src/shared/i18n.mjs';

function loadBackgroundHarness(initialStorage = {}) {
  const storage = { ...initialStorage };
  const sentMessages = [];
  let commandListener = null;

  const chrome = {
    action: {
      setPopup: async () => {},
      setBadgeText: async () => {},
      onClicked: { addListener: () => {} },
    },
    tabs: {
      query: async () => [],
      sendMessage: async (tabId, msg) => {
        sentMessages.push({ tabId, msg });
      },
      onActivated: { addListener: () => {} },
      onUpdated: { addListener: () => {} },
      onReplaced: { addListener: () => {} },
      get: async (id) => ({ id, url: 'https://example.com/' }),
    },
    contextMenus: {
      removeAll: (cb) => cb && cb(),
      create: () => {},
      onClicked: { addListener: () => {} },
    },
    commands: {
      onCommand: {
        addListener: (fn) => { commandListener = fn; },
      },
      getAll: async () => [],
    },
    runtime: {
      onInstalled: { addListener: () => {} },
      onStartup: { addListener: () => {} },
      onMessage: { addListener: () => {} },
      getURL: (p) => `chrome-extension://test/${p}`,
    },
    scripting: {
      executeScript: async () => [{ result: { isTop: true, hasSelection: true, focused: true } }],
    },
    storage: {
      local: {
        get: async (keys) => {
          const list = Array.isArray(keys) ? keys : [keys];
          const out = {};
          for (const k of list) {
            if (Object.prototype.hasOwnProperty.call(storage, k)) out[k] = storage[k];
          }
          return out;
        },
        set: async (patch) => Object.assign(storage, patch),
        remove: async (keys) => {
          const list = Array.isArray(keys) ? keys : [keys];
          for (const k of list) delete storage[k];
        },
      },
    },
  };

  const sandbox = {
    chrome,
    console,
    navigator: { userAgent: 'Chrome/130' },
    setTimeout,
    clearTimeout,
    Promise,
    Set,
    Map,
    Math,
    Object,
    Array,
    Number,
    String,
    Boolean,
    Blob,
    Uint8Array,
    atob: (s) => Buffer.from(s, 'base64').toString('binary'),
    btoa: (s) => Buffer.from(s, 'binary').toString('base64'),
    globalThis: null,
    importScripts: (relPath) => {
      const src = fs.readFileSync(relPath, 'utf8');
      vm.runInContext(src, ctx, { filename: relPath });
    },
  };
  sandbox.globalThis = sandbox;
  const ctx = vm.createContext(sandbox);
  const bgSrc = fs.readFileSync('background.js', 'utf8');
  vm.runInContext(bgSrc, ctx, { filename: 'background.js' });

  return {
    storage,
    sentMessages,
    fireCommand: (command, tab = { id: 7, url: 'https://example.com/' }) => commandListener(command, tab),
  };
}

test('background commands always dispatch even if stale customShortcuts exist in storage', async () => {
  const h = loadBackgroundHarness({
    customShortcuts: { clipToNote: 'Alt+E', newFocusNote: 'Alt+Q', videoScreenshot: 'Alt+S' },
    customClipShortcut: 'Ctrl+Shift+E',
  });
  await h.fireCommand('clip-to-note');
  await h.fireCommand('clip-clipboard');
  await h.fireCommand('new-focus-note');
  await h.fireCommand('video-screenshot');
  assert.deepEqual(
    h.sentMessages.map((m) => m.msg.action),
    ['CLIP_TO_NOTE', 'CLIP_TO_NOTE', 'ADD_FOCUS_NOTE_AT_CURSOR', 'VIDEO_SCREENSHOT'],
  );
});

test('src/content/index.js removes duplicate in-page shortcut dispatch and onboarding-steps reads all 3 boundCommands', () => {
  const src = fs.readFileSync('src/content/index.js', 'utf8');
  const stepsSrc = fs.readFileSync('src/content/onboarding-steps.js', 'utf8');
  assert.doesNotMatch(src, /\bcustomShortcuts\b/);
  assert.doesNotMatch(src, /\bcustomClipShortcut\b/);
  assert.doesNotMatch(src, /SHORTCUTS?_UPDATED/);
  assert.doesNotMatch(src, /matchesShortcutEvent\(e,\s*'Alt\+Shift\+[EQS]'\)/);
  assert.match(stepsSrc, /boundCommands\['new-focus-note'\]/);
  assert.match(stepsSrc, /boundCommands\['clip-to-note'\]/);
  assert.match(stepsSrc, /boundCommands\['video-screenshot'\]/);
});

test('dashboard.html and dashboard.js expose only native browser shortcuts entry', () => {
  const html = fs.readFileSync('dashboard.html', 'utf8');
  const js = fs.readFileSync('dashboard.js', 'utf8');
  assert.match(html, /id="chrome-cmd-status"/);
  assert.match(html, /id="open-chrome-shortcuts"/);
  assert.doesNotMatch(html, /shortcut-inp|clear-shortcut-btn|custom-shortcut-input/);
  assert.doesNotMatch(js, /customShortcuts|customClipShortcut|SHORTCUTS_UPDATED|persistAndBroadcastShortcuts/);
  assert.match(js, /window\.addEventListener\('focus',\s*loadChromeCommandsStatus\)/);
});

test('src/content/index.js destructures math helpers and uses isConnected for hover/selection checks', () => {
  const src = fs.readFileSync('src/content/index.js', 'utf8');
  const clipDestructure = src.match(/const\s*\{([\s\S]*?)\}\s*=\s*createClippingModule\(/);
  assert.ok(clipDestructure, 'createClippingModule destructuring must exist');
  assert.match(clipDestructure[1], /\bisMathContainerEl\b/);
  assert.match(clipDestructure[1], /\bfindEmbeddedLatexAttr\b/);
  assert.equal(/document\.contains\(/.test(src), false, 'src/content/index.js must not use document.contains() for hover/formula elements');
  assert.match(src, /currentHoveredFormula\.isConnected/);
  assert.match(src, /currentHoveredImg\.isConnected/);
  assert.match(src, /selectedFormulaEl\.isConnected/);
});

test('src/content/index.js title rename exits cleanly on blur, window blur, visibilitychange, and outside pointerdown', () => {
  const src = fs.readFileSync('src/content/index.js', 'utf8');
  const m = src.match(/const titleInp = q\('\.t-inp'\);[\s\S]*?titleInp\.addEventListener\('blur', commitTitleRename\);/);
  assert.ok(m, 'titleInp rename block must exist');

  const winL = new Map();
  const docL = new Map();
  const inpL = new Map();
  const mk = (map) => ({
    addEventListener: (t, fn, o) => { if (!map.has(t)) map.set(t, []); map.get(t).push({ fn, o }); },
    removeEventListener: (t, fn) => { map.set(t, (map.get(t) || []).filter(i => i.fn !== fn)); },
  });
  const emit = (map, t, ev = {}) => { for (const i of [...(map.get(t) || [])]) i.fn(ev); };

  const classes = new Set();
  const titleInp = {
    ...mk(inpL),
    value: 'Original',
    readOnly: true,
    classList: { add: (c) => classes.add(c), remove: (c) => classes.delete(c) },
    focus() {},
    select() {},
    blur() { emit(inpL, 'blur'); },
    setSelectionRange() {},
  };
  const note = { id: 'n1', scope: 'page', title: 'Original' };
  const doc = { ...mk(docL), visibilityState: 'visible' };
  const win = { ...mk(winL), getSelection: () => ({ removeAllRanges() {} }) };
  let saves = 0;
  let selectedCount = 0;
  titleInp.select = () => { selectedCount++; };
  const el = { isConnected: true };

  vm.runInNewContext(m[0], {
    q: (sel) => (sel === '.t-inp' ? titleInp : null),
    el,
    note,
    document: doc,
    window: win,
    defaultNoteTitle: () => '未命名便签',
    saveNote: () => { saves++; },
    updateSidebarList: () => {},
  });

  // Case 1: window blur exits rename mode
  emit(inpL, 'dblclick', { stopPropagation() {} });
  assert.equal(titleInp.readOnly, false);
  titleInp.value = 'Renamed 1';
  emit(winL, 'blur');
  assert.equal(titleInp.readOnly, true);
  assert.equal(classes.has('is-renaming'), false);
  assert.equal(note.title, 'Renamed 1');
  assert.equal((docL.get('pointerdown') || []).length, 0);

  // Case 2: visibilitychange hidden exits rename mode
  emit(inpL, 'dblclick', { stopPropagation() {} });
  titleInp.value = 'Renamed 2';
  doc.visibilityState = 'hidden';
  emit(docL, 'visibilitychange');
  assert.equal(titleInp.readOnly, true);
  assert.equal(note.title, 'Renamed 2');
  doc.visibilityState = 'visible';

  // Case 3: outside pointerdown exits rename mode; clicking titleInp itself does NOT
  emit(inpL, 'dblclick', { stopPropagation() {} });
  emit(docL, 'pointerdown', { target: titleInp, composedPath: () => [titleInp] });
  assert.equal(titleInp.readOnly, false);
  emit(docL, 'pointerdown', { target: {}, composedPath: () => [{}] });
  assert.equal(titleInp.readOnly, true);
  assert.equal(saves, 3);

  // Case 4: sidebar entry via _wnStartTitleRename({ selectAll: true }) attaches full blur/outside protection
  assert.equal(typeof el._wnStartTitleRename, 'function');
  el._wnStartTitleRename({ selectAll: true });
  assert.equal(titleInp.readOnly, false);
  assert.equal(selectedCount, 1);
  assert.equal((winL.get('blur') || []).length, 1);
  assert.equal((docL.get('visibilitychange') || []).length, 1);
  assert.equal((docL.get('pointerdown') || []).length, 1);
  titleInp.value = 'Sidebar Renamed';
  emit(winL, 'blur');
  assert.equal(titleInp.readOnly, true);
  assert.equal(note.title, 'Sidebar Renamed');
  assert.equal((docL.get('pointerdown') || []).length, 0);
  assert.equal(saves, 4);

  const sidebarEdit = src.match(/item\.querySelector\('\.edit'\)\.onclick\s*=\s*\(e\)\s*=>\s*\{[\s\S]*?\n      \};/);
  assert.ok(sidebarEdit, 'sidebar .edit handler must exist');
  assert.match(sidebarEdit[0], /el\._wnStartTitleRename\(\{\s*selectAll:\s*true\s*\}\)/);
  assert.doesNotMatch(sidebarEdit[0], /titleInp\.readOnly\s*=\s*false/);
});

test('src/content/index.js drag() uses lazy pointer capture and releases on pointercancel/blur', () => {
  const src = fs.readFileSync('src/content/index.js', 'utf8');
  const fnMatch = src.match(/function drag\(el, note, handle\) \{[\s\S]*?\n\}/);
  assert.ok(fnMatch, 'drag() function must exist');

  const winListeners = new Map();
  const handleListeners = new Map();
  const captures = [];
  const releases = [];
  let saved = 0;

  const makeTarget = (map) => ({
    addEventListener: (type, fn, opts) => {
      if (!map.has(type)) map.set(type, []);
      map.get(type).push({ fn, opts });
    },
    removeEventListener: (type, fn) => {
      const arr = map.get(type) || [];
      map.set(type, arr.filter(item => item.fn !== fn));
    },
  });

  const handle = {
    ...makeTarget(handleListeners),
    setPointerCapture: (id) => captures.push(id),
    releasePointerCapture: (id) => releases.push(id),
  };
  const win = {
    ...makeTarget(winListeners),
    innerWidth: 1200,
    innerHeight: 800,
    getSelection: () => ({ removeAllRanges: () => {} }),
  };
  const el = { offsetLeft: 100, offsetTop: 100, style: { left: '100px', top: '100px' } };
  const note = { id: 'n1', scope: 'page', pinned: false, x: 100, y: 100 };

  const sandbox = {
    window: win,
    scrollX: 0,
    scrollY: 0,
    activeNoteId: null,
    saveNote: () => { saved++; },
    Math,
  };
  vm.runInNewContext(`${fnMatch[0]}; drag(el, note, handle);`, { ...sandbox, el, note, handle });

  const emit = (map, type, ev) => {
    for (const item of [...(map.get(type) || [])]) item.fn(ev);
  };

  // Click without moving (>3px) must NOT call setPointerCapture so dblclick rename stays intact
  const target = { closest: () => null };
  emit(handleListeners, 'pointerdown', { pointerType: 'mouse', button: 0, pointerId: 1, clientX: 110, clientY: 110, target });
  assert.deepEqual(captures, []);
  emit(winListeners, 'pointerup', { pointerId: 1 });
  assert.equal(saved, 0);
  assert.equal((winListeners.get('pointermove') || []).length, 0);

  // Drag >3px captures pointer, moves note, and cleans up on pointercancel
  emit(handleListeners, 'pointerdown', { pointerType: 'mouse', button: 0, pointerId: 2, clientX: 110, clientY: 110, target });
  emit(winListeners, 'pointermove', { pointerId: 2, clientX: 160, clientY: 140, cancelable: true, preventDefault() {} });
  assert.deepEqual(captures, [2]);
  assert.equal(el.style.left, '150px');
  assert.equal(el.style.top, '130px');
  emit(winListeners, 'pointercancel', { pointerId: 2 });
  assert.deepEqual(releases, [2]);
  assert.equal(saved, 1);
  assert.equal((winListeners.get('pointermove') || []).length, 0);
  assert.equal((winListeners.get('blur') || []).length, 0);

  // Drag >3px also cleans up cleanly on window blur
  emit(handleListeners, 'pointerdown', { pointerType: 'mouse', button: 0, pointerId: 3, clientX: 110, clientY: 110, target });
  emit(winListeners, 'pointermove', { pointerId: 3, clientX: 140, clientY: 120, cancelable: true, preventDefault() {} });
  emit(winListeners, 'blur', {});
  assert.deepEqual(releases, [2, 3]);
  assert.equal(saved, 2);
});

test('background sendMessageWithRetry treats restricted PDF response as immediate fallback without retrying', async () => {
  const bgSrc = fs.readFileSync('background.js', 'utf8');
  let sendCalls = 0;
  let injectCalls = 0;
  let actionClicked = null;
  let popupCalls = [];
  const chrome = {
    action: {
      setPopup: async (arg) => { popupCalls.push(arg); },
      openPopup: async () => {},
      setBadgeText: async () => {},
      onClicked: { addListener: (fn) => { actionClicked = fn; } },
    },
    tabs: {
      query: async () => [],
      sendMessage: async () => {
        sendCalls++;
        return { ok: false, restricted: true };
      },
      onActivated: { addListener: () => {} },
      onUpdated: { addListener: () => {} },
      onReplaced: { addListener: () => {} },
    },
    contextMenus: { removeAll: (cb) => cb && cb(), create: () => {}, onClicked: { addListener: () => {} } },
    commands: { onCommand: { addListener: () => {} }, getAll: async () => [] },
    runtime: {
      onInstalled: { addListener: () => {} },
      onStartup: { addListener: () => {} },
      onMessage: { addListener: () => {} },
      openOptionsPage: () => {},
      getURL: (p) => `chrome-extension://test/${p}`,
    },
    scripting: {
      executeScript: async () => { injectCalls++; },
    },
    storage: { local: { get: async () => ({}), set: async () => {}, remove: async () => {} } },
  };
  const sandbox = {
    chrome, console, navigator: { userAgent: 'Edg/131.0' }, setTimeout, clearTimeout, Promise, Set, Map, Math, Object, Array, Number, String, Boolean, Blob, Uint8Array,
    atob: (s) => Buffer.from(s, 'base64').toString('binary'),
    btoa: (s) => Buffer.from(s, 'binary').toString('base64'),
    globalThis: null,
    importScripts: (relPath) => vm.runInContext(fs.readFileSync(relPath, 'utf8'), ctx, { filename: relPath }),
  };
  sandbox.globalThis = sandbox;
  const ctx = vm.createContext(sandbox);
  vm.runInContext(bgSrc, ctx, { filename: 'background.js' });

  await actionClicked({ id: 42, url: 'https://example.com/view-doc' });
  assert.equal(sendCalls, 1);
  assert.equal(injectCalls, 0);
  assert.equal(popupCalls[0]?.tabId, 42);
  assert.equal(popupCalls[0]?.popup, 'popup.html');
});

test('src/content/index.js lifecycle cleanup, CSS cache buster, and PDF document guard are wired', () => {
  const src = fs.readFileSync('src/content/index.js', 'utf8');
  assert.match(src, /isRestrictedPdfDocumentMeta\(\{/);
  assert.match(src, /reply\(\{\s*ok:\s*false,\s*restricted:\s*true\s*\}\)/);
  assert.match(src, /const lifecycleAbort = new AbortController\(\);/);
  assert.match(src, /annotationHistory\.bindHostOwnershipRelease\(lifecycleSignal\)/);
  assert.match(src, /content\.css.*&b=\$\{encodeURIComponent\(WN_INSTANCE_ID\)\}/);

  const fnMatch = src.match(/function cleanupOnContextInvalidated\(\) \{[\s\S]*?\n\}/);
  assert.ok(fnMatch, 'cleanupOnContextInvalidated() must exist');
  const clearedTimers = [];
  const disconnected = [];
  const destroyed = [];
  const removedHosts = [];
  let aborted = false;
  let endedTour = 0;
  let cancelledRaf = null;
  const sandbox = {
    contextInvalidated: false,
    urlCheckTimer: 11,
    scrollSyncRaf: 22,
    restoreHlTimers: [33, 44],
    hlKeepAliveDebounce: 55,
    hostObserver: { disconnect: () => disconnected.push('host') },
    hlKeepAliveObserver: { disconnect: () => disconnected.push('hl') },
    shadow: { querySelectorAll: () => [{ id: 'note-1' }] },
    WN_INSTANCE_ID: 'inst-99',
    document: {
      querySelector: (sel) => {
        if (sel === '#webnote-shadow-host[data-wn-instance="inst-99"]') {
          return { remove: () => removedHosts.push(sel) };
        }
        return null;
      },
    },
    window: { hasWebNoteInjected: true },
    scrollContainerCache: new Map([['k', 'v']]),
    lifecycleAbort: { abort: () => { aborted = true; } },
    clearInterval: (id) => clearedTimers.push(id),
    clearTimeout: (id) => clearedTimers.push(id),
    cancelAnimationFrame: (id) => { cancelledRaf = id; },
    endOnboardingTour: () => { endedTour++; },
    destroyNoteElement: (el) => destroyed.push(el.id),
  };
  vm.runInNewContext(`${fnMatch[0]}; cleanupOnContextInvalidated(); cleanupOnContextInvalidated();`, sandbox);
  assert.deepEqual(clearedTimers, [11, 33, 44, 55]);
  assert.equal(cancelledRaf, 22);
  assert.deepEqual(disconnected, ['host', 'hl']);
  assert.equal(endedTour, 1);
  assert.deepEqual(destroyed, ['note-1']);
  assert.deepEqual(removedHosts, ['#webnote-shadow-host[data-wn-instance="inst-99"]']);
  assert.equal(sandbox.shadow, null);
  assert.equal(sandbox.scrollContainerCache.size, 0);
  assert.equal(aborted, true);
  assert.equal(sandbox.window.hasWebNoteInjected, false);
});

test('annotationHistory.bindHostOwnershipRelease(signal) removes pointerdown listener on abort', () => {
  const prevDoc = globalThis.document;
  const listeners = new Map();
  globalThis.document = {
    addEventListener: (type, fn, opts) => {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
      if (opts && typeof opts === 'object' && opts.signal) {
        opts.signal.addEventListener('abort', () => {
          listeners.set(type, (listeners.get(type) || []).filter((f) => f !== fn));
        }, { once: true });
      }
    },
    querySelector: () => null,
  };
  try {
    const ctrl = createAnnotationUndoController({
      getCurrentUrl: () => 'https://example.com',
      getDrawings: () => [],
      setDrawings: () => {},
      getHighlights: () => [],
      setHighlights: () => {},
      normUrl: (u) => u,
      clearSelection: () => {},
      saveDrawings: () => {},
      renderDrawings: () => {},
      saveHighlights: () => {},
      queryAllHighlightEls: () => [],
      paintMissingPageHighlights: () => {},
      syncHighlightKeepAliveObserver: () => {},
      getActiveTool: () => 'cursor',
      getSelectedDrawingId: () => null,
    });
    const ac = new AbortController();
    ctrl.bindHostOwnershipRelease(ac.signal);
    assert.equal((listeners.get('pointerdown') || []).length, 1);
    ac.abort();
    assert.equal((listeners.get('pointerdown') || []).length, 0);
  } finally {
    globalThis.document = prevDoc;
  }
});

test('dashboard.js loadChromeCommandsStatus highlights unbound and duplicate shortcuts with warning text', async () => {
  const js = fs.readFileSync('dashboard.js', 'utf8');
  const fnMatch = js.match(/async function loadChromeCommandsStatus\(\) \{[\s\S]*?\n\}/);
  assert.ok(fnMatch, 'loadChromeCommandsStatus() must exist');
  const statusEl = { innerHTML: '', textContent: '' };
  const commands = [
    { name: 'new-focus-note', shortcut: 'Alt+Shift+E', description: 'Focus' },
    { name: 'clip-to-note', shortcut: 'Alt+Shift+E', description: 'Clip' },
    { name: 'video-screenshot', shortcut: '', description: 'Video' },
  ];
  const sandbox = {
    document: { getElementById: (id) => (id === 'chrome-cmd-status' ? statusEl : null) },
    chrome: { commands: { getAll: async () => commands } },
    currentLocale: 'zh-CN',
    t: sharedT,
    analyzeBoundCommands,
    escapeHtml: (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'),
    getBrowserShortcutsUrl: () => 'edge://extensions/shortcuts',
  };
  await vm.runInNewContext(`${fnMatch[0]}; loadChromeCommandsStatus();`, sandbox);
  assert.match(statusEl.innerHTML, /class="cmd-chip is-conflict"/);
  assert.match(statusEl.innerHTML, /class="cmd-chip is-unbound"/);
  assert.match(statusEl.innerHTML, /class="cmd-warn"/);
  assert.match(statusEl.innerHTML, /Alt\+Shift\+E/);
  assert.match(statusEl.innerHTML, /未绑定/);
});
