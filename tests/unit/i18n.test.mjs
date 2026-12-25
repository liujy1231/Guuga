import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';

import {
  SUPPORTED_LOCALES,
  DICTS,
  normalizeLanguagePref,
  resolveLocale,
  t,
  getContextMenuSpecs,
  getDictionaryKeys,
} from '../../src/shared/i18n.mjs';
import { SHELL_MESSAGES } from '../../src/shared/i18n-dict-shell.mjs';
import { EDITOR_MESSAGES } from '../../src/shared/i18n-dict-editor.mjs';
import { CONTENT_MESSAGES } from '../../src/shared/i18n-dict-content.mjs';
import { TOUR_MESSAGES } from '../../src/shared/i18n-dict-tour.mjs';
import { state, getLocale, setLocaleFromPref, t as stateT } from '../../src/content/state.js';

const require = createRequire(import.meta.url);

function extractPlaceholders(str) {
  return [...String(str).matchAll(/\{([a-zA-Z0-9_]+)\}/g)].map((m) => m[1]).sort();
}

test('all 4 i18n dictionaries maintain 100% zh-CN/en key and {var} placeholder parity', () => {
  const suites = [
    ['shell', SHELL_MESSAGES],
    ['editor', EDITOR_MESSAGES],
    ['content', CONTENT_MESSAGES],
    ['tour', TOUR_MESSAGES],
  ];
  const allowEmpty = new Set(['tour.step9.body']);
  for (const [name, dict] of suites) {
    const zhKeys = Object.keys(dict['zh-CN']).sort();
    const enKeys = Object.keys(dict.en).sort();
    assert.deepEqual(enKeys, zhKeys, `${name} en keys must match zh-CN keys`);
    for (const k of zhKeys) {
      if (!allowEmpty.has(k)) {
        assert.ok(String(dict['zh-CN'][k]).trim().length > 0, `${name} zh-CN.${k} must not be empty`);
        assert.ok(String(dict.en[k]).trim().length > 0, `${name} en.${k} must not be empty`);
      }
      assert.deepEqual(
        extractPlaceholders(dict.en[k]),
        extractPlaceholders(dict['zh-CN'][k]),
        `${name} placeholders must match for key "${k}"`,
      );
    }
  }
  assert.deepEqual(getDictionaryKeys('en'), getDictionaryKeys('zh-CN'));
  assert.deepEqual(SUPPORTED_LOCALES, ['zh-CN', 'en']);
});

test('normalizeLanguagePref, resolveLocale, and t() interpolation/fallback work properly', () => {
  assert.equal(normalizeLanguagePref('zh-CN'), 'zh-CN');
  assert.equal(normalizeLanguagePref('en'), 'en');
  assert.equal(normalizeLanguagePref('auto'), 'auto');
  assert.equal(normalizeLanguagePref('fr'), 'auto');
  assert.equal(normalizeLanguagePref(null), 'auto');

  assert.equal(resolveLocale('zh-CN', 'en-US'), 'zh-CN');
  assert.equal(resolveLocale('en', 'zh-CN'), 'en');
  assert.equal(resolveLocale('auto', 'zh-CN'), 'zh-CN');
  assert.equal(resolveLocale('auto', 'zh-TW'), 'zh-CN');
  assert.equal(resolveLocale('auto', 'en-US'), 'en');
  assert.equal(resolveLocale('auto', 'fr'), 'en');
  assert.equal(resolveLocale('auto', ''), 'zh-CN');
  assert.equal(resolveLocale('auto', undefined), 'zh-CN');

  assert.equal(t('en', 'table.oversized', { rows: 250, cols: 5, maxRows: 200, maxCols: 30 }).includes('250'), true);
  assert.equal(t('zh-CN', 'missing.key.xyz'), 'missing.key.xyz');
  assert.equal(t('en', 'table.oversized', { rows: 250 }).includes('{cols}'), true);
  assert.equal(typeof DICTS['zh-CN'], 'object');
  assert.equal(typeof DICTS.en, 'object');
});

test('getContextMenuSpecs preserves 5 IDs and uses Guuga prefix in both locales', () => {
  const expectedIds = ['add-note', 'clip-to-note', 'add-highlight', 'video-screenshot', 'video-reselect'];
  for (const loc of SUPPORTED_LOCALES) {
    const specs = getContextMenuSpecs(loc);
    assert.deepEqual(specs.map((s) => s.id), expectedIds);
    for (const spec of specs) {
      assert.ok(spec.title.startsWith('Guuga:'), `${loc} menu ${spec.id} must use Guuga: prefix`);
      assert.ok(Array.isArray(spec.contexts) && spec.contexts.length > 0);
    }
  }
});

test('_locales/zh_CN and _locales/en messages.json align and cover all manifest __MSG_*__ refs', () => {
  const zh = JSON.parse(fs.readFileSync('_locales/zh_CN/messages.json', 'utf8'));
  const en = JSON.parse(fs.readFileSync('_locales/en/messages.json', 'utf8'));
  assert.deepEqual(Object.keys(en).sort(), Object.keys(zh).sort());
  assert.equal(zh.extName.message, 'Guuga：网页便签与轻松学习');
  assert.equal(en.extName.message, 'Guuga: Web Notes & Learn with Ease');

  const manifestRaw = fs.readFileSync('manifest.json', 'utf8');
  const manifest = JSON.parse(manifestRaw);
  assert.equal(manifest.default_locale, 'zh_CN');
  const refs = [...manifestRaw.matchAll(/__MSG_([a-zA-Z0-9_]+)__/g)].map((m) => m[1]);
  assert.ok(refs.length >= 5);
  for (const ref of refs) {
    assert.ok(zh[ref]?.message, `Missing zh_CN message for ${ref}`);
    assert.ok(en[ref]?.message, `Missing en message for ${ref}`);
  }
});

test('state.js locale bridge switches cleanly without reading browser globals', () => {
  const prevPref = state.uiLanguage;
  const prevLoc = state.locale;
  try {
    assert.equal(setLocaleFromPref('auto', ''), 'zh-CN');
    assert.equal(getLocale(), 'zh-CN');
    assert.equal(stateT('code.copy'), '复制代码');
    assert.equal(setLocaleFromPref('en', 'zh-CN'), 'en');
    assert.equal(getLocale(), 'en');
    assert.equal(stateT('code.copy'), 'Copy code');
  } finally {
    state.uiLanguage = prevPref;
    state.locale = prevLoc;
  }
});

test('assets/wn-render.js falls back cleanly standalone and respects globalThis.__WN_T', () => {
  const prev = globalThis.__WN_T;
  const prevCore = globalThis.WNCore;
  try {
    delete globalThis.__WN_T;
    delete globalThis.WNCore;
    const renderPath = require.resolve('../../assets/wn-render.js');
    delete require.cache[renderPath];
    const mod = require(renderPath);
    assert.ok(mod.renderMarkdownToRichHtml('').includes('空白笔记'));
    assert.ok(mod.renderMarkdownToRichHtml('%%note%%').includes('title="注释"'));

    globalThis.__WN_T = (key) => ({ 'render.emptyNote': 'Empty note', 'render.commentTooltip': 'Comment' }[key] || key);
    assert.ok(mod.renderMarkdownToRichHtml('').includes('Empty note'));
    assert.ok(mod.renderMarkdownToRichHtml('%%note%%').includes('title="Comment"'));
  } finally {
    if (prev === undefined) delete globalThis.__WN_T; else globalThis.__WN_T = prev;
    if (prevCore === undefined) delete globalThis.WNCore; else globalThis.WNCore = prevCore;
  }
});

test('background.js rebuilds context menus when uiLanguage changes in storage', async () => {
  const created = [];
  const storage = { uiLanguage: 'zh-CN' };
  let onChangedFn = null;
  let onInstalledFn = null;
  const chrome = {
    action: { setPopup: async () => {}, setBadgeText: async () => {}, onClicked: { addListener: () => {} } },
    tabs: { query: async () => [], onActivated: { addListener: () => {} }, onUpdated: { addListener: () => {} }, onReplaced: { addListener: () => {} } },
    contextMenus: { removeAll: (cb) => { created.length = 0; cb && cb(); }, create: (m) => created.push(m), onClicked: { addListener: () => {} } },
    commands: { onCommand: { addListener: () => {} }, getAll: async () => [] },
    runtime: { onInstalled: { addListener: (fn) => { onInstalledFn = fn; } }, onStartup: { addListener: () => {} }, onMessage: { addListener: () => {} }, getURL: (p) => p },
    i18n: { getUILanguage: () => 'zh-CN' },
    storage: {
      local: { get: async (k) => (typeof k === 'string' ? { [k]: storage[k] } : { ...storage }), set: async (p) => Object.assign(storage, p), remove: async () => {} },
      onChanged: { addListener: (fn) => { onChangedFn = fn; } },
    },
  };
  const sandbox = {
    chrome, console, navigator: { userAgent: 'Chrome/130' }, setTimeout, clearTimeout, Promise, Set, Map, Math, Object, Array, Number, String, Boolean, Blob, Uint8Array,
    atob: (s) => Buffer.from(s, 'base64').toString('binary'),
    btoa: (s) => Buffer.from(s, 'binary').toString('base64'),
    globalThis: null,
    importScripts: (relPath) => vm.runInContext(fs.readFileSync(relPath, 'utf8'), ctx, { filename: relPath }),
  };
  sandbox.globalThis = sandbox;
  const ctx = vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync('background.js', 'utf8'), ctx, { filename: 'background.js' });

  onInstalledFn({ reason: 'update' });
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(created.length, 5);
  assert.equal(created[0].title, 'Guuga: 新建便签');

  storage.uiLanguage = 'en';
  onChangedFn({ uiLanguage: { oldValue: 'zh-CN', newValue: 'en' } }, 'local');
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(created.length, 5);
  assert.equal(created[0].title, 'Guuga: New Note');
});
