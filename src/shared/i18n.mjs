// L0 pure i18n runtime & context-menu specification helper.
// Strictly zero-DOM: never reference browser or extension globals in this module.

import { SHELL_MESSAGES } from './i18n-dict-shell.mjs';
import { EDITOR_MESSAGES } from './i18n-dict-editor.mjs';
import { CONTENT_MESSAGES } from './i18n-dict-content.mjs';
import { TOUR_MESSAGES } from './i18n-dict-tour.mjs';

export const SUPPORTED_LOCALES = Object.freeze(['zh-CN', 'en']);

export const DICTS = Object.freeze({
  'zh-CN': Object.freeze({
    ...SHELL_MESSAGES['zh-CN'],
    ...EDITOR_MESSAGES['zh-CN'],
    ...CONTENT_MESSAGES['zh-CN'],
    ...TOUR_MESSAGES['zh-CN'],
  }),
  en: Object.freeze({
    ...SHELL_MESSAGES.en,
    ...EDITOR_MESSAGES.en,
    ...CONTENT_MESSAGES.en,
    ...TOUR_MESSAGES.en,
  }),
});

export function normalizeLanguagePref(pref) {
  if (pref === 'zh-CN' || pref === 'en' || pref === 'auto') return pref;
  return 'auto';
}

export function resolveLocale(pref, browserLang) {
  const norm = normalizeLanguagePref(pref);
  if (norm === 'zh-CN' || norm === 'en') return norm;
  if (typeof browserLang !== 'string') return 'zh-CN';
  const cleaned = browserLang.trim().toLowerCase();
  if (!cleaned) return 'zh-CN';
  return cleaned.startsWith('zh') ? 'zh-CN' : 'en';
}

export function t(locale, key, vars) {
  const resolved = (locale === 'en' || locale === 'zh-CN') ? locale : resolveLocale(locale, '');
  const dict = DICTS[resolved];
  const fallbackDict = DICTS['zh-CN'];
  const template = (dict && Object.prototype.hasOwnProperty.call(dict, key))
    ? dict[key]
    : (Object.prototype.hasOwnProperty.call(fallbackDict, key) ? fallbackDict[key] : String(key ?? ''));
  if (!vars || typeof vars !== 'object') return template;
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, token) => {
    if (!Object.prototype.hasOwnProperty.call(vars, token)) return match;
    const val = vars[token];
    return (val === undefined || val === null) ? match : String(val);
  });
}

export function getContextMenuSpecs(locale) {
  const resolved = (locale === 'en' || locale === 'zh-CN') ? locale : resolveLocale(locale, '');
  return [
    { id: 'add-note', title: t(resolved, 'menu.addNote'), contexts: ['all'] },
    { id: 'clip-to-note', title: t(resolved, 'menu.clipToNote'), contexts: ['selection', 'image', 'page'] },
    { id: 'add-highlight', title: t(resolved, 'menu.addHighlight'), contexts: ['selection'] },
    { id: 'video-screenshot', title: t(resolved, 'menu.videoScreenshot'), contexts: ['video', 'page', 'frame'] },
    { id: 'video-reselect', title: t(resolved, 'menu.videoReselect'), contexts: ['video', 'page', 'frame'] },
  ];
}

export function getDictionaryKeys(locale = 'zh-CN') {
  const resolved = (locale === 'en' || locale === 'zh-CN') ? locale : resolveLocale(locale, '');
  return Object.keys(DICTS[resolved]).sort();
}
