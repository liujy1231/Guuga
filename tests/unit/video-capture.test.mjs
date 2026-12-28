import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import esbuild from 'esbuild';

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
      const mod = await import(`data:text/javascript;base64,${b64}`);
      return mod.createVideoModule;
    })();
  }
  return createVideoModulePromise;
}

class FakeStyle {
  constructor() {
    this.cssText = '';
    this.display = '';
    this.visibility = '';
    this.left = '';
    this.top = '';
    this.width = '';
    this.height = '';
  }
}

class FakeElement {
  constructor(tagName, opts = {}) {
    this.nodeType = 1;
    this.tagName = String(tagName).toUpperCase();
    this.id = opts.id || '';
    this.className = opts.className || '';
    this.classList = new Set((this.className || '').split(/\s+/).filter(Boolean));
    this.attributes = new Map(Object.entries(opts.attrs || {}));
    this.children = [];
    this.parentElement = null;
    this.shadowRoot = opts.shadowRoot || null;
    this.style = new FakeStyle();
    this._listeners = new Map();
    this._rect = opts.rect || { left: 100, top: 80, width: 640, height: 360, right: 740, bottom: 440 };
    this._computedStyle = opts.computedStyle || { display: 'block', visibility: 'visible', opacity: '1' };
    this.isConnected = opts.isConnected !== undefined ? opts.isConnected : true;
    this.innerHTML = '';
    this.textContent = '';

    // Media fields
    if (this.tagName === 'VIDEO') {
      this.videoWidth = opts.videoWidth ?? 1280;
      this.videoHeight = opts.videoHeight ?? 720;
      this.currentTime = opts.currentTime ?? 12.5;
      this.paused = opts.paused ?? false;
      this.readyState = opts.readyState ?? 4;
      this.pauseCalls = 0;
      this.playCalls = 0;
      this._playReturn = opts.playReturn;
    }
    if (this.tagName === 'IFRAME') {
      this.src = opts.src || (opts.attrs && opts.attrs.src) || '';
    }
  }
  getAttribute(name) {
    return this.attributes.has(name) ? this.attributes.get(name) : null;
  }
  setAttribute(name, val) {
    this.attributes.set(name, String(val));
  }
  appendChild(child) {
    child.parentElement = this;
    this.children.push(child);
    return child;
  }
  remove() {
    if (this.parentElement) {
      const idx = this.parentElement.children.indexOf(this);
      if (idx !== -1) this.parentElement.children.splice(idx, 1);
      this.parentElement = null;
    }
    this.isConnected = false;
  }
  getBoundingClientRect() {
    const r = this._rect;
    return {
      left: r.left,
      top: r.top,
      width: r.width,
      height: r.height,
      right: r.right ?? (r.left + r.width),
      bottom: r.bottom ?? (r.top + r.height),
    };
  }
  querySelectorAll(selector) {
    const out = [];
    const walk = (node) => {
      for (const ch of node.children || []) {
        if (selector === '*' || ch.tagName.toLowerCase() === selector.toLowerCase() || (selector.startsWith('.') && ch.className.split(/\s+/).includes(selector.slice(1)))) {
          out.push(ch);
        }
        walk(ch);
      }
    };
    walk(this);
    return out;
  }
  querySelector(selector) {
    if (selector === '.wn-vid-picker-cancel') {
      if (!this._cancelBtn) {
        this._cancelBtn = new FakeElement('button', { className: 'wn-vid-picker-cancel' });
        this.appendChild(this._cancelBtn);
      }
      return this._cancelBtn;
    }
    return this.querySelectorAll(selector)[0] || null;
  }
  attachShadow() {
    const sr = new FakeElement('#shadow-root');
    this.shadowRoot = sr;
    return sr;
  }
  addEventListener(type, fn) {
    if (!this._listeners.has(type)) this._listeners.set(type, []);
    this._listeners.get(type).push(fn);
  }
  removeEventListener(type, fn) {
    const arr = this._listeners.get(type);
    if (!arr) return;
    const idx = arr.indexOf(fn);
    if (idx !== -1) arr.splice(idx, 1);
  }
  dispatch(type, event = {}) {
    const ev = {
      target: this,
      preventDefault() { this.defaultPrevented = true; },
      stopPropagation() { this.stopped = true; },
      ...event,
    };
    for (const fn of [...(this._listeners.get(type) || [])]) {
      fn(ev);
    }
    return ev;
  }
  contains(target) {
    let cur = target;
    while (cur) {
      if (cur === this) return true;
      cur = cur.parentElement;
    }
    return false;
  }
  pause() {
    this.pauseCalls++;
    this.paused = true;
  }
  play() {
    this.playCalls++;
    if (this._playReturn === 'undefined') return undefined;
    if (this._playReturn === 'reject') return Promise.reject(new Error('Autoplay blocked'));
    this.paused = false;
    return Promise.resolve();
  }
}

function createHarness(opts = {}) {
  const docListeners = new Map();
  const winListeners = new Map();
  let nextRafId = 1;
  const rafQueue = new Map();
  const rafTimers = new Set();
  const sentMessages = [];
  const toasts = [];
  const savedNotes = [];
  const storageSets = [];
  const canvasDrawCalls = [];

  const rootBody = new FakeElement('body');
  const shadow = new FakeElement('#shadow-root');
  const noteObj = { id: 'n1', title: 'Test Note', content: '' };

  const prevGlobals = {
    document: globalThis.document,
    window: globalThis.window,
    location: globalThis.location,
    getComputedStyle: globalThis.getComputedStyle,
    chrome: globalThis.chrome,
    requestAnimationFrame: globalThis.requestAnimationFrame,
    cancelAnimationFrame: globalThis.cancelAnimationFrame,
  };

  const docObj = {
    fullscreenElement: opts.fullscreenElement || null,
    contains: (el) => {
      // Real DOM: document.contains returns false for nodes inside a ShadowRoot
      let cur = el;
      while (cur) {
        if (cur === rootBody) return true;
        if (cur.tagName === '#SHADOW-ROOT') return false;
        cur = cur.parentElement;
      }
      return false;
    },
    querySelectorAll: (sel) => rootBody.querySelectorAll(sel),
    querySelector: (sel) => {
      if (sel === '#webnote-shadow-host') return opts.shadowHost || null;
      return rootBody.querySelector(sel);
    },
    createElement: (tag) => {
      const el = new FakeElement(tag);
      if (String(tag).toLowerCase() === 'canvas') {
        el.getContext = () => {
          if (opts.nullCanvasCtx) return null;
          return {
            drawImage: (...args) => {
              canvasDrawCalls.push(args);
              if (opts.taintedCanvas) throw new Error('SecurityError: tainted canvas');
            },
          };
        };
        el.toDataURL = () => 'data:image/jpeg;base64,CANVASFRAME';
      }
      return el;
    },
    addEventListener: (type, fn, capture) => {
      if (!docListeners.has(type)) docListeners.set(type, []);
      docListeners.get(type).push({ fn, capture });
    },
    removeEventListener: (type, fn) => {
      const arr = docListeners.get(type);
      if (!arr) return;
      const idx = arr.findIndex((x) => x.fn === fn);
      if (idx !== -1) arr.splice(idx, 1);
    },
    dispatch: (type, ev) => {
      for (const entry of [...(docListeners.get(type) || [])]) {
        entry.fn(ev);
      }
    },
  };

  const winObj = {
    innerWidth: opts.innerWidth ?? 1280,
    innerHeight: opts.innerHeight ?? 720,
    devicePixelRatio: opts.devicePixelRatio ?? 1,
    addEventListener: (type, fn) => {
      if (!winListeners.has(type)) winListeners.set(type, []);
      winListeners.get(type).push(fn);
    },
    removeEventListener: (type, fn) => {
      const arr = winListeners.get(type);
      if (!arr) return;
      const idx = arr.indexOf(fn);
      if (idx !== -1) arr.splice(idx, 1);
    },
    dispatch: (type, ev = {}) => {
      for (const fn of [...(winListeners.get(type) || [])]) {
        fn(ev);
      }
    },
  };

  const locObj = new URL(opts.href || 'https://example.com/watch?v=1');

  globalThis.document = docObj;
  globalThis.window = winObj;
  globalThis.location = locObj;
  globalThis.getComputedStyle = (el) => el._computedStyle || { display: 'block', visibility: 'visible', opacity: '1' };
  globalThis.chrome = {
    runtime: {
      sendMessage: async (msg) => {
        sentMessages.push(msg);
        if (opts.onMessage) return opts.onMessage(msg);
        if (msg.action === 'PROBE_IFRAME_VIDEOS') return { frames: [] };
        if (msg.action === 'CAPTURE_VISIBLE') return { dataUrl: 'data:image/png;base64,FALLBACK' };
        if (msg.action === 'SEEK_IFRAME_VIDEO') return { ok: true };
        return {};
      },
    },
    storage: {
      local: {
        set: async (patch) => { storageSets.push(patch); },
      },
    },
  };
  globalThis.requestAnimationFrame = (cb) => {
    const id = nextRafId++;
    rafQueue.set(id, cb);
    if (!opts.manualRaf) {
      const t = setTimeout(() => {
        rafTimers.delete(t);
        if (rafQueue.has(id)) {
          rafQueue.delete(id);
          cb();
        }
      }, 0);
      rafTimers.add(t);
    }
    return id;
  };
  globalThis.cancelAnimationFrame = (id) => {
    rafQueue.delete(id);
  };

  const st = {
    shadow,
    lockedVideoState: opts.lockedVideoState || null,
    videoSourcePrefs: opts.videoSourcePrefs !== undefined ? opts.videoSourcePrefs : {},
    urlExclusionOverridden: false,
    pageNotesHidden: false,
  };

  const modPromise = loadCreateVideoModule().then((createVideoModule) =>
    createVideoModule({
      state: st,
      applyPageNotesVisibility: () => {},
      compressImageBlob: async () => 'data:image/jpeg;base64,COMPRESSED',
      getOrActivateTargetNote: () => noteObj,
      saveNote: (n) => savedNotes.push(n),
      showToast: (msg) => toasts.push(msg),
      updateBadge: () => {},
      updateSidebarList: () => {},
    })
  );

  return {
    modPromise,
    st,
    noteObj,
    body: rootBody,
    shadow,
    doc: docObj,
    win: winObj,
    sentMessages,
    toasts,
    savedNotes,
    storageSets,
    canvasDrawCalls,
    docListeners,
    winListeners,
    rafQueue,
    flushRaf() {
      const entries = [...rafQueue.entries()];
      rafQueue.clear();
      for (const [, cb] of entries) cb();
    },
    restore() {
      for (const t of rafTimers) clearTimeout(t);
      rafTimers.clear();
      rafQueue.clear();
      globalThis.document = prevGlobals.document;
      globalThis.window = prevGlobals.window;
      globalThis.location = prevGlobals.location;
      globalThis.getComputedStyle = prevGlobals.getComputedStyle;
      globalThis.chrome = prevGlobals.chrome;
      globalThis.requestAnimationFrame = prevGlobals.requestAnimationFrame;
      globalThis.cancelAnimationFrame = prevGlobals.cancelAnimationFrame;
    },
  };
}

test('isSameVideoPageUrl rejects whitespace href and normalizes query param order & time params', async () => {
  const h = createHarness({ href: 'https://example.com/watch?a=1&b=2&t=30' });
  try {
    const mod = await h.modPromise;
    assert.equal(mod.isSameVideoPageUrl(''), false);
    assert.equal(mod.isSameVideoPageUrl('   '), false);
    assert.equal(mod.isSameVideoPageUrl('https://example.com/watch?b=2&a=1&t=95s'), true);
    assert.equal(mod.isSameVideoPageUrl('https://example.com/watch?a=1&b=2#wn-t=12'), true);
    assert.equal(mod.isSameVideoPageUrl('https://example.com/watch?a=1&b=99'), false);
  } finally {
    h.restore();
  }
});

test('handleTimestampLinkClick rejects empty, whitespace, negative, NaN, and Infinity data-ts-sec', async () => {
  const h = createHarness({ href: 'https://example.com/watch?v=1' });
  try {
    const mod = await h.modPromise;
    const v = new FakeElement('video', { currentTime: 50, paused: true });
    h.body.appendChild(v);

    for (const bad of ['', '   ', '-5', 'abc', 'Infinity', '-Infinity']) {
      const a = new FakeElement('a', {
        attrs: { href: 'https://example.com/watch?v=1&t=10', 'data-ts-sec': bad },
      });
      assert.equal(mod.handleTimestampLinkClick(a), false, `Expected false for data-ts-sec=${JSON.stringify(bad)}`);
      assert.equal(v.currentTime, 50);
    }

    const okLink = new FakeElement('a', {
      attrs: { href: 'https://example.com/watch?v=1&t=125', 'data-ts-sec': '125' },
    });
    assert.equal(mod.handleTimestampLinkClick(okLink), true);
    await new Promise((r) => setTimeout(r, 10));
    assert.equal(v.currentTime, 125);
  } finally {
    h.restore();
  }
});

test('seekLockedOrBestVideo ignores detached/hidden locked video and re-discovers active video', async () => {
  const h = createHarness();
  try {
    const mod = await h.modPromise;
    const detached = new FakeElement('video', { isConnected: false, currentTime: 0, paused: true });
    const hidden = new FakeElement('video', {
      isConnected: true,
      currentTime: 0,
      paused: true,
      computedStyle: { display: 'none', visibility: 'hidden', opacity: '0' },
    });
    const active = new FakeElement('video', {
      isConnected: true,
      currentTime: 10,
      paused: true,
      playReturn: 'undefined',
    });
    h.body.appendChild(active);

    // Variant 1: detached locked video
    h.st.lockedVideoState = { kind: 'video', el: detached };
    assert.equal(await mod.seekLockedOrBestVideo(42), true);
    assert.equal(detached.currentTime, 0, 'Detached video must not be seeked');
    assert.equal(active.currentTime, 42, 'Active video must be re-discovered and seeked');
    assert.equal(h.st.lockedVideoState.el, active);

    // Variant 2: hidden locked video (SPA display:none)
    h.body.appendChild(hidden);
    h.st.lockedVideoState = { kind: 'video', el: hidden };
    assert.equal(await mod.seekLockedOrBestVideo(77), true);
    assert.equal(hidden.currentTime, 0, 'Hidden video must not be seeked');
    assert.equal(active.currentTime, 77);

    // Variant 3: Infinity / negative seconds clamp to 0
    assert.equal(await mod.seekLockedOrBestVideo(Infinity), true);
    assert.equal(active.currentTime, 0);
    assert.equal(await mod.seekLockedOrBestVideo(-12), true);
    assert.equal(active.currentTime, 0);
  } finally {
    h.restore();
  }
});

test('seekLockedOrBestVideo clears stale detached iframe lock or throwing SEEK_IFRAME_VIDEO and falls through', async () => {
  const h = createHarness({
    onMessage: async (msg) => {
      if (msg.action === 'SEEK_IFRAME_VIDEO') throw new Error('No frame with id 99');
      if (msg.action === 'PROBE_IFRAME_VIDEOS') return { frames: [] };
      return {};
    },
  });
  try {
    const mod = await h.modPromise;
    const active = new FakeElement('video', { isConnected: true, currentTime: 5, paused: true });
    h.body.appendChild(active);

    // Variant 1: detached iframe element
    const deadIframe = new FakeElement('iframe', { isConnected: false });
    h.st.lockedVideoState = { kind: 'iframe', iframeEl: deadIframe, frameId: 99, frameUrl: 'https://player.example.com/old' };
    assert.equal(await mod.seekLockedOrBestVideo(33), true);
    assert.equal(active.currentTime, 33);
    assert.equal(h.st.lockedVideoState.el, active);
    assert.equal(h.sentMessages.filter((m) => m.action === 'SEEK_IFRAME_VIDEO').length, 0);

    // Variant 2: connected iframe whose SEEK_IFRAME_VIDEO rejects
    const liveIframe = new FakeElement('iframe', { isConnected: true });
    h.body.appendChild(liveIframe);
    h.st.lockedVideoState = { kind: 'iframe', iframeEl: liveIframe, frameId: 99, frameUrl: 'https://player.example.com/live' };
    assert.equal(await mod.seekLockedOrBestVideo(55), true);
    assert.equal(active.currentTime, 55);
    assert.equal(h.st.lockedVideoState.el, active);
  } finally {
    h.restore();
  }
});

test('captureLocalVideoCanvas skips readyState < 2 blank frame and falls back to clipped visible capture', async () => {
  const h = createHarness({
    innerWidth: 1000,
    innerHeight: 600,
    devicePixelRatio: 100, // extreme DPR should be clamped to 4
  });
  try {
    const mod = await h.modPromise;
    // Video has metadata dimensions but readyState === 1 (no decoded frame yet), partially off left edge
    const v = new FakeElement('video', {
      readyState: 1,
      videoWidth: 1280,
      videoHeight: 720,
      currentTime: Infinity,
      rect: { left: -100, top: 50, width: 600, height: 300, right: 500, bottom: 350 },
    });
    h.body.appendChild(v);

    await mod.triggerVideoScreenshot();
    assert.equal(h.canvasDrawCalls.length, 0, 'Must not draw canvas when readyState < 2');
    const cap = h.sentMessages.find((m) => m.action === 'CAPTURE_VISIBLE');
    assert.ok(cap, 'Should fall back to CAPTURE_VISIBLE');
    assert.deepEqual(cap.crop, { x: 0, y: 50, w: 500, h: 300, dpr: 4 });
    assert.ok(h.noteObj.content.includes('[00:00]'), `Infinity currentTime must sanitize to 00:00, got: ${h.noteObj.content}`);
  } finally {
    h.restore();
  }
});

test('captureVisibleRegionFallback returns null instead of fake 10x10 crop when video is scrolled off-screen', async () => {
  const h = createHarness({
    innerWidth: 1000,
    innerHeight: 600,
    taintedCanvas: true,
  });
  try {
    const mod = await h.modPromise;
    const vOffscreen = new FakeElement('video', {
      readyState: 4,
      videoWidth: 1280,
      videoHeight: 720,
      rect: { left: -500, top: 100, width: 400, height: 225, right: -100, bottom: 325 },
    });
    h.body.appendChild(vOffscreen);

    await mod.triggerVideoScreenshot();
    const cap = h.sentMessages.find((m) => m.action === 'CAPTURE_VISIBLE');
    assert.equal(cap, undefined, 'Off-screen video must not trigger bogus 10x10 CAPTURE_VISIBLE crop');
    assert.ok(h.toasts.some((t) => t.includes('失败')));
  } finally {
    h.restore();
  }
});

test('captureFromVideoSource falls back to visible region when CAPTURE_IFRAME_VIDEO rejects', async () => {
  const h = createHarness({
    innerWidth: 1280,
    innerHeight: 720,
    devicePixelRatio: NaN,
    onMessage: async (msg) => {
      if (msg.action === 'PROBE_IFRAME_VIDEOS') {
        return {
          frames: [{
            frameId: 12,
            frameUrl: 'https://player.example.com/embed/1',
            width: 640,
            height: 360,
            videoWidth: 1280,
            videoHeight: 720,
            currentTime: -10,
            paused: false,
            readyState: 4,
          }],
        };
      }
      if (msg.action === 'CAPTURE_IFRAME_VIDEO') {
        throw new Error('Frame navigated away');
      }
      if (msg.action === 'CAPTURE_VISIBLE') {
        return { dataUrl: 'data:image/png;base64,IFRAMEFALLBACK' };
      }
      return {};
    },
  });
  try {
    const mod = await h.modPromise;
    const ifr = new FakeElement('iframe', {
      src: 'https://player.example.com/embed/1',
      rect: { left: 100, top: 80, width: 640, height: 360, right: 740, bottom: 440 },
    });
    h.body.appendChild(ifr);

    await mod.triggerVideoScreenshot();
    const cap = h.sentMessages.find((m) => m.action === 'CAPTURE_VISIBLE');
    assert.ok(cap, 'Should fall back to CAPTURE_VISIBLE when CAPTURE_IFRAME_VIDEO rejects');
    assert.equal(cap.crop.dpr, 1, 'NaN dpr must fall back to 1');
    assert.ok(h.noteObj.content.includes('[00:00]'), 'Negative iframe currentTime must sanitize to 00:00');
  } finally {
    h.restore();
  }
});

test('openVideoSourcePicker hides detached Shadow DOM frames, clips partial rects, ignores Ctrl+1, and cleans up on blur/fullscreenchange', async () => {
  const fsEl = new FakeElement('div', { id: 'player-fs' });
  const h = createHarness({
    fullscreenElement: fsEl,
    innerWidth: 1000,
    innerHeight: 600,
    manualRaf: true,
  });
  try {
    const mod = await h.modPromise;
    const shadowHost = new FakeElement('div', { id: 'custom-player' });
    const sr = shadowHost.attachShadow();
    const shadowVideo = new FakeElement('video', {
      id: 'sv1',
      rect: { left: -80, top: 40, width: 500, height: 300, right: 420, bottom: 340 },
      paused: true,
    });
    sr.appendChild(shadowVideo);
    h.body.appendChild(shadowHost);

    const normalVideo = new FakeElement('video', {
      id: 'nv1',
      rect: { left: 500, top: 40, width: 600, height: 300, right: 1100, bottom: 340 },
      paused: false,
    });
    h.body.appendChild(normalVideo);

    const p = mod.triggerVideoScreenshot({ forcePicker: true });
    await new Promise((r) => setTimeout(r, 10));

    // Verify picker mounted in fullscreen host with clipped positions
    const tempHost = fsEl.children.find((c) => c.id === 'wn-fs-vid-picker-host');
    assert.ok(tempHost, 'Fullscreen picker host should be appended');
    const pickerRoot = tempHost.shadowRoot.querySelector('.wn-vid-picker-root');
    const frames = pickerRoot.querySelectorAll('.wn-vid-frame');
    assert.equal(frames.length, 2);

    // Frame 0 is playing normalVideo (left:500, right:1100 clipped to 1000 -> width 500)
    assert.equal(frames[0].style.left, '500px');
    assert.equal(frames[0].style.width, '500px');
    // Frame 1 is shadowVideo (left:-80 clipped to 0, right:420 -> width 420)
    assert.equal(frames[1].style.left, '0px');
    assert.equal(frames[1].style.width, '420px');

    // Detach shadowVideo and tick rAF -> its frame must be hidden, NOT rendered at 40x40
    shadowVideo.remove();
    h.flushRaf();
    assert.equal(frames[1].style.display, 'none', 'Detached Shadow DOM video frame must be hidden');

    // Ctrl+1 must NOT select source 1
    let resolved = false;
    p.then(() => { resolved = true; });
    h.doc.dispatch('keydown', { key: '1', ctrlKey: true, preventDefault() {}, stopPropagation() {} });
    await new Promise((r) => setTimeout(r, 10));
    assert.equal(resolved, false, 'Ctrl+1 must not hijack picker selection');

    // window blur must cancel and clean up picker + tempHost + rAF
    h.win.dispatch('blur');
    const settled = await Promise.race([
      p.then(() => true),
      new Promise((r) => setTimeout(() => r(false), 100)),
    ]);
    if (!settled) {
      h.doc.dispatch('keydown', { key: 'Escape', preventDefault() {}, stopPropagation() {} });
      await p;
    }
    assert.equal(settled, true, 'window blur must resolve picker promise');
    assert.equal(h.rafQueue.size, 0, 'rAF loop must be cancelled on blur cleanup');
    assert.equal(fsEl.children.length, 0, 'tempHost must be removed on blur cleanup');
    assert.equal((h.docListeners.get('keydown') || []).length, 0, 'keydown listener must be removed');
    assert.equal((h.winListeners.get('blur') || []).length, 0, 'blur listener must be removed');
  } finally {
    h.restore();
  }
});

test('collectAllVideoSources matches same-origin iframes by exact URL/dims first and ranks readyState>=2 above unloaded placeholders', async () => {
  const h = createHarness({
    innerWidth: 1280,
    innerHeight: 720,
    onMessage: async (msg) => {
      if (msg.action === 'PROBE_IFRAME_VIDEOS') {
        return {
          frames: [{
            frameId: 21,
            frameUrl: 'https://player.example.com/main',
            width: 960,
            height: 540,
            videoWidth: 1920,
            videoHeight: 1080,
            currentTime: 42,
            paused: true,
            readyState: 4,
          }],
        };
      }
      if (msg.action === 'CAPTURE_IFRAME_VIDEO') {
        return { dataUrl: 'data:image/jpeg;base64,MAIN', currentTime: 42, wasPlaying: false };
      }
      return {};
    },
  });
  try {
    const mod = await h.modPromise;
    // Preview iframe appears FIRST in DOM and shares the SAME origin!
    const previewIfr = new FakeElement('iframe', {
      id: 'preview-ifr',
      src: 'https://player.example.com/preview',
      rect: { left: 10, top: 10, width: 300, height: 200, right: 310, bottom: 210 },
    });
    const mainIfr = new FakeElement('iframe', {
      id: 'main-ifr',
      src: 'https://player.example.com/main',
      rect: { left: 200, top: 80, width: 960, height: 540, right: 1160, bottom: 620 },
    });
    // Giant unloaded placeholder video (readyState === 0)
    const placeholderVideo = new FakeElement('video', {
      id: 'placeholder',
      readyState: 0,
      videoWidth: 0,
      videoHeight: 0,
      paused: true,
      rect: { left: 0, top: 0, width: 980, height: 550, right: 980, bottom: 550 },
    });
    h.body.appendChild(previewIfr);
    h.body.appendChild(mainIfr);
    h.body.appendChild(placeholderVideo);

    // Force picker and press 1 -> should pick mainIfr (readyState 4 beats placeholder readyState 0)
    const p = mod.triggerVideoScreenshot({ forcePicker: true });
    await new Promise((r) => setTimeout(r, 10));
    h.doc.dispatch('keydown', { key: '1', preventDefault() {}, stopPropagation() {} });
    await p;

    assert.equal(h.st.lockedVideoState.kind, 'iframe', 'Loaded iframe must rank above giant unloaded placeholder');
    assert.equal(h.st.lockedVideoState.iframeEl, mainIfr, 'Same-origin iframe must match exact URL /main instead of /preview');
  } finally {
    h.restore();
  }
});

test('matchVideoByFingerprint does not falsely match a normal video to an inShadow preference and handles NaN cx/cy and negative viewport', async () => {
  // Variant 1: matching position (0.5, 0.5) but mismatched inShadow -> previously scored 48 >= 45!
  const h1 = createHarness({
    innerWidth: 1280,
    innerHeight: 720,
    videoSourcePrefs: {
      'example.com': {
        kind: 'video',
        id: '',
        hint: 'custom-shadow-player',
        inShadow: true,
        cx: 0.5,
        cy: 0.5,
      },
    },
  });
  try {
    const mod = await h1.modPromise;
    const normalVideo = new FakeElement('video', {
      id: '',
      paused: false,
      readyState: 4,
      rect: { left: 140, top: 60, width: 1000, height: 600, right: 1140, bottom: 660 },
    });
    const otherVideo = new FakeElement('video', {
      id: 'other',
      paused: true,
      readyState: 4,
      rect: { left: 10, top: 10, width: 200, height: 120, right: 210, bottom: 130 },
    });
    h1.body.appendChild(normalVideo);
    h1.body.appendChild(otherVideo);

    const p = mod.triggerVideoScreenshot();
    await new Promise((r) => setTimeout(r, 15));
    const picker = h1.shadow.querySelector('.wn-vid-picker-root');
    assert.ok(picker, 'Normal video must not steal inShadow preference match; picker should open');
    h1.doc.dispatch('keydown', { key: 'Escape', preventDefault() {}, stopPropagation() {} });
    await p;
  } finally {
    h1.restore();
  }

  // Variant 2: negative viewport + NaN cx/cy still matches cleanly by hint without NaN poisoning
  const h2 = createHarness({
    innerWidth: -100,
    innerHeight: 0,
    videoSourcePrefs: {
      'example.com': {
        kind: 'video',
        id: '',
        hint: '#target-vid',
        inShadow: false,
        cx: NaN,
        cy: NaN,
      },
    },
  });
  try {
    const mod = await h2.modPromise;
    const v1 = new FakeElement('video', { id: 'target-vid', paused: true, readyState: 4 });
    const v2 = new FakeElement('video', { id: 'other-vid', paused: false, readyState: 4 });
    h2.body.appendChild(v1);
    h2.body.appendChild(v2);

    // Wait for picker or capture cleanly (never hang test runner)
    const capPromise = mod.triggerVideoScreenshot();
    const res = await Promise.race([
      capPromise.then(() => 'done'),
      new Promise((r) => setTimeout(() => r('picker'), 25)),
    ]);
    if (res === 'picker') {
      h2.doc.dispatch('keydown', { key: 'Escape', preventDefault() {}, stopPropagation() {} });
      await capPromise;
    }
    assert.equal(h2.st.lockedVideoState?.el, v1, 'Should match by id/hint even when viewport<=0 and cx/cy are NaN');
  } finally {
    h2.restore();
  }
});

test('isSameVideoPageUrl isolates cross-episode URLs across YouTube, Bilibili, generic paths, and SPA hash routes', async () => {
  const cases = [
    ['https://www.youtube.com/watch?v=EP1', 'https://www.youtube.com/watch?v=EP1&t=750s', true],
    ['https://www.youtube.com/watch?v=EP1', 'https://www.youtube.com/watch?v=EP2&t=750s', false],
    ['https://www.bilibili.com/video/BV1xx?p=1', 'https://www.bilibili.com/video/BV1xx?t=750&p=1', true],
    ['https://www.bilibili.com/video/BV1xx?p=1', 'https://www.bilibili.com/video/BV1xx?p=2&t=750', false],
    ['https://course.example.com/lesson/1', 'https://course.example.com/lesson/1#wn-t=750', true],
    ['https://course.example.com/lesson/1', 'https://course.example.com/lesson/2#wn-t=750', false],
    ['https://mooc.example.com/learn/PKU-123#/learn/content?type=detail&id=1001', 'https://mooc.example.com/learn/PKU-123?wn-t=750#/learn/content?type=detail&id=1001', true],
    ['https://mooc.example.com/learn/PKU-123#/learn/content?type=detail&id=1001', 'https://mooc.example.com/learn/PKU-123?wn-t=750#/learn/content?type=detail&id=1002', false],
  ];
  for (const [pageUrl, linkUrl, expected] of cases) {
    const h = createHarness({ href: pageUrl });
    try {
      const mod = await h.modPromise;
      assert.equal(mod.isSameVideoPageUrl(linkUrl), expected, `${pageUrl} vs ${linkUrl}`);
    } finally {
      h.restore();
    }
  }
});

test('applyPendingUrlTimestampSeek handles immediate seek, duration clamp, play rejection, and single-shot idempotence', async () => {
  const h = createHarness({ href: 'https://course.example.com/lesson/1#wn-t=750' });
  try {
    const mod = await h.modPromise;
    const v = new FakeElement('video', { currentTime: 0, readyState: 4, paused: true, playReturn: 'reject' });
    v.duration = 600; // shorter than 750 -> must clamp to 600
    h.body.appendChild(v);

    const jumped = await mod.applyPendingUrlTimestampSeek({ timeoutMs: 300, intervalMs: 20 });
    assert.equal(jumped, true);
    assert.equal(v.currentTime, 600);
    assert.equal(v.playCalls, 1);
    assert.ok(h.toasts.some((m) => m.includes('10:00')));

    // Simulate user dragging timeline back; repeating on same URL must NOT hijack it
    v.currentTime = 15;
    const repeated = await mod.applyPendingUrlTimestampSeek({ timeoutMs: 300, intervalMs: 20 });
    assert.equal(repeated, false);
    assert.equal(v.currentTime, 15);
  } finally {
    h.restore();
  }
});

test('applyPendingUrlTimestampSeek handles SPA hash-route switches, delayed loadedmetadata, and iframe readiness', async () => {
  // Variant A: SPA hash-route episode 1 -> episode 2
  const hSpa = createHarness({ href: 'https://mooc.example.com/learn/PKU-123?wn-t=750#/learn/content?type=detail&id=1001' });
  try {
    const mod = await hSpa.modPromise;
    const v = new FakeElement('video', { currentTime: 0, readyState: 0, paused: true });
    v.duration = 1200;
    hSpa.body.appendChild(v);

    const p1 = mod.applyPendingUrlTimestampSeek({ timeoutMs: 500, intervalMs: 100 });
    await new Promise((r) => setTimeout(r, 15));
    assert.equal(v.currentTime, 0, 'Must wait until readyState >= 1');
    v.readyState = 2;
    v.dispatch('loadedmetadata');
    assert.equal(await p1, true);
    assert.equal(v.currentTime, 750);

    // Switch to episode 2 with same 750s timestamp -> must trigger again
    v.currentTime = 0;
    globalThis.location = new URL('https://mooc.example.com/learn/PKU-123?wn-t=750#/learn/content?type=detail&id=1002');
    assert.equal(await mod.applyPendingUrlTimestampSeek({ timeoutMs: 300, intervalMs: 20 }), true);
    assert.equal(v.currentTime, 750);
  } finally {
    hSpa.restore();
  }

  // Variant B: Cross-origin iframe transitions readyState 0 -> 1
  let probeCount = 0;
  const seekMsgs = [];
  const hIframe = createHarness({
    href: 'https://course.example.com/lesson/2#wn-t=750',
    onMessage: async (msg) => {
      if (msg.action === 'PROBE_IFRAME_VIDEOS') {
        probeCount++;
        return {
          frames: [{
            frameId: 7,
            frameUrl: 'https://player.cdn.example.com/embed/2',
            width: 800,
            height: 450,
            videoWidth: 1280,
            videoHeight: 720,
            currentTime: 0,
            duration: 900,
            paused: true,
            readyState: probeCount >= 2 ? 1 : 0,
          }],
        };
      }
      if (msg.action === 'SEEK_IFRAME_VIDEO') {
        seekMsgs.push(msg);
        return { ok: true };
      }
      return {};
    },
  });
  try {
    const mod = await hIframe.modPromise;
    const ifr = new FakeElement('iframe', {
      src: 'https://player.cdn.example.com/embed/2',
      rect: { left: 0, top: 0, width: 800, height: 450, right: 800, bottom: 450 },
    });
    hIframe.body.appendChild(ifr);

    const jumped = await mod.applyPendingUrlTimestampSeek({ timeoutMs: 400, intervalMs: 20 });
    assert.equal(jumped, true);
    assert.equal(seekMsgs.length, 1);
    assert.equal(seekMsgs[0].frameId, 7);
    assert.equal(seekMsgs[0].seconds, 750);
  } finally {
    hIframe.restore();
  }
});

test('applyPendingUrlTimestampSeek ignores native ?t=/malformed URLs, yields to manual seek/cancel, and times out cleanly', async () => {
  // Native YouTube / Bilibili / malformed URLs must not auto-seek
  for (const url of [
    'https://www.youtube.com/watch?v=EP1&t=750s',
    'https://www.bilibili.com/video/BV1xx?p=1&t=750',
    'https://course.example.com/lesson/1#wn-t=abc',
  ]) {
    const h = createHarness({ href: url });
    try {
      const mod = await h.modPromise;
      const v = new FakeElement('video', { currentTime: 5, readyState: 4, paused: true });
      h.body.appendChild(v);
      assert.equal(await mod.applyPendingUrlTimestampSeek({ timeoutMs: 100, intervalMs: 20 }), false);
      assert.equal(v.currentTime, 5);
    } finally {
      h.restore();
    }
  }

  // Manual seek cancels pending auto-seek
  const hCancel = createHarness({ href: 'https://course.example.com/lesson/3#wn-t=750' });
  try {
    const mod = await hCancel.modPromise;
    const v = new FakeElement('video', { currentTime: 0, readyState: 0, paused: true });
    hCancel.body.appendChild(v);
    const pending = mod.applyPendingUrlTimestampSeek({ timeoutMs: 500, intervalMs: 50 });
    await new Promise((r) => setTimeout(r, 15));
    assert.equal(await mod.seekLockedOrBestVideo(120), true);
    assert.equal(await pending, false);
    assert.equal(v.currentTime, 120);
  } finally {
    hCancel.restore();
  }

  // No video page times out cleanly and does not restart on same URL
  const hEmpty = createHarness({ href: 'https://course.example.com/empty#wn-t=750' });
  try {
    const mod = await hEmpty.modPromise;
    assert.equal(await mod.applyPendingUrlTimestampSeek({ timeoutMs: 40, intervalMs: 15 }), false);
    assert.equal(await mod.applyPendingUrlTimestampSeek({ timeoutMs: 40, intervalMs: 15 }), false);
    mod.cancelPendingAutoSeek();
  } finally {
    hEmpty.restore();
  }
});
