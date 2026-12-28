import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import esbuild from 'esbuild';
import {
  normUrl,
  formatVideoTimestamp,
  buildVideoTimestampUrl,
  stripVideoTimeParam,
} from '../../src/shared/url-rules.mjs';
import {
  buildNoteMarkdownDocument,
  parseObsidianMarkdownDocument,
  planObsidianSync,
  hashCanonicalText,
} from '../../src/shared/obsidian-sync.mjs';

let createVideoModulePromise = null;
async function loadCreateVideoModule() {
  if (!createVideoModulePromise) {
    createVideoModulePromise = (async () => {
      const result = await esbuild.build({
        entryPoints: [path.resolve('src/content/video.js')],
        bundle: true,
        format: 'esm',
        platform: 'neutral',
        target: ['node20'],
        write: false,
      });
      const b64 = Buffer.from(result.outputFiles[0].text, 'utf8').toString('base64');
      return (await import(`data:text/javascript;base64,${b64}`)).createVideoModule;
    })();
  }
  return createVideoModulePromise;
}

function makeFakeVideo(opts = {}) {
  const listeners = new Map();
  return {
    nodeType: 1,
    tagName: 'VIDEO',
    id: opts.id || 'player',
    classList: [],
    isConnected: true,
    videoWidth: 1280,
    videoHeight: 720,
    currentTime: opts.currentTime ?? 0,
    duration: opts.duration ?? 1800,
    paused: opts.paused ?? true,
    readyState: opts.readyState ?? 4,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 450, right: 800, bottom: 450 }),
    pause() { this.paused = true; },
    play() { this.paused = false; return Promise.resolve(); },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    removeEventListener(type, fn) {
      const arr = listeners.get(type);
      if (!arr) return;
      const idx = arr.indexOf(fn);
      if (idx !== -1) arr.splice(idx, 1);
    },
    querySelectorAll: () => [],
  };
}

async function runLandingAutoSeek(landingUrl, videoOpts = {}, otherUrl = '') {
  const createVideoModule = await loadCreateVideoModule();
  const video = makeFakeVideo(videoOpts);
  const body = {
    querySelectorAll: (sel) => (sel === 'video' ? [video] : []),
    querySelector: () => null,
  };
  const prev = {
    document: globalThis.document,
    window: globalThis.window,
    location: globalThis.location,
    getComputedStyle: globalThis.getComputedStyle,
    chrome: globalThis.chrome,
  };
  const toasts = [];
  globalThis.document = {
    fullscreenElement: null,
    querySelectorAll: body.querySelectorAll,
    querySelector: body.querySelector,
  };
  globalThis.window = { innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1 };
  globalThis.location = new URL(landingUrl);
  globalThis.getComputedStyle = () => ({ display: 'block', visibility: 'visible', opacity: '1' });
  globalThis.chrome = {
    runtime: { sendMessage: async () => ({ frames: [] }) },
    storage: { local: { set: async () => {} } },
  };
  try {
    const mod = createVideoModule({
      state: { shadow: null, lockedVideoState: null, videoSourcePrefs: {}, urlExclusionOverridden: false, pageNotesHidden: false },
      applyPageNotesVisibility: () => {},
      compressImageBlob: async (b) => b,
      getOrActivateTargetNote: () => ({ id: 'n', title: 'n', content: '' }),
      saveNote: () => {},
      showToast: (m) => toasts.push(m),
      updateBadge: () => {},
      updateSidebarList: () => {},
    });
    const jumped = await mod.applyPendingUrlTimestampSeek({ timeoutMs: 200, intervalMs: 20 });
    const sameOtherUrl = otherUrl ? mod.isSameVideoPageUrl(otherUrl) : false;
    mod.cancelPendingAutoSeek();
    return { jumped, currentTime: video.currentTime, toasts, sameOtherUrl };
  } finally {
    Object.assign(globalThis, prev);
  }
}

function makeClipSnippet(pageUrl, seconds, assetId) {
  const ts = formatVideoTimestamp(seconds);
  return `[${ts}](${buildVideoTimestampUrl(pageUrl, seconds)})\n![video ${ts}](wn-asset://${assetId})`;
}

function extractLinksFromMarkdown(md) {
  return [...String(md || '').matchAll(/\[(\d{1,2}:\d{2}(?::\d{2})?)\]\((https?:\/\/[^)\s]+)\)/g)]
    .map((m) => ({ label: m[1], url: m[2] }));
}

test('BUG-030 V1: YouTube dual episodes at 12:30 in one global note survive Obsidian export/pull with distinct links and assets', () => {
  const ep1 = 'https://www.youtube.com/watch?v=EP1_ID';
  const ep2 = 'https://www.youtube.com/watch?v=EP2_ID';
  const hash1 = hashCanonicalText('frame-ep1-12:30').slice(7, 23);
  const hash2 = hashCanonicalText('frame-ep2-12:30').slice(7, 23);
  assert.notEqual(hash1, hash2);

  const note = {
    id: '1001',
    scope: 'global',
    title: '网课合集笔记',
    url: 'global://',
    tags: ['course'],
    content: [
      makeClipSnippet(ep1, 750, `wn_${hash1}.webp`),
      makeClipSnippet(ep2, 750, `wn_${hash2}.webp`),
    ].join('\n\n'),
  };

  const md = buildNoteMarkdownDocument(note);
  const parsed = parseObsidianMarkdownDocument(md);
  const links = extractLinksFromMarkdown(parsed.body);
  assert.equal(links.length, 2);
  assert.deepEqual(links, [
    { label: '12:30', url: 'https://www.youtube.com/watch?v=EP1_ID&t=750s' },
    { label: '12:30', url: 'https://www.youtube.com/watch?v=EP2_ID&t=750s' },
  ]);
  assert.ok(parsed.body.includes(`wn_${hash1}.webp`));
  assert.ok(parsed.body.includes(`wn_${hash2}.webp`));
});

test('BUG-030 V2: Bilibili dual parts (?p=1 vs ?p=2) at 12:30 with identical default titles get unique Obsidian filenames via guuga_id', () => {
  const p1 = 'https://www.bilibili.com/video/BV1xx411c7mD?p=1';
  const p2 = 'https://www.bilibili.com/video/BV1xx411c7mD?p=2';
  const note1 = { id: '2001', scope: 'page', title: 'bilibili.com', url: normUrl(p1), tags: [], content: makeClipSnippet(p1, 750, 'wn_1111111111111111.webp') };
  const note2 = { id: '2002', scope: 'page', title: 'bilibili.com', url: normUrl(p2), tags: [], content: makeClipSnippet(p2, 750, 'wn_2222222222222222.webp') };

  const plan = planObsidianSync({ notes: [note1, note2], diskFiles: [], syncMetaMap: new Map() });
  assert.equal(plan.actions.length, 2);
  assert.equal(plan.actions[0].fileName, 'bilibili.com.md');
  assert.equal(plan.actions[1].fileName, 'bilibili.com (2).md');

  const doc1 = parseObsidianMarkdownDocument(buildNoteMarkdownDocument(note1));
  const doc2 = parseObsidianMarkdownDocument(buildNoteMarkdownDocument(note2));
  assert.equal(doc1.guugaId, '2001');
  assert.equal(doc2.guugaId, '2002');
  assert.equal(extractLinksFromMarkdown(doc1.body)[0].url, 'https://www.bilibili.com/video/BV1xx411c7mD?p=1&t=750');
  assert.equal(extractLinksFromMarkdown(doc2.body)[0].url, 'https://www.bilibili.com/video/BV1xx411c7mD?p=2&t=750');
});

test('BUG-030 V3: generic path course episodes at 12:30 auto-seek to 750 and isolate page notes after Obsidian round-trip', async () => {
  const ep1 = 'https://course.example.com/lesson/1';
  const ep2 = 'https://course.example.com/lesson/2';
  const note1 = { id: '3001', scope: 'page', title: 'course.example.com', url: normUrl(ep1), tags: [], content: makeClipSnippet(ep1, 750, 'wn_3333333333333333.webp') };
  const note2 = { id: '3002', scope: 'page', title: 'course.example.com', url: normUrl(ep2), tags: [], content: makeClipSnippet(ep2, 750, 'wn_4444444444444444.webp') };

  const link1 = extractLinksFromMarkdown(parseObsidianMarkdownDocument(buildNoteMarkdownDocument(note1)).body)[0].url;
  const link2 = extractLinksFromMarkdown(parseObsidianMarkdownDocument(buildNoteMarkdownDocument(note2)).body)[0].url;
  assert.equal(link1, 'https://course.example.com/lesson/1#wn-t=750');
  assert.equal(link2, 'https://course.example.com/lesson/2#wn-t=750');
  assert.equal(normUrl(link1), note1.url);
  assert.equal(normUrl(link2), note2.url);
  assert.notEqual(normUrl(link1), normUrl(link2));

  const land1 = await runLandingAutoSeek(link1);
  const land2 = await runLandingAutoSeek(link2);
  assert.equal(land1.jumped, true);
  assert.equal(land1.currentTime, 750);
  assert.equal(land2.jumped, true);
  assert.equal(land2.currentTime, 750);
});

test('BUG-030 V4: hash-route SPA course (MOOC) preserves episode IDs, syncs distinctly, isolates page notes, and auto-seeks to 750', async () => {
  const ep1 = 'https://mooc.example.com/learn/PKU-123#/learn/content?type=detail&id=1001';
  const ep2 = 'https://mooc.example.com/learn/PKU-123#/learn/content?type=detail&id=1002';
  const note1 = { id: '4001', scope: 'page', title: 'mooc.example.com', url: normUrl(ep1), tags: [], content: makeClipSnippet(ep1, 750, 'wn_5555555555555555.webp') };
  const note2 = { id: '4002', scope: 'page', title: 'mooc.example.com', url: normUrl(ep2), tags: [], content: makeClipSnippet(ep2, 750, 'wn_6666666666666666.webp') };

  const link1 = extractLinksFromMarkdown(parseObsidianMarkdownDocument(buildNoteMarkdownDocument(note1)).body)[0].url;
  const link2 = extractLinksFromMarkdown(parseObsidianMarkdownDocument(buildNoteMarkdownDocument(note2)).body)[0].url;
  assert.equal(link1, 'https://mooc.example.com/learn/PKU-123?wn-t=750#/learn/content?type=detail&id=1001');
  assert.equal(link2, 'https://mooc.example.com/learn/PKU-123?wn-t=750#/learn/content?type=detail&id=1002');
  assert.notEqual(link1, link2);
  assert.equal(stripVideoTimeParam(link1), normUrl(ep1));
  assert.equal(stripVideoTimeParam(link2), normUrl(ep2));
  assert.equal(normUrl(link1), note1.url);
  assert.equal(normUrl(link2), note2.url);
  assert.notEqual(normUrl(link1), normUrl(link2));

  const land1 = await runLandingAutoSeek(link1, {}, link2);
  const land2 = await runLandingAutoSeek(link2, {}, link1);
  assert.equal(land1.jumped, true);
  assert.equal(land1.currentTime, 750);
  assert.equal(land1.sameOtherUrl, false);
  assert.equal(land2.jumped, true);
  assert.equal(land2.currentTime, 750);
  assert.equal(land2.sameOtherUrl, false);
});

test('BUG-030 V5: mount-editor allows native navigation for cross-episode .wn-img-ts and background SEEK_IFRAME_VIDEO returns ok:false with no video', async () => {
  // 1) Verify mount-editor mousedown handler logic for .wn-img-ts
  const src = fs.readFileSync(path.resolve('src/content/editor/mount-editor.js'), 'utf8');
  const startIdx = src.indexOf('// Handle timestamp click inside paired video screenshot items');
  const endIdx = src.indexOf('// Handle Atomic Image Block buttons & selection');
  assert.ok(startIdx > 0 && endIdx > startIdx, 'Expected timestamp mousedown block in mount-editor.js');
  const snippet = src.slice(startIdx, endIdx);

  const runMousedown = ({ button = 0, isImgTs = true, samePage = false }) => {
    let prevented = false;
    let stopped = false;
    let seekCalled = false;
    let fellThrough = false;
    const tsLink = { classList: { contains: (c) => isImgTs && c === 'wn-img-ts' } };
    const e = {
      button,
      target: { closest: (sel) => (sel === 'a.wn-link.wn-ts-link' ? tsLink : null) },
      preventDefault() { prevented = true; },
      stopPropagation() { stopped = true; },
    };
    const handleTimestampLinkClick = () => { seekCalled = true; return samePage; };
    const fn = new Function('e', 'handleTimestampLinkClick', `${snippet}\nreturn true;`);
    fellThrough = Boolean(fn(e, handleTimestampLinkClick));
    return { prevented, stopped, seekCalled, fellThrough };
  };

  const samePageLeft = runMousedown({ button: 0, isImgTs: true, samePage: true });
  assert.deepEqual(samePageLeft, { prevented: true, stopped: true, seekCalled: true, fellThrough: false });

  const crossEpLeft = runMousedown({ button: 0, isImgTs: true, samePage: false });
  assert.deepEqual(crossEpLeft, { prevented: false, stopped: true, seekCalled: true, fellThrough: false });

  const rightClick = runMousedown({ button: 2, isImgTs: true, samePage: true });
  assert.deepEqual(rightClick, { prevented: false, stopped: true, seekCalled: false, fellThrough: false });

  // 2) Verify background.js SEEK_IFRAME_VIDEO returns ok:false when iframe has no video
  const bgSrc = fs.readFileSync(path.resolve('background.js'), 'utf8');
  let msgHandler = null;
  const chromeMock = {
    runtime: {
      onInstalled: { addListener() {} },
      onStartup: { addListener() {} },
      onMessage: { addListener(fn) { msgHandler = fn; } },
    },
    contextMenus: { removeAll: (cb) => cb?.(), create() {}, onClicked: { addListener() {} } },
    commands: { onCommand: { addListener() {} } },
    action: { onClicked: { addListener() {} } },
    tabs: {
      onActivated: { addListener() {} },
      onUpdated: { addListener() {} },
      onReplaced: { addListener() {} },
      onRemoved: { addListener() {} },
      captureVisibleTab: (_w, _o, cb) => cb(''),
    },
    storage: { local: { get: async () => ({}), set: async () => {}, remove: async () => {} }, onChanged: { addListener() {} } },
    scripting: {
      executeScript: async ({ func, args }) => [{ result: func(...args) }],
    },
  };
  const sandbox = {
    importScripts() {},
    chrome: chromeMock,
    WNCore: {
      normUrl,
      isRestrictedUrl: () => false,
      getContextMenuSpecs: () => [],
      resolveLocale: () => 'zh-CN',
      t: (_l, k) => k,
    },
    document: { querySelectorAll: () => [] },
    window: { top: {} },
    location: { href: 'https://player.example.com/empty' },
    getComputedStyle: () => ({ display: 'block', visibility: 'visible', opacity: '1' }),
    URL,
    Promise,
    console: { log() {}, warn() {}, error() {} },
    setTimeout,
    clearTimeout,
  };
  vm.createContext(sandbox);
  vm.runInContext(bgSrc, sandbox);
  assert.equal(typeof msgHandler, 'function');

  const res = await new Promise((resolve) => {
    msgHandler({ action: 'SEEK_IFRAME_VIDEO', frameId: 5, seconds: 750 }, { tab: { id: 1 } }, resolve);
  });
  assert.equal(res.ok, false);
});
