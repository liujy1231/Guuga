// Shared mutable runtime state & cross-module hooks for WebNote content script.
// Keeping state in one object avoids circular import issues and preserves note object identity.
import { resolveLocale, normalizeLanguagePref, t as coreT } from '../shared/i18n.mjs';

export const WN_INSTANCE_ID = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const state = {
  uiLanguage: 'auto',
  locale: 'zh-CN',
  notes: [],
  globalNotes: [],
  highlights: [],
  rules: { hiddenUrls: [] },
  shadow: null,
  activeNoteId: null,
  currentHoveredImg: null,
  lastImageTarget: null,
  currentHoveredFormula: null,
  lastFormulaTarget: null,
  selectedFormulaEl: null,
  formulaDragCandidate: null,
  isPointerInPage: false,
  boundCommands: {},
  lastClipTriggerAt: 0,
  customShortcuts: { clipToNote: null, newFocusNote: null, videoScreenshot: null },
  lockedVideoState: null,
  videoSourcePrefs: {},
  lastMousePos: null,
  sidebarSort: 'date-desc',
  sidebarGroup: 'none',

  drawings: [],
  activeTool: 'cursor',
  activeColor: '#ef4444',
  activeHlColor: '#fef08a',
  selectedDrawingId: null,
  toolbarState: { x: null, y: 20, min: true, vert: false, hidden: false },

  onboardingPending: false,
  onboardingDone: true,
  onboardingTourActive: false,
  onboardingTourState: null,
  lastShadowPasteSeq: 0,

  initDone: false,
  initPromise: null,
  hostObserver: null,
  urlExclusionOverridden: false,
  isToolbarDragging: false,
  lastNormUrl: '',
  hostCssReady: false,
  cachedContentCssText: null,
  lastRenderedDrawingsKey: '',
  scrollSyncRaf: null,

  undoStack: [],
  redoStack: [],
  isEraserDragging: false,
  pageNotesHidden: false,
  lastTarget: null,
  lastPageRange: null,
  lastSelectionSnapshot: null,
  lastPageMouseDownAt: 0,
  navWatchersBound: false,
};

// Hook registry for cross-module calls without circular ES imports
export const hooks = {
  showToast: () => {},
  getShadowSelection: () => null,
  extractFormulaTexFromElement: () => null,
  domNodeToMarkdown: () => '',
  updateSidebarList: () => {},
  updateBadge: () => {},
  saveNote: () => {},
  saveNotes: () => {},
  savePageNotes: () => {},
  saveGlobalNotes: () => {},
  saveDrawings: () => {},
  saveHighlights: () => {},
  saveSidebarPrefs: () => {},
  saveToolbarState: () => {},
  renderDrawings: () => {},
  renderPageNotes: () => {},
  renderNote: () => {},
  applyPageNotesVisibility: () => {},
  updatePinnedPositions: () => {},
  closeDropdowns: () => {},
  closeRichContextMenu: () => {},
  openTableHandleMenu: () => {},
  openRichContextMenu: () => {},
  mountStandardMarkdownEditor: () => {},
  handleTimestampLinkClick: () => {},
  notifyOnboardingOpacityChange: () => {},
  notifyOnboardingPaletteInteraction: () => {},
  advanceOnboardingTourFromAction: () => {},
  completeOnboardingShortcutTry: () => {},
  startOnboardingTour: () => {},
  endOnboardingTour: () => {},
  openNotePaletteDropdown: () => {},
  clipToActiveNote: async () => {},
  clipFromClipboardToActiveNote: async () => {},
  triggerVideoScreenshot: async () => {},
  readClipboardForNote: async () => '',
  readRawClipboardPayload: async () => ({ plain: '', html: '', imageFile: null }),
  resolveClipboardTextsToMarkdown: () => '',
  parseHtmlTablesToMarkdown: null,
  startScreenshotMode: () => {},
  toggleSidebar: () => {},
};

export function getLocale() {
  return state.locale;
}

export function setLocaleFromPref(pref, browserLang = '') {
  state.uiLanguage = normalizeLanguagePref(pref);
  state.locale = resolveLocale(state.uiLanguage, browserLang);
  return state.locale;
}

export function t(key, vars) {
  return coreT(state.locale, key, vars);
}
