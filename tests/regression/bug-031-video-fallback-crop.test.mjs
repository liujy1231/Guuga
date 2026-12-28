import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import esbuild from 'esbuild';
import { normUrl } from '../../src/shared/url-rules.mjs';

let videoModPromise = null;
let screenshotModPromise = null;

async function bundleAndImport(entryRel) {
  const result = await esbuild.build({
    entryPoints: [path.resolve(entryRel)],
    bundle: true,
    format: 'esm',
    platform: 'neutral',
    target: ['node20'],
    write: false,
  });
  const b64 = Buffer.from(result.outputFiles[0].text, 'utf8').toString('base64');
  return import(`data:text/javascript;base64,${b64}`);
}

const loadVideoMod = () => (videoModPromise ??= bundleAndImport('src/content/video.js'));
const loadScreenshotMod = () => (screenshotModPromise ??= bundleAndImport('src/content/screenshot-overlay.js'));

function loadBackgroundHarness({ bitmapWidth = 1920, bitmapHeight = 980, throwOnOffscreen = false, blobSize = 120000 } = {}) {
  const bgSrc = fs.readFileSync(path.resolve('background.js'), 'utf8');
  let msgHandler = null;
  const captureCalls = [];
  const drawCalls = [];
  const createdCanvases = [];

  class MockBlob {
    constructor(parts, opts = {}) {
      this.parts = parts;
      this.type = opts.type || '';
      const first = parts?.[0];
      this.size = first?.byteLength ?? first?.length ?? 0;
    }
    async arrayBuffer() {
      const buf = new Uint8Array(blobSize);
      for (let i = 0; i < buf.length; i++) buf[i] = i & 0xff;
      return buf.buffer;
    }
  }

  class MockOffscreenCanvas {
    constructor(w, h) {
      if (throwOnOffscreen) throw new Error('OffscreenCanvas unavailable');
      this.width = w;
      this.height = h;
      createdCanvases.push({ w, h });
    }
    getContext() {
      return {
        drawImage: (...args) => drawCalls.push(args),
      };
    }
    async convertToBlob({ type }) {
      return new MockBlob([new Uint8Array(blobSize)], { type });
    }
  }

  const chromeMock = {
    runtime: {
      onInstalled: { addListener() {} },
      onStartup: { addListener() {} },
      onMessage: { addListener(fn) { msgHandler = fn; } },
    },
    contextMenus: { removeAll: (cb) => cb?.(), create() {}, onClicked: { addListener() {} } },
    commands: { onCommand: { addListener() {} } },
    action: { onClicked: { addListener() {} }, setPopup: async () => {}, setBadgeText: async () => {} },
    tabs: {
      onActivated: { addListener() {} },
      onUpdated: { addListener() {} },
      onReplaced: { addListener() {} },
      onRemoved: { addListener() {} },
      captureVisibleTab: (windowId, opts, cb) => {
        captureCalls.push({ windowId, opts });
        cb('data:image/png;base64,iVBORw0KGgo=');
      },
    },
    storage: {
      local: { get: async () => ({}), set: async () => {}, remove: async () => {} },
      onChanged: { addListener() {} },
    },
    scripting: { executeScript: async () => [] },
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
    Blob: MockBlob,
    OffscreenCanvas: MockOffscreenCanvas,
    createImageBitmap: async () => ({
      width: bitmapWidth,
      height: bitmapHeight,
      closed: false,
      close() { this.closed = true; },
    }),
    atob: (s) => Buffer.from(s, 'base64').toString('binary'),
    btoa: (s) => Buffer.from(s, 'binary').toString('base64'),
    Uint8Array,
    URL,
    Promise,
    console: { log() {}, warn() {}, error() {} },
    setTimeout,
    clearTimeout,
  };
  vm.createContext(sandbox);
  vm.runInContext(bgSrc, sandbox);
  return { bgSrc, sandbox, msgHandler, captureCalls, drawCalls, createdCanvases };
}

test('BUG-031 V1: background.js uses safe base64 chunking, calibrates zoom/bounds, passes windowId, and reports cropped status', async () => {
  const h = loadBackgroundHarness({ bitmapWidth: 1920, bitmapHeight: 980, blobSize: 120000 });
  const chunkM = h.bgSrc.match(/const\s+chunkSize\s*=\s*(\d+)/);
  assert.ok(chunkM, 'Expected chunkSize constant in arrayBufferToBase64');
  assert.ok(Number(chunkM[1]) <= 16384, `chunkSize must be <= 16384 to avoid SW stack overflow, got ${chunkM[1]}`);

  // Verify encoding >100KB buffer matches Node Buffer base64
  const big = new Uint8Array(120000);
  for (let i = 0; i < big.length; i++) big[i] = (i * 31) & 0xff;
  assert.equal(h.sandbox.arrayBufferToBase64(big.buffer), Buffer.from(big).toString('base64'));

  // Zoomed capture (1920x980 bitmap for 1536x784 viewport => sx=1.25, sy=1.25) with right/bottom overflow
  const okRes = await new Promise((resolve) => {
    h.msgHandler(
      {
        action: 'CAPTURE_VISIBLE',
        crop: { x: 100, y: 100, w: 1500, h: 800, dpr: 1 },
        viewport: { w: 1536, h: 784 },
      },
      { tab: { id: 9, windowId: 42 } },
      resolve,
    );
  });
  assert.equal(h.captureCalls[0].windowId, 42, 'captureVisibleTab must use sender.tab.windowId');
  assert.equal(okRes.cropped, true);
  assert.ok(okRes.dataUrl.startsWith('data:image/png;base64,'));
  assert.deepEqual(h.createdCanvases[0], { w: 1795, h: 855 });
  assert.deepEqual(h.drawCalls[0].slice(1), [125, 125, 1795, 855, 0, 0, 1795, 855]);

  // Failure path must report cropped: false instead of silently pretending success
  const failH = loadBackgroundHarness({ throwOnOffscreen: true });
  const failRes = await new Promise((resolve) => {
    failH.msgHandler(
      {
        action: 'CAPTURE_VISIBLE',
        crop: { x: 10, y: 10, w: 200, h: 150, dpr: 1 },
        viewport: { w: 1000, h: 600 },
      },
      { tab: { id: 9, windowId: 7 } },
      resolve,
    );
  });
  assert.equal(failRes.cropped, false);
  assert.equal(typeof failRes.cropError, 'string');
  assert.ok(failRes.cropError.length > 0);
});

function createVideoFallbackHarness({ cropped = false, imgShouldFail = false } = {}) {
  const sentMessages = [];
  const drawCalls = [];
  const toasts = [];
  const noteObj = { id: 'n1', title: 'Course', content: '' };
  const video = {
    nodeType: 1,
    tagName: 'VIDEO',
    id: 'mooc-vid',
    classList: [],
    isConnected: true,
    videoWidth: 640,
    videoHeight: 360,
    currentTime: 39,
    duration: 64,
    paused: false,
    readyState: 4,
    getBoundingClientRect: () => ({ left: 40, top: 100, width: 640, height: 360, right: 680, bottom: 460 }),
    pause() { this.paused = true; },
    play() { this.paused = false; return Promise.resolve(); },
    querySelectorAll: () => [],
  };
  const prev = {
    document: globalThis.document,
    window: globalThis.window,
    location: globalThis.location,
    getComputedStyle: globalThis.getComputedStyle,
    chrome: globalThis.chrome,
    Image: globalThis.Image,
    requestAnimationFrame: globalThis.requestAnimationFrame,
  };
  globalThis.window = { innerWidth: 1536, innerHeight: 784, devicePixelRatio: 1.25 };
  globalThis.location = new URL('https://www.icourse163.org/course/USTB-299003');
  globalThis.getComputedStyle = () => ({ display: 'block', visibility: 'visible', opacity: '1' });
  globalThis.requestAnimationFrame = (cb) => { cb(); return 1; };
  globalThis.Image = class MockImage {
    set src(_v) {
      queueMicrotask(() => {
        if (imgShouldFail) this.onerror?.(new Error('decode failed'));
        else {
          this.naturalWidth = 1920;
          this.naturalHeight = 980;
          this.onload?.();
        }
      });
    }
  };
  globalThis.document = {
    fullscreenElement: null,
    querySelectorAll: (sel) => (sel === 'video' ? [video] : []),
    querySelector: () => null,
    createElement: (tag) => {
      if (String(tag).toLowerCase() === 'canvas') {
        const c = { width: 0, height: 0 };
        c.getContext = () => ({
          drawImage: (...args) => {
            if (args[0] === video) throw new Error('SecurityError: tainted canvas');
            drawCalls.push({ args, cw: c.width, ch: c.height });
          },
        });
        c.toDataURL = (mime) => `data:${mime};base64,DOMCROPPED`;
        return c;
      }
      return {};
    },
  };
  globalThis.chrome = {
    runtime: {
      sendMessage: async (msg) => {
        sentMessages.push(msg);
        if (msg.action === 'PROBE_IFRAME_VIDEOS') return { frames: [] };
        if (msg.action === 'CAPTURE_VISIBLE') {
          return { dataUrl: 'data:image/png;base64,FULLTAB', cropped };
        }
        return {};
      },
    },
    storage: { local: { set: async () => {} } },
  };
  return {
    sentMessages,
    drawCalls,
    toasts,
    noteObj,
    restore() { Object.assign(globalThis, prev); },
  };
}

test('BUG-031 V2: video.js crops via DOM canvas when SW returns cropped:false and passes viewport', async () => {
  const { createVideoModule } = await loadVideoMod();
  const h = createVideoFallbackHarness({ cropped: false, imgShouldFail: false });
  try {
    const mod = createVideoModule({
      state: { shadow: null, lockedVideoState: null, videoSourcePrefs: {}, urlExclusionOverridden: false, pageNotesHidden: false },
      applyPageNotesVisibility: () => {},
      compressImageBlob: async () => 'data:image/jpeg;base64,FULLTAB_COMPRESSED',
      getOrActivateTargetNote: () => h.noteObj,
      saveNote: () => {},
      showToast: (m) => h.toasts.push(m),
      updateBadge: () => {},
      updateSidebarList: () => {},
    });
    await mod.triggerVideoScreenshot();
    const cap = h.sentMessages.find((m) => m.action === 'CAPTURE_VISIBLE');
    assert.ok(cap, 'Expected CAPTURE_VISIBLE fallback call');
    assert.deepEqual(cap.viewport, { w: 1536, h: 784 });
    assert.equal(h.drawCalls.length, 1, 'Must crop in DOM canvas when SW reports cropped:false');
    // 1920/1536 = 1.25, 980/784 = 1.25 => rect (40,100,640,360) -> (50,125,800,450)
    assert.deepEqual(h.drawCalls[0].args.slice(1), [50, 125, 800, 450, 0, 0, 800, 450]);
    assert.ok(h.noteObj.content.includes('data:image/jpeg;base64,DOMCROPPED'));
    assert.equal(h.noteObj.content.includes('FULLTAB'), false);
  } finally {
    h.restore();
  }
});

test('BUG-031 V3: video.js refuses to insert uncropped full-page screenshot when both SW and DOM crops fail', async () => {
  const { createVideoModule } = await loadVideoMod();
  const h = createVideoFallbackHarness({ cropped: false, imgShouldFail: true });
  try {
    const mod = createVideoModule({
      state: { shadow: null, lockedVideoState: null, videoSourcePrefs: {}, urlExclusionOverridden: false, pageNotesHidden: false },
      applyPageNotesVisibility: () => {},
      compressImageBlob: async () => 'data:image/jpeg;base64,FULLTAB_COMPRESSED',
      getOrActivateTargetNote: () => h.noteObj,
      saveNote: () => {},
      showToast: (m) => h.toasts.push(m),
      updateBadge: () => {},
      updateSidebarList: () => {},
    });
    await mod.triggerVideoScreenshot();
    assert.equal(h.noteObj.content, '', 'Uncropped full-page screenshot must NOT be saved as video frame');
    assert.ok(h.toasts.some((m) => m.includes('失败')));
  } finally {
    h.restore();
  }
});

test('BUG-031 V4: cropCapturedDataUrl handles 1x, zoomed viewport calibration, maxWidth downscale, clamping, and invalid sizes', async () => {
  const { cropCapturedDataUrl } = await loadScreenshotMod();
  assert.equal(typeof cropCapturedDataUrl, 'function');

  const drawCalls = [];
  const prev = { Image: globalThis.Image, document: globalThis.document };
  globalThis.Image = class MockImage {
    set src(_v) {
      queueMicrotask(() => {
        this.naturalWidth = 1920;
        this.naturalHeight = 980;
        this.onload?.();
      });
    }
  };
  globalThis.document = {
    createElement: () => {
      const c = { width: 0, height: 0 };
      c.getContext = () => ({ drawImage: (...args) => drawCalls.push(args) });
      c.toDataURL = (mime, q) => `data:${mime};q=${q};w=${c.width};h=${c.height}`;
      return c;
    },
  };
  try {
    // Zoomed viewport with maxWidth downscale and right/bottom clamp
    const res1 = await cropCapturedDataUrl(
      'data:image/png;base64,X',
      { x: 100, y: 100, w: 1500, h: 800, dpr: 1 },
      { w: 1536, h: 784 },
      { maxWidth: 1200, mime: 'image/jpeg', quality: 0.85 },
    );
    assert.equal(res1, 'data:image/jpeg;q=0.85;w=1200;h=572');
    assert.deepEqual(drawCalls[0].slice(1), [125, 125, 1795, 855, 0, 0, 1200, 572]);

    // 1x without viewport uses crop.dpr
    const res2 = await cropCapturedDataUrl(
      'data:image/png;base64,X',
      { x: 10, y: 20, w: 100, h: 50, dpr: 2 },
      null,
      { mime: 'image/png' },
    );
    assert.equal(res2, 'data:image/png;q=undefined;w=200;h=100');

    // Fully out-of-bounds crop returns null
    const res3 = await cropCapturedDataUrl(
      'data:image/png;base64,X',
      { x: 5000, y: 5000, w: 100, h: 100, dpr: 1 },
      { w: 1920, h: 980 },
    );
    assert.equal(res3, null);
  } finally {
    Object.assign(globalThis, prev);
  }
});

test('BUG-031 V5: screenshot-overlay.js passes viewport and falls back to cropCapturedDataUrl when cropped:false', () => {
  const src = fs.readFileSync(path.resolve('src/content/screenshot-overlay.js'), 'utf8');
  assert.match(src, /export\s+(?:async\s+)?function\s+cropCapturedDataUrl\b/);
  assert.match(src, /computeVisualViewportCrop\s*\(/);
  assert.match(src, /msg\.viewport\s*=\s*geo\.viewport\b/);
  assert.match(src, /res\.cropped\s*===\s*false/);
  assert.match(src, /cropCapturedDataUrl\s*\(/);
});

function makeShadowChild({ tagName = 'DIV', id = '', rect, visibility = '', display = 'block', children = [] } = {}) {
  return {
    nodeType: 1,
    tagName,
    id,
    style: { visibility, display },
    _computedStyle: { display, visibility: visibility || 'visible', opacity: '1' },
    getBoundingClientRect: () => rect,
    querySelectorAll: (sel) => {
      if (!children.length) return [];
      const tags = sel.split(',').map((s) => s.trim().toLowerCase());
      return children.filter((c) => tags.includes(String(c.tagName || '').toLowerCase()));
    },
  };
}

test('BUG-031 V6: hideOverlappingShadowElements hides only overlapping visible elements (including 16px pad and drawing shapes)', async () => {
  const { hideOverlappingShadowElements } = await loadScreenshotMod();
  assert.equal(typeof hideOverlappingShadowElements, 'function');

  const prevCs = globalThis.getComputedStyle;
  globalThis.getComputedStyle = (el) => el._computedStyle || { display: 'block', visibility: 'visible', opacity: '1' };
  try {
    const crop = { x: 40, y: 100, w: 640, h: 360 }; // right=680, bottom=460; padded=[24,84,696,476]
    const styleEl = makeShadowChild({ tagName: 'STYLE', rect: { left: 0, top: 0, width: 1200, height: 800, right: 1200, bottom: 800 } });
    const hiddenNote = makeShadowChild({ id: 'hidden', visibility: 'hidden', rect: { left: 100, top: 120, width: 200, height: 150, right: 300, bottom: 270 } });
    const sideNote = makeShadowChild({ id: 'side', visibility: 'visible', rect: { left: 720, top: 100, width: 320, height: 260, right: 1040, bottom: 360 } });
    const padNote = makeShadowChild({ id: 'pad-overlap', visibility: '', rect: { left: 690, top: 120, width: 200, height: 150, right: 890, bottom: 270 } });
    const emptySvg = makeShadowChild({ tagName: 'SVG', id: 'webnote-drawing-board', rect: { left: 0, top: 0, width: 1200, height: 800, right: 1200, bottom: 800 }, children: [] });

    const shadow = { children: [styleEl, hiddenNote, sideNote, padNote, emptySvg] };
    const guard = hideOverlappingShadowElements(shadow, crop);
    assert.equal(guard.count, 1, 'Only pad-overlap note should be hidden');
    assert.equal(padNote.style.visibility, 'hidden');
    assert.equal(sideNote.style.visibility, 'visible');
    assert.equal(styleEl.style.visibility, '');
    assert.equal(emptySvg.style.visibility, '');
    assert.equal(hiddenNote.style.visibility, 'hidden');

    guard.restore();
    assert.equal(padNote.style.visibility, '');
    guard.restore(); // idempotent
    assert.equal(padNote.style.visibility, '');

    // Drawing board with intersecting shape MUST be hidden and restored
    const hitPath = makeShadowChild({ tagName: 'PATH', rect: { left: 200, top: 200, width: 100, height: 50, right: 300, bottom: 250 } });
    const activeSvg = makeShadowChild({ tagName: 'SVG', id: 'webnote-drawing-board', rect: { left: 0, top: 0, width: 1200, height: 800, right: 1200, bottom: 800 }, children: [hitPath] });
    const guard2 = hideOverlappingShadowElements({ children: [sideNote, activeSvg] }, crop);
    assert.equal(guard2.count, 1);
    assert.equal(activeSvg.style.visibility, 'hidden');
    assert.equal(sideNote.style.visibility, 'visible');
    guard2.restore();
    assert.equal(activeSvg.style.visibility, '');
  } finally {
    globalThis.getComputedStyle = prevCs;
  }
});

test('BUG-031 V7: video.js fallback never hides non-overlapping notes and restores overlapping notes before compression', async () => {
  const { createVideoModule } = await loadVideoMod();
  const h = createVideoFallbackHarness({ cropped: true });
  try {
    const hostEl = { id: 'webnote-shadow-host', style: { visibility: 'visible' } };
    const sideNote = makeShadowChild({ id: 'note-side', visibility: 'visible', rect: { left: 750, top: 100, width: 320, height: 260, right: 1070, bottom: 360 } });
    const overlapNote = makeShadowChild({ id: 'note-overlap', visibility: 'visible', rect: { left: 100, top: 120, width: 200, height: 150, right: 300, bottom: 270 } });
    const fakeShadow = { children: [sideNote], querySelector: () => null };

    let hostVisDuringCapture = '';
    let sideVisDuringCapture = '';
    let overlapVisDuringCapture = '';
    let overlapVisDuringCompress = '';

    const origQuerySelector = globalThis.document.querySelector;
    globalThis.document.querySelector = (sel) => (sel === '#webnote-shadow-host' ? hostEl : origQuerySelector(sel));
    globalThis.fetch = async () => ({ blob: async () => new Blob([new Uint8Array(4)], { type: 'image/png' }) });
    globalThis.chrome.runtime.sendMessage = async (msg) => {
      h.sentMessages.push(msg);
      if (msg.action === 'PROBE_IFRAME_VIDEOS') return { frames: [] };
      if (msg.action === 'CAPTURE_VISIBLE') {
        hostVisDuringCapture = hostEl.style.visibility;
        sideVisDuringCapture = sideNote.style.visibility;
        overlapVisDuringCapture = overlapNote.style.visibility;
        return { dataUrl: 'data:image/png;base64,OKPNG', cropped: true };
      }
      return {};
    };

    const mod = createVideoModule({
      state: { shadow: fakeShadow, lockedVideoState: null, videoSourcePrefs: {}, urlExclusionOverridden: false, pageNotesHidden: false },
      applyPageNotesVisibility: () => {},
      compressImageBlob: async () => {
        overlapVisDuringCompress = overlapNote.style.visibility;
        return 'data:image/jpeg;base64,COMPRESSED';
      },
      getOrActivateTargetNote: () => h.noteObj,
      saveNote: () => {},
      showToast: (m) => h.toasts.push(m),
      updateBadge: () => {},
      updateSidebarList: () => {},
    });

    // Case 1: Only non-overlapping note -> zero flicker, host never hidden
    await mod.triggerVideoScreenshot();
    assert.equal(hostVisDuringCapture, 'visible', 'Shadow host must not be hidden when nothing overlaps video');
    assert.equal(sideVisDuringCapture, 'visible', 'Non-overlapping note must never flicker hidden');

    // Case 2: Overlapping note present -> only overlapping note hidden during capture, restored BEFORE compressImageBlob
    fakeShadow.children = [sideNote, overlapNote];
    await mod.triggerVideoScreenshot();
    assert.equal(hostVisDuringCapture, 'visible', 'Shadow host must remain visible');
    assert.equal(sideVisDuringCapture, 'visible', 'Non-overlapping note must stay visible');
    assert.equal(overlapVisDuringCapture, 'hidden', 'Overlapping note must be hidden during capture');
    assert.equal(overlapVisDuringCompress, 'visible', 'Overlapping note must be restored BEFORE compressImageBlob runs');
  } finally {
    delete globalThis.fetch;
    h.restore();
  }
});

test('BUG-031 V8: computeVisualViewportCrop handles default, pinch-zoom + pan, edge clipping, off-screen, and aligns with cropCapturedDataUrl', async () => {
  const { computeVisualViewportCrop, cropCapturedDataUrl } = await loadScreenshotMod();
  assert.equal(typeof computeVisualViewportCrop, 'function');

  // 1) No visualViewport -> identical to legacy layout coords
  const plain = computeVisualViewportCrop(
    { left: -100, top: 50, right: 500, bottom: 350 },
    { innerWidth: 1000, innerHeight: 600, devicePixelRatio: 100 },
  );
  assert.deepEqual(plain.crop, { x: 0, y: 50, w: 500, h: 300, dpr: 4 });
  assert.deepEqual(plain.viewport, { w: 1000, h: 600 });
  assert.deepEqual(plain.layoutRect, { x: 0, y: 50, w: 500, h: 300 });

  // 2) Pinch-zoomed & panned visualViewport (scale=1.5, offset=(100, 50))
  const zoomed = computeVisualViewportCrop(
    { left: 140, top: 150, right: 740, bottom: 450 },
    {
      innerWidth: 1536,
      innerHeight: 784,
      devicePixelRatio: 1.25,
      visualViewport: { scale: 1.5, offsetLeft: 100, offsetTop: 50, width: 1024, height: 784 / 1.5 },
    },
  );
  assert.deepEqual(zoomed.crop, { x: 40, y: 100, w: 600, h: 300, dpr: 1.875 });
  assert.equal(zoomed.viewport.w, 1024);
  assert.ok(Math.abs(zoomed.viewport.h - 784 / 1.5) < 1e-6);
  assert.deepEqual(zoomed.layoutRect, { x: 140, y: 150, w: 600, h: 300 });

  // 3) Partial clip & fully outside visual viewport
  const clipped = computeVisualViewportCrop(
    { left: 90, top: 40, right: 1200, bottom: 300 },
    { innerWidth: 1536, innerHeight: 784, devicePixelRatio: 1, visualViewport: { scale: 1.5, offsetLeft: 100, offsetTop: 50 } },
  );
  assert.deepEqual(clipped.crop, { x: 0, y: 0, w: 1024, h: 250, dpr: 1.5 });
  assert.deepEqual(clipped.layoutRect, { x: 100, y: 50, w: 1024, h: 250 });

  const outside = computeVisualViewportCrop(
    { left: 0, top: 0, right: 90, bottom: 200 },
    { innerWidth: 1536, innerHeight: 784, devicePixelRatio: 1, visualViewport: { scale: 1.5, offsetLeft: 100, offsetTop: 50 } },
  );
  assert.equal(outside, null);

  // 4) Feed zoomed crop+viewport into cropCapturedDataUrl (1920x980 physical capture => exact 1.875x source coords)
  const drawCalls = [];
  const prev = { Image: globalThis.Image, document: globalThis.document };
  globalThis.Image = class MockImage {
    set src(_v) { queueMicrotask(() => { this.naturalWidth = 1920; this.naturalHeight = 980; this.onload?.(); }); }
  };
  globalThis.document = {
    createElement: () => {
      const c = { width: 0, height: 0 };
      c.getContext = () => ({ drawImage: (...args) => drawCalls.push(args) });
      c.toDataURL = (mime) => `data:${mime};base64,ZOOMEDOK`;
      return c;
    },
  };
  try {
    const out = await cropCapturedDataUrl('data:image/png;base64,X', zoomed.crop, zoomed.viewport, { mime: 'image/jpeg' });
    assert.equal(out, 'data:image/jpeg;base64,ZOOMEDOK');
    assert.deepEqual(drawCalls[0].slice(1), [75, 188, 1125, 563, 0, 0, 1125, 563]);
  } finally {
    Object.assign(globalThis, prev);
  }
});

test('BUG-031 V9: video.js transforms visualViewport crop/viewport while matching overlapping notes in layout coordinates', async () => {
  const { createVideoModule } = await loadVideoMod();
  const h = createVideoFallbackHarness({ cropped: true });
  try {
    const vvVideo = {
      nodeType: 1,
      tagName: 'VIDEO',
      id: 'vv-vid',
      classList: [],
      isConnected: true,
      videoWidth: 1280,
      videoHeight: 720,
      currentTime: 39,
      duration: 64,
      paused: false,
      readyState: 4,
      getBoundingClientRect: () => ({ left: 140, top: 150, width: 600, height: 300, right: 740, bottom: 450 }),
      pause() { this.paused = true; },
      play() { this.paused = false; return Promise.resolve(); },
      querySelectorAll: () => [],
    };
    globalThis.window.visualViewport = { scale: 1.5, offsetLeft: 100, offsetTop: 50, width: 1024, height: 784 / 1.5 };
    globalThis.document.querySelectorAll = (sel) => (sel === 'video' ? [vvVideo] : []);
    globalThis.document.createElement = (tag) => {
      if (String(tag).toLowerCase() === 'canvas') {
        return { width: 0, height: 0, getContext: () => ({ drawImage: () => { throw new Error('SecurityError: tainted canvas'); } }) };
      }
      return {};
    };
    // Note sits inside video's layout rect (left=140..740), NOT inside shifted visual crop (x=40..640 -> left=200 overlaps both, use left=650 to distinguish!)
    const rightSideOverlapNote = makeShadowChild({ id: 'layout-hit', visibility: 'visible', rect: { left: 660, top: 200, width: 150, height: 120, right: 810, bottom: 320 } });
    const fakeShadow = { children: [rightSideOverlapNote], querySelector: () => null };
    let noteVisDuringCapture = '';
    globalThis.fetch = async () => ({ blob: async () => new Blob([new Uint8Array(4)], { type: 'image/png' }) });
    globalThis.chrome.runtime.sendMessage = async (msg) => {
      h.sentMessages.push(msg);
      if (msg.action === 'PROBE_IFRAME_VIDEOS') return { frames: [] };
      if (msg.action === 'CAPTURE_VISIBLE') {
        noteVisDuringCapture = rightSideOverlapNote.style.visibility;
        return { dataUrl: 'data:image/png;base64,OK', cropped: true };
      }
      return {};
    };

    const mod = createVideoModule({
      state: { shadow: fakeShadow, lockedVideoState: null, videoSourcePrefs: {}, urlExclusionOverridden: false, pageNotesHidden: false },
      applyPageNotesVisibility: () => {},
      compressImageBlob: async () => 'data:image/jpeg;base64,COMPRESSED',
      getOrActivateTargetNote: () => h.noteObj,
      saveNote: () => {},
      showToast: (m) => h.toasts.push(m),
      updateBadge: () => {},
      updateSidebarList: () => {},
    });

    await mod.triggerVideoScreenshot();
    const cap = h.sentMessages.find((m) => m.action === 'CAPTURE_VISIBLE');
    assert.ok(cap, 'Expected CAPTURE_VISIBLE call');
    assert.deepEqual(cap.crop, { x: 40, y: 100, w: 600, h: 300, dpr: 1.875 });
    assert.equal(cap.viewport.w, 1024);
    assert.ok(Math.abs(cap.viewport.h - 784 / 1.5) < 1e-6);
    assert.equal(noteVisDuringCapture, 'hidden', 'Overlap check must use layoutRect so layout-space note at left=660 is hidden');
    assert.equal(rightSideOverlapNote.style.visibility, 'visible', 'Note must be restored after capture');
  } finally {
    delete globalThis.fetch;
    h.restore();
  }
});
