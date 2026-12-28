// Entry point for WebNote content script (bundled to content.js via esbuild)
import { ICONS, NOTE_COLORS } from './icons.js';
import { state, hooks, t, getLocale, setLocaleFromPref } from './state.js';
import { createOnboardingTour } from './onboarding-tour.js';
import { getTourDemoTitle, getTourDemoContent } from './onboarding-steps.js';
import {
  WN_TABLE_MAX_ROWS, WN_TABLE_MAX_COLS, isTableOversized,
  normUrl, escapeHtml, markdownToPlainPreview, legacyHtmlToMarkdown,
  decodeHtmlEntitiesSafe, escapeCellPipesOutsideMath, escapeTableCellMd,
  isTableSeparatorLine, splitTableRow, parseTableAlign, alignToSep,
  parseTsvMatrix, convertTsvToGfmTable, parseImageRowLine, parseTimestampSec,
  joinLatexTokens, convertUnicodeMathText, stripTexDelimiters, cleanExtractedTex,
  BARE_MATH_ENVS, wrapBareLatexEnvs, isPlausibleEmbeddedTex, normalizeAiMarkdown, looksLikeRawMarkdownSource, wrapInlineMarker,
  cleanDomMarkdownOutput, formatVideoTimestamp, buildVideoTimestampUrl,
  stripVideoTimeParam, migrateNote,
} from './parsers.js';
import { computeCascadeCoords } from '../shared/note-invariants.mjs';
import { isRestrictedPdfDocumentMeta } from '../shared/url-rules.mjs';
import { canonicalJson } from '../shared/stable-json.mjs';
import {
  TOKEN_SPEC, INLINE_TOKEN_RE, normalizeBareLatexSymbols, splitTopLevelLatex, renderLatexToHtml,
  highlightLatexSource, detectTokenKind, renderInlineInnerHtml,
  buildRenderedTokenHtml, createRenderedToken, syncMathBlockLivePreview,
  createActiveEditableToken, expandTokenEl, collapseTokenEl,
  renderInlineTextToNodes,
} from './editor/inline-tokens.js';
import { createCodeBlockElement, renumberOrderedLists } from './editor/code-blocks.js';
import {
  createImageItemElement, syncImageBlockLayout, createImageRowBlock,
  createAtomicImageLine, serializeImageItemMarkdown,
} from './editor/images.js';
import {
  notifyOversizedTable, isHiddenDomElement, isLikelyLayoutTable,
  extractCleanCellMarkdown, detectCellAlign, convertHtmlTableElementToGfm,
  parseHtmlTablesToMarkdown, renderTableCellContent, getTableAlignsArray,
  readTableCellMd, createTableBlockElement, syncTableHandles,
  showTableTooltip, hideTableTooltip, showTableDropLine, hideTableDropLine,
  clearTableSelectionHighlights, serializeTableBlockToMarkdown,
  serializeTableBlockToHtml,
} from './editor/tables.js';
import {
  isAtomicBlock, createBlockElementsFromMarkdown, createLineElement,
  serializeInlineNodes, serializeLineToMarkdown, serializeEditorToMarkdown,
  getLineOfNode, placeCaretInside, exitActiveToken, exitActiveTokenLeft,
  normalizeAdjacentTextNodes, tryJumpOverClosingPair, unwrapInlineToken,
} from './editor/blocks.js';
import { createVideoModule } from './video.js';
import { createContextMenuModule } from './editor/context-menu.js';
import { createClippingModule } from './clipping.js';
import {
  createHighlightId, normalizeHighlightColor, applyHighlightRange, paintHighlight,
  queryAllHighlightEls, hasHighlightInDom,
} from './highlighter.js';
import {
  getWindowScrollOffset, findScrollContainerAtPoint, findScrollContainerForRect,
  getScrollContainerSelector, resolveScrollContainer,
  computePinnedAnchor, computePinnedViewportPos, computePinnedContainerClip,
  promoteDrawingIfCrossesContainer,
} from './scroll-anchor.js';
import { createAnnotationUndoController } from './annotation-history.js';
import { createEditorMounter } from './editor/mount-editor.js';
import { dataURLToBlob, createScreenshotOverlayModule } from './screenshot-overlay.js';

(() => {
  'use strict';
  globalThis.__WN_T = t;
  hooks.showToast = (...a) => showToast(...a);
  hooks.getShadowSelection = () => getShadowSelection();
  hooks.extractFormulaTexFromElement = (...a) => extractFormulaTexFromElement(...a);
  hooks.domNodeToMarkdown = (...a) => domNodeToMarkdown(...a);
  hooks.parseHtmlTablesToMarkdown = parseHtmlTablesToMarkdown;
  Object.defineProperty(state, 'shadow', {
    get() { return shadow; },
    set(v) { shadow = v; },
    configurable: true,
  });
  if (window.hasWebNoteInjected) return;
  window.hasWebNoteInjected = true;
  const isRestrictedPdfDoc = isRestrictedPdfDocumentMeta({
    contentType: document.contentType,
    bodyChildCount: document.body?.children?.length || 0,
    firstChildTag: document.body?.firstElementChild?.tagName || '',
    firstChildType: document.body?.firstElementChild?.getAttribute?.('type') || '',
  });
  if (isRestrictedPdfDoc) {
    chrome.runtime?.onMessage?.addListener?.((_msg, _sender, reply) => {
      reply({ ok: false, restricted: true });
    });
    return;
  }


// ── State ─────────────────────────────────────────────────────────────────────
let notes = [];
let globalNotes = [];
let highlights = [];
let rules = { hiddenUrls: [] };
let shadow = null;
let activeNoteId = null;
let currentHoveredImg = null;
let lastImageTarget = null;
let currentHoveredFormula = null;
let lastFormulaTarget = null;
let selectedFormulaEl = null;
let formulaDragCandidate = null;
let isPointerInPage = false;
let boundCommands = {};
let lastClipTriggerAt = 0;
let lockedVideoState = null;
let videoSourcePrefs = {};
let lastMousePos = null;
let sidebarSort = 'date-desc';
let sidebarGroup = 'none';

let drawings = [];
let activeTool = 'cursor'; // cursor, highlight, draw, rect, ellipse
let activeColor = '#ef4444'; // default red ink
let selectedDrawingId = null;
let toolbarState = { x: null, y: 20, min: true, vert: false, hidden: false };
let onboardingPending = false;
let onboardingDone = true;
let lastShadowPasteSeq = 0;

function insertPlainTextIntoControl(ctrl, rawText) {
  if (!ctrl || ctrl.readOnly || ctrl.disabled || typeof rawText !== 'string' || !rawText) return false;
  const isSingleLine = ctrl.tagName === 'INPUT';
  const txt = isSingleLine ? rawText.replace(/[\r\n]+/g, ' ') : rawText.replace(/\r\n/g, '\n');
  if (!txt) return false;
  const val = ctrl.value || '';
  const start = typeof ctrl.selectionStart === 'number' ? ctrl.selectionStart : val.length;
  const end = typeof ctrl.selectionEnd === 'number' ? ctrl.selectionEnd : start;
  ctrl.value = val.slice(0, start) + txt + val.slice(end);
  const caret = start + txt.length;
  try {
    ctrl.selectionStart = caret;
    ctrl.selectionEnd = caret;
  } catch (_) {}
  ctrl.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertFromPaste', data: txt }));
  return true;
}

function bindShadowClipboardShield(sh) {
  if (!sh || sh._wnClipShieldBound) return;
  sh._wnClipShieldBound = true;
  sh.addEventListener('paste', () => {
    lastShadowPasteSeq += 1;
  }, true);
  sh.addEventListener('paste', (e) => {
    e.stopPropagation();
    const t = e.target;
    if (e.defaultPrevented && t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA') && !t.readOnly && !t.disabled) {
      const plain = e.clipboardData?.getData('text/plain') || '';
      if (plain) insertPlainTextIntoControl(t, plain);
    }
  });
  sh.addEventListener('copy', (e) => {
    e.stopPropagation();
  });
  sh.addEventListener('cut', (e) => {
    e.stopPropagation();
  });
}
let onboardingTourActive = false;
let onboardingTourState = null;
let initDone = false;
let initPromise = null;
let hostObserver = null;
let urlExclusionOverridden = false;
let isToolbarDragging = false;
let lastNormUrl = '';
const WN_INSTANCE_ID = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const lifecycleAbort = new AbortController();
const lifecycleSignal = lifecycleAbort.signal;
let contextInvalidated = false;
const isExtensionContextValid = () => !contextInvalidated && !!chrome?.runtime?.id;
let hostCssReady = false;
let cachedContentCssText = null;
let lastRenderedDrawingsKey = '';
let scrollSyncRaf = null;
const scrollContainerCache = new Map();

let isEraserDragging = false;
const annotationHistory = createAnnotationUndoController({
  getCurrentUrl: () => normUrl(location.href),
  getDrawings: () => drawings,
  setDrawings: (v) => { drawings = v; },
  getHighlights: () => highlights,
  setHighlights: (v) => { highlights = v; },
  normUrl,
  clearSelection: () => { selectedDrawingId = null; },
  saveDrawings: () => saveDrawings(),
  renderDrawings: (f) => renderDrawings(f),
  saveHighlights: () => saveHighlights(),
  queryAllHighlightEls,
  paintMissingPageHighlights: () => paintMissingPageHighlights(),
  syncHighlightKeepAliveObserver: () => syncHighlightKeepAliveObserver(),
  getActiveTool: () => activeTool,
  getSelectedDrawingId: () => selectedDrawingId,
});
const getPageAnnotations = () => annotationHistory.getPageAnnotations();
const saveDrawingSnapshot = (pre) => annotationHistory.saveSnapshot(pre);
const performUndo = () => annotationHistory.performUndo();
const performRedo = () => annotationHistory.performRedo();
annotationHistory.bindHostOwnershipRelease(lifecycleSignal);



document.addEventListener('pointermove', (e) => {
  lastMousePos = { x: e.clientX, y: e.clientY };
  const host = document.querySelector('#webnote-shadow-host');
  isPointerInPage = !(host && (e.target === host || host.contains(e.target)));
}, { passive: true, capture: true, signal: lifecycleSignal });

let activeHlColor = '#fef08a';

// ── URL Helpers ──────────────────────────────────────────────────────────────

function isUrlExcluded() {
  const list = rules?.hiddenUrls || [];
  const href = location.href.toLowerCase();
  return list.some(r => {
    const kw = (r || '').trim().toLowerCase();
    return kw && href.includes(kw);
  });
}

// ── Note Migration (old schema → new schema) ──────────────────────────────────

async function refreshBoundCommands() {
  try {
    chrome.runtime.sendMessage({ action: 'GET_BOUND_COMMANDS' }, (res) => {
      if (!chrome.runtime.lastError && res?.commands) {
        boundCommands = res.commands;
      }
    });
  } catch (_) {}
}

function getSidebarSortLabel(sortKey) {
  if (sortKey === 'date-asc') return t('sidebar.sortDateAsc');
  if (sortKey === 'alpha') return t('sidebar.sortAlpha');
  return t('sidebar.sortDateDesc');
}

function hasVideoSource() {
  if (lockedVideoState?.el?.isConnected || document.querySelector('video')) return true;
  const nodes = document.querySelectorAll('*');
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    if (node.id !== 'webnote-shadow-host' && node.shadowRoot?.querySelector?.('video')) return true;
  }
  return false;
}

function applyContentI18n() {
  if (!shadow) return;
  const setAttr = (root, sel, attr, key) => {
    const node = root?.querySelector(sel);
    if (node) node.setAttribute(attr, t(key));
  };
  const setText = (root, sel, key) => {
    const node = root?.querySelector(sel);
    if (node) node.textContent = t(key);
  };

  const bar = shadow.querySelector('#webnote-drawbar');
  if (bar) {
    const barTitles = [
      ['.db-min-icon', 'drawbar.openTitle'],
      ['[data-tool="cursor"]', 'drawbar.cursor'],
      ['[data-tool="highlight"]', 'drawbar.highlight'],
      ['[data-tool="draw"]', 'drawbar.draw'],
      ['#db-shape-menu', 'drawbar.shapeMenu'],
      ['[data-tool="rect"]', 'drawbar.rect'],
      ['[data-tool="ellipse"]', 'drawbar.ellipse'],
      ['[data-tool="line"]', 'drawbar.line'],
      ['[data-tool="arrow"]', 'drawbar.arrow'],
      ['[data-tool="censor-glass"]', 'drawbar.censorGlass'],
      ['[data-tool="censor-solid"]', 'drawbar.censorSolid'],
      ['#db-color-menu', 'drawbar.colorMenu'],
      ['.db-btn-new', 'drawbar.newNote'],
      ['.db-btn-list', 'drawbar.list'],
      ['.db-btn-screenshot', 'drawbar.screenshot'],
      ['#db-more-menu', 'drawbar.more'],
      ['.db-btn-undo', 'drawbar.undo'],
      ['.db-btn-redo', 'drawbar.redo'],
      ['[data-tool="eraser"]', 'drawbar.eraser'],
      ['.db-btn-clear', 'drawbar.clear'],
      ['.db-toggle-dir', 'drawbar.toggleDir'],
      ['.db-btn-close', 'drawbar.hide'],
      ['.db-btn-min', 'drawbar.min'],
      ['[data-tool="sticker-star"]', 'drawbar.stickerStar'],
      ['[data-tool="sticker-thumb"]', 'drawbar.stickerThumb'],
      ['[data-tool="sticker-heart"]', 'drawbar.stickerHeart'],
      ['[data-tool="sticker-check"]', 'drawbar.stickerCheck'],
      ['[data-tool="sticker-cross"]', 'drawbar.stickerCross'],
      ['[data-tool="sticker-warn"]', 'drawbar.stickerWarn'],
      ['[data-tool="sticker-idea"]', 'drawbar.stickerIdea'],
      ['[data-tool="sticker-rocket"]', 'drawbar.stickerRocket'],
    ];
    for (const [sel, key] of barTitles) setAttr(bar, sel, 'title', key);
  }

  const qc = shadow.querySelector('#webnote-quick-capsule');
  if (qc) {
    setAttr(qc, '#wn-qc-add', 'title', 'capsule.addTitle');
    setAttr(qc, '#wn-qc-add', 'aria-label', 'capsule.addAria');
    if (qc._syncEye) qc._syncEye();
    setAttr(qc, '#wn-qc-set', 'title', 'capsule.settingsTitle');
    setAttr(qc, '#wn-qc-set', 'aria-label', 'capsule.settingsAria');
  }

  const sb = shadow.querySelector('#webnote-sidebar');
  if (sb) {
    setAttr(sb, '.sb-search', 'placeholder', 'sidebar.searchPlaceholder');
    setAttr(sb, '.sb-refresh', 'title', 'sidebar.refresh');
    setAttr(sb, '.sb-close', 'title', 'sidebar.close');
    setText(sb, '.sb-tab[data-group="none"]', 'sidebar.tabAll');
    setText(sb, '.sb-tab[data-group="tags"]', 'sidebar.tabTags');
    setText(sb, '.sb-tab[data-group="month"]', 'sidebar.tabMonth');
    const sortBtn = sb.querySelector('.sb-sort-toggle');
    if (sortBtn) {
      sortBtn.title = t('sidebar.sortTitle');
      sortBtn.textContent = getSidebarSortLabel(sidebarSort);
    }
    updateSidebarList(sb.querySelector('.sb-search')?.value || '');
  }

  const fBox = shadow.querySelector('#wn-formula-sel-box');
  if (fBox) {
    setText(fBox, '[data-act="clip"]', 'formula.clipBtn');
    setText(fBox, '[data-act="copy"]', 'formula.copyBtn');
  }

  const pool = [...notes, ...globalNotes];
  shadow.querySelectorAll('.webnote-sticky').forEach((noteEl) => {
    const nid = noteEl.id.replace(/^note-/, '');
    const note = pool.find(n => n.id === nid);
    const pb = noteEl.querySelector('.p-btn');
    if (pb && note) pb.title = note.pinned ? t('note.unpin') : t('note.pin');
    setAttr(noteEl, '.t-inp', 'placeholder', 'note.titlePlaceholder');
    setAttr(noteEl, '.t-inp', 'title', 'note.titleHint');
    setAttr(noteEl, '.tg-btn', 'title', 'note.tags');
    setAttr(noteEl, '.c-btn', 'title', 'note.palette');
    setText(noteEl, '.op-label', 'note.opacity');
    noteEl.querySelectorAll('.ns').forEach((sw, idx) => {
      const c = NOTE_COLORS[idx];
      if (c) sw.title = c.labelKey ? t(c.labelKey) : c.label;
    });
    setAttr(noteEl, '.cp-btn', 'title', 'note.compact');
    setAttr(noteEl, '.ex-btn', 'title', 'note.focus');
    setAttr(noteEl, '.dl-btn', 'title', 'note.delete');
    setAttr(noteEl, '.focus-drag-strip', 'title', 'note.dragStrip');
    setAttr(noteEl, '.focus-exit-btn', 'title', 'note.focusExit');
    setAttr(noteEl, '.wn-find-inp', 'placeholder', 'note.findPlaceholder');
    setAttr(noteEl, '.wn-find-inp', 'aria-label', 'note.findAria');
    setAttr(noteEl, '.wn-find-prev', 'title', 'note.findPrev');
    setAttr(noteEl, '.wn-find-next', 'title', 'note.findNext');
    setAttr(noteEl, '.wn-find-toggle-rep', 'title', 'note.findToggleReplace');
    setAttr(noteEl, '.wn-find-close', 'title', 'note.findClose');
    setAttr(noteEl, '.wn-rep-inp', 'placeholder', 'note.replacePlaceholder');
    setAttr(noteEl, '.wn-rep-inp', 'aria-label', 'note.replaceAria');
    setAttr(noteEl, '.wn-rep-one', 'title', 'note.replaceOneTitle');
    setText(noteEl, '.wn-rep-one', 'note.replaceOne');
    setAttr(noteEl, '.wn-rep-all', 'title', 'note.replaceAllTitle');
    setText(noteEl, '.wn-rep-all', 'note.replaceAll');
    setAttr(noteEl, '.tag-inp', 'placeholder', 'note.tagsPlaceholder');
    const fi = noteEl.querySelector('.note-float-icon');
    if (fi && note) fi.setAttribute('data-title', note.title || t('note.untitled'));
  });

  if (onboardingTourActive) renderOnboardingStep();
}

// ── Init ──────────────────────────────────────────────────────────────────────
async function init() {
  try {
    const data = await chrome.storage.local.get(['notes', 'global_notes', 'highlights', 'rules', 'sidebarSort', 'sidebarGroup', 'drawings', 'toolbarState', 'onboardingPending', 'onboardingDone', 'videoSourcePrefs', 'uiLanguage']);
    setLocaleFromPref(data.uiLanguage, chrome.i18n?.getUILanguage?.() || navigator?.language || '');
    refreshBoundCommands();
    videoSourcePrefs = (data.videoSourcePrefs && typeof data.videoSourcePrefs === 'object') ? data.videoSourcePrefs : {};
    onboardingPending = !!data.onboardingPending;
    onboardingDone = data.onboardingDone !== undefined ? !!data.onboardingDone : !data.onboardingPending;
    notes = (data.notes || []).map(n => migrateNote({ ...n, scope: n.scope || 'page' }));
    globalNotes = (data.global_notes || []).map(n => migrateNote({ ...n, scope: 'global' }));
    highlights = data.highlights || [];
    rules = data.rules || { hiddenUrls: [] };
    sidebarSort = data.sidebarSort || 'date-desc';
    sidebarGroup = data.sidebarGroup || 'none';
    drawings = data.drawings || [];
    toolbarState = {
      x: null,
      y: 20,
      min: true,
      vert: false,
      hidden: false,
      ...((data.toolbarState && typeof data.toolbarState === 'object') ? data.toolbarState : {})
    };
    lastNormUrl = normUrl(location.href);

    injectUI();
    renderPageNotes();
    applyPageNotesVisibility();
    restoreHighlights();
    renderDrawings();
    updateBadge();
    window.addEventListener('scroll', scheduleScrollSync, { passive: true, signal: lifecycleSignal });
    document.addEventListener('scroll', scheduleScrollSync, { capture: true, passive: true, signal: lifecycleSignal });
    window.addEventListener('resize', handleWindowResize, { passive: true, signal: lifecycleSignal });
    initNavigationWatchers();
    updatePinnedPositions();
    initDone = true;
    applyPendingUrlTimestampSeek();
    console.log(`[WebNote] v${chrome.runtime.getManifest().version} ready`);
  } catch (e) {
    window.hasWebNoteInjected = false;
    console.error('[WebNote] init failed', e);
  }
}

function handleWindowResize() {
  if (!shadow) return;
  const bar = shadow.querySelector('#webnote-drawbar');
  if (bar && !isToolbarDragging) applyToolbarStateToDOM(bar, { instant: true });
  const cur = normUrl(location.href);
  notes.filter(n => normUrl(n.url) === cur && !n.pinned).forEach(n => {
    const el = shadow.querySelector(`#note-${n.id}`);
    if (el) positionNote(el, n);
  });
  globalNotes.forEach(n => {
    const el = shadow.querySelector(`#note-${n.id}`);
    if (el) positionNote(el, n);
  });
}

// ── Pin Position System ────────────────────────────────────────────────────────
// Unpinned (and all global notes): note.x, note.y = viewport coordinates
// Pinned (page notes only):        note.pageX, note.pageY = absolute page or inner-container coordinates

function makeClipId(scrollKey) {
  let h = 0;
  for (let i = 0; i < scrollKey.length; i++) {
    h = ((h << 5) - h + scrollKey.charCodeAt(i)) | 0;
  }
  return `wn-clip-${Math.abs(h).toString(36)}`;
}

function syncDrawingScrollTransforms() {
  const svg = shadow?.querySelector('#webnote-drawing-board');
  if (!svg) return;
  const { x: winX, y: winY } = getWindowScrollOffset();
  svg.style.transform = '';
  const groups = svg.querySelectorAll('g.wn-draw-group');
  groups.forEach((g) => {
    const key = g.getAttribute('data-scroll-key') || '__window__';
    if (key === '__window__') {
      g.style.display = '';
      g.setAttribute('transform', `translate(${-winX}, ${-winY})`);
      return;
    }
    const container = resolveScrollContainer(key, scrollContainerCache);
    if (!container) {
      g.style.display = 'none';
      return;
    }
    g.style.display = '';
    const r = container.getBoundingClientRect();
    g.setAttribute('transform', `translate(${r.left - container.scrollLeft}, ${r.top - container.scrollTop})`);
    const clipRect = svg.querySelector(`#${makeClipId(key)} rect`);
    if (clipRect) {
      clipRect.setAttribute('x', String(r.left));
      clipRect.setAttribute('y', String(r.top));
      clipRect.setAttribute('width', String(Math.max(0, r.width)));
      clipRect.setAttribute('height', String(Math.max(0, r.height)));
    }
  });
}

function scheduleScrollSync() {
  if (scrollSyncRaf !== null) return;
  scrollSyncRaf = requestAnimationFrame(() => {
    scrollSyncRaf = null;
    updatePinnedPositions();
  });
}

function anchorNoteToScrollContainer(el, note) {
  const clientLeft = parseFloat(el.style.left) || 0;
  const clientTop = parseFloat(el.style.top) || 0;
  const rect = el.getBoundingClientRect();
  const container = findScrollContainerForRect({
    left: clientLeft,
    top: clientTop,
    width: rect.width || note.width || 320,
    height: rect.height || note.height || 250,
  });
  const anchor = computePinnedAnchor(clientLeft, clientTop, container);
  note.pageX = anchor.pageX;
  note.pageY = anchor.pageY;
  note.x = clientLeft;
  note.y = clientTop;
  if (anchor.scrollSelector) {
    note.scrollSelector = anchor.scrollSelector;
    if (container) scrollContainerCache.set(anchor.scrollSelector, container);
  } else {
    delete note.scrollSelector;
  }
}

function applyPinnedContainerClip(el, note, pos, container) {
  if (!el) return;
  if (!note?.pinned || !note?.scrollSelector || !container || !container.isConnected || pos?.unresolved) {
    el.style.clipPath = '';
    el.style.pointerEvents = 'all';
    return;
  }
  const w = el.offsetWidth || (note.displayMode === 'icon' ? 40 : (note.width || 320));
  const h = el.offsetHeight || (note.displayMode === 'icon' ? 40 : (note.height || 250));
  const clip = computePinnedContainerClip(
    { left: pos.left, top: pos.top, right: pos.left + w, bottom: pos.top + h, width: w, height: h },
    container.getBoundingClientRect(),
  );
  el.style.clipPath = clip.clipPath;
  el.style.pointerEvents = clip.clippedOut ? 'none' : 'all';
}

function updatePinnedPositions() {
  if (!shadow) return;
  const cur = normUrl(location.href);
  notes.filter(n => n.scope !== 'global' && normUrl(n.url) === cur && n.pinned).forEach(note => {
    const el = shadow.querySelector(`#note-${note.id}`);
    if (!el) return;
    const container = note.scrollSelector ? resolveScrollContainer(note.scrollSelector, scrollContainerCache) : null;
    const pos = computePinnedViewportPos(note, container);
    el.style.left = `${pos.left}px`;
    el.style.top = `${pos.top}px`;
    applyPinnedContainerClip(el, note, pos, container);
  });
  syncDrawingScrollTransforms();
}

// ── UI Shell ──────────────────────────────────────────────────────────────────

function bindLongPressPlus(btn, onShortPress, onLongPress) {
  if (!btn || btn._wnLongPressBound) return;
  btn._wnLongPressBound = true;
  const ring = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  ring.setAttribute('class', 'wn-lp-ring');
  ring.setAttribute('viewBox', '0 0 40 40');
  ring.innerHTML = '<circle class="wn-lp-track" cx="20" cy="20" r="18"/><circle class="wn-lp-prog" cx="20" cy="20" r="18"/>';
  btn.appendChild(ring);

  let timer = null;
  let holding = false;
  let suppressClick = false;

  const cancel = () => {
    clearTimeout(timer);
    timer = null;
    holding = false;
    btn.classList.remove('wn-charging');
  };

  btn.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || !e.isPrimary) return;
    suppressClick = false;
    holding = true;
    btn.classList.remove('wn-lp-pop');
    void btn.offsetWidth;
    btn.classList.add('wn-charging');
    timer = setTimeout(() => {
      if (!holding) return;
      holding = false;
      suppressClick = true;
      btn.classList.remove('wn-charging');
      btn.classList.add('wn-lp-pop');
      setTimeout(() => btn.classList.remove('wn-lp-pop'), 260);
      onLongPress();
    }, 450);
  });

  btn.addEventListener('pointerup', () => { if (holding) cancel(); });
  btn.addEventListener('pointerleave', cancel);
  btn.addEventListener('pointercancel', cancel);
  btn.addEventListener('click', (e) => {
    if (suppressClick) {
      e.preventDefault();
      e.stopImmediatePropagation();
      suppressClick = false;
      return;
    }
    onShortPress(e);
  });
}

const HOST_CSS_BASE = 'position:fixed;top:0;left:0;right:0;bottom:0;width:100vw;height:100vh;z-index:2147483647;pointer-events:none;overflow:visible;display:block;transform:none;filter:none;margin:0;padding:0;border:0;';
const HOST_CSS_HIDDEN = HOST_CSS_BASE + 'visibility:hidden;opacity:0;';
const HOST_CSS_VISIBLE = HOST_CSS_BASE + 'visibility:visible;opacity:1;';

function revealHost(host) {
  if (hostCssReady) return;
  hostCssReady = true;
  const targetHost = host || document.querySelector('#webnote-shadow-host');
  if (targetHost) {
    targetHost.classList.remove('wn-css-pending');
    targetHost.style.cssText = HOST_CSS_VISIBLE;
  }
  if (shadow) {
    shadow.querySelectorAll('.wn-css-pending').forEach(el => el.classList.remove('wn-css-pending'));
  }
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      if (!shadow) return;
      shadow.querySelectorAll('.wn-no-anim').forEach(el => el.classList.remove('wn-no-anim'));
    });
  });
}

function loadContentCssIntoShadow(targetShadow, host) {
  if (!isExtensionContextValid()) {
    cleanupOnContextInvalidated();
    return;
  }
  const version = chrome.runtime.getManifest?.().version || '1.0.0';
  const cssUrl = `${chrome.runtime.getURL('content.css')}?v=${encodeURIComponent(version)}&b=${encodeURIComponent(WN_INSTANCE_ID)}`;
  if (cachedContentCssText) {
    const st = document.createElement('style');
    st.setAttribute('data-wn-main-css', '1');
    st.textContent = cachedContentCssText;
    targetShadow.appendChild(st);
    revealHost(host);
    return;
  }
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = cssUrl;
  let settled = false;
  const onDone = () => {
    if (settled) return;
    settled = true;
    if (!isExtensionContextValid()) {
      cleanupOnContextInvalidated();
      return;
    }
    try {
      const sheet = link.sheet;
      if (sheet && sheet.cssRules) {
        cachedContentCssText = Array.from(sheet.cssRules).map(r => r.cssText).join('\n');
      }
    } catch (_) {}
    revealHost(host);
  };
  link.onload = onDone;
  link.onerror = onDone;
  setTimeout(onDone, 3000);
  targetShadow.appendChild(link);
}

function ensureHostObserver() {
  if (hostObserver || !document.documentElement) return;
  hostObserver = new MutationObserver(() => {
    if (!isExtensionContextValid()) {
      cleanupOnContextInvalidated();
      return;
    }
    const mountParent = document.documentElement || document.body;
    if (!mountParent) return;
    const host = document.querySelector('#webnote-shadow-host');
    if (host && !host.isConnected) {
      mountParent.appendChild(host);
    } else if (!host && initDone) {
      ensureHostAttached();
    }
  });
  hostObserver.observe(document.documentElement, { childList: true });
}

function ensureHostAttached() {
  if (!isExtensionContextValid()) {
    cleanupOnContextInvalidated();
    return;
  }
  const mountParent = document.documentElement || document.body;
  if (!mountParent) return;
  const host = document.querySelector('#webnote-shadow-host');
  if (!host || host.dataset.wnInstance !== WN_INSTANCE_ID || !shadow || !shadow.querySelector('#webnote-drawbar')) {
    injectUI();
    renderPageNotes();
    applyPageNotesVisibility();
    renderDrawings(true);
    updatePinnedPositions();
    return;
  }
  if (!host.isConnected || host.parentNode !== mountParent) {
    mountParent.appendChild(host);
  }
  host.style.cssText = hostCssReady ? HOST_CSS_VISIBLE : HOST_CSS_HIDDEN;
  updatePinnedPositions();
}

function getClampedToolbarCoords(targetW, targetH) {
  if (typeof toolbarState.x !== 'number' || typeof toolbarState.y !== 'number' || isNaN(toolbarState.x) || isNaN(toolbarState.y)) {
    return null;
  }
  const maxW = Math.max(0, (window.innerWidth || 900) - targetW);
  const maxH = Math.max(0, (window.innerHeight || 600) - targetH);
  return {
    x: Math.max(0, Math.min(toolbarState.x, maxW)),
    y: Math.max(0, Math.min(toolbarState.y, maxH))
  };
}

function measureToolbarExpandedSize(bar, vertOverride) {
  if (!shadow || !bar) return { w: 300, h: 42 };
  const isVert = typeof vertOverride === 'boolean' ? vertOverride : !!toolbarState.vert;
  const ghost = bar.cloneNode(true);
  ghost.style.visibility = 'hidden';
  ghost.style.position = 'absolute';
  ghost.style.pointerEvents = 'none';
  ghost.style.width = 'max-content';
  ghost.style.height = 'auto';
  ghost.style.display = 'flex';
  ghost.classList.remove('minimized');
  ghost.classList.toggle('vertical', isVert);
  shadow.appendChild(ghost);
  void ghost.offsetWidth;
  const w = isVert ? Math.max(ghost.offsetWidth, 42) : Math.max(ghost.offsetWidth, 300);
  const h = isVert ? Math.max(ghost.offsetHeight, 300) : Math.max(ghost.offsetHeight, 42);
  shadow.removeChild(ghost);
  return { w, h };
}

function applyToolbarStateToDOM(bar, opts = {}) {
  if (!bar) return;
  const instant = !!opts.instant;
  if (instant) bar.classList.add('wn-no-anim');

  const releaseNoAnim = () => {
    if (instant && hostCssReady) {
      void bar.offsetWidth;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => bar.classList.remove('wn-no-anim'));
      });
    }
  };

  const shouldHide = !!toolbarState.hidden || (isUrlExcluded() && !urlExclusionOverridden);
  bar.classList.toggle('vertical', !!toolbarState.vert);
  bar.classList.toggle('minimized', !!toolbarState.min);
  const dirBtn = bar.querySelector('.db-toggle-dir');
  if (dirBtn) dirBtn.innerHTML = toolbarState.vert ? ICONS.horiz : ICONS.vert;
  const minBtn = bar.querySelector('.db-btn-min');
  if (minBtn) minBtn.innerHTML = toolbarState.vert ? ICONS.up : ICONS.left;
  if (toolbarState.min && activeTool !== 'cursor') {
    activeTool = 'cursor';
    bar.querySelectorAll('.db-tool[data-tool]').forEach(b => b.classList.toggle('active', b.dataset.tool === 'cursor'));
    const svg = shadow?.querySelector('#webnote-drawing-board');
    if (svg) {
      svg.style.pointerEvents = 'none';
      svg.classList.add('wn-passthrough');
    }
  }
  bar.style.display = shouldHide ? 'none' : 'flex';
  if (shouldHide) {
    releaseNoAnim();
    return;
  }

  let targetW = 40;
  let targetH = 40;
  if (!toolbarState.min) {
    const rect = bar.getBoundingClientRect();
    if (rect.width > 60 && rect.height > 30) {
      targetW = rect.width;
      targetH = rect.height;
    } else {
      const sz = measureToolbarExpandedSize(bar, !!toolbarState.vert);
      targetW = sz.w;
      targetH = sz.h;
    }
  } else {
    bar.style.width = '';
    bar.style.height = '';
  }

  const coords = getClampedToolbarCoords(targetW, targetH);
  if (coords) {
    bar.style.left = `${coords.x}px`;
    bar.style.top = `${coords.y}px`;
    bar.style.right = 'auto';
    bar.style.bottom = 'auto';
    bar.style.transform = 'none';
  } else {
    bar.style.left = '';
    bar.style.top = '';
    bar.style.right = '';
    bar.style.bottom = '';
    bar.style.transform = '';
  }
  releaseNoAnim();
}

function injectUI() {
  if (!isExtensionContextValid()) {
    cleanupOnContextInvalidated();
    return;
  }
  const mountParent = document.documentElement || document.body;
  if (!mountParent) return;
  let ex = document.querySelector('#webnote-shadow-host');
  if (ex && ex.dataset.wnInstance !== WN_INSTANCE_ID) {
    ex.remove();
    ex = null;
  }
  let host;
  if (ex) {
    host = ex;
    host.style.cssText = hostCssReady ? HOST_CSS_VISIBLE : HOST_CSS_HIDDEN;
    if (host.parentNode !== mountParent) mountParent.appendChild(host);
    shadow = ex.shadowRoot || ex.attachShadow({ mode: 'open' });
  } else {
    host = document.createElement('div');
    host.id = 'webnote-shadow-host';
    host.dataset.wnInstance = WN_INSTANCE_ID;
    host.style.cssText = hostCssReady ? HOST_CSS_VISIBLE : HOST_CSS_HIDDEN;
    mountParent.appendChild(host);
    shadow = host.attachShadow({ mode: 'open' });
  }
  bindShadowClipboardShield(shadow);
  ensureHostObserver();

  if (shadow.querySelector('#webnote-drawbar')) {
    applyToolbarStateToDOM(shadow.querySelector('#webnote-drawbar'), { instant: true });
    return;
  }

  if (!hostCssReady) {
    host.classList.add('wn-css-pending');
  }
  loadContentCssIntoShadow(shadow, host);

  const baseStyle = document.createElement('style');
  // Critical FOUC protection before external content.css finishes loading
  baseStyle.textContent = `
    :host(.wn-css-pending) .webnote-sticky,
    :host(.wn-css-pending) .nc-dp,
    :host(.wn-css-pending) .wn-ctx-menu,
    :host(.wn-css-pending) #webnote-quick-capsule,
    :host(.wn-css-pending) .webnote-sidebar,
    :host(.wn-css-pending) .webnote-drawbar {
      visibility: hidden !important;
      opacity: 0 !important;
      pointer-events: none !important;
    }
    .webnote-drawbar.wn-no-anim,
    .webnote-sticky.wn-no-anim {
      transition: none !important;
      animation: none !important;
    }
    .hidden:not(.webnote-sidebar),
    .webnote-sticky.wn-page-hidden,
    #webnote-drawing-board.wn-page-hidden {
      display: none !important;
    }
    .webnote-sidebar {
      position: fixed;
      top: 10px;
      right: 10px;
      bottom: 10px;
      width: 332px;
      z-index: 2147483645;
      box-sizing: border-box;
      transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .webnote-sidebar.hidden {
      transform: translateX(calc(100% + 24px));
    }
    .webnote-sidebar:not(.hidden) {
      transform: translateX(0);
    }
    .webnote-drawbar {
      position: fixed;
      z-index: 2147483647;
      box-sizing: border-box;
      display: flex;
      align-items: center;
    }
    .webnote-drawbar.minimized {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      overflow: hidden;
      padding: 0;
      background: rgba(255, 255, 255, 0.96);
    }
    .webnote-drawbar.minimized .db-full {
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
    }
    .webnote-drawbar.minimized .db-min-icon {
      opacity: 1;
      pointer-events: all;
      display: flex;
    }
    .webnote-drawbar:not(.minimized) .db-min-icon {
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
    }
  `;
  shadow.appendChild(baseStyle);

  // SVG Drawing Overlay (viewport-sized; per-scroll-container groups apply exact transforms)
  const svgNS = "http://www.w3.org/2000/svg";
  const svgOverlay = document.createElementNS(svgNS, "svg");
  svgOverlay.id = 'webnote-drawing-board';
  svgOverlay.style.cssText = 'position:absolute;top:0;left:0;width:100vw;height:100vh;overflow:visible;pointer-events:none;z-index:100;';
  shadow.appendChild(svgOverlay);

  // Drawing Toolbar
  const drawBar = document.createElement('div');
  drawBar.id = 'webnote-drawbar';
  drawBar.className = `webnote-drawbar wn-no-anim ${toolbarState.vert ? 'vertical' : ''} ${toolbarState.min ? 'minimized' : ''}`;
  drawBar.style.pointerEvents = 'all';

  drawBar.innerHTML = `
    <div class="db-min-icon" title="${escapeHtml(t('drawbar.openTitle'))}">${ICONS.highlighter}</div>
    <div class="db-full">
      <button class="db-tool active" data-tool="cursor" title="${escapeHtml(t('drawbar.cursor'))}">${ICONS.cursor}</button>
      <button class="db-tool" data-tool="highlight" title="${escapeHtml(t('drawbar.highlight'))}">${ICONS.highlighter}</button>
      <button class="db-tool" data-tool="draw" title="${escapeHtml(t('drawbar.draw'))}">${ICONS.pen}</button>
      <div class="db-group-wrap">
        <button class="db-tool has-submenu" id="db-shape-menu" data-tool="rect" title="${escapeHtml(t('drawbar.shapeMenu'))}">${ICONS.rect}</button>
        <div class="db-sub-menu hidden" id="db-shape-popup">
          <button class="db-tool" data-tool="rect" title="${escapeHtml(t('drawbar.rect'))}">${ICONS.rect}</button>
          <button class="db-tool" data-tool="ellipse" title="${escapeHtml(t('drawbar.ellipse'))}">${ICONS.circle}</button>
          <button class="db-tool" data-tool="line" title="${escapeHtml(t('drawbar.line'))}">${ICONS.line}</button>
          <button class="db-tool" data-tool="arrow" title="${escapeHtml(t('drawbar.arrow'))}">${ICONS.arrow}</button>
          <div class="db-shape-sep"></div>
          <button class="db-tool" data-tool="censor-glass" title="${escapeHtml(t('drawbar.censorGlass'))}">${ICONS.censorGlass}</button>
          <button class="db-tool" data-tool="censor-solid" title="${escapeHtml(t('drawbar.censorSolid'))}">${ICONS.censorSolid}</button>
        </div>
      </div>
      <div class="db-group-wrap">
        <button class="db-tool has-submenu" id="db-color-menu" title="${escapeHtml(t('drawbar.colorMenu'))}"><span class="db-color-dot" style="background:${activeColor};"></span></button>
        <div class="db-sub-menu db-colors hidden" id="db-color-popup">
          <div class="db-color active" data-c="#ef4444" style="background:#ef4444;"></div>
          <div class="db-color" data-c="#3b82f6" style="background:#3b82f6;"></div>
          <div class="db-color" data-c="#22c55e" style="background:#22c55e;"></div>
          <div class="db-color" data-c="#eab308" style="background:#eab308;"></div>
          <div class="db-color" data-c="#1e293b" style="background:#1e293b;"></div>
        </div>
      </div>
      <div class="db-sep"></div>
      <button class="db-tool db-btn-new" title="${escapeHtml(t('drawbar.newNote'))}">${ICONS.plus}</button>
      <button class="db-tool db-btn-list" title="${escapeHtml(t('drawbar.list'))}">${ICONS.list}</button>
      <div class="db-sep"></div>
      <button class="db-tool db-btn-screenshot" title="${escapeHtml(t('drawbar.screenshot'))}">${ICONS.camera}</button>
      <div class="db-group-wrap">
        <button class="db-tool has-submenu" id="db-more-menu" title="${escapeHtml(t('drawbar.more'))}">${ICONS.more}</button>
        <div class="db-sub-menu db-more-menu hidden" id="db-more-popup">
          <div class="db-more-row">
            <button class="db-tool db-btn-undo" title="${escapeHtml(t('drawbar.undo'))}">${ICONS.undo}</button>
            <button class="db-tool db-btn-redo" title="${escapeHtml(t('drawbar.redo'))}">${ICONS.redo}</button>
            <button class="db-tool" data-tool="eraser" title="${escapeHtml(t('drawbar.eraser'))}">${ICONS.eraser}</button>
            <button class="db-tool db-btn-clear" title="${escapeHtml(t('drawbar.clear'))}">${ICONS.trash}</button>
            <button class="db-tool db-toggle-dir" title="${escapeHtml(t('drawbar.toggleDir'))}">${toolbarState.vert ? ICONS.horiz : ICONS.vert}</button>
            <button class="db-tool db-btn-close" title="${escapeHtml(t('drawbar.hide'))}">${ICONS.close}</button>
          </div>
          <div class="db-more-sep"></div>
          <div class="db-sticker-grid" id="db-sticker-popup">
            <button class="db-tool db-sticker-btn" data-tool="sticker-star" title="${escapeHtml(t('drawbar.stickerStar'))}">⭐</button>
            <button class="db-tool db-sticker-btn" data-tool="sticker-thumb" title="${escapeHtml(t('drawbar.stickerThumb'))}">👍</button>
            <button class="db-tool db-sticker-btn" data-tool="sticker-heart" title="${escapeHtml(t('drawbar.stickerHeart'))}">❤️</button>
            <button class="db-tool db-sticker-btn" data-tool="sticker-check" title="${escapeHtml(t('drawbar.stickerCheck'))}">✅</button>
            <button class="db-tool db-sticker-btn" data-tool="sticker-cross" title="${escapeHtml(t('drawbar.stickerCross'))}">❌</button>
            <button class="db-tool db-sticker-btn" data-tool="sticker-warn" title="${escapeHtml(t('drawbar.stickerWarn'))}">⚠️</button>
            <button class="db-tool db-sticker-btn" data-tool="sticker-idea" title="${escapeHtml(t('drawbar.stickerIdea'))}">💡</button>
            <button class="db-tool db-sticker-btn" data-tool="sticker-rocket" title="${escapeHtml(t('drawbar.stickerRocket'))}">🚀</button>
          </div>
        </div>
      </div>
      <button class="db-tool db-btn-min" title="${escapeHtml(t('drawbar.min'))}">${toolbarState.vert ? ICONS.up : ICONS.left}</button>
    </div>
  `;
  applyToolbarStateToDOM(drawBar, { instant: true });
  shadow.appendChild(drawBar);

  // Variant A: True Transparent-Exterior In-Page Quick Capsule
  const qc = document.createElement('div');
  qc.id = 'webnote-quick-capsule';
  qc.className = 'wn-quick-capsule hidden';
  const QC_EYE_OPEN = `<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>`;
  const QC_EYE_CLOSED = `<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c6.5 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3.5 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/>`;
  qc.innerHTML = `
    <button class="wn-qc-btn primary" id="wn-qc-add" title="${escapeHtml(t('capsule.addTitle'))}" aria-label="${escapeHtml(t('capsule.addAria'))}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
    </button>
    <button class="wn-qc-btn" id="wn-qc-eye" title="${escapeHtml(t('capsule.eyeHideTitle'))}" aria-label="${escapeHtml(t('capsule.eyeAria'))}">
      <svg id="wn-qc-eye-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${QC_EYE_OPEN}</svg>
    </button>
    <button class="wn-qc-btn" id="wn-qc-set" title="${escapeHtml(t('capsule.settingsTitle'))}" aria-label="${escapeHtml(t('capsule.settingsAria'))}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>
    </button>`;
  shadow.appendChild(qc);

  const syncCapsuleEye = () => {
    const btn = qc.querySelector('#wn-qc-eye');
    const svgEl = qc.querySelector('#wn-qc-eye-svg');
    if (svgEl) svgEl.innerHTML = pageNotesHidden ? QC_EYE_CLOSED : QC_EYE_OPEN;
    if (btn) {
      btn.classList.toggle('is-hidden-state', pageNotesHidden);
      btn.title = pageNotesHidden ? t('capsule.eyeShowTitle') : t('capsule.eyeHideTitle');
      btn.setAttribute('aria-label', t('capsule.eyeAria'));
    }
  };
  qc._syncEye = syncCapsuleEye;
  qc.addEventListener('click', (e) => e.stopPropagation());
  bindLongPressPlus(
    qc.querySelector('#wn-qc-add'),
    () => {
      urlExclusionOverridden = true;
      if (pageNotesHidden) { pageNotesHidden = false; }
      applyPageNotesVisibility();
      syncCapsuleEye();
      const created = createNote({ x: Math.max(40, (window.innerWidth || 900) - 370), y: 76, scope: 'page' });
      if (onboardingTourActive && onboardingTourState?.stepId === 'create-page') {
        advanceOnboardingTourFromAction('create-page', created);
      } else {
        qc.classList.add('hidden');
      }
    },
    () => {
      urlExclusionOverridden = true;
      if (pageNotesHidden) { pageNotesHidden = false; }
      applyPageNotesVisibility();
      syncCapsuleEye();
      const created = createNote({ x: Math.max(40, (window.innerWidth || 900) - 370), y: 76, scope: 'global' });
      if (onboardingTourActive && onboardingTourState?.stepId === 'create-global') {
        advanceOnboardingTourFromAction('create-global', created);
      } else {
        qc.classList.add('hidden');
      }
    }
  );
  qc.querySelector('#wn-qc-eye').onclick = () => {
    pageNotesHidden = !pageNotesHidden;
    if (!pageNotesHidden && isUrlExcluded()) urlExclusionOverridden = true;
    applyPageNotesVisibility();
    syncCapsuleEye();
  };
  qc.querySelector('#wn-qc-set').onclick = () => {
    const goSettingsHash = onboardingTourActive ? '#settings' : '';
    if (onboardingTourActive) endOnboardingTour({ markDone: true, keepDemoNote: false });
    qc.classList.add('hidden');
    try { chrome.runtime.sendMessage(goSettingsHash ? { action: 'OPEN_SETTINGS', hash: goSettingsHash } : { action: 'OPEN_SETTINGS' }); } catch (_) {}
  };
  document.addEventListener('mousedown', (e) => {
    if (!qc.classList.contains('hidden') && !onboardingTourActive) {
      const path = e.composedPath ? e.composedPath() : [];
      if (!path.includes(qc)) qc.classList.add('hidden');
    }
  }, { signal: lifecycleSignal });

  // Titleless Hairline-Divided Sidebar (Style 2 Underline Tabs, No Bottom Button)
  const sb = document.createElement('div');
  sb.id = 'webnote-sidebar';
  sb.className = 'webnote-sidebar hidden';
  sb.style.pointerEvents = 'all';
  const SORT_ORDER = ['date-desc', 'date-asc', 'alpha'];
  if (!SORT_ORDER.includes(sidebarSort)) sidebarSort = 'date-desc';

  sb.innerHTML = `
    <div class="sb-top-row">
      <input class="sb-search" placeholder="${escapeHtml(t('sidebar.searchPlaceholder'))}" type="text">
      <button class="icon-btn sb-refresh" title="${escapeHtml(t('sidebar.refresh'))}">${ICONS.refresh}</button>
      <button class="icon-btn sb-close" title="${escapeHtml(t('sidebar.close'))}">${ICONS.close}</button>
    </div>
    <div class="sb-filter-bar">
      <div class="sb-tabs">
        <button class="sb-tab ${sidebarGroup === 'none' ? 'active' : ''}" data-group="none">${escapeHtml(t('sidebar.tabAll'))}</button>
        <button class="sb-tab ${sidebarGroup === 'tags' ? 'active' : ''}" data-group="tags">${escapeHtml(t('sidebar.tabTags'))}</button>
        <button class="sb-tab ${sidebarGroup === 'month' ? 'active' : ''}" data-group="month">${escapeHtml(t('sidebar.tabMonth'))}</button>
      </div>
      <button class="sb-sort-toggle" title="${escapeHtml(t('sidebar.sortTitle'))}">${escapeHtml(getSidebarSortLabel(sidebarSort))}</button>
    </div>
    <div class="sb-notes"></div>`;
  shadow.appendChild(sb);

  sb.querySelector('.sb-refresh').onclick = () => updateSidebarList(sb.querySelector('.sb-search').value);
  sb.querySelector('.sb-close').onclick = toggleSidebar;
  sb.querySelector('.sb-search').oninput = (e) => updateSidebarList(e.target.value);
  sb.querySelectorAll('.sb-tab').forEach(tab => {
    tab.onclick = () => {
      sidebarGroup = tab.dataset.group;
      sb.querySelectorAll('.sb-tab').forEach(t => t.classList.toggle('active', t === tab));
      saveSidebarPrefs();
      updateSidebarList(sb.querySelector('.sb-search').value);
    };
  });
  sb.querySelector('.sb-sort-toggle').onclick = (e) => {
    const idx = SORT_ORDER.indexOf(sidebarSort);
    sidebarSort = SORT_ORDER[(idx + 1) % SORT_ORDER.length];
    e.currentTarget.textContent = getSidebarSortLabel(sidebarSort);
    saveSidebarPrefs();
    updateSidebarList(sb.querySelector('.sb-search').value);
  };

  setupDrawingBoard(svgOverlay, drawBar);
}

// ── Note Creation ─────────────────────────────────────────────────────────────
function defaultNoteTitle() {
  try {
    const h = (location.hostname || '').replace(/^www\./i, '');
    return h || t('note.defaultTitle');
  } catch (_) { return t('note.defaultTitle'); }
}

function computeCascadePosition(baseX, baseY, width, height) {
  const cur = normUrl(location.href);
  const occupied = [...globalNotes, ...notes.filter(n => normUrl(n.url) === cur)].map(n => {
    if (n.scope !== 'global' && n.pinned) {
      const container = n.scrollSelector ? resolveScrollContainer(n.scrollSelector, scrollContainerCache) : null;
      const pos = computePinnedViewportPos(n, container);
      return { x: pos.left, y: pos.top };
    }
    return { x: n.x ?? 60, y: n.y ?? 120 };
  });
  return computeCascadeCoords(baseX, baseY, width, height, occupied, {
    width: window.innerWidth || 800,
    height: window.innerHeight || 600,
  });
}

function createNote(opts = {}) {
  const isGlobal = opts.scope === 'global';
  const width = opts.width || 320;
  const height = opts.height || 250;
  const rawX = opts.x ?? 60;
  const rawY = opts.y ?? 120;
  const { x: vx, y: vy } = opts.exactPos
    ? {
        x: Math.max(16, Math.min(rawX, (window.innerWidth || 800) - width - 16)),
        y: Math.max(16, Math.min(rawY, (window.innerHeight || 600) - height - 16)),
      }
    : computeCascadePosition(rawX, rawY, width, height);
  const note = {
    id: Date.now().toString(),
    scope: isGlobal ? 'global' : 'page',
    url: isGlobal ? 'global://' : normUrl(location.href),
    title: opts.title || (isGlobal ? t('note.globalTitle') : defaultNoteTitle()),
    content: opts.content || '',
    tags: opts.tags || [],
    x: vx, y: vy,
    pageX: vx + scrollX, pageY: vy + scrollY,
    width,
    height,
    displayMode: opts.displayMode || 'full',
    color: opts.color || null,
    opacity: typeof opts.opacity === 'number' ? opts.opacity : 0.76,
    pinned: false,
  };
  activeNoteId = note.id;
  if (isGlobal) globalNotes.push(note);
  else notes.push(note);
  saveNote(note);
  renderNote(note);
  updateSidebarList();
  updateBadge();
  if (opts.focus !== false) {
    setTimeout(() => {
      const nb = shadow?.querySelector(`#note-${note.id} .nb`);
      if (nb) nb.focus();
    }, 30);
  }
  return note;
}

function revealAllPageNotesOnAction() {
  urlExclusionOverridden = true;
  if (pageNotesHidden) pageNotesHidden = false;
  applyPageNotesVisibility();
  const qc = shadow?.querySelector('#webnote-quick-capsule');
  if (qc?._syncEye) qc._syncEye();
}

function createStandardPageNoteAtLastTarget(text = '', scope = 'page') {
  revealAllPageNotesOnAction();
  const t = lastTarget || document.body || document.documentElement;
  const r = t.getBoundingClientRect ? t.getBoundingClientRect() : { left: 60, top: 80 };
  return createNote({
    x: Math.max(40, (r.left || 40) + 10),
    y: Math.max(60, (r.top || 60) + 10),
    content: text || '',
    scope: scope === 'global' ? 'global' : 'page',
  });
}

function createFocusNoteAtCursor(opts = {}) {
  revealAllPageNotesOnAction();
  const width = 320;
  const height = 240;
  const pos = (opts && typeof opts.x === 'number' && typeof opts.y === 'number')
    ? { x: opts.x, y: opts.y }
    : (lastMousePos ? { x: lastMousePos.x - 16, y: lastMousePos.y - 16 } : null);
  const x = pos ? pos.x : Math.round(((window.innerWidth || 900) - width) / 2);
  const y = pos ? pos.y : Math.round(((window.innerHeight || 600) - height) / 2);
  const created = createNote({
    x,
    y,
    width,
    height,
    exactPos: true,
    scope: 'page',
    displayMode: 'focus',
    focus: true,
  });
  if (onboardingTourActive && onboardingTourState?.stepId === 'shortcuts-clip') {
    completeOnboardingShortcutTry('focus', created);
  }
  return created;
}

// ── Render ────────────────────────────────────────────────────────────────────
function renderNote(note) {
  if (!shadow || shadow.querySelector(`#note-${note.id}`)) return;
  const el = document.createElement('div');
  el.id = `note-${note.id}`;
  el.className = 'webnote-sticky wn-no-anim';
  el.setAttribute('data-scope', note.scope === 'global' ? 'global' : 'page');
  el.style.pointerEvents = 'all';
  el.innerHTML = noteHTML(note);
  shadow.appendChild(el);
  applyStyle(el, note);
  positionNote(el, note);
  bindEvents(el, note);
  if (pageNotesHidden || (isUrlExcluded() && !urlExclusionOverridden)) {
    el.classList.add('wn-page-hidden');
  }
  if (hostCssReady) {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => el.classList.remove('wn-no-anim'));
    });
  }
}

function noteHTML(note) {
  const nc = NOTE_COLORS.map(c =>
    `<div class="sw ns" data-c="${c.v ?? ''}" style="background:${c.bg};${c.v === null ? 'border:1.5px solid #cbd5e1;' : ''}" title="${escapeHtml(c.labelKey ? t(c.labelKey) : c.label)}"></div>`
  ).join('');
  const chips = note.tags.map(tg => {
    const safe = escapeHtml(tg);
    return `<span class="tag-chip">${safe}<button class="tag-rm" data-t="${safe}">×</button></span>`;
  }).join('');

  const scopeControl = note.scope === 'global'
    ? ''
    : `<button class="icon-btn p-btn ${note.pinned ? 'pinned' : ''}" title="${escapeHtml(note.pinned ? t('note.unpin') : t('note.pin'))}">${note.pinned ? ICONS.pinned : ICONS.pin}</button>`;

  return `
  <div class="nh">
    <div class="nh-l">
      ${scopeControl}
      <input class="t-inp" value="${note.title.replace(/"/g, '&quot;')}" placeholder="${escapeHtml(t('note.titlePlaceholder'))}" title="${escapeHtml(t('note.titleHint'))}" readonly>
    </div>
    <div class="nh-r">
      <button class="icon-btn tg-btn" title="${escapeHtml(t('note.tags'))}">${ICONS.tags}</button>
      <div class="dp-wrap">
        <button class="icon-btn c-btn" title="${escapeHtml(t('note.palette'))}">${ICONS.palette}</button>
        <div class="dp nc-dp hidden">
          <div class="op-row">
            <span class="op-label">${escapeHtml(t('note.opacity'))}</span>
            <input type="range" class="op-slider" min="0" max="100" value="${Math.round((note.opacity ?? 0.76) * 100)}">
            <span class="op-val">${Math.round((note.opacity ?? 0.76) * 100)}%</span>
          </div>
          <div class="nc-swatches">${nc}</div>
        </div>
      </div>
      <button class="icon-btn cp-btn" title="${escapeHtml(t('note.compact'))}">${ICONS.compact}</button>
      <button class="icon-btn ex-btn" title="${escapeHtml(t('note.focus'))}">${ICONS.expand}</button>
      <button class="icon-btn dl-btn" title="${escapeHtml(t('note.delete'))}">${ICONS.trash}</button>
    </div>
  </div>
  <div class="focus-drag-strip" title="${escapeHtml(t('note.dragStrip'))}"></div>
  <button class="focus-exit-btn" title="${escapeHtml(t('note.focusExit'))}">${ICONS.focusExit}</button>
  <div class="wn-findbar hidden" contenteditable="false">
    <div class="wn-find-row">
      <input type="text" class="wn-find-inp" placeholder="${escapeHtml(t('note.findPlaceholder'))}" aria-label="${escapeHtml(t('note.findAria'))}">
      <span class="wn-find-count">0/0</span>
      <button type="button" class="wn-find-btn wn-find-prev" title="${escapeHtml(t('note.findPrev'))}">↑</button>
      <button type="button" class="wn-find-btn wn-find-next" title="${escapeHtml(t('note.findNext'))}">↓</button>
      <button type="button" class="wn-find-btn wn-find-toggle-rep" title="${escapeHtml(t('note.findToggleReplace'))}">⇄</button>
      <button type="button" class="wn-find-btn wn-find-close" title="${escapeHtml(t('note.findClose'))}">×</button>
    </div>
    <div class="wn-replace-row hidden">
      <input type="text" class="wn-rep-inp" placeholder="${escapeHtml(t('note.replacePlaceholder'))}" aria-label="${escapeHtml(t('note.replaceAria'))}">
      <button type="button" class="wn-find-act wn-rep-one" title="${escapeHtml(t('note.replaceOneTitle'))}">${escapeHtml(t('note.replaceOne'))}</button>
      <button type="button" class="wn-find-act wn-rep-all" title="${escapeHtml(t('note.replaceAllTitle'))}">${escapeHtml(t('note.replaceAll'))}</button>
    </div>
  </div>
  <div class="nb-wrap">
    <div class="nb wn-lp-editor" contenteditable="true" spellcheck="false" data-placeholder=""></div>
  </div>
  <div class="tags-row hidden">
    <div class="tags-chips">${chips}</div>
    <input class="tag-inp" placeholder="${escapeHtml(t('note.tagsPlaceholder'))}" type="text">
  </div>
  <div class="rz"></div>
  <div class="note-float-icon" data-title="${escapeHtml(note.title || t('note.untitled'))}">${ICONS.note}</div>`;
}

function hexToGlassRgba(hex, alpha = 0.76) {
  const num = (typeof alpha === 'number' && !isNaN(alpha)) ? alpha : 0.76;
  const a = Math.max(0, Math.min(1, num));
  if (!hex || !hex.startsWith('#') || hex.length !== 7) return `rgba(255, 255, 255, ${a})`;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

function applyStyle(el, note) {
  const op = (typeof note.opacity === 'number' && !isNaN(note.opacity)) ? Math.max(0, Math.min(1, note.opacity)) : 0.76;
  const keepHidden = el.classList.contains('wn-page-hidden');
  const keepNoAnim = el.classList.contains('wn-no-anim');
  el.className = [
    'webnote-sticky',
    `m-${note.displayMode}`,
    note.pinned ? 'pinned' : '',
    keepHidden ? 'wn-page-hidden' : '',
    keepNoAnim ? 'wn-no-anim' : ''
  ].filter(Boolean).join(' ');
  el.style.background = hexToGlassRgba(note.color, op);
  // Scale blur smoothly down to 0 so opacity 0% lets you see right through to the webpage!
  if (op <= 0.01) {
    el.style.backdropFilter = 'none';
    el.style.webkitBackdropFilter = 'none';
    el.style.boxShadow = '0 4px 16px rgba(15, 23, 42, 0.08)';
  } else {
    const blurPx = Math.round(op * 22);
    el.style.backdropFilter = `blur(${blurPx}px) saturate(185%)`;
    el.style.webkitBackdropFilter = `blur(${blurPx}px) saturate(185%)`;
    el.style.boxShadow = '';
  }
  el.style.setProperty('--note-accent-bg', hexToGlassRgba(note.color, Math.max(0.25, Math.min(0.95, op + 0.14))));
  el.style.setProperty('--note-accent-border', note.color ? hexToGlassRgba(note.color, 0.95) : 'rgba(148, 163, 184, 0.34)');
  const floatIcon = el.querySelector('.note-float-icon');
  if (floatIcon) floatIcon.setAttribute('data-title', note.title || t('note.untitled'));
}

function positionNote(el, note) {
  if (note.scope !== 'global' && note.pinned) {
    const container = note.scrollSelector ? resolveScrollContainer(note.scrollSelector, scrollContainerCache) : null;
    const pos = computePinnedViewportPos(note, container);
    el.style.left = `${pos.left}px`;
    el.style.top = `${pos.top}px`;
    applyPinnedContainerClip(el, note, pos, container);
  } else {
    const maxX = Math.max(0, (window.innerWidth || 900) - 80);
    const maxY = Math.max(0, (window.innerHeight || 600) - 60);
    const safeX = Math.max(0, Math.min(note.x ?? 60, maxX));
    const safeY = Math.max(0, Math.min(note.y ?? 120, maxY));
    el.style.left = `${safeX}px`;
    el.style.top = `${safeY}px`;
    el.style.clipPath = '';
    el.style.pointerEvents = 'all';
  }
  if (note.displayMode === 'full' || note.displayMode === 'focus') {
    const minW = note.displayMode === 'focus' ? 150 : 200;
    const w = (typeof note.width === 'number' && isFinite(note.width)) ? Math.max(minW, note.width) : 320;
    const h = (typeof note.height === 'number' && isFinite(note.height)) ? Math.max(120, note.height) : 250;
    el.style.width = `${w}px`;
    el.style.height = `${h}px`;
  } else {
    el.style.width = ''; el.style.height = '';
  }
}

// ── Events ────────────────────────────────────────────────────────────────────
function bindEvents(el, note) {
  const q = s => el.querySelector(s);
  const qa = s => el.querySelectorAll(s);

  // Title (single-click drags without text caret; double-click renames in non-focus mode)
  const titleInp = q('.t-inp');
  let titleBackup = note.title || '';
  let renameBound = false;
  const onRenameOutsidePointer = (e) => {
    if (titleInp.readOnly || !el.isConnected) { detachRenameListeners(); return; }
    const path = typeof e.composedPath === 'function' ? e.composedPath() : [];
    if (path.includes(titleInp) || e.target === titleInp) return;
    commitTitleRename();
  };
  const onRenameWindowBlur = () => {
    if (titleInp.readOnly || !el.isConnected) { detachRenameListeners(); return; }
    commitTitleRename();
  };
  const onRenameVisibility = () => {
    if (document.visibilityState === 'hidden') onRenameWindowBlur();
  };
  const detachRenameListeners = () => {
    if (!renameBound) return;
    renameBound = false;
    window.removeEventListener('blur', onRenameWindowBlur);
    document.removeEventListener('visibilitychange', onRenameVisibility);
    document.removeEventListener('pointerdown', onRenameOutsidePointer, true);
  };
  const attachRenameListeners = () => {
    if (renameBound) return;
    renameBound = true;
    window.addEventListener('blur', onRenameWindowBlur);
    document.addEventListener('visibilitychange', onRenameVisibility);
    document.addEventListener('pointerdown', onRenameOutsidePointer, true);
  };
  const commitTitleRename = () => {
    detachRenameListeners();
    if (titleInp.readOnly) return;
    try {
      titleInp.setSelectionRange(0, 0);
      window.getSelection()?.removeAllRanges();
    } catch (_) {}
    titleInp.readOnly = true;
    titleInp.classList.remove('is-renaming');
    const clean = titleInp.value.trim() || (note.scope === 'global' ? t('note.globalTitle') : defaultNoteTitle());
    titleInp.value = clean;
    note.title = clean;
    const fi = q('.note-float-icon');
    if (fi) fi.setAttribute('data-title', clean);
    saveNote(note);
    updateSidebarList();
  };
  titleInp.addEventListener('mousedown', (e) => {
    if (titleInp.readOnly) {
      // Prevent browser from focusing/placing caret on single-click; let event bubble to .nh drag
      e.preventDefault();
    }
  });
  titleInp.addEventListener('focus', () => {
    if (titleInp.readOnly) titleInp.blur();
  });
  const startTitleRename = ({ selectAll = false } = {}) => {
    if (note.displayMode === 'focus') return;
    titleBackup = titleInp.value;
    titleInp.readOnly = false;
    titleInp.classList.add('is-renaming');
    attachRenameListeners();
    titleInp.focus();
    if (selectAll) {
      try { titleInp.select(); } catch (_) {}
    } else {
      const endPos = titleInp.value.length;
      try { titleInp.setSelectionRange(endPos, endPos); } catch (_) {}
    }
  };
  el._wnStartTitleRename = startTitleRename;
  titleInp.addEventListener('dblclick', (e) => {
    e.stopPropagation();
    startTitleRename({ selectAll: false });
  });
  titleInp.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') e.stopPropagation();
    if (titleInp.readOnly) return;
    if (e.key === 'Enter') { e.preventDefault(); titleInp.blur(); commitTitleRename(); }
    else if (e.key === 'Escape') { titleInp.value = titleBackup; note.title = titleBackup; titleInp.blur(); commitTitleRename(); }
  });
  titleInp.addEventListener('keyup', (e) => { if (e.key !== 'Escape') e.stopPropagation(); });
  titleInp.addEventListener('keypress', (e) => { e.stopPropagation(); });
  titleInp.addEventListener('blur', commitTitleRename);
  titleInp.oninput = e => {
    if (titleInp.readOnly) return;
    note.title = e.target.value;
    const fi = q('.note-float-icon');
    if (fi) fi.setAttribute('data-title', note.title || t('note.untitled'));
    saveNote(note);
  };

  // Opacity slider inside palette dropdown
  const opSlider = q('.op-slider');
  const opVal = q('.op-val');
  if (opSlider) {
    q('.nc-dp').addEventListener('click', e => e.stopPropagation());
    opSlider.oninput = (e) => {
      e.stopPropagation();
      const pct = parseInt(opSlider.value, 10);
      note.opacity = Math.max(0, Math.min(1, pct / 100));
      if (opVal) opVal.textContent = `${pct}%`;
      applyStyle(el, note);
      saveNote(note);
      if (onboardingTourActive && onboardingTourState?.stepId === 'note-opacity') {
        notifyOnboardingOpacityChange(pct);
      }
    };
  }

  el.addEventListener('mousedown', () => { activeNoteId = note.id; });
  const nb = q('.nb');
  mountStandardMarkdownEditor(el, nb, note);

  // ── Background Color (no selection needed) ──
  q('.c-btn').onclick = e => {
    e.stopPropagation();
    const dp = q('.nc-dp');
    const wasHidden = dp.classList.contains('hidden');
    closeDropdowns();
    if (wasHidden) openNotePaletteDropdown(el);
  };
  qa('.ns').forEach(sw => sw.onclick = e => {
    e.stopPropagation();
    note.color = sw.dataset.c || null;
    applyStyle(el, note);
    if (onboardingTourActive && onboardingTourState?.stepId === 'note-opacity') {
      notifyOnboardingPaletteInteraction(t('note.paletteSwitched', { color: sw.title || t('note.paperColorDefault') }));
    } else {
      q('.nc-dp').classList.add('hidden');
    }
    saveNote(note);
  });

  // ── Tags ──
  q('.tg-btn').onclick = e => { e.stopPropagation(); q('.tags-row').classList.toggle('hidden'); };
  const tagInp = q('.tag-inp');
  tagInp.onkeydown = e => {
    if (e.key !== 'Escape') e.stopPropagation();
    if ((e.key === 'Enter' || e.key === ',') && tagInp.value.trim()) {
      e.preventDefault();
      const t = tagInp.value.trim().replace(/^#/, '');
      if (t && !note.tags.includes(t)) {
        note.tags.push(t); saveNote(note); renderTags(el, note);
      }
      tagInp.value = '';
    }
  };
  tagInp.addEventListener('keyup', (e) => { if (e.key !== 'Escape') e.stopPropagation(); });
  tagInp.addEventListener('keypress', (e) => { e.stopPropagation(); });
  bindTagRemove(el, note);

  // ── Minimize to floating icon ──
  q('.cp-btn').onclick = () => {
    if (note.displayMode === 'icon') {
      note.displayMode = 'full';
    } else {
      note.displayMode = 'icon';
    }
    applyStyle(el, note); positionNote(el, note); saveNote(note);
  };

  // ── Click floating icon to restore ──
  q('.note-float-icon').onclick = (e) => {
    if (note.displayMode === 'icon') {
      e.stopPropagation();
      note.displayMode = 'full';
      applyStyle(el, note); positionNote(el, note); saveNote(note);
    }
  };

  // ── □ Expand / Restore toggle ──
  q('.ex-btn').onclick = (e) => {
    e.stopPropagation();
    note.displayMode = (note.displayMode === 'focus') ? 'full' : 'focus';
    applyStyle(el, note); positionNote(el, note); saveNote(note);
  };
  q('.focus-exit-btn').onclick = (e) => {
    e.stopPropagation();
    note.displayMode = 'full';
    applyStyle(el, note); positionNote(el, note); saveNote(note);
  };
  drag(el, note, q('.focus-drag-strip'));

  // ── Pin ──
  const pb = q('.p-btn');
  if (pb) pb.onclick = () => {
    if (note.scope === 'global') {
      note.pinned = false;
      delete note.scrollSelector;
      showToast(t('note.globalPinnedToast'));
      return;
    }
    note.pinned = !note.pinned;
    if (note.pinned) {
      anchorNoteToScrollContainer(el, note);
      pb.innerHTML = ICONS.pinned;
      pb.title = t('note.unpin');
      pb.classList.add('pinned');
    } else {
      note.x = parseFloat(el.style.left) || 0;
      note.y = parseFloat(el.style.top) || 0;
      delete note.scrollSelector;
      el.style.clipPath = '';
      el.style.pointerEvents = 'all';
      pb.innerHTML = ICONS.pin;
      pb.title = t('note.pin');
      pb.classList.remove('pinned');
    }
    applyStyle(el, note);
    positionNote(el, note);
    saveNote(note);
  };

  // ── Delete ──
  q('.dl-btn').onclick = () => deleteNoteInstance(note);

  // ── Drag (normal mode via whole header) ──
  drag(el, note, q('.nh'));

  // ── Drag (icon mode: whole bubble is the handle, pointer-capture guarded) ──
  let activeIconDragCleanup = null;
  el.addEventListener('pointerdown', (e) => {
    if (note.displayMode !== 'icon') return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (activeIconDragCleanup) activeIconDragCleanup(false);
    const pointerId = e.pointerId;
    let moved = false;
    let captured = false;
    const sX = e.clientX, sY = e.clientY;
    const oL = el.offsetLeft, oT = el.offsetTop;
    e.preventDefault();
    const mv = (me) => {
      if (me.pointerId !== pointerId) return;
      const dx = me.clientX - sX, dy = me.clientY - sY;
      if (!moved && (Math.abs(dx) > 3 || Math.abs(dy) > 3)) {
        moved = true;
        try {
          if (typeof el.setPointerCapture === 'function') {
            el.setPointerCapture(pointerId);
            captured = true;
          }
        } catch (_) {}
      }
      if (!moved) return;
      if (me.cancelable) me.preventDefault();
      const maxX = Math.max(0, (window.innerWidth || 900) - 40);
      const maxY = Math.max(0, (window.innerHeight || 600) - 40);
      const nx = Math.max(0, Math.min(oL + dx, maxX));
      const ny = Math.max(0, Math.min(oT + dy, maxY));
      el.style.left = `${nx}px`; el.style.top = `${ny}px`;
      if (note.scope !== 'global' && note.pinned) {
        anchorNoteToScrollContainer(el, note);
      } else {
        note.x = nx; note.y = ny;
      }
    };
    const cleanup = (shouldSave) => {
      if (activeIconDragCleanup !== cleanup) return;
      activeIconDragCleanup = null;
      if (captured) {
        captured = false;
        try { el.releasePointerCapture?.(pointerId); } catch (_) {}
      }
      window.removeEventListener('pointermove', mv, true);
      window.removeEventListener('pointerup', up, true);
      window.removeEventListener('pointercancel', up, true);
      window.removeEventListener('blur', onBlur);
      if (shouldSave && moved) {
        saveNote(note);
        el.addEventListener('click', (ce) => ce.stopPropagation(), { once: true, capture: true });
      }
    };
    const up = (ue) => {
      if (ue.pointerId !== pointerId) return;
      cleanup(true);
    };
    const onBlur = () => cleanup(true);
    activeIconDragCleanup = cleanup;
    window.addEventListener('pointermove', mv, true);
    window.addEventListener('pointerup', up, true);
    window.addEventListener('pointercancel', up, true);
    window.addEventListener('blur', onBlur);
  });

  // ── Resize ──
  resize(el, note, q('.rz'));
  el._wnSyncExternal = (extNote) => {
    const nextPinned = extNote.scope === 'global' ? false : !!extNote.pinned;
    const same =
      (note.title || '') === (extNote.title || '') &&
      (note.content || '') === (extNote.content || '') &&
      note.x === extNote.x &&
      note.y === extNote.y &&
      note.pageX === extNote.pageX &&
      note.pageY === extNote.pageY &&
      (note.scrollSelector || null) === (extNote.scrollSelector || null) &&
      note.width === extNote.width &&
      note.height === extNote.height &&
      (note.color || null) === (extNote.color || null) &&
      note.opacity === extNote.opacity &&
      note.displayMode === extNote.displayMode &&
      !!note.pinned === nextPinned &&
      JSON.stringify(note.tags || []) === JSON.stringify(extNote.tags || []);
    if (same) return;

    Object.assign(note, extNote);
    if (!extNote.scrollSelector) delete note.scrollSelector;
    if (note.scope === 'global') {
      note.pinned = false;
      delete note.scrollSelector;
    }
    const titleInp = el.querySelector('.t-inp');
    if (titleInp && titleInp.readOnly) titleInp.value = note.title || (note.scope === 'global' ? t('note.globalTitle') : t('note.untitled'));
    const opSliderEl = el.querySelector('.op-slider');
    const opValEl = el.querySelector('.op-val');
    const pct = Math.round((note.opacity ?? 0.76) * 100);
    if (opSliderEl) opSliderEl.value = String(pct);
    if (opValEl) opValEl.textContent = `${pct}%`;
    if (pb) {
      pb.classList.toggle('pinned', !!note.pinned);
      pb.innerHTML = note.pinned ? ICONS.pinned : ICONS.pin;
      pb.title = note.pinned ? t('note.unpin') : t('note.pin');
    }
    applyStyle(el, note);
    positionNote(el, note);
    if (el._wnReloadContent) el._wnReloadContent(note.content || '');
  };

  // Close dropdowns on click inside
  el.addEventListener('click', () => closeDropdowns());
}

// ── Formatting ────────────────────────────────────────────────────────────────
function applyFormatRange(range, type, value) {
  try {
    let tag;
    if (type === 'bold') tag = 'strong';
    else if (type === 'italic') tag = 'em';
    else tag = 'span';

    const wrapper = document.createElement(tag);
    if (type === 'color') wrapper.style.color = value;
    if (type === 'highlight') wrapper.style.background = value;

    // surroundContents fails if selection crosses element boundaries
    try {
      range.surroundContents(wrapper);
    } catch (_) {
      const fragment = range.extractContents();
      wrapper.appendChild(fragment);
      range.insertNode(wrapper);
    }
  } catch (e) {
    console.warn('[WebNote] Format failed:', e);
  }
}

function renderTags(el, note) {
  const chips = el.querySelector('.tags-chips');
  chips.innerHTML = note.tags.map(t => {
    const safe = escapeHtml(t);
    return `<span class="tag-chip">${safe}<button class="tag-rm" data-t="${safe}">×</button></span>`;
  }).join('');
  bindTagRemove(el, note);
}

function bindTagRemove(el, note) {
  el.querySelectorAll('.tag-rm').forEach(btn => {
    btn.onclick = () => {
      note.tags = note.tags.filter(t => t !== btn.dataset.t);
      saveNote(note); renderTags(el, note);
    };
  });
}

function closeDropdowns() {
  if (!shadow) return;
  shadow.querySelectorAll('.dp:not(.hidden)').forEach(d => d.classList.add('hidden'));
}

// ── Drag ──────────────────────────────────────────────────────────────────────
function drag(el, note, handle) {
  if (!handle) return;
  let activeCleanup = null;
  handle.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.target.closest('button, .dp, .nc-dp, .nh-r')) return;
    const inp = e.target.closest('.t-inp');
    if (inp && !inp.readOnly) return;
    if (activeCleanup) activeCleanup(false);
    activeNoteId = note.id;
    const pointerId = e.pointerId;
    let moved = false;
    let captured = false;
    const sX = e.clientX, sY = e.clientY;
    const oL = el.offsetLeft, oT = el.offsetTop;
    const mv = me => {
      if (me.pointerId !== pointerId) return;
      const dx = me.clientX - sX, dy = me.clientY - sY;
      if (!moved && (Math.abs(dx) > 3 || Math.abs(dy) > 3)) {
        moved = true;
        try { window.getSelection()?.removeAllRanges(); } catch (_) {}
        try {
          if (typeof handle.setPointerCapture === 'function') {
            handle.setPointerCapture(pointerId);
            captured = true;
          }
        } catch (_) {}
      }
      if (!moved) return;
      if (me.cancelable) me.preventDefault();
      const maxX = Math.max(0, (window.innerWidth || 900) - 60);
      const maxY = Math.max(0, (window.innerHeight || 600) - 40);
      const nx = Math.max(0, Math.min(oL + dx, maxX));
      const ny = Math.max(0, Math.min(oT + dy, maxY));
      el.style.left = `${nx}px`; el.style.top = `${ny}px`;
      if (note.scope !== 'global' && note.pinned) {
        anchorNoteToScrollContainer(el, note);
      } else {
        note.x = nx; note.y = ny;
      }
    };
    const cleanup = (shouldSave) => {
      if (activeCleanup !== cleanup) return;
      activeCleanup = null;
      if (captured) {
        captured = false;
        try { handle.releasePointerCapture?.(pointerId); } catch (_) {}
      }
      window.removeEventListener('pointermove', mv, true);
      window.removeEventListener('pointerup', up, true);
      window.removeEventListener('pointercancel', up, true);
      window.removeEventListener('blur', onBlur);
      if (shouldSave && moved) saveNote(note);
    };
    const up = ue => {
      if (ue.pointerId !== pointerId) return;
      cleanup(true);
    };
    const onBlur = () => cleanup(true);
    activeCleanup = cleanup;
    window.addEventListener('pointermove', mv, true);
    window.addEventListener('pointerup', up, true);
    window.addEventListener('pointercancel', up, true);
    window.addEventListener('blur', onBlur);
  });
}

// ── Resize (pointer-capture guarded against cross-origin iframes & window blur) ──
function resize(el, note, rz) {
  if (!rz) return;
  let activeResizeCleanup = null;
  rz.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (activeResizeCleanup) activeResizeCleanup(false);
    e.preventDefault();
    e.stopPropagation();
    const pointerId = e.pointerId;
    let captured = false;
    try {
      if (typeof rz.setPointerCapture === 'function') {
        rz.setPointerCapture(pointerId);
        captured = true;
      }
    } catch (_) {}
    el.classList.add('resizing');
    const sW = el.offsetWidth, sH = el.offsetHeight, sX = e.clientX, sY = e.clientY;
    const mv = (me) => {
      if (me.pointerId !== pointerId) return;
      if (me.cancelable) me.preventDefault();
      const minW = note.displayMode === 'focus' ? 150 : 200;
      note.width = Math.max(minW, sW + (me.clientX - sX));
      note.height = Math.max(120, sH + (me.clientY - sY));
      el.style.width = `${note.width}px`; el.style.height = `${note.height}px`;
      if (note.scope !== 'global' && note.pinned) updatePinnedPositions();
    };
    const cleanup = (shouldSave) => {
      if (activeResizeCleanup !== cleanup) return;
      activeResizeCleanup = null;
      if (captured) {
        captured = false;
        try { rz.releasePointerCapture?.(pointerId); } catch (_) {}
      }
      el.classList.remove('resizing');
      window.removeEventListener('pointermove', mv, true);
      window.removeEventListener('pointerup', up, true);
      window.removeEventListener('pointercancel', up, true);
      window.removeEventListener('blur', onBlur);
      if (shouldSave) saveNote(note);
    };
    const up = (ue) => {
      if (ue.pointerId !== pointerId) return;
      cleanup(true);
    };
    const onBlur = () => cleanup(true);
    activeResizeCleanup = cleanup;
    window.addEventListener('pointermove', mv, true);
    window.addEventListener('pointerup', up, true);
    window.addEventListener('pointercancel', up, true);
    window.addEventListener('blur', onBlur);
  });
}

// ── Website Text Highlighting ─────────────────────────────────────────────────
// Save the selection range on right-click (before context menu clears it)
let lastTarget = null;
let lastPageRange = null;

const KNOWN_MATH_CONTAINER_SEL = '.katex-display, .katex, mjx-container, .MathJax_Display, .MathJax, .mwe-math-element, math, .math-display, .math-block, .math-inline, .block-math, .display-math, .ztext-math, [data-tex], [data-latex], [data-math], [data-formula], [copy-text]';

function findFormulaElement(target) {
  const baseEl = target?.nodeType === 1 ? target : (target?.parentElement || target?.parentNode);
  if (!baseEl || baseEl.nodeType !== 1 || !baseEl.closest) return null;
  let cur = baseEl;
  let best = null;
  const stopTags = new Set(['BODY', 'HTML', 'P', 'LI', 'TD', 'TH', 'ARTICLE', 'SECTION', 'MAIN', 'BLOCKQUOTE', 'UL', 'OL', 'TABLE', 'PRE']);
  for (let depth = 0; cur && cur.nodeType === 1 && depth < 24; depth++) {
    if (stopTags.has(cur.tagName.toUpperCase())) break;
    const parsed = extractFormulaTexFromElement(cur);
    if (parsed && parsed.tex) best = cur;
    cur = cur.parentElement;
  }
  if (!best) {
    const mathHit = baseEl.closest(KNOWN_MATH_CONTAINER_SEL);
    if (mathHit && !stopTags.has(mathHit.tagName.toUpperCase())) {
      let up = mathHit;
      for (let depth = 0; up && up.nodeType === 1 && depth < 8; depth++) {
        if (stopTags.has(up.tagName.toUpperCase())) break;
        const parsed = extractFormulaTexFromElement(up);
        if (parsed && parsed.tex) best = up;
        up = up.parentElement;
      }
    }
  }
  return best;
}

function isWebNoteFormulaOrFallbackImg(im) {
  if (!im || im.nodeType !== 1 || im.tagName !== 'IMG') return true;
  if (im.classList.contains('mwe-math-fallback-image-inline') || im.classList.contains('mwe-math-fallback-image-display')) return true;
  const parsed = extractFormulaTexFromElement(im);
  if (parsed && parsed.tex) return true;
  return false;
}

function findImageNearElement(el, x, y) {
  if (!el || el.nodeType !== 1) return null;
  const direct = el.tagName === 'IMG' ? el : el.closest?.('img');
  if (direct && !isWebNoteFormulaOrFallbackImg(direct)) {
    return direct;
  }
  const containerStop = new Set(['BODY', 'HTML', 'MAIN', 'ARTICLE', 'SECTION']);
  let cur = el;
  for (let depth = 0; cur && cur.nodeType === 1 && depth < 3; depth++) {
    if (containerStop.has(cur.tagName.toUpperCase())) break;
    const imgs = cur.querySelectorAll ? cur.querySelectorAll('img') : [];
    for (const im of imgs) {
      if (isWebNoteFormulaOrFallbackImg(im)) continue;
      const r = im.getBoundingClientRect();
      if (r.width < 16 || r.height < 16) continue;
      if (typeof x === 'number' && typeof y === 'number') {
        if (x >= r.left - 2 && x <= r.right + 2 && y >= r.top - 2 && y <= r.bottom + 2) {
          return im;
        }
      } else {
        return im;
      }
    }
    cur = cur.parentElement;
  }
  return null;
}

function collectElementsAtPointDeep(x, y) {
  const collected = [];
  const seen = new Set();
  const pushEl = (el) => {
    if (!el || seen.has(el)) return;
    seen.add(el);
    collected.push(el);
  };
  const topStack = document.elementsFromPoint ? document.elementsFromPoint(x, y) : [];
  for (const el of topStack) {
    if (el.id === 'webnote-shadow-host') continue;
    pushEl(el);
    let cur = el;
    let guard = 0;
    while (cur && cur.shadowRoot && guard++ < 4) {
      const inner = cur.shadowRoot.elementsFromPoint ? cur.shadowRoot.elementsFromPoint(x, y) : [];
      let nextHost = null;
      for (const sEl of inner) {
        pushEl(sEl);
        if (!nextHost && sEl !== cur && sEl.shadowRoot) nextHost = sEl;
      }
      cur = nextHost;
    }
  }
  return collected;
}

function resolveHoveredTargetsAtPoint() {
  if (!isPointerInPage) return { formulaEl: null, imgEl: null };
  if (lastMousePos && typeof lastMousePos.x === 'number' && typeof lastMousePos.y === 'number') {
    const { x, y } = lastMousePos;
    if (shadow && typeof shadow.elementsFromPoint === 'function') {
      const shHits = shadow.elementsFromPoint(x, y) || [];
      if (shHits.some(n => n?.closest?.('.webnote-sticky, .webnote-sidebar, .webnote-drawbar, #webnote-quick-capsule, .wn-ctx-menu'))) {
        return { formulaEl: null, imgEl: null };
      }
    }
    const stack = collectElementsAtPointDeep(x, y);
    let formulaEl = null;
    let imgEl = null;
    for (const el of stack) {
      if (!formulaEl) formulaEl = findFormulaElement(el);
      if (!imgEl) imgEl = findImageNearElement(el, x, y);
      if (formulaEl && imgEl) break;
    }
    if (!formulaEl && currentHoveredFormula && currentHoveredFormula.isConnected) {
      formulaEl = currentHoveredFormula;
    }
    if (!imgEl && currentHoveredImg && currentHoveredImg.isConnected) {
      imgEl = currentHoveredImg;
    }
    return { formulaEl, imgEl };
  }
  return {
    formulaEl: (currentHoveredFormula && currentHoveredFormula.isConnected) ? currentHoveredFormula : null,
    imgEl: (currentHoveredImg && currentHoveredImg.isConnected) ? currentHoveredImg : null,
  };
}

function positionSelectedFormulaBox() {
  const box = shadow?.querySelector('#wn-formula-sel-box');
  if (!box || box.classList.contains('hidden')) return;
  if (!selectedFormulaEl || !selectedFormulaEl.isConnected) {
    clearSelectedFormulaBox();
    return;
  }
  const rect = selectedFormulaEl.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0 || rect.bottom < 0 || rect.top > window.innerHeight) {
    box.style.opacity = '0';
    return;
  }
  box.style.opacity = '1';
  const pad = 4;
  box.style.left = `${Math.max(2, rect.left - pad)}px`;
  box.style.top = `${Math.max(2, rect.top - pad)}px`;
  box.style.width = `${rect.width + pad * 2}px`;
  box.style.height = `${rect.height + pad * 2}px`;
  const bar = box.querySelector('.wn-formula-sel-bar');
  if (bar) {
    if (rect.top < 38) {
      bar.style.top = 'auto';
      bar.style.bottom = '-30px';
    } else {
      bar.style.top = '-30px';
      bar.style.bottom = 'auto';
    }
  }
}

function clearSelectedFormulaBox() {
  selectedFormulaEl = null;
  const box = shadow?.querySelector('#wn-formula-sel-box');
  if (box) box.classList.add('hidden');
}

function clipFormulaElementToActiveNote(formulaEl) {
  const f = extractFormulaTexFromElement(formulaEl);
  if (!f || !f.tex) return false;
  const clipMd = f.block ? `$$${f.tex}$$` : `$${f.tex}$`;
  urlExclusionOverridden = true;
  if (pageNotesHidden) pageNotesHidden = false;
  applyPageNotesVisibility();
  const target = getOrActivateTargetNote();
  const noteEl = shadow?.querySelector(`#note-${target.id}`);
  if (noteEl && noteEl._wnAppendMarkdown) {
    const ok = noteEl._wnAppendMarkdown(clipMd);
    if (ok === false) return;
  } else {
    target.content = target.content ? `${target.content}\n\n${clipMd}` : clipMd;
    saveNote(target);
  }
  updateSidebarList();
  updateBadge();
  showToast(t('formula.clippedToast', { title: target.title }));
  return true;
}

function showSelectedFormulaBox(el) {
  if (!shadow || !el || !el.isConnected) return;
  const f = extractFormulaTexFromElement(el);
  if (!f || !f.tex) return;
  selectedFormulaEl = el;
  let box = shadow.querySelector('#wn-formula-sel-box');
  if (!box) {
    box = document.createElement('div');
    box.id = 'wn-formula-sel-box';
    box.className = 'hidden';
    box.innerHTML = `<div class="wn-formula-sel-bar"><button type="button" class="wn-formula-sel-btn" data-act="clip">${escapeHtml(t('formula.clipBtn'))}</button><button type="button" class="wn-formula-sel-btn" data-act="copy">${escapeHtml(t('formula.copyBtn'))}</button></div>`;
    box.querySelectorAll('.wn-formula-sel-btn').forEach((btn) => {
      btn.addEventListener('mousedown', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
      });
      btn.addEventListener('click', async (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        const targetEl = selectedFormulaEl;
        if (!targetEl) return;
        if (btn.dataset.act === 'clip') {
          clipFormulaElementToActiveNote(targetEl);
          clearSelectedFormulaBox();
        } else if (btn.dataset.act === 'copy') {
          const parsed = extractFormulaTexFromElement(targetEl);
          if (parsed && parsed.tex) {
            const outTex = parsed.block ? `$$${parsed.tex}$$` : `$${parsed.tex}$`;
            try { await navigator.clipboard.writeText(outTex); } catch (_) {}
            showToast(t('formula.copiedToast'));
          }
          clearSelectedFormulaBox();
        }
      });
    });
    shadow.appendChild(box);
    shadow.addEventListener('mousedown', (ev) => {
      if (selectedFormulaEl && !ev.target?.closest?.('#wn-formula-sel-box')) {
        clearSelectedFormulaBox();
      }
    }, true);
  }
  box.classList.remove('hidden');
  positionSelectedFormulaBox();
}

window.addEventListener('scroll', positionSelectedFormulaBox, { passive: true, signal: lifecycleSignal });

document.addEventListener('mouseover', e => {
  const host = document.querySelector('#webnote-shadow-host');
  if (host && (e.target === host || host.contains(e.target))) {
    isPointerInPage = false;
    return;
  }
  isPointerInPage = true;
  if (typeof e.clientX === 'number' && typeof e.clientY === 'number') {
    lastMousePos = { x: e.clientX, y: e.clientY };
  }
  currentHoveredFormula = findFormulaElement(e.target);
  currentHoveredImg = findImageNearElement(e.target, e.clientX, e.clientY);
}, { passive: true, signal: lifecycleSignal });

document.documentElement.addEventListener('mouseleave', () => {
  isPointerInPage = false;
  currentHoveredImg = null;
  currentHoveredFormula = null;
}, { passive: true, signal: lifecycleSignal });

document.addEventListener('mousedown', e => {
  if (e.button !== 0) return;
  const host = document.querySelector('#webnote-shadow-host');
  if (host && (e.target === host || host.contains(e.target))) return;
  const fEl = findFormulaElement(e.target);
  if (fEl) {
    formulaDragCandidate = { el: fEl, x: e.clientX, y: e.clientY };
  } else {
    formulaDragCandidate = null;
    if (selectedFormulaEl) clearSelectedFormulaBox();
  }
}, { capture: true, signal: lifecycleSignal });

document.addEventListener('mouseup', e => {
  if (!formulaDragCandidate) return;
  const cand = formulaDragCandidate;
  formulaDragCandidate = null;
  const dragDist = Math.hypot(e.clientX - cand.x, e.clientY - cand.y);
  const sel = window.getSelection();
  const selCollapsed = !sel || sel.isCollapsed || sel.toString().trim().length === 0;
  if ((selCollapsed && dragDist >= 6) || (e.altKey && dragDist < 6)) {
    showSelectedFormulaBox(cand.el);
  }
}, { capture: true, signal: lifecycleSignal });

let lastSelectionSnapshot = null;
let lastPageMouseDownAt = 0;
document.addEventListener('mousedown', e => {
  const host = document.querySelector('#webnote-shadow-host');
  if (!host || !host.contains(e.target)) lastPageMouseDownAt = Date.now();
}, { capture: true, signal: lifecycleSignal });

function getDeepWebpageSelection() {
  const host = document.querySelector('#webnote-shadow-host');
  const isNodeInWebNote = (node) => !!(host && node && (node === host || host.contains(node)));
  const hasRichContent = (range, text) => {
    if (text && text.trim().length > 0) return true;
    try {
      const frag = range.cloneContents();
      return !!(
        frag.querySelector('img, .katex, .katex-display, mjx-container, .mwe-math-element, .MathJax, .MathJax_Display, math, .math-inline, .math-display, .math-block, [copy-text]') ||
        Array.from(frag.querySelectorAll('*')).some(el => isMathContainerEl(el) || !!findEmbeddedLatexAttr(el, false))
      );
    } catch (_) {
      return false;
    }
  };

  try {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && !sel.isCollapsed) {
      const r = sel.getRangeAt(0);
      const t = sel.toString();
      if (!isNodeInWebNote(r.commonAncestorContainer) && hasRichContent(r, t)) {
        return { range: r, text: t, selection: sel };
      }
    }
  } catch (_) {}

  // Check open Shadow DOM roots (e.g. activeElement or elements under cursor)
  const visitedRoots = new Set();
  const tryShadowRoot = (sr) => {
    if (!sr || visitedRoots.has(sr) || sr === shadow) return null;
    visitedRoots.add(sr);
    if (typeof sr.getSelection === 'function') {
      try {
        const s = sr.getSelection();
        if (s && s.rangeCount > 0 && !s.isCollapsed) {
          const r = s.getRangeAt(0);
          const t = s.toString();
          if (hasRichContent(r, t)) return { range: r, text: t, selection: s };
        }
      } catch (_) {}
    }
    if (sr.activeElement?.shadowRoot) {
      const deeper = tryShadowRoot(sr.activeElement.shadowRoot);
      if (deeper) return deeper;
    }
    return null;
  };
  let ae = document.activeElement;
  let guard = 0;
  while (ae && ae !== host && ae.shadowRoot && guard++ < 5) {
    const res = tryShadowRoot(ae.shadowRoot);
    if (res) return res;
    ae = ae.shadowRoot.activeElement;
  }
  if (lastMousePos && typeof lastMousePos.x === 'number') {
    const stack = collectElementsAtPointDeep(lastMousePos.x, lastMousePos.y);
    for (const el of stack) {
      if (el.shadowRoot) {
        const res = tryShadowRoot(el.shadowRoot);
        if (res) return res;
      }
    }
  }

  // Check native <input>/<textarea> selection
  const activeField = (ae && !isNodeInWebNote(ae)) ? ae : document.activeElement;
  if (activeField && !isNodeInWebNote(activeField) && (activeField.tagName === 'TEXTAREA' || (activeField.tagName === 'INPUT' && /^(?:text|search|url|tel|email|)$/i.test(activeField.type || 'text')))) {
    try {
      const start = activeField.selectionStart;
      const end = activeField.selectionEnd;
      if (typeof start === 'number' && typeof end === 'number' && end > start) {
        const txt = (activeField.value || '').slice(start, end);
        if (txt.trim()) return { range: null, text: txt };
      }
    } catch (_) {}
  }
  return null;
}

document.addEventListener('selectionchange', () => {
  const sel = window.getSelection();
  const host = document.querySelector('#webnote-shadow-host');
  if (!sel || sel.rangeCount === 0 || sel.isCollapsed) {
    const pageHasFocus = typeof document.hasFocus === 'function' ? document.hasFocus() : true;
    const activeIsHost = document.activeElement && (document.activeElement === host || host?.contains(document.activeElement));
    if (pageHasFocus && !activeIsHost) {
      lastSelectionSnapshot = null;
    }
    return;
  }
  const text = sel.toString();
  if (!text.trim()) return;
  if (host && host.contains(sel.anchorNode)) return;
  lastSelectionSnapshot = { range: sel.getRangeAt(0).cloneRange(), text, t: Date.now(), consumed: false };
}, { signal: lifecycleSignal });

window.addEventListener('keydown', async e => {
  const host = document.querySelector('#webnote-shadow-host');
  const inShadowHost = !!(host && (e.target === host || host.contains(e.target) || (e.composedPath && e.composedPath().some(n => n === host))));

  if (!inShadowHost && selectedFormulaEl && selectedFormulaEl.isConnected) {
    if (e.key === 'Escape') {
      clearSelectedFormulaBox();
    } else if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'c') {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || sel.toString().trim().length === 0) {
        const parsed = extractFormulaTexFromElement(selectedFormulaEl);
        if (parsed && parsed.tex) {
          e.preventDefault();
          const outTex = parsed.block ? `$$${parsed.tex}$$` : `$${parsed.tex}$`;
          try { await navigator.clipboard.writeText(outTex); } catch (_) {}
          showToast(t('formula.copiedToast'));
          clearSelectedFormulaBox();
          return;
        }
      }
    }
  }

  const shActive = inShadowHost ? shadow?.activeElement : null;
  const isTextCtrl = !!(shActive && (shActive.tagName === 'INPUT' || shActive.tagName === 'TEXTAREA'));
  const inShadowEditable = !!(shActive && (shActive.isContentEditable || isTextCtrl));

  // Fallback when host page intercepts Ctrl+V / Cmd+V / Shift+Insert in keydown or window-capture paste
  if (inShadowEditable && !(isTextCtrl && (shActive.readOnly || shActive.disabled))) {
    const kLow = (e.key || '').toLowerCase();
    const isModV = (e.ctrlKey || e.metaKey) && !e.altKey && kLow === 'v';
    const isShiftIns = e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey && e.key === 'Insert';
    if (isModV || isShiftIns) {
      const seqSnap = lastShadowPasteSeq;
      const plainOnly = !!(isModV && e.shiftKey);
      const targetEl = shActive;
      const noteEl = targetEl.closest ? targetEl.closest('.webnote-sticky') : null;
      const cellSnap = targetEl.closest ? targetEl.closest('.wn-tbl th, .wn-tbl td') : null;
      const sel = getShadowSelection();
      const rangeSnap = (sel && sel.rangeCount > 0) ? sel.getRangeAt(0).cloneRange() : null;
      setTimeout(async () => {
        if (lastShadowPasteSeq !== seqSnap) return;
        if (!targetEl.isConnected) return;
        if (targetEl.tagName === 'INPUT' || targetEl.tagName === 'TEXTAREA') {
          const payload = await readRawClipboardPayload();
          if (payload.plain) insertPlainTextIntoControl(targetEl, payload.plain);
        } else if (noteEl && typeof noteEl._wnPasteFromClipboard === 'function') {
          await noteEl._wnPasteFromClipboard({ plainOnly, targetRange: rangeSnap, targetCell: cellSnap });
        }
      }, 25);
    }
  }
}, { capture: true, signal: lifecycleSignal });

document.addEventListener('contextmenu', e => {
  lastTarget = e.target;
  const host = document.querySelector('#webnote-shadow-host');
  if (!host || !host.contains(e.target)) {
    lastImageTarget = findImageNearElement(e.target, e.clientX, e.clientY);
    lastFormulaTarget = findFormulaElement(e.target);
  }
  const sel = window.getSelection();
  if (sel && sel.rangeCount > 0 && !sel.isCollapsed) {
    lastPageRange = sel.getRangeAt(0).cloneRange();
  } else {
    lastPageRange = null;
  }
}, { capture: true, signal: lifecycleSignal });

function addHighlight(text) {
  if (!text || !String(text).trim()) return;
  const id = createHighlightId();
  const color = normalizeHighlightColor(activeColor);

  let prefix = '';
  let suffix = '';
  if (lastPageRange) {
    try {
      const ctxRoot = lastPageRange.commonAncestorContainer?.getRootNode?.()?.body || document.body;
      if (ctxRoot && ctxRoot.contains?.(lastPageRange.startContainer) && ctxRoot.contains?.(lastPageRange.endContainer)) {
        const pre = document.createRange();
        pre.setStart(ctxRoot, 0);
        pre.setEnd(lastPageRange.startContainer, lastPageRange.startOffset);
        prefix = pre.toString().slice(-24);
        const post = document.createRange();
        post.setStart(lastPageRange.endContainer, lastPageRange.endOffset);
        post.setEnd(ctxRoot, ctxRoot.childNodes.length);
        suffix = post.toString().slice(0, 24);
      }
    } catch (_) {}
  }

  const hl = { id, url: normUrl(location.href), text, color, prefix, suffix };
  let wrapped = 0;
  if (lastPageRange) {
    wrapped = applyHighlightRange(lastPageRange, hl);
  }
  if (!wrapped) {
    wrapped = paintHighlight(hl);
  }
  if (!wrapped) return;
  saveDrawingSnapshot();
  highlights.push(hl);
  saveHighlights();
  syncHighlightKeepAliveObserver();
}

function removeHighlight(id, { recordUndo = true } = {}) {
  const exists = highlights.some(h => h.id === id);
  if (recordUndo && exists) saveDrawingSnapshot();
  highlights = highlights.filter(h => h.id !== id);
  saveHighlights();
  queryAllHighlightEls(`[data-wn="${id}"]`).forEach(s => {
    const parent = s.parentNode;
    s.replaceWith(...s.childNodes);
    parent?.normalize?.();
  });
  syncHighlightKeepAliveObserver();
}

function unwrapHighlights() {
  queryAllHighlightEls('.webnote-hl').forEach(s => {
    const parent = s.parentNode;
    if (!parent) return;
    while (s.firstChild) parent.insertBefore(s.firstChild, s);
    s.remove();
    parent.normalize();
  });
}

let restoreHlTimers = [];
let hlKeepAliveObserver = null;
let hlKeepAliveDebounce = null;
let isRestoringHighlights = false;

function paintMissingPageHighlights() {
  const cur = normUrl(location.href);
  const pageHls = highlights.filter(h => normUrl(h.url) === cur);
  if (!pageHls.length) return true;
  isRestoringHighlights = true;
  let allMounted = true;
  try {
    for (const hl of pageHls) {
      if (!hasHighlightInDom(hl.id)) {
        paintHighlight(hl);
      }
      if (!hasHighlightInDom(hl.id)) allMounted = false;
    }
    if (pageNotesHidden || (isUrlExcluded() && !urlExclusionOverridden)) {
      applyPageNotesVisibility();
    }
  } finally {
    isRestoringHighlights = false;
  }
  return allMounted;
}

function syncHighlightKeepAliveObserver() {
  const cur = normUrl(location.href);
  const hasPageHls = highlights.some(h => normUrl(h.url) === cur);
  if (!hasPageHls) {
    clearTimeout(hlKeepAliveDebounce);
    hlKeepAliveDebounce = null;
    if (hlKeepAliveObserver) {
      hlKeepAliveObserver.disconnect();
      hlKeepAliveObserver = null;
    }
    return;
  }
  if (hlKeepAliveObserver || !document.body || typeof MutationObserver !== 'function') return;
  hlKeepAliveObserver = new MutationObserver((mutations) => {
    if (isRestoringHighlights) return;
    const relevant = mutations.some((m) => {
      const t = m.target;
      if (!t) return false;
      if (t.id === 'webnote-shadow-host' || t.closest?.('#webnote-shadow-host')) return false;
      return true;
    });
    if (!relevant) return;
    clearTimeout(hlKeepAliveDebounce);
    hlKeepAliveDebounce = setTimeout(() => {
      const nowCur = normUrl(location.href);
      if (!highlights.some(h => normUrl(h.url) === nowCur)) {
        syncHighlightKeepAliveObserver();
        return;
      }
      paintMissingPageHighlights();
    }, 750);
  });
  hlKeepAliveObserver.observe(document.body, { childList: true, subtree: true });
}

function restoreHighlights() {
  restoreHlTimers.forEach(t => clearTimeout(t));
  restoreHlTimers = [];
  syncHighlightKeepAliveObserver();
  if (paintMissingPageHighlights()) return;
  // Progressive retry for async SPA content (e.g. Gmail messages, Gemini conversations)
  const delays = [350, 1200, 2600];
  delays.forEach((ms) => {
    const tid = setTimeout(() => {
      if (paintMissingPageHighlights()) {
        restoreHlTimers.forEach(t => clearTimeout(t));
        restoreHlTimers = [];
      }
    }, ms);
    restoreHlTimers.push(tid);
  });
}

function saveHighlights() {
  const cur = normUrl(location.href);
  return enqueueStorageWrite(async () => {
    const data = await chrome.storage.local.get('highlights');
    const others = (data.highlights || []).filter(h => normUrl(h.url) !== cur);
    const localHl = highlights.filter(h => normUrl(h.url) === cur);
    const merged = [...others, ...localHl];
    highlights = merged;
    await chrome.storage.local.set({ highlights: merged });
  });
}

// ── Sidebar ───────────────────────────────────────────────────────────────────
function toggleSidebar() {
  const sb = shadow.querySelector('#webnote-sidebar');
  if (!sb.classList.contains('animated')) {
    void sb.offsetWidth; // force reflow
    sb.classList.add('animated');
  }
  const h = sb.classList.toggle('hidden');
  if (!h) updateSidebarList();
}

function updateSidebarList(query = '') {
  if (!shadow) return;
  const list = shadow.querySelector('.sb-notes');
  if (!list) return;
  const q = query.toLowerCase();
  const cur = normUrl(location.href);
  let visible = [...globalNotes, ...notes.filter(n => normUrl(n.url) === cur)].filter(n => (
    !q ||
    n.title.toLowerCase().includes(q) ||
    markdownToPlainPreview(n.content, 5000).toLowerCase().includes(q) ||
    n.tags.some(t => t.toLowerCase().includes(q))
  ));

  if (!visible.length) {
    list.innerHTML = `<div class="sb-empty">${escapeHtml(q ? t('sidebar.emptySearch') : t('sidebar.emptyPage'))}</div>`;
    return;
  }

  // 1. Sort
  if (sidebarSort === 'date-desc') {
    visible.sort((a, b) => parseInt(b.id) - parseInt(a.id));
  } else if (sidebarSort === 'date-asc') {
    visible.sort((a, b) => parseInt(a.id) - parseInt(b.id));
  } else if (sidebarSort === 'alpha') {
    visible.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
  } else if (sidebarSort === 'manual') {
    visible.sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
  }

  // 2. Group
  let groups = {};
  if (sidebarGroup === 'none') {
    groups[t('sidebar.allNotes')] = visible;
  } else if (sidebarGroup === 'tags') {
    const uncat = t('sidebar.uncategorized');
    visible.forEach(n => {
      if (!n.tags || n.tags.length === 0) {
        if (!groups[uncat]) groups[uncat] = [];
        groups[uncat].push(n);
      } else {
        n.tags.forEach(t => {
          const key = `#${t}`;
          if (!groups[key]) groups[key] = [];
          groups[key].push(n);
        });
      }
    });
  } else if (sidebarGroup === 'month') {
    const formatter = new Intl.DateTimeFormat(getLocale(), { year: 'numeric', month: 'long' });
    visible.forEach(n => {
      const d = new Date(parseInt(n.id));
      const key = formatter.format(d);
      if (!groups[key]) groups[key] = [];
      groups[key].push(n);
    });
  }

  list.innerHTML = '';
  // Only allow Drag & Drop if sorted manually, no groups, and no search query
  const dndEnabled = (sidebarSort === 'manual' && sidebarGroup === 'none' && !q);

  Object.keys(groups).forEach(gKey => {
    if (sidebarGroup !== 'none') {
      const h = document.createElement('div');
      h.className = 'sb-group-header';
      h.textContent = gKey;
      list.appendChild(h);
    }

    groups[gKey].forEach(note => {
      const item = document.createElement('div');
      item.className = 'sb-item';

      if (dndEnabled) {
        item.draggable = true;
        item.dataset.nid = note.id;
        item.ondragstart = (e) => { e.dataTransfer.setData('text/plain', note.id); item.classList.add('dragging'); };
        item.ondragend = () => item.classList.remove('dragging');
        item.ondragover = (e) => { e.preventDefault(); item.style.borderTop = '2px solid #6366f1'; };
        item.ondragleave = () => item.style.borderTop = '';
        item.ondrop = (e) => {
          e.preventDefault();
          item.style.borderTop = '';
          const dragId = e.dataTransfer.getData('text/plain');
          if (dragId === note.id) return;
          // Reorder visible notes
          const dragIdx = visible.findIndex(n => n.id === dragId);
          const dropIdx = visible.findIndex(n => n.id === note.id);
          const [dragNote] = visible.splice(dragIdx, 1);
          visible.splice(dropIdx, 0, dragNote);
          // Save order indices
          visible.forEach((n, i) => n.orderIndex = i);
          saveNotes();
          updateSidebarList(query);
        };
      }

      const tags = (note.tags || []).map(t => `<span class="sb-tag">#${escapeHtml(t)}</span>`).join(' ');
      const preview = markdownToPlainPreview(note.content, 64) || t('sidebar.emptyNote');
      item.innerHTML = `
        <div class="sb-item-top">
          <div class="sb-item-title">${note.pinned ? ICONS.pinned : ''}${escapeHtml(note.title || t('sidebar.untitled'))}</div>
          <div class="sb-item-actions">
            <div class="sb-item-action edit" title="${escapeHtml(t('sidebar.rename'))}">${ICONS.pen}</div>
            <div class="sb-item-action del" title="${escapeHtml(t('sidebar.delete'))}">${ICONS.trash}</div>
          </div>
        </div>
        ${tags ? `<div class="sb-item-tags">${tags}</div>` : ''}
        <div class="sb-item-preview">${escapeHtml(preview)}</div>`;

      item.onclick = (e) => {
        if (e.target.closest('.sb-item-action')) return;
        if (note.displayMode !== 'full') {
          note.displayMode = 'full';
          const el = shadow.querySelector(`#note-${note.id}`);
          if (el) { applyStyle(el, note); positionNote(el, note); } saveNote(note);
        }
        const el = shadow.querySelector(`#note-${note.id}`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      };

      item.querySelector('.edit').onclick = (e) => {
        e.stopPropagation();
        if (note.displayMode !== 'full') {
          note.displayMode = 'full';
          saveNote(note);
          const el = shadow.querySelector(`#note-${note.id}`);
          if (el) { applyStyle(el, note); positionNote(el, note); }
        }
        const el = shadow.querySelector(`#note-${note.id}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          if (typeof el._wnStartTitleRename === 'function') {
            el._wnStartTitleRename({ selectAll: true });
          }
        }
      };

      item.querySelector('.del').onclick = (e) => {
        e.stopPropagation();
        const wasGlobal = note.scope === 'global';
        notes = notes.filter(n => n.id !== note.id);
        globalNotes = globalNotes.filter(n => n.id !== note.id);
        const el = shadow.querySelector(`#note-${note.id}`);
        destroyNoteElement(el);
        if (wasGlobal) saveGlobalNotes(); else savePageNotes();
        updateSidebarList(query);
        updateBadge();
      };

      list.appendChild(item);
    });
  });
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function destroyNoteElement(el) {
  if (!el) return;
  try { el._wnDestroy?.(); } catch (_) {}
  el.remove();
}

function renderPageNotes() {
  const cur = normUrl(location.href);
  notes.filter(n => normUrl(n.url) === cur).forEach(renderNote);
  globalNotes.forEach(renderNote);
}

function syncGlobalNotesFromStorage(newGlobals) {
  const prevById = new Map(globalNotes.map(n => [n.id, n]));
  const pendingUpdates = [];
  const nextGlobals = [];
  (newGlobals || []).forEach(raw => {
    const migrated = migrateNote({ ...raw, scope: 'global' });
    const existing = prevById.get(migrated.id);
    if (existing) {
      nextGlobals.push(existing);
      pendingUpdates.push({ existing, migrated });
    } else {
      nextGlobals.push(migrated);
      pendingUpdates.push({ existing: migrated, migrated, isNew: true });
    }
  });
  globalNotes = nextGlobals;
  if (!shadow) {
    pendingUpdates.forEach(({ existing, migrated, isNew }) => {
      if (!isNew) Object.assign(existing, migrated);
    });
    return;
  }
  const activeIds = new Set(globalNotes.map(n => n.id));
  shadow.querySelectorAll('.webnote-sticky[data-scope="global"]').forEach(el => {
    const id = el.id.replace('note-', '');
    if (!activeIds.has(id)) destroyNoteElement(el);
  });
  pendingUpdates.forEach(({ existing, migrated, isNew }) => {
    const el = shadow.querySelector(`#note-${existing.id}`);
    if (!el) {
      if (!isNew) Object.assign(existing, migrated);
      renderNote(existing);
      applyPageNotesVisibility();
    } else {
      if (!el.contains(shadow.activeElement)) {
        if (el._wnSyncExternal) el._wnSyncExternal(migrated);
        else if (!isNew) Object.assign(existing, migrated);
      }
    }
  });
  updateSidebarList();
  updateBadge();
}

function syncPageNotesFromStorage(newNotes) {
  const prevById = new Map(notes.map(n => [n.id, n]));
  const pendingUpdates = [];
  const nextNotes = [];
  (newNotes || []).forEach(raw => {
    const migrated = migrateNote({ ...raw, scope: raw.scope || 'page' });
    const existing = prevById.get(migrated.id);
    if (existing) {
      nextNotes.push(existing);
      pendingUpdates.push({ existing, migrated });
    } else {
      nextNotes.push(migrated);
      pendingUpdates.push({ existing: migrated, migrated, isNew: true });
    }
  });
  notes = nextNotes;
  if (!shadow) {
    pendingUpdates.forEach(({ existing, migrated, isNew }) => {
      if (!isNew) Object.assign(existing, migrated);
    });
    return;
  }
  const cur = normUrl(location.href);
  const curIdSet = new Set();
  pendingUpdates.forEach(({ existing, migrated, isNew }) => {
    if (normUrl(existing.url) !== cur) {
      if (!isNew) Object.assign(existing, migrated);
      return;
    }
    curIdSet.add(existing.id);
    const el = shadow.querySelector(`#note-${existing.id}`);
    if (!el) {
      if (!isNew) Object.assign(existing, migrated);
      renderNote(existing);
      applyPageNotesVisibility();
    } else {
      if (!el.contains(shadow.activeElement)) {
        if (el._wnSyncExternal) el._wnSyncExternal(migrated);
        else if (!isNew) Object.assign(existing, migrated);
      }
    }
  });
  shadow.querySelectorAll('.webnote-sticky[data-scope="page"]').forEach(el => {
    const id = el.id.replace('note-', '');
    if (!curIdSet.has(id)) destroyNoteElement(el);
  });
  updateSidebarList();
  updateBadge();
}

if (chrome?.storage?.onChanged) {
  chrome.storage.onChanged.addListener((changes, area) => {
    if (!isExtensionContextValid()) {
      cleanupOnContextInvalidated();
      return;
    }
    if (area !== 'local') return;
    if (changes.global_notes) {
      syncGlobalNotesFromStorage(changes.global_notes.newValue || []);
    }
    if (changes.notes) {
      syncPageNotesFromStorage(changes.notes.newValue || []);
    }
    if (changes.toolbarState && !isToolbarDragging) {
      const next = changes.toolbarState.newValue;
      if (next && typeof next === 'object') {
        toolbarState = { x: null, y: 20, min: true, vert: false, hidden: false, ...next };
        applyToolbarStateToDOM(shadow?.querySelector('#webnote-drawbar'), { instant: true });
      }
    }
    if (changes.rules) {
      rules = changes.rules.newValue || { hiddenUrls: [] };
      applyPageNotesVisibility();
      applyToolbarStateToDOM(shadow?.querySelector('#webnote-drawbar'), { instant: true });
    }
    if (changes.highlights) {
      const cur = normUrl(location.href);
      const prevJson = canonicalJson(highlights.filter(h => normUrl(h.url) === cur));
      highlights = changes.highlights.newValue || [];
      const nextJson = canonicalJson(highlights.filter(h => normUrl(h.url) === cur));
      if (nextJson !== prevJson) {
        unwrapHighlights();
        restoreHighlights();
      }
    }
    if (changes.drawings) {
      drawings = changes.drawings.newValue || [];
      renderDrawings();
    }
    if (changes.videoSourcePrefs) {
      videoSourcePrefs = (changes.videoSourcePrefs.newValue && typeof changes.videoSourcePrefs.newValue === 'object')
        ? changes.videoSourcePrefs.newValue
        : {};
    }
    if (changes.onboardingPending) {
      onboardingPending = !!changes.onboardingPending.newValue;
    }
    if (changes.onboardingDone) {
      onboardingDone = !!changes.onboardingDone.newValue;
    }
    if (changes.uiLanguage) {
      const prevTitle = getTourDemoTitle(t);
      const prevContent = getTourDemoContent(t);
      setLocaleFromPref(changes.uiLanguage.newValue, chrome.i18n?.getUILanguage?.() || navigator?.language || '');
      if (onboardingTourActive) syncDemoNoteLocale(prevTitle, prevContent);
      applyContentI18n();
    }
  });
}

function deleteNoteInstance(note) {
  if (!note) return;
  const wasGlobal = note.scope === 'global';
  notes = notes.filter(n => n.id !== note.id);
  globalNotes = globalNotes.filter(n => n.id !== note.id);
  destroyNoteElement(shadow?.querySelector(`#note-${note.id}`));
  if (wasGlobal) saveGlobalNotes(); else savePageNotes();
  updateSidebarList();
  updateBadge();
}

let storageQueue = Promise.resolve();
function enqueueStorageWrite(task) {
  storageQueue = storageQueue.then(() => {
    if (!isExtensionContextValid()) {
      cleanupOnContextInvalidated();
      return;
    }
    return task();
  }).catch((err) => {
    if (/Extension context invalidated/i.test(String(err?.message || err || ''))) {
      cleanupOnContextInvalidated();
      return;
    }
    console.warn('[WebNote] Storage write error:', err);
  });
  return storageQueue;
}

function saveGlobalNotes() {
  return enqueueStorageWrite(() => {
    const snapshot = globalNotes.map(n => ({ ...n, scope: 'global', pinned: false }));
    return chrome.storage.local.set({ global_notes: snapshot });
  });
}

function savePageNotes() {
  const cur = normUrl(location.href);
  return enqueueStorageWrite(async () => {
    const localPageNotes = notes.filter(n => normUrl(n.url) === cur).map(n => ({ ...n, scope: 'page' }));
    const data = await chrome.storage.local.get('notes');
    const otherNotes = (data.notes || []).filter(n => normUrl(n.url) !== cur);
    const merged = [...otherNotes, ...localPageNotes];
    await chrome.storage.local.set({ notes: merged });
  });
}

function saveNote(note) {
  return (note && note.scope === 'global') ? saveGlobalNotes() : savePageNotes();
}

function saveNotes() {
  return Promise.all([saveGlobalNotes(), savePageNotes()]);
}

function saveSidebarPrefs() {
  return enqueueStorageWrite(() => chrome.storage.local.set({ sidebarSort, sidebarGroup }));
}

function saveToolbarState() {
  const snapshot = { ...toolbarState };
  return enqueueStorageWrite(() => chrome.storage.local.set({ toolbarState: snapshot }));
}

function updateBadge() {
  // Numeric badge on extension icon intentionally disabled.
}

function selector(el) {
  if (!el || el === document.body) return 'body';
  if (el.id) return `#${el.id}`;
  const path = [];
  while (el && el.parentElement && el.tagName !== 'BODY') {
    const i = Array.from(el.parentElement.children).indexOf(el) + 1;
    path.unshift(`${el.tagName.toLowerCase()}:nth-child(${i})`);
    el = el.parentElement;
  }
  return path.join(' > ');
}

// ── Drawing Board ─────────────────────────────────────────────────────────────
function saveDrawings() {
  const cur = normUrl(location.href);
  const localDr = drawings.filter(d => normUrl(d.url) === cur);
  return enqueueStorageWrite(async () => {
    const data = await chrome.storage.local.get('drawings');
    const others = (data.drawings || []).filter(d => normUrl(d.url) !== cur);
    const merged = [...others, ...localDr];
    drawings = merged;
    await chrome.storage.local.set({ drawings: merged });
  });
}

function renderDrawings(force = false) {
  const svg = shadow?.querySelector('#webnote-drawing-board');
  if (!svg) return;
  const cur = normUrl(location.href);
  const curDrawings = drawings.filter(d => normUrl(d.url) === cur);
  const nextKey = JSON.stringify({ cur, selectedDrawingId, curDrawings });
  if (!force && nextKey === lastRenderedDrawingsKey && (svg.childNodes.length > 0 || curDrawings.length === 0)) {
    return;
  }
  lastRenderedDrawingsKey = nextKey;
  svg.innerHTML = '';

  const svgNS = "http://www.w3.org/2000/svg";
  const defs = document.createElementNS(svgNS, 'defs');
  svg.appendChild(defs);
  const groupMap = new Map();

  const getGroupForDrawing = (d) => {
    const key = d.scrollSelector || '__window__';
    if (groupMap.has(key)) return groupMap.get(key);
    const g = document.createElementNS(svgNS, 'g');
    g.setAttribute('class', 'wn-draw-group');
    g.setAttribute('data-scroll-key', key);
    if (key !== '__window__') {
      const clipId = makeClipId(key);
      const cp = document.createElementNS(svgNS, 'clipPath');
      cp.setAttribute('id', clipId);
      const cr = document.createElementNS(svgNS, 'rect');
      cr.setAttribute('x', '0');
      cr.setAttribute('y', '0');
      cr.setAttribute('width', '0');
      cr.setAttribute('height', '0');
      cp.appendChild(cr);
      defs.appendChild(cp);
      const outer = document.createElementNS(svgNS, 'g');
      outer.setAttribute('clip-path', `url(#${clipId})`);
      outer.appendChild(g);
      svg.appendChild(outer);
    } else {
      svg.appendChild(g);
    }
    groupMap.set(key, g);
    return g;
  };

  curDrawings.forEach(d => {
    const targetGroup = getGroupForDrawing(d);
    const tag = d.type === 'arrow' ? 'g' : (d.type === 'sticker' ? 'text' : (d.type === 'blur' || d.type.startsWith('censor-') ? 'foreignObject' : d.type));
    const el = document.createElementNS(svgNS, tag);
    
    if (d.type !== 'sticker' && d.type !== 'blur' && !d.type.startsWith('censor-')) {
      el.setAttribute('stroke', d.color);
      el.setAttribute('stroke-width', '4');
      el.setAttribute('fill', d.type === 'path' ? 'none' : 'transparent');
    }
    el.style.pointerEvents = (d.type === 'rect' || d.type === 'ellipse' || d.type === 'path' || d.type === 'line' || d.type === 'arrow') ? 'stroke' : 'all';
    el.dataset.id = d.id;

    if (d.type === 'path') {
      el.setAttribute('stroke-linecap', 'round');
      el.setAttribute('stroke-linejoin', 'round');
      el.setAttribute('d', d.data);
    } else if (d.type === 'rect') {
      el.setAttribute('x', d.x); el.setAttribute('y', d.y);
      el.setAttribute('width', d.w); el.setAttribute('height', d.h);
    } else if (d.type === 'blur' || d.type.startsWith('censor-')) {
      el.setAttribute('x', d.x); el.setAttribute('y', d.y);
      el.setAttribute('width', d.w); el.setAttribute('height', d.h);
      
      let html = '';
      if (d.type === 'censor-glass' || d.type === 'blur') {
        html = `<div style="width:100%; height:100%; backdrop-filter: blur(20px) saturate(160%); -webkit-backdrop-filter: blur(20px) saturate(160%); background-color: rgba(255, 255, 255, 0.15); border: 1.5px dashed rgba(99, 102, 241, 0.45); border-radius: 4px; pointer-events: none; box-shadow: 0 4px 30px rgba(0, 0, 0, 0.03);"></div>`;
      } else if (d.type === 'censor-solid') {
        html = `<div style="width:100%; height:100%; background: #0f172a; border: 1.5px dashed rgba(255, 255, 255, 0.3); border-radius: 4px; pointer-events: none;"></div>`;
      }
      el.innerHTML = html;
    } else if (d.type === 'ellipse') {
      el.setAttribute('cx', d.cx); el.setAttribute('cy', d.cy);
      el.setAttribute('rx', d.rx); el.setAttribute('ry', d.ry);
    } else if (d.type === 'line') {
      el.setAttribute('stroke-linecap', 'round');
      el.setAttribute('x1', d.x1); el.setAttribute('y1', d.y1);
      el.setAttribute('x2', d.x2); el.setAttribute('y2', d.y2);
    } else if (d.type === 'sticker') {
      el.textContent = d.text;
      el.setAttribute('x', d.x); el.setAttribute('y', d.y);
      el.setAttribute('font-size', d.size || '36');
      el.setAttribute('text-anchor', 'middle');
      el.setAttribute('dominant-baseline', 'middle');
      el.style.userSelect = 'none';
    } else if (d.type === 'arrow') {
      const line = document.createElementNS("http://www.w3.org/2000/svg", 'line');
      line.setAttribute('x1', d.x1); line.setAttribute('y1', d.y1);
      line.setAttribute('x2', d.x2); line.setAttribute('y2', d.y2);
      line.setAttribute('stroke-linecap', 'round');
      
      const head = document.createElementNS("http://www.w3.org/2000/svg", 'path');
      head.setAttribute('stroke-linecap', 'round');
      head.setAttribute('stroke-linejoin', 'round');
      head.setAttribute('fill', 'none');
      
      const updateArrowPath = () => {
        const x1 = parseFloat(d.x1), y1 = parseFloat(d.y1);
        const x2 = parseFloat(d.x2), y2 = parseFloat(d.y2);
        const angle = Math.atan2(y2 - y1, x2 - x1);
        const L = 15;
        const alpha = 0.5;
        const h1x = x2 + L * Math.cos(angle + Math.PI - alpha);
        const h1y = y2 + L * Math.sin(angle + Math.PI - alpha);
        const h2x = x2 + L * Math.cos(angle + Math.PI + alpha);
        const h2y = y2 + L * Math.sin(angle + Math.PI + alpha);
        head.setAttribute('d', `M ${h1x} ${h1y} L ${x2} ${y2} L ${h2x} ${h2y}`);
      };
      updateArrowPath();
      el.appendChild(line);
      el.appendChild(head);
    }

    const eraseSelf = () => {
      saveDrawingSnapshot();
      drawings = drawings.filter(x => x.id !== d.id);
      saveDrawings();
      el.remove();
    };

    el.addEventListener('mouseenter', () => {
      if (activeTool === 'eraser' && isEraserDragging) {
        eraseSelf();
      }
    });

    // Eraser interaction
    el.addEventListener('mousedown', (e) => {
      if (activeTool === 'eraser') {
        e.stopPropagation();
        eraseSelf();
      } else if (activeTool === 'cursor') {
        // Drag logic using clientX/clientY so inner scroll containers never jump
        e.stopPropagation();
        let sX = e.clientX, sY = e.clientY;
        const initialD = JSON.parse(JSON.stringify(d)); // Deep copy
        const preDragSnap = getPageAnnotations();
        let dragRecorded = false;

        const mv = (me) => {
          const dx = me.clientX - sX, dy = me.clientY - sY;
          if (!dragRecorded && (dx !== 0 || dy !== 0)) { dragRecorded = true; saveDrawingSnapshot(preDragSnap); }
          if (d.type === 'path') {
            const parts = initialD.data.split(' ');
            for (let i = 1; i < parts.length; i += 3) {
              if (!isNaN(parts[i])) parts[i] = (parseFloat(initialD.data.split(' ')[i]) + dx).toFixed(1);
              if (!isNaN(parts[i + 1])) parts[i + 1] = (parseFloat(initialD.data.split(' ')[i + 1]) + dy).toFixed(1);
            }
            d.data = parts.join(' ');
            el.setAttribute('d', d.data);
          } else if (d.type === 'rect' || d.type === 'blur' || d.type.startsWith('censor-')) {
            d.x = (parseFloat(initialD.x) + dx).toFixed(1);
            d.y = (parseFloat(initialD.y) + dy).toFixed(1);
            el.setAttribute('x', d.x); el.setAttribute('y', d.y);
          } else if (d.type === 'ellipse') {
            d.cx = (parseFloat(initialD.cx) + dx).toFixed(1);
            d.cy = (parseFloat(initialD.cy) + dy).toFixed(1);
            el.setAttribute('cx', d.cx); el.setAttribute('cy', d.cy);
          } else if (d.type === 'sticker') {
            d.x = (parseFloat(initialD.x) + dx).toFixed(1);
            d.y = (parseFloat(initialD.y) + dy).toFixed(1);
            el.setAttribute('x', d.x); el.setAttribute('y', d.y);
          } else if (d.type === 'line' || d.type === 'arrow') {
            d.x1 = (parseFloat(initialD.x1) + dx).toFixed(1);
            d.y1 = (parseFloat(initialD.y1) + dy).toFixed(1);
            d.x2 = (parseFloat(initialD.x2) + dx).toFixed(1);
            d.y2 = (parseFloat(initialD.y2) + dy).toFixed(1);
            if (d.type === 'line') {
              el.setAttribute('x1', d.x1); el.setAttribute('y1', d.y1);
              el.setAttribute('x2', d.x2); el.setAttribute('y2', d.y2);
            } else {
              el.childNodes[0].setAttribute('x1', d.x1);
              el.childNodes[0].setAttribute('y1', d.y1);
              el.childNodes[0].setAttribute('x2', d.x2);
              el.childNodes[0].setAttribute('y2', d.y2);
              
              // Recalculate arrowhead path
              const x1 = parseFloat(d.x1), y1 = parseFloat(d.y1);
              const x2 = parseFloat(d.x2), y2 = parseFloat(d.y2);
              const angle = Math.atan2(y2 - y1, x2 - x1);
              const L = 15;
              const alpha = 0.5;
              const h1x = x2 + L * Math.cos(angle + Math.PI - alpha);
              const h1y = y2 + L * Math.sin(angle + Math.PI - alpha);
              const h2x = x2 + L * Math.cos(angle + Math.PI + alpha);
              const h2y = y2 + L * Math.sin(angle + Math.PI + alpha);
              el.childNodes[1].setAttribute('d', `M ${h1x} ${h1y} L ${x2} ${y2} L ${h2x} ${h2y}`);
            }
          }
        };

        const up = () => {
          saveDrawings();
          window.removeEventListener('mousemove', mv);
          window.removeEventListener('mouseup', up);
        };

        if (selectedDrawingId !== d.id) {
          selectedDrawingId = d.id;
          renderDrawings();
        }

        window.addEventListener('mousemove', mv);
        window.addEventListener('mouseup', up);
      }
    });

    targetGroup.appendChild(el);

    // Render Selection & Resize Handles
    if (activeTool === 'cursor' && d.id === selectedDrawingId && (d.type === 'rect' || d.type === 'ellipse' || d.type === 'blur' || d.type.startsWith('censor-'))) {
      const handle = document.createElementNS(svgNS, 'circle');
      handle.setAttribute('fill', '#fff');
      handle.setAttribute('stroke', '#6366f1');
      handle.setAttribute('stroke-width', '2');
      handle.setAttribute('r', '6');
      handle.style.cursor = 'nwse-resize';
      handle.style.pointerEvents = 'all';

      const updateHandlePos = () => {
        if (d.type === 'rect' || d.type === 'blur' || d.type.startsWith('censor-')) {
          handle.setAttribute('cx', parseFloat(d.x) + parseFloat(d.w));
          handle.setAttribute('cy', parseFloat(d.y) + parseFloat(d.h));
        } else if (d.type === 'ellipse') {
          handle.setAttribute('cx', parseFloat(d.cx) + parseFloat(d.rx));
          handle.setAttribute('cy', parseFloat(d.cy) + parseFloat(d.ry));
        }
      };
      updateHandlePos();

      handle.addEventListener('mousedown', (e) => {
        e.stopPropagation();
        let sX = e.clientX, sY = e.clientY;
        const initialD = JSON.parse(JSON.stringify(d));
        const preResizeSnap = getPageAnnotations();
        let resizeRecorded = false;

        const mv = (me) => {
          const dx = me.clientX - sX, dy = me.clientY - sY;
          if (!resizeRecorded && (dx !== 0 || dy !== 0)) { resizeRecorded = true; saveDrawingSnapshot(preResizeSnap); }
          if (d.type === 'rect' || d.type === 'blur' || d.type.startsWith('censor-')) {
            d.w = Math.max(10, parseFloat(initialD.w) + dx).toFixed(1);
            d.h = Math.max(10, parseFloat(initialD.h) + dy).toFixed(1);
            el.setAttribute('width', d.w); el.setAttribute('height', d.h);
          } else {
            d.rx = Math.max(5, parseFloat(initialD.rx) + dx).toFixed(1);
            d.ry = Math.max(5, parseFloat(initialD.ry) + dy).toFixed(1);
            el.setAttribute('rx', d.rx); el.setAttribute('ry', d.ry);
          }
          updateHandlePos();
        };

        const up = () => {
          saveDrawings();
          window.removeEventListener('mousemove', mv);
          window.removeEventListener('mouseup', up);
        };
        window.addEventListener('mousemove', mv);
        window.addEventListener('mouseup', up);
      });
      targetGroup.appendChild(handle);
    }

    // Sticker Font-Size Resize Handle
    if (activeTool === 'cursor' && d.id === selectedDrawingId && d.type === 'sticker') {
      const handle = document.createElementNS(svgNS, 'circle');
      handle.setAttribute('fill', '#fff');
      handle.setAttribute('stroke', '#6366f1');
      handle.setAttribute('stroke-width', '2');
      handle.setAttribute('r', '6');
      handle.style.cursor = 'nwse-resize';
      handle.style.pointerEvents = 'all';

      const updateHandlePos = () => {
        handle.setAttribute('cx', parseFloat(d.x) + parseFloat(d.size || 36) / 2);
        handle.setAttribute('cy', parseFloat(d.y) + parseFloat(d.size || 36) / 2);
      };
      updateHandlePos();

      handle.addEventListener('mousedown', (e) => {
        e.stopPropagation();
        let sX = e.clientX;
        const initialSize = parseFloat(d.size || 36);
        const preStickerSnap = getPageAnnotations();
        let stickerRecorded = false;

        const mv = (me) => {
          const dx = me.clientX - sX;
          if (!stickerRecorded && dx !== 0) { stickerRecorded = true; saveDrawingSnapshot(preStickerSnap); }
          d.size = Math.max(16, Math.min(120, initialSize + dx * 2)).toFixed(1);
          el.setAttribute('font-size', d.size);
          updateHandlePos();
        };

        const up = () => {
          saveDrawings();
          window.removeEventListener('mousemove', mv);
          window.removeEventListener('mouseup', up);
        };
        window.addEventListener('mousemove', mv);
        window.addEventListener('mouseup', up);
      });
      targetGroup.appendChild(handle);
    }

    // Line & Arrow Endpoint Handles
    if (activeTool === 'cursor' && d.id === selectedDrawingId && (d.type === 'line' || d.type === 'arrow')) {
      [1, 2].forEach(i => {
        const h = document.createElementNS(svgNS, 'circle');
        h.setAttribute('fill', '#fff'); h.setAttribute('stroke', '#6366f1'); h.setAttribute('stroke-width', '2'); h.setAttribute('r', '6');
        h.style.cursor = 'move'; h.style.pointerEvents = 'all';
        h.setAttribute('cx', d[`x${i}`]); h.setAttribute('cy', d[`y${i}`]);

        h.addEventListener('mousedown', (e) => {
          e.stopPropagation();
          let sX = e.clientX, sY = e.clientY;
          const initValX = parseFloat(d[`x${i}`]), initValY = parseFloat(d[`y${i}`]);
          const preEndSnap = getPageAnnotations();
          let endRecorded = false;
          const mv = (me) => {
            if (!endRecorded && (me.clientX !== sX || me.clientY !== sY)) { endRecorded = true; saveDrawingSnapshot(preEndSnap); }
            d[`x${i}`] = (initValX + (me.clientX - sX)).toFixed(1);
            d[`y${i}`] = (initValY + (me.clientY - sY)).toFixed(1);
            h.setAttribute('cx', d[`x${i}`]); h.setAttribute('cy', d[`y${i}`]);
            if (d.type === 'line') {
              el.setAttribute(`x${i}`, d[`x${i}`]); el.setAttribute(`y${i}`, d[`y${i}`]);
            } else {
              el.childNodes[0].setAttribute(`x${i}`, d[`x${i}`]); el.childNodes[0].setAttribute(`y${i}`, d[`y${i}`]);
              
              // Recalculate arrowhead path
              const x1 = parseFloat(d.x1), y1 = parseFloat(d.y1);
              const x2 = parseFloat(d.x2), y2 = parseFloat(d.y2);
              const angle = Math.atan2(y2 - y1, x2 - x1);
              const L = 15;
              const alpha = 0.5;
              const h1x = x2 + L * Math.cos(angle + Math.PI - alpha);
              const h1y = y2 + L * Math.sin(angle + Math.PI - alpha);
              const h2x = x2 + L * Math.cos(angle + Math.PI + alpha);
              const h2y = y2 + L * Math.sin(angle + Math.PI + alpha);
              el.childNodes[1].setAttribute('d', `M ${h1x} ${h1y} L ${x2} ${y2} L ${h2x} ${h2y}`);
            }
          };
          const up = () => { saveDrawings(); window.removeEventListener('mousemove', mv); window.removeEventListener('mouseup', up); };
          window.addEventListener('mousemove', mv); window.addEventListener('mouseup', up);
        });
        targetGroup.appendChild(h);
      });
    }
  });
  syncDrawingScrollTransforms();
}

function setupDrawingBoard(svg, bar) {
  svg.style.width = '100vw';
  svg.style.height = '100vh';
  svg.style.overflow = 'visible';
  svg.style.pointerEvents = 'none';
  svg.classList.add('wn-passthrough');

  // Toolbar events
  const tools = bar.querySelectorAll('.db-tool[data-tool]');
  const moreMenuBtn = bar.querySelector('#db-more-menu');
  const setTool = (toolName) => {
    activeTool = toolName;
    tools.forEach(b => {
      if (b.dataset.tool === toolName) b.classList.add('active');
      else b.classList.remove('active');
    });
    if (moreMenuBtn) {
      moreMenuBtn.classList.toggle('active', toolName === 'eraser' || toolName.startsWith('sticker-'));
    }
    const needsSurface = ['draw', 'rect', 'ellipse', 'line', 'eraser', 'arrow', 'blur'].includes(activeTool) || activeTool.startsWith('sticker-') || activeTool.startsWith('censor-');
    svg.style.pointerEvents = needsSurface ? 'all' : 'none';
    svg.classList.toggle('wn-passthrough', !needsSurface);
    svg.style.userSelect = needsSurface ? 'none' : 'auto';
    svg.style.cursor = (activeTool === 'cursor') ? 'default' : (activeTool === 'highlight' ? 'text' : 'crosshair');
  };

  let pendingHighlightSel = null;
  tools.forEach(btn => {
    if (btn.dataset.tool === 'highlight') {
      btn.addEventListener('mousedown', (e) => {
        e.preventDefault();
        const deep = getDeepWebpageSelection();
        pendingHighlightSel = (deep && deep.text && deep.text.trim())
          ? { range: deep.range ? deep.range.cloneRange() : null, text: deep.text, selection: deep.selection }
          : null;
      });
    }
    btn.onclick = () => {
      const toolName = btn.dataset.tool;
      setTool(toolName);
      if (toolName === 'highlight' && pendingHighlightSel) {
        const snap = pendingHighlightSel;
        pendingHighlightSel = null;
        lastPageRange = snap.range;
        addHighlight(snap.text);
        try { snap.selection?.removeAllRanges(); } catch (_) {}
      }
    };
  });

  // Capture-phase ESC, Delete, and focus-safe Ctrl+Z / Ctrl+Shift+Z / Ctrl+Y for page annotations
  window.addEventListener('keydown', (e) => {
    if (annotationHistory.handleKeydown(e)) return;

    const path = e.composedPath ? e.composedPath() : [e.target];
    if (path.some(n => n && (n.tagName === 'INPUT' || n.tagName === 'TEXTAREA' || n.isContentEditable))) return;

    if (e.key === 'Escape') {
      shadow?.querySelectorAll('.db-sub-menu').forEach(m => m.classList.add('hidden'));
      closeDropdowns();
      if (activeTool !== 'cursor') {
        setTool('cursor');
      }
    }
    if ((e.key === 'Delete' || e.key === 'Backspace') && selectedDrawingId) {
      e.preventDefault();
      saveDrawingSnapshot();
      drawings = drawings.filter(d => d.id !== selectedDrawingId);
      selectedDrawingId = null;
      saveDrawings();
      renderDrawings();
    }
  }, { capture: true, signal: lifecycleSignal });

  // Action Buttons
  bar.querySelector('.db-min-icon').onclick = () => {
    if (minIcon.dataset.dragged === 'true') {
      minIcon.dataset.dragged = 'false';
      return;
    }
    const { w, h } = measureToolbarExpandedSize(bar, toolbarState.vert);

    bar.style.width = '40px';
    bar.style.height = '40px';
    bar.classList.remove('minimized');
    void bar.offsetWidth;

    const vis = getClampedToolbarCoords(w, h);
    if (vis) {
      bar.style.left = `${vis.x}px`;
      bar.style.top = `${vis.y}px`;
      bar.style.right = 'auto';
      bar.style.bottom = 'auto';
      bar.style.transform = 'none';
    }

    bar.style.width = `${w}px`;
    bar.style.height = `${h}px`;

    setTimeout(() => {
      if (!bar.classList.contains('minimized')) {
        bar.style.width = ''; bar.style.height = '';
      }
    }, 600);

    toolbarState.min = false;
    saveToolbarState();
    if (onboardingPending && !onboardingDone && !onboardingTourActive) {
      setTimeout(() => startOnboardingTour(), 360);
    }
  };

  bar.querySelector('.db-btn-clear').onclick = () => {
    if (confirm(t('common.confirmClearDrawings'))) {
      const cur = normUrl(location.href);
      saveDrawingSnapshot();
      drawings = drawings.filter(d => normUrl(d.url) !== cur);
      highlights = highlights.filter(h => normUrl(h.url) !== cur);
      unwrapHighlights();
      saveHighlights();
      syncHighlightKeepAliveObserver();
      saveDrawings();
      renderDrawings(true);
    }
  };
  bar.querySelector('.db-btn-min').onclick = () => {
    if (activeTool !== 'cursor') setTool('cursor');
    bar.style.width = bar.offsetWidth + 'px';
    bar.style.height = bar.offsetHeight + 'px';
    void bar.offsetWidth;

    toolbarState.min = true;
    bar.classList.add('minimized');
    bar.style.width = '40px';
    bar.style.height = '40px';

    const vis = getClampedToolbarCoords(40, 40);
    if (vis) {
      bar.style.left = `${vis.x}px`;
      bar.style.top = `${vis.y}px`;
    }

    saveToolbarState();
  };
  bar.querySelector('.db-toggle-dir').onclick = () => {
    const targetVert = !toolbarState.vert;
    const { w, h } = measureToolbarExpandedSize(bar, targetVert);

    toolbarState.vert = targetVert;
    bar.querySelector('.db-toggle-dir').innerHTML = toolbarState.vert ? ICONS.horiz : ICONS.vert;
    bar.classList.toggle('vertical', toolbarState.vert);
    bar.querySelector('.db-btn-min').innerHTML = toolbarState.vert ? ICONS.up : ICONS.left;

    const vis = getClampedToolbarCoords(w, h);
    if (vis) {
      bar.style.left = `${vis.x}px`;
      bar.style.top = `${vis.y}px`;
      bar.style.right = 'auto';
      bar.style.bottom = 'auto';
      bar.style.transform = 'none';
    }

    saveToolbarState();
  };
  bar.querySelector('.db-btn-list').onclick = () => toggleSidebar();
  bindLongPressPlus(
    bar.querySelector('.db-btn-new'),
    () => createNote({ x: 60, y: 120, scope: 'page' }),
    () => createNote({ x: 60, y: 120, scope: 'global' })
  );
  bar.querySelector('.db-btn-undo').onclick = performUndo;
  bar.querySelector('.db-btn-redo').onclick = performRedo;
  bar.querySelector('.db-btn-screenshot').onclick = () => {
    startScreenshotMode();
  };
  bar.querySelector('.db-btn-close').onclick = () => {
    if (activeTool !== 'cursor') setTool('cursor');
    toolbarState.hidden = true;
    saveToolbarState();
    bar.style.display = 'none';
  };

  // Submenu logic
  const shapeMenuBtn = bar.querySelector('#db-shape-menu');
  const shapePopup = bar.querySelector('#db-shape-popup');
  const colorMenuBtn = bar.querySelector('#db-color-menu');
  const colorPopup = bar.querySelector('#db-color-popup');
  const morePopup = bar.querySelector('#db-more-popup');

  const closeBarSubmenus = () => {
    if (shapePopup) shapePopup.classList.add('hidden');
    if (colorPopup) colorPopup.classList.add('hidden');
    if (morePopup) morePopup.classList.add('hidden');
  };

  const positionSubmenu = (popup) => {
    if (!popup) return;
    popup.classList.remove('open-up', 'open-left', 'align-right');
    const rect = bar.getBoundingClientRect();
    if (toolbarState.vert) {
      if (rect.right > (window.innerWidth || 900) - 220) popup.classList.add('open-left');
    } else {
      if (rect.bottom > (window.innerHeight || 600) - 180) popup.classList.add('open-up');
      if (rect.right > (window.innerWidth || 900) - 200) popup.classList.add('align-right');
    }
  };

  if (shapeMenuBtn) shapeMenuBtn.onclick = (e) => {
    e.stopPropagation();
    const wasHidden = shapePopup.classList.contains('hidden');
    closeBarSubmenus();
    if (wasHidden) {
      positionSubmenu(shapePopup);
      shapePopup.classList.remove('hidden');
    }
    setTool(shapeMenuBtn.dataset.tool);
  };
  if (colorMenuBtn) colorMenuBtn.onclick = (e) => {
    e.stopPropagation();
    const wasHidden = colorPopup.classList.contains('hidden');
    closeBarSubmenus();
    if (wasHidden) {
      positionSubmenu(colorPopup);
      colorPopup.classList.remove('hidden');
    }
  };
  if (moreMenuBtn) moreMenuBtn.onclick = (e) => {
    e.stopPropagation();
    const wasHidden = morePopup.classList.contains('hidden');
    closeBarSubmenus();
    if (wasHidden) {
      positionSubmenu(morePopup);
      morePopup.classList.remove('hidden');
    }
  };

  shadow.addEventListener('click', closeBarSubmenus);

  bar.querySelectorAll('#db-shape-popup .db-tool').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      shapeMenuBtn.innerHTML = btn.innerHTML;
      shapeMenuBtn.dataset.tool = btn.dataset.tool;
      closeBarSubmenus();
    });
  });

  if (morePopup) {
    morePopup.addEventListener('click', (e) => e.stopPropagation());
    morePopup.querySelectorAll('[data-tool], .db-btn-clear, .db-toggle-dir, .db-btn-close').forEach(btn => {
      btn.addEventListener('click', () => closeBarSubmenus());
    });
  }

  // Toolbar Drag Logic (drag anywhere on collapsed ball or expanded pill)
  const fullBar = bar.querySelector('.db-full');
  const minIcon = bar.querySelector('.db-min-icon');

  const setupDrag = (dragEl, isExpandedBar = false) => {
    if (!dragEl) return;
    let dragging = false;
    let pointerId = null;
    let sX = 0, sY = 0, oL = 0, oT = 0;

    const finishDrag = () => {
      if (!dragging) return;
      const didDrag = dragEl.dataset.dragged === 'true';
      dragging = false;
      isToolbarDragging = false;
      bar.classList.remove('db-dragging');
      if (pointerId !== null) {
        try { if (dragEl.hasPointerCapture?.(pointerId)) dragEl.releasePointerCapture(pointerId); } catch (_) {}
      }
      pointerId = null;
      if (didDrag) {
        bar.addEventListener('click', (ce) => ce.stopPropagation(), { once: true, capture: true });
        saveToolbarState();
      }
    };

    dragEl.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || !e.isPrimary) return;
      if (isExpandedBar && e.target.closest('.db-sub-menu, .db-btn-new')) return;
      const rect = bar.getBoundingClientRect();
      dragging = true;
      isToolbarDragging = true;
      pointerId = e.pointerId;
      sX = e.clientX;
      sY = e.clientY;
      oL = rect.left;
      oT = rect.top;
      dragEl.dataset.dragged = 'false';
    });

    dragEl.addEventListener('pointermove', (e) => {
      if (!dragging || e.pointerId !== pointerId) return;
      if (typeof e.buttons === 'number' && (e.buttons & 1) === 0) {
        finishDrag();
        return;
      }
      const dx = e.clientX - sX;
      const dy = e.clientY - sY;
      if (dragEl.dataset.dragged !== 'true') {
        if (Math.abs(dx) <= 5 && Math.abs(dy) <= 5) return;
        dragEl.dataset.dragged = 'true';
        bar.classList.add('db-dragging');
        bar.style.transform = 'none';
        bar.style.right = 'auto';
        bar.style.bottom = 'auto';
        bar.style.left = `${oL}px`;
        bar.style.top = `${oT}px`;
        try { dragEl.setPointerCapture(pointerId); } catch (_) {}
      }
      const maxW = Math.max(0, (window.innerWidth || 900) - (bar.offsetWidth || 40));
      const maxH = Math.max(0, (window.innerHeight || 600) - (bar.offsetHeight || 40));
      const nx = Math.max(0, Math.min(oL + dx, maxW));
      const ny = Math.max(0, Math.min(oT + dy, maxH));
      bar.style.left = `${nx}px`;
      bar.style.top = `${ny}px`;
      toolbarState.x = nx;
      toolbarState.y = ny;
    });

    dragEl.addEventListener('pointerup', (e) => {
      if (e.pointerId === pointerId) finishDrag();
    });
    dragEl.addEventListener('pointercancel', finishDrag);
    dragEl.addEventListener('lostpointercapture', finishDrag);
    window.addEventListener('blur', finishDrag, { signal: lifecycleSignal });
  };
  setupDrag(fullBar, true);
  setupDrag(minIcon, false);

  bar.querySelectorAll('.db-color').forEach(sw => {
    sw.onclick = (e) => {
      e.stopPropagation();
      activeColor = sw.dataset.c;
      bar.querySelectorAll('.db-color').forEach(s => {
        s.classList.toggle('active', s === sw);
      });
      const dot = colorMenuBtn?.querySelector('.db-color-dot');
      if (dot) dot.style.background = activeColor;
      closeBarSubmenus();
    };
  });

  // Highlighting Mode: capture-phase listeners on window so host stopPropagation() or Shadow DOM never drops highlights
  let lastHlTriggerAt = 0;
  const tryHighlightCurrentWebpageSelection = () => {
    if (activeTool !== 'highlight') return false;
    const deep = getDeepWebpageSelection();
    if (!deep || !deep.range || !deep.text || !deep.text.trim()) return false;
    lastHlTriggerAt = Date.now();
    lastPageRange = deep.range.cloneRange();
    addHighlight(deep.text);
    try { deep.selection?.removeAllRanges(); } catch (_) {}
    return true;
  };
  const onHighlightPointerEnd = (e) => {
    if (activeTool !== 'highlight') return;
    const hostEl = document.querySelector('#webnote-shadow-host');
    if (hostEl && (e.target === hostEl || hostEl.contains(e.target) || e.composedPath?.().includes(hostEl))) return;
    if (Date.now() - lastHlTriggerAt < 50) return;
    if (!tryHighlightCurrentWebpageSelection()) {
      setTimeout(() => {
        if (!tryHighlightCurrentWebpageSelection()) {
          setTimeout(() => { tryHighlightCurrentWebpageSelection(); }, 60);
        }
      }, 0);
    }
  };
  window.addEventListener('mouseup', onHighlightPointerEnd, { capture: true, signal: lifecycleSignal });
  window.addEventListener('pointerup', onHighlightPointerEnd, { capture: true, signal: lifecycleSignal });

  const findHighlightAtPoint = (clientX, clientY) => {
    const hits = collectElementsAtPointDeep(clientX, clientY);
    for (const el of hits) {
      const hlEl = el?.classList?.contains?.('webnote-hl') ? el : el?.closest?.('.webnote-hl');
      if (hlEl && hlEl.dataset?.wn) return hlEl;
    }
    return null;
  };

  // Drawing logic (supports both window scrolling & SPA inner scroll containers)
  let isDrawing = false;
  let currentShape = null;
  let activePreviewGroup = null;
  let activeScrollContainer = null;
  let activeScrollSelector = null;
  let startX = 0, startY = 0;
  let pathData = '';
  const getPointInContainer = (ev, container) => {
    if (container && container.isConnected) {
      const r = container.getBoundingClientRect();
      return { x: ev.clientX - r.left + container.scrollLeft, y: ev.clientY - r.top + container.scrollTop };
    }
    const { x: winX, y: winY } = getWindowScrollOffset();
    return { x: ev.clientX + winX, y: ev.clientY + winY };
  };

  svg.addEventListener('mousedown', e => {
    if (activeTool === 'eraser') {
      isEraserDragging = true;
      svg.style.pointerEvents = 'none';
      const hlEl = findHighlightAtPoint(e.clientX, e.clientY);
      svg.style.pointerEvents = 'all';
      if (hlEl) {
        removeHighlight(hlEl.dataset.wn);
      }
      return;
    }

    if (activeTool === 'cursor') {
      if (selectedDrawingId) {
        selectedDrawingId = null;
        renderDrawings();
      }
      return;
    }

    // Temporarily pass through SVG so elementsFromPoint sees the real underlying scroll container
    const prevPe = svg.style.pointerEvents;
    svg.style.pointerEvents = 'none';
    const hitContainer = findScrollContainerAtPoint(e.clientX, e.clientY);
    svg.style.pointerEvents = prevPe;
    const hitSelector = hitContainer ? getScrollContainerSelector(hitContainer) : null;
    if (hitContainer && hitSelector) {
      scrollContainerCache.set(hitSelector, hitContainer);
    }

    if (activeTool.startsWith('sticker-')) {
      const emojiMap = {
        'sticker-star': '⭐',
        'sticker-thumb': '👍',
        'sticker-heart': '❤️',
        'sticker-check': '✅',
        'sticker-cross': '❌',
        'sticker-warn': '⚠️',
        'sticker-idea': '💡',
        'sticker-rocket': '🚀'
      };
      const emoji = emojiMap[activeTool] || '⭐';
      saveDrawingSnapshot();
      const ptS = getPointInContainer(e, hitContainer);
      const d = {
        id: Date.now().toString(),
        url: normUrl(location.href),
        type: 'sticker',
        text: emoji,
        x: ptS.x.toFixed(1),
        y: ptS.y.toFixed(1),
        size: 36,
        ...(hitSelector ? { scrollSelector: hitSelector } : {}),
      };
      drawings.push(d);
      saveDrawings();
      selectedDrawingId = d.id;
      renderDrawings();
      return;
    }

    if (!['draw', 'rect', 'ellipse', 'line', 'arrow', 'blur'].includes(activeTool) && !activeTool.startsWith('censor-')) return;
    isDrawing = true;
    activeScrollContainer = hitContainer;
    activeScrollSelector = hitSelector;
    const pt0 = getPointInContainer(e, activeScrollContainer);
    startX = pt0.x;
    startY = pt0.y;

    const svgNS = "http://www.w3.org/2000/svg";
    activePreviewGroup = document.createElementNS(svgNS, 'g');
    if (activeScrollContainer && activeScrollContainer.isConnected) {
      const r = activeScrollContainer.getBoundingClientRect();
      activePreviewGroup.setAttribute('transform', `translate(${r.left - activeScrollContainer.scrollLeft}, ${r.top - activeScrollContainer.scrollTop})`);
    } else {
      const { x: winX, y: winY } = getWindowScrollOffset();
      activePreviewGroup.setAttribute('transform', `translate(${-winX}, ${-winY})`);
    }
    svg.appendChild(activePreviewGroup);

    if (activeTool === 'blur' || activeTool.startsWith('censor-')) {
      currentShape = document.createElementNS(svgNS, 'rect');
      currentShape.setAttribute('stroke', '#6366f1');
      currentShape.setAttribute('stroke-width', '2');
      currentShape.setAttribute('stroke-dasharray', '4 4');
      currentShape.setAttribute('fill', 'rgba(99, 102, 241, 0.1)');
    } else {
      currentShape = document.createElementNS(svgNS, (activeTool === 'draw' || activeTool === 'line' || activeTool === 'arrow') ? 'path' : activeTool);
      currentShape.setAttribute('stroke', activeColor);
      currentShape.setAttribute('stroke-width', '4');
      currentShape.setAttribute('fill', (activeTool === 'draw' || activeTool === 'line' || activeTool === 'arrow') ? 'none' : 'transparent');
    }

    if (activeTool === 'draw' || activeTool === 'line' || activeTool === 'arrow') {
      currentShape.setAttribute('stroke-linecap', 'round');
      currentShape.setAttribute('stroke-linejoin', 'round');
      pathData = `M ${startX} ${startY}`;
      if (activeTool === 'line' || activeTool === 'arrow') pathData += ` L ${startX} ${startY}`;
      currentShape.setAttribute('d', pathData);
    }
    activePreviewGroup.appendChild(currentShape);
  });

  svg.addEventListener('mousemove', e => {
    if (activeTool === 'eraser' && isEraserDragging) {
      svg.style.pointerEvents = 'none';
      const hlEl = findHighlightAtPoint(e.clientX, e.clientY);
      svg.style.pointerEvents = 'all';
      if (hlEl) {
        removeHighlight(hlEl.dataset.wn);
      }
      return;
    }

    if (!isDrawing || !currentShape) return;
    const pt = getPointInContainer(e, activeScrollContainer);
    const cx = pt.x;
    const cy = pt.y;

    if (activeTool === 'draw') {
      pathData += ` L ${cx} ${cy}`;
      currentShape.setAttribute('d', pathData);
    } else if (activeTool === 'line' || activeTool === 'arrow') {
      pathData = `M ${startX} ${startY} L ${cx} ${cy}`;
      if (activeTool === 'arrow') {
        const angle = Math.atan2(cy - startY, cx - startX);
        const L = 15;
        const alpha = 0.5;
        const h1x = cx + L * Math.cos(angle + Math.PI - alpha);
        const h1y = cy + L * Math.sin(angle + Math.PI - alpha);
        const h2x = cx + L * Math.cos(angle + Math.PI + alpha);
        const h2y = cy + L * Math.sin(angle + Math.PI + alpha);
        pathData += ` M ${h1x} ${h1y} L ${cx} ${cy} L ${h2x} ${h2y}`;
      }
      currentShape.setAttribute('d', pathData);
    } else if (activeTool === 'rect' || activeTool === 'blur' || activeTool.startsWith('censor-')) {
      const x = Math.min(startX, cx);
      const y = Math.min(startY, cy);
      const w = Math.abs(cx - startX);
      const h = Math.abs(cy - startY);
      currentShape.setAttribute('x', x); currentShape.setAttribute('y', y);
      currentShape.setAttribute('width', w); currentShape.setAttribute('height', h);
    } else if (activeTool === 'ellipse') {
      const rx = Math.abs(cx - startX) / 2;
      const ry = Math.abs(cy - startY) / 2;
      const cx_center = Math.min(startX, cx) + rx;
      const cy_center = Math.min(startY, cy) + ry;
      currentShape.setAttribute('cx', cx_center); currentShape.setAttribute('cy', cy_center);
      currentShape.setAttribute('rx', rx); currentShape.setAttribute('ry', ry);
    }
  });

  window.addEventListener('mouseup', () => {
    isEraserDragging = false;
    if (!isDrawing) return;
    isDrawing = false;
    const cleanupPreview = () => {
      if (activePreviewGroup) { activePreviewGroup.remove(); activePreviewGroup = null; }
      else if (currentShape) { currentShape.remove(); }
      currentShape = null;
      activeScrollContainer = null;
      activeScrollSelector = null;
    };
    if (!currentShape) { cleanupPreview(); return; }

    const d = {
      id: Date.now().toString(),
      url: normUrl(location.href),
      color: activeColor,
      type: activeTool === 'draw' ? 'path' : activeTool,
      ...(activeScrollSelector ? { scrollSelector: activeScrollSelector } : {}),
    };

    if (activeTool === 'draw') {
      if (!pathData.includes('L')) { cleanupPreview(); return; } // just a dot
      d.data = pathData;
    } else if (activeTool === 'rect' || activeTool === 'blur' || activeTool.startsWith('censor-')) {
      d.x = currentShape.getAttribute('x'); d.y = currentShape.getAttribute('y');
      d.w = currentShape.getAttribute('width'); d.h = currentShape.getAttribute('height');
      if (d.w < 5 && d.h < 5) { cleanupPreview(); return; }
    } else if (activeTool === 'ellipse') {
      d.cx = currentShape.getAttribute('cx'); d.cy = currentShape.getAttribute('cy');
      d.rx = currentShape.getAttribute('rx'); d.ry = currentShape.getAttribute('ry');
      if (d.rx < 5 && d.ry < 5) { cleanupPreview(); return; }
    } else if (activeTool === 'line' || activeTool === 'arrow') {
      d.type = activeTool;
      const pts = pathData.split(' ');
      d.x1 = pts[1]; d.y1 = pts[2];
      d.x2 = pts[4]; d.y2 = pts[5];
      if (d.x1 === d.x2 && d.y1 === d.y2) { cleanupPreview(); return; }
    }

    if (activeScrollContainer && d.scrollSelector) {
      promoteDrawingIfCrossesContainer(d, activeScrollContainer);
    }
    cleanupPreview(); // let renderDrawings re-add it with events & clipPath
    saveDrawingSnapshot();
    drawings.push(d);
    saveDrawings();
    renderDrawings();
  }, { signal: lifecycleSignal });
}

// ── Messages ──────────────────────────────────────────────────────────────────
let pageNotesHidden = false;
function ensureHighlightHideStyle() {
  if (document.getElementById('wn-hl-hide-style')) return;
  const st = document.createElement('style');
  st.id = 'wn-hl-hide-style';
  st.textContent = '.webnote-hl.wn-hl-hidden { background-color: transparent !important; border-bottom-color: transparent !important; box-shadow: none !important; }';
  (document.head || document.documentElement).appendChild(st);
}

function applyPageNotesVisibility() {
  if (!shadow) return;
  ensureHighlightHideStyle();
  const shouldHideAnnotations = pageNotesHidden || (isUrlExcluded() && !urlExclusionOverridden);
  shadow.querySelectorAll('.webnote-sticky').forEach((el) => {
    el.classList.toggle('wn-page-hidden', shouldHideAnnotations);
  });
  const svgBoard = shadow.querySelector('#webnote-drawing-board');
  if (svgBoard) svgBoard.classList.toggle('wn-page-hidden', shouldHideAnnotations);
  queryAllHighlightEls('.webnote-hl').forEach((hl) => {
    hl.classList.toggle('wn-hl-hidden', shouldHideAnnotations);
  });
  const bar = shadow.querySelector('#webnote-drawbar');
  if (bar) {
    const showBar = !toolbarState.hidden && (!isUrlExcluded() || urlExclusionOverridden);
    bar.style.display = showBar ? 'flex' : 'none';
  }
}

chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
  (async () => {
    try {
      if (!initDone && initPromise) {
        await initPromise;
      }
      ensureHostAttached();

      if (msg.action === 'TOGGLE_QUICK_CAPSULE') {
        const qc = shadow?.querySelector('#webnote-quick-capsule');
        if (qc) {
          shadow.appendChild(qc); // Always stack above sidebar & notes
          if (onboardingPending && !onboardingDone && !onboardingTourActive) {
            qc.classList.remove('hidden');
            if (qc._syncEye) qc._syncEye();
            startOnboardingTour();
          } else {
            qc.classList.toggle('hidden');
            if (qc._syncEye) qc._syncEye();
          }
        }
        reply({ ok: true });
        return;
      }
      if (msg.action === 'START_ONBOARDING_TOUR') {
        startOnboardingTour({ force: true });
        reply({ ok: true });
        return;
      }
      if (msg.action === 'GET_NOTES_VISIBILITY') {
        reply({ ok: true, hidden: pageNotesHidden });
        return;
      }
      if (msg.action === 'TOGGLE_PAGE_NOTES') {
        pageNotesHidden = !pageNotesHidden;
        if (!pageNotesHidden && isUrlExcluded()) urlExclusionOverridden = true;
        applyPageNotesVisibility();
        const qc = shadow?.querySelector('#webnote-quick-capsule');
        if (qc?._syncEye) qc._syncEye();
        reply({ ok: true, hidden: pageNotesHidden });
        return;
      }
      if (msg.action === 'ADD_NOTE') {
        createStandardPageNoteAtLastTarget(msg.text || '', msg.scope === 'global' ? 'global' : 'page');
      } else if (msg.action === 'ADD_FOCUS_NOTE_AT_CURSOR') {
        createFocusNoteAtCursor();
      } else if (msg.action === 'CLIP_TO_NOTE') {
        await clipToActiveNote(msg);
      } else if (msg.action === 'CLIP_FROM_CLIPBOARD') {
        await clipFromClipboardToActiveNote();
      } else if (msg.action === 'VIDEO_SCREENSHOT') {
        await triggerVideoScreenshot({ forcePicker: false });
      } else if (msg.action === 'VIDEO_RESELECT_AND_CAPTURE') {
        await triggerVideoScreenshot({ forcePicker: true });
      } else if (msg.action === 'ADD_HIGHLIGHT') {
        urlExclusionOverridden = true;
        applyPageNotesVisibility();
        addHighlight(msg.text);
      } else if (msg.action === 'TOGGLE_TOOLBAR') {
        urlExclusionOverridden = true;
        toolbarState.hidden = !toolbarState.hidden;
        saveToolbarState();
        applyToolbarStateToDOM(shadow?.querySelector('#webnote-drawbar'));
      }
      reply({ ok: true });
    } catch (err) {
      console.warn('[WebNote] Message handler error:', err);
      reply({ ok: false, error: err?.message || 'Error' });
    }
  })();
  return true;
});

// ── SPA & Lifecycle Watchers ──────────────────────────────────────────────────
let navWatchersBound = false;
let urlCheckTimer = null;
function cleanupOnContextInvalidated() {
  if (contextInvalidated) return;
  contextInvalidated = true;
  if (urlCheckTimer) { clearInterval(urlCheckTimer); urlCheckTimer = null; }
  if (scrollSyncRaf !== null) {
    try { cancelAnimationFrame(scrollSyncRaf); } catch (_) {}
    scrollSyncRaf = null;
  }
  restoreHlTimers.forEach((tid) => clearTimeout(tid));
  restoreHlTimers = [];
  if (hlKeepAliveDebounce) { clearTimeout(hlKeepAliveDebounce); hlKeepAliveDebounce = null; }
  if (hostObserver) { try { hostObserver.disconnect(); } catch (_) {} hostObserver = null; }
  if (hlKeepAliveObserver) { try { hlKeepAliveObserver.disconnect(); } catch (_) {} hlKeepAliveObserver = null; }
  try { cancelPendingAutoSeek(); } catch (_) {}
  try { endOnboardingTour({ markDone: false, keepDemoNote: false }); } catch (_) {}
  if (shadow) {
    shadow.querySelectorAll('.webnote-sticky').forEach(destroyNoteElement);
  }
  const ownedHost = document.querySelector(`#webnote-shadow-host[data-wn-instance="${WN_INSTANCE_ID}"]`);
  if (ownedHost) ownedHost.remove();
  shadow = null;
  scrollContainerCache.clear();
  try { lifecycleAbort.abort(); } catch (_) {}
  window.hasWebNoteInjected = false;
}
function checkUrlChange() {
  if (!chrome?.runtime?.id) {
    cleanupOnContextInvalidated();
    return;
  }
  const nextNorm = normUrl(location.href);
  if (nextNorm === lastNormUrl) {
    applyPendingUrlTimestampSeek();
    return;
  }
  lastNormUrl = nextNorm;
  lockedVideoState = null;
  scrollContainerCache.clear();
  annotationHistory.releaseOwnership();
  urlExclusionOverridden = false;
  ensureHostAttached();
  if (shadow) {
    shadow.querySelectorAll('.webnote-sticky[data-scope="page"]').forEach(destroyNoteElement);
  }
  unwrapHighlights();
  renderPageNotes();
  applyPageNotesVisibility();
  applyToolbarStateToDOM(shadow?.querySelector('#webnote-drawbar'), { instant: true });
  restoreHighlights();
  renderDrawings(true);
  updateSidebarList();
  updateBadge();
  applyPendingUrlTimestampSeek();
}

async function refreshFromStorage() {
  if (!isExtensionContextValid()) {
    cleanupOnContextInvalidated();
    return;
  }
  if (!initDone) return;
  try {
    ensureHostAttached();
    const data = await chrome.storage.local.get(['notes', 'global_notes', 'highlights', 'drawings', 'rules', 'toolbarState']);

    const prevRulesJson = canonicalJson(rules);
    rules = data.rules || { hiddenUrls: [] };
    const rulesChanged = canonicalJson(rules) !== prevRulesJson;

    let toolbarChanged = false;
    if (data.toolbarState && typeof data.toolbarState === 'object' && !isToolbarDragging) {
      const nextToolbar = { x: null, y: 20, min: true, vert: false, hidden: false, ...data.toolbarState };
      if (canonicalJson(nextToolbar) !== canonicalJson(toolbarState)) {
        toolbarState = nextToolbar;
        toolbarChanged = true;
      }
    }

    const cur = normUrl(location.href);
    const prevHlJson = canonicalJson(highlights.filter(h => normUrl(h.url) === cur));
    highlights = data.highlights || [];
    const nextHlJson = canonicalJson(highlights.filter(h => normUrl(h.url) === cur));

    drawings = data.drawings || [];
    syncGlobalNotesFromStorage(data.global_notes || []);
    syncPageNotesFromStorage(data.notes || []);
    applyPageNotesVisibility();
    if (toolbarChanged || rulesChanged) {
      applyToolbarStateToDOM(shadow?.querySelector('#webnote-drawbar'), { instant: true });
    }
    if (nextHlJson !== prevHlJson) {
      unwrapHighlights();
      restoreHighlights();
    }
    renderDrawings();
    updateBadge();
  } catch (_) {}
}

function initNavigationWatchers() {
  if (navWatchersBound) return;
  navWatchersBound = true;
  window.addEventListener('popstate', checkUrlChange, { signal: lifecycleSignal });
  window.addEventListener('hashchange', checkUrlChange, { signal: lifecycleSignal });
  window.addEventListener('pageshow', refreshFromStorage, { signal: lifecycleSignal });
  document.addEventListener('prerenderingchange', () => {
    handleWindowResize();
    refreshFromStorage();
  }, { signal: lifecycleSignal });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      refreshFromStorage();
      refreshBoundCommands();
    }
  }, { signal: lifecycleSignal });
  if (urlCheckTimer) clearInterval(urlCheckTimer);
  urlCheckTimer = setInterval(checkUrlChange, 1000);
}

// ── Boot ──────────────────────────────────────────────────────────────────────
  Object.defineProperty(state, 'activeNoteId', { get() { return activeNoteId; }, set(v) { activeNoteId = v; }, configurable: true });
  Object.defineProperty(state, 'boundCommands', { get() { return boundCommands; }, set(v) { boundCommands = v; }, configurable: true });
  Object.defineProperty(state, 'globalNotes', { get() { return globalNotes; }, set(v) { globalNotes = v; }, configurable: true });
  Object.defineProperty(state, 'highlights', { get() { return highlights; }, set(v) { highlights = v; }, configurable: true });
  Object.defineProperty(state, 'isPointerInPage', { get() { return isPointerInPage; }, set(v) { isPointerInPage = v; }, configurable: true });
  Object.defineProperty(state, 'lastClipTriggerAt', { get() { return lastClipTriggerAt; }, set(v) { lastClipTriggerAt = v; }, configurable: true });
  Object.defineProperty(state, 'lastFormulaTarget', { get() { return lastFormulaTarget; }, set(v) { lastFormulaTarget = v; }, configurable: true });
  Object.defineProperty(state, 'lastImageTarget', { get() { return lastImageTarget; }, set(v) { lastImageTarget = v; }, configurable: true });
  Object.defineProperty(state, 'lastPageMouseDownAt', { get() { return lastPageMouseDownAt; }, set(v) { lastPageMouseDownAt = v; }, configurable: true });
  Object.defineProperty(state, 'lastPageRange', { get() { return lastPageRange; }, set(v) { lastPageRange = v; }, configurable: true });
  Object.defineProperty(state, 'lastSelectionSnapshot', { get() { return lastSelectionSnapshot; }, set(v) { lastSelectionSnapshot = v; }, configurable: true });
  Object.defineProperty(state, 'lastTarget', { get() { return lastTarget; }, set(v) { lastTarget = v; }, configurable: true });
  Object.defineProperty(state, 'lockedVideoState', { get() { return lockedVideoState; }, set(v) { lockedVideoState = v; }, configurable: true });
  Object.defineProperty(state, 'notes', { get() { return notes; }, set(v) { notes = v; }, configurable: true });
  Object.defineProperty(state, 'onboardingDone', { get() { return onboardingDone; }, set(v) { onboardingDone = v; }, configurable: true });
  Object.defineProperty(state, 'onboardingPending', { get() { return onboardingPending; }, set(v) { onboardingPending = v; }, configurable: true });
  Object.defineProperty(state, 'onboardingTourActive', { get() { return onboardingTourActive; }, set(v) { onboardingTourActive = v; }, configurable: true });
  Object.defineProperty(state, 'onboardingTourState', { get() { return onboardingTourState; }, set(v) { onboardingTourState = v; }, configurable: true });
  Object.defineProperty(state, 'toolbarState', { get() { return toolbarState; }, set(v) { toolbarState = v; }, configurable: true });
  Object.defineProperty(state, 'pageNotesHidden', { get() { return pageNotesHidden; }, set(v) { pageNotesHidden = v; }, configurable: true });
  Object.defineProperty(state, 'selectedFormulaEl', { get() { return selectedFormulaEl; }, set(v) { selectedFormulaEl = v; }, configurable: true });
  Object.defineProperty(state, 'urlExclusionOverridden', { get() { return urlExclusionOverridden; }, set(v) { urlExclusionOverridden = v; }, configurable: true });
  Object.defineProperty(state, 'videoSourcePrefs', { get() { return videoSourcePrefs; }, set(v) { videoSourcePrefs = v; }, configurable: true });

  const {
    isSameVideoPageUrl,
    triggerVideoScreenshot,
    seekLockedOrBestVideo,
    handleTimestampLinkClick,
    applyPendingUrlTimestampSeek,
    cancelPendingAutoSeek,
  } = createVideoModule({
    state,
    applyPageNotesVisibility,
    compressImageBlob: (...a) => compressImageBlob(...a),
    getOrActivateTargetNote: (...a) => getOrActivateTargetNote(...a),
    saveNote,
    showToast,
    updateBadge,
    updateSidebarList,
  });

  const {
    toggleInlineToken,
    clearSelectionInEditor,
    moveTableRowTo,
    moveTableColTo,
    closeRichContextMenu,
    openTableHandleMenu,
    openRichContextMenu,
  } = createContextMenuModule({
    state,
    clipFromClipboardToActiveNote: (...a) => clipFromClipboardToActiveNote(...a),
    closeDropdowns,
    compressImageBlob: (...a) => compressImageBlob(...a),
    getShadowSelection,
    showToast,
  });

  const {
    compressImageBlob,
    extractImgUrl,
    fetchImageAsCompressedDataUrl,
    isMathContainerEl,
    findEmbeddedLatexAttr,
    extractFormulaTexFromElement,
    extractMarkdownFromClipboardHtml,
    domNodeToMarkdown,
    getOrActivateTargetNote,
    clipToActiveNote,
    readRawClipboardPayload,
    resolveClipboardTextsToMarkdown,
    readClipboardForNote,
    clipFromClipboardToActiveNote,
  } = createClippingModule({
    state,
    get MATH_OPS() { return window.WNRender?.MATH_OPS || {}; },
    applyPageNotesVisibility,
    applyStyle,
    clearSelectedFormulaBox,
    completeOnboardingShortcutTry: (...a) => completeOnboardingShortcutTry(...a),
    createNote,
    dataURLToBlob,
    defaultNoteTitle,
    ensureHostAttached,
    ensureTourDemoNoteData: (...a) => ensureTourDemoNoteData(...a),
    findFormulaElement,
    getDeepWebpageSelection,
    getShadowSelection,
    isWebNoteFormulaOrFallbackImg,
    positionNote,
    renderNote,
    resolveHoveredTargetsAtPoint,
    saveNote,
    showToast,
    updateBadge,
    updateSidebarList,
  });

  const { mountStandardMarkdownEditor } = createEditorMounter({
    state,
    clearSelectionInEditor,
    closeRichContextMenu,
    compressImageBlob,
    extractMarkdownFromClipboardHtml,
    fetchImageAsCompressedDataUrl,
    getShadowSelection,
    handleTimestampLinkClick,
    insertPlainTextIntoControl,
    isSameVideoPageUrl,
    moveTableColTo,
    moveTableRowTo,
    openRichContextMenu,
    openTableHandleMenu,
    readRawClipboardPayload,
    resize,
    saveNote,
    showToast,
    toggleInlineToken,
    updateSidebarList,
  });

  const { startScreenshotMode } = createScreenshotOverlayModule({
    ICONS,
    showToast,
    triggerVideoScreenshot,
  });

  const {
    startOnboardingTour,
    endOnboardingTour,
    renderOnboardingStep,
    notifyOnboardingOpacityChange,
    notifyOnboardingPaletteInteraction,
    advanceOnboardingTourFromAction,
    completeOnboardingShortcutTry,
    openNotePaletteDropdown,
    ensureTourDemoNoteData,
    syncDemoNoteLocale,
  } = createOnboardingTour({
    state,
    normUrl,
    createNote,
    deleteNoteInstance,
    closeDropdowns,
    applyToolbarStateToDOM,
    applyPageNotesVisibility,
    refreshBoundCommands,
    createFocusNoteAtCursor,
    clipToActiveNote: (...a) => clipToActiveNote(...a),
    triggerVideoScreenshot: (...a) => triggerVideoScreenshot(...a),
    hasVideoSource,
    showToast,
    saveNote,
    updateSidebarList,
    onLocaleChanged: () => applyContentI18n(),
  });

initPromise = init();
// Screenshot overlay logic extracted to src/content/screenshot-overlay.js.

// ═════════════════════════════════════════════════════════════════════════════
// WebNote v2.6.0: Standard Markdown Live Preview (Obsidian/Typora Ergonomics)
// ═════════════════════════════════════════════════════════════════════════════

function getShadowSelection() {
  if (shadow && typeof shadow.getSelection === 'function') return shadow.getSelection();
  return window.getSelection();
}






function showToast(message) {
  const fsEl = document.fullscreenElement;
  if (fsEl) {
    let fsHost = fsEl.querySelector('#wn-fs-toast-host');
    if (!fsHost) {
      fsHost = document.createElement('div');
      fsHost.id = 'wn-fs-toast-host';
      fsHost.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483647;';
      fsEl.appendChild(fsHost);
      const fsShadow = fsHost.attachShadow({ mode: 'open' });
      const st = document.createElement('style');
      st.textContent = `.wn-fs-t{position:fixed;bottom:28px;left:50%;transform:translateX(-50%);background:rgba(15,23,42,.88);color:#f8fafc;font:500 13px/1.4 Inter,system-ui,sans-serif;padding:8px 16px;border-radius:999px;box-shadow:0 8px 24px rgba(15,23,42,.28);backdrop-filter:blur(12px);opacity:0;transition:opacity .16s ease;}.wn-fs-t.show{opacity:1;}`;
      const box = document.createElement('div');
      box.className = 'wn-fs-t';
      fsShadow.append(st, box);
    }
    const box = fsHost.shadowRoot?.querySelector('.wn-fs-t');
    if (box) {
      box.textContent = message;
      box.classList.add('show');
      clearTimeout(fsHost._timer);
      fsHost._timer = setTimeout(() => {
        box.classList.remove('show');
        setTimeout(() => { if (!box.classList.contains('show')) fsHost.remove(); }, 220);
      }, 2200);
      return;
    }
  }
  if (!shadow) return;
  let toast = shadow.querySelector('#wn-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'wn-toast';
    toast.className = 'wn-toast';
    shadow.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), 2200);
}

// ── Offline LaTeX Renderer (delegated to shared assets/wn-render.js) ────────
const MATH_OPS = window.WNRender.MATH_OPS;





// ── Inline Token Model (Active Live-Styled Source vs Collapsed Preview) ──────








// Creates an active editable token: <span class="wn-lp-token is-src"><span class="wn-d-open">**</span><span class="wn-tok-body">...</span><span class="wn-d-close">**</span></span>




// ── Block Model (data-block: p | h1..h6 | ul | ol | quote | todo | hr | image | table) ──





















































// ── Mount Standard Markdown Live Preview Editor ──────────────────────────────
// Interactive spotlight onboarding tour extracted to src/content/onboarding-tour.js & onboarding-steps.js.

})();
