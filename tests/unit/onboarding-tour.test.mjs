import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import { t as coreT } from '../../src/shared/i18n.mjs';
import {
  getTourDemoTitle,
  getTourDemoContent,
  getOnboardingSteps,
  buildShortcutsStepBodyHtml,
} from '../../src/content/onboarding-steps.js';
import { createOnboardingTour } from '../../src/content/onboarding-tour.js';
import { state, setLocaleFromPref } from '../../src/content/state.js';

const escapeHtml = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

test('onboarding-steps returns 10 bilingual steps with Guuga demo note branding', () => {
  for (const locale of ['zh-CN', 'en']) {
    const tr = (k, v) => coreT(locale, k, v);
    const steps = getOnboardingSteps(tr);
    assert.equal(steps.length, 10);
    assert.deepEqual(steps.map((s) => s.id), [
      'capsule', 'create-page', 'create-global', 'note-header', 'note-opacity',
      'note-editor', 'drawbar-tools', 'floating-orbs', 'shortcuts-clip', 'settings-vault',
    ]);
    for (const s of steps) {
      assert.ok(s.phase && s.title && s.hint, `${locale} step ${s.id} must have phase/title/hint`);
      if (s.id !== 'shortcuts-clip') assert.ok(s.body, `${locale} step ${s.id} must have body`);
    }
    assert.ok(getTourDemoTitle(tr).includes('Guuga'));
    assert.ok(getTourDemoContent(tr).includes('Guuga'));
  }
});

test('buildShortcutsStepBodyHtml renders all 3 native browser shortcuts (focus, clip, video)', () => {
  const tr = (k, v) => coreT('en', k, v);
  const html = buildShortcutsStepBodyHtml(
    { step9Done: { focus: false, clip: true, video: false } },
    {
      t: tr,
      boundCommands: {
        'new-focus-note': 'Alt+Shift+Q',
        'clip-to-note': 'Alt+Shift+E',
        'video-screenshot': 'Alt+Shift+S',
      },
      escapeHtml,
    },
  );
  assert.match(html, /data-try-row="focus"/);
  assert.match(html, /data-try-row="clip"/);
  assert.match(html, /data-try-row="video"/);
  assert.match(html, /Alt\+Shift\+Q/);
  assert.match(html, /Alt\+Shift\+S/);
});

test('clipping.js no longer passes legacy clipboard key to completeOnboardingShortcutTry', () => {
  const src = fs.readFileSync('src/content/clipping.js', 'utf8');
  assert.equal(/completeOnboardingShortcutTry\(\s*['"]clipboard['"]/.test(src), false);
  assert.match(src, /completeOnboardingShortcutTry\(\s*['"]clip['"]/);
});

class FakeEl {
  constructor(tag = 'div') {
    this.tagName = tag.toUpperCase();
    this.id = '';
    this.className = '';
    this.textContent = '';
    this.innerHTML = '';
    this.style = { setProperty() {} };
    this.attrs = {};
    this.children = [];
    this.onclick = null;
    this.classList = {
      _s: new Set(),
      add: (...cs) => cs.forEach((c) => this.classList._s.add(c)),
      remove: (...cs) => cs.forEach((c) => this.classList._s.delete(c)),
      toggle: (c, f) => (f === undefined ? (this.classList._s.has(c) ? this.classList._s.delete(c) : this.classList._s.add(c)) : (f ? this.classList._s.add(c) : this.classList._s.delete(c))),
      contains: (c) => this.classList._s.has(c),
    };
  }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  getAttribute(k) { return this.attrs[k] ?? null; }
  appendChild(ch) { this.children.push(ch); return ch; }
  remove() { this.removed = true; }
  getBoundingClientRect() { return { left: 20, top: 20, width: 100, height: 40, right: 120, bottom: 60 }; }
  querySelector() { return null; }
  querySelectorAll() { return []; }
}

test('createOnboardingTour handles live language toggle and zero-video Step 9 gracefully', () => {
  const prevWin = globalThis.window;
  const prevDoc = globalThis.document;
  const prevChrome = globalThis.chrome;
  const prevRAF = globalThis.requestAnimationFrame;
  const saved = [];
  const toasts = [];
  const nodes = new Map();
  const makeNode = (sel, tag = 'div') => { const e = new FakeEl(tag); nodes.set(sel, e); return e; };

  const tourRoot = makeNode('#wn-tour-root');
  for (const sel of [
    '.wn-tour-lang-btn', '.wn-tour-skip', '[data-tour-link="#settings"]', '[data-tour-link="#obsidian"]',
    '.wn-tour-step-badge', '.wn-tour-progress-fill', '.wn-tour-title', '.wn-tour-body',
    '.wn-tour-hint', '.wn-tour-quick-links', '.wn-tour-dots', '[data-tour-act="prev"]',
    '[data-tour-act="next"]', '.wn-tour-card', '.wn-tour-cutout', '.wn-tour-ring',
    '.wn-tour-block.t', '.wn-tour-block.b', '.wn-tour-block.l', '.wn-tour-block.r',
  ]) makeNode(sel);
  const videoBtn = new FakeEl('button');
  videoBtn.setAttribute('data-tour-try', 'video');
  const tryRowVideo = makeNode('[data-try-row="video"]');
  const tryBtnVideo = makeNode('[data-tour-try="video"]');
  tourRoot.querySelector = (s) => nodes.get(s) || null;
  tourRoot.querySelectorAll = (s) => {
    if (s === '[data-tour-try]') return [videoBtn];
    if (s === '[data-tour-link]') return [];
    return [];
  };

  globalThis.window = { innerWidth: 1280, innerHeight: 800, addEventListener() {}, removeEventListener() {} };
  globalThis.document = {
    createElement: (t) => (t === 'div' ? tourRoot : new FakeEl(t)),
    addEventListener() {},
    removeEventListener() {},
  };
  globalThis.chrome = {
    i18n: { getUILanguage: () => 'zh-CN' },
    storage: { local: { set: (patch) => saved.push(patch) } },
    runtime: { sendMessage() {} },
  };
  globalThis.requestAnimationFrame = () => {};

  const prevLocale = state.locale;
  const prevPref = state.uiLanguage;
  try {
    setLocaleFromPref('zh-CN', 'zh-CN');
    let localeChanges = 0;
    state.notes = [];
    state.globalNotes = [];
    state.boundCommands = { 'new-focus-note': 'Alt+Shift+Q', 'clip-to-note': 'Alt+Shift+E', 'video-screenshot': 'Alt+Shift+S' };
    state.toolbarState = { min: true, hidden: false };
    state.onboardingTourActive = false;
    state.onboardingTourState = null;
    let firstCreate = true;
    globalThis.document = {
      createElement: (t) => {
        if (t === 'div' && firstCreate) { firstCreate = false; return tourRoot; }
        return new FakeEl(t);
      },
      addEventListener() {},
      removeEventListener() {},
    };
    state.shadow = {
      appendChild() {},
      querySelector: (s) => {
        if (s === '#wn-tour-root') return firstCreate ? null : tourRoot;
        if (s === '#wn-tour-root .wn-tour-hint') return nodes.get('.wn-tour-hint');
        return null;
      },
    };

    const tour = createOnboardingTour({
      state,
      normUrl: (u) => u,
      createNote: (cfg) => ({ id: 'demo-1', ...cfg }),
      deleteNoteInstance() {},
      closeDropdowns() {},
      applyToolbarStateToDOM() {},
      applyPageNotesVisibility() {},
      refreshBoundCommands() {},
      createFocusNoteAtCursor() {},
      clipToActiveNote() {},
      triggerVideoScreenshot: () => { throw new Error('must not be called when no video exists'); },
      hasVideoSource: () => false,
      showToast: (msg) => toasts.push(msg),
      saveNote() {},
      updateSidebarList() {},
      onLocaleChanged: () => { localeChanges++; },
    });

    tour.startOnboardingTour({ force: true });
    assert.equal(state.onboardingTourState.stepIndex, 0);

    // Jump to Step 9 (index 8) and simulate clicking video try button with NO video on page
    state.onboardingTourState.stepIndex = 8;
    state.onboardingTourState.step9Done = { focus: false, clip: false, video: false };
    tour.renderOnboardingStep();
    assert.doesNotThrow(() => videoBtn.onclick({ stopPropagation() {} }));
    assert.equal(state.onboardingTourState.step9Done.video, true);
    assert.ok(toasts.length >= 1, 'shows friendly no-video toast');
    assert.ok(tryRowVideo.classList.contains('is-done'));
    assert.ok(tryBtnVideo.textContent.includes('✓'));

    // Trigger the live .wn-tour-lang-btn click handler and verify stepIndex & step9Done persist
    const zhTitle = nodes.get('.wn-tour-title').textContent;
    const langBtn = nodes.get('.wn-tour-lang-btn');
    assert.equal(typeof langBtn.onclick, 'function');
    langBtn.onclick({ stopPropagation() {} });
    const enTitle = nodes.get('.wn-tour-title').textContent;
    assert.notEqual(enTitle, zhTitle);
    assert.equal(state.locale, 'en');
    assert.equal(state.onboardingTourState.stepIndex, 8);
    assert.equal(state.onboardingTourState.step9Done.video, true);
    assert.equal(localeChanges, 1);
    assert.ok(saved.some((p) => p.uiLanguage === 'en'));

    tour.endOnboardingTour({ markDone: true, keepDemoNote: false });
    assert.equal(state.onboardingTourActive, false);
    assert.ok(saved.some((p) => p.onboardingDone === true));
  } finally {
    state.locale = prevLocale;
    state.uiLanguage = prevPref;
    globalThis.window = prevWin;
    globalThis.document = prevDoc;
    globalThis.chrome = prevChrome;
    globalThis.requestAnimationFrame = prevRAF;
  }
});
