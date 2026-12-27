// Unified per-URL undo/redo history and focus-safe Ctrl+Z / Ctrl+Y / Ctrl+Shift+Z
// arbitration for page-level annotations (drawings + highlights).

const NON_TEXT_INPUT_TYPES = new Set([
  'button', 'submit', 'reset', 'checkbox', 'radio', 'file', 'image', 'range', 'color',
]);

const EDITABLE_ROLES = new Set(['textbox', 'searchbox', 'combobox']);
const HOST_APP_TAGS = new Set(['CANVAS', 'IFRAME', 'OBJECT', 'EMBED']);
const HOST_APP_ROLES = new Set(['application', 'grid', 'treegrid']);

const EDITABLE_CONTAINER_SELECTOR = [
  '[contenteditable="true"]',
  '[contenteditable=""]',
  '[contenteditable="plaintext-only"]',
  '[role="textbox"]',
  '[role="searchbox"]',
  '.cm-editor',
  '.monaco-editor',
  '.ace_editor',
  '.ProseMirror',
  '.ql-editor',
].join(', ');

export function getDeepActiveElement(doc = typeof document !== 'undefined' ? document : null) {
  let active = doc?.activeElement || null;
  const seen = new Set();
  while (active && active.shadowRoot && active.shadowRoot.activeElement && !seen.has(active)) {
    seen.add(active);
    active = active.shadowRoot.activeElement;
  }
  return active;
}

export function isEditableNode(node) {
  if (!node || node.nodeType !== 1) return false;
  const tag = (node.tagName || '').toUpperCase();
  if (tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (tag === 'INPUT') {
    const type = String(node.type || node.getAttribute?.('type') || 'text').toLowerCase();
    return !NON_TEXT_INPUT_TYPES.has(type);
  }
  if (node.isContentEditable) return true;
  const ce = node.getAttribute?.('contenteditable');
  if (ce === '' || ce === 'true' || ce === 'plaintext-only') return true;
  const role = String(node.getAttribute?.('role') || '').toLowerCase();
  if (EDITABLE_ROLES.has(role)) return true;
  if (node.getAttribute?.('aria-multiline') === 'true') return true;
  try {
    if (typeof node.closest === 'function' && node.closest(EDITABLE_CONTAINER_SELECTOR)) {
      return true;
    }
  } catch (_) {}
  return false;
}

export function isHostInteractiveAppNode(node) {
  if (!node || node.nodeType !== 1) return false;
  const tag = (node.tagName || '').toUpperCase();
  if (HOST_APP_TAGS.has(tag)) return true;
  const role = String(node.getAttribute?.('role') || '').toLowerCase();
  if (HOST_APP_ROLES.has(role)) return true;
  try {
    if (typeof node.closest === 'function' && node.closest('[role="application"], [role="grid"], [role="treegrid"], canvas')) {
      return true;
    }
  } catch (_) {}
  return false;
}

export function getUndoRedoIntent(e) {
  if (!e || e.isComposing || e.altKey || e.defaultPrevented) return null;
  if (!(e.ctrlKey || e.metaKey)) return null;
  const key = String(e.key || '').toLowerCase();
  if (key === 'z' && !e.shiftKey) return 'undo';
  if ((key === 'z' && e.shiftKey) || (key === 'y' && !e.shiftKey)) return 'redo';
  return null;
}

function isInsideShadowHost(node, shadowHost) {
  if (!node || !shadowHost) return false;
  if (node === shadowHost) return true;
  try {
    if (typeof shadowHost.contains === 'function' && shadowHost.contains(node)) return true;
    const root = typeof node.getRootNode === 'function' ? node.getRootNode() : null;
    if (root && root.host === shadowHost) return true;
  } catch (_) {}
  return false;
}

/**
 * Decides whether WebNote should handle a Ctrl/Cmd+Z/Y/Shift+Z keydown event
 * for page annotations (drawings & highlights), or yield it to the page / note editor.
 *
 * Returns 'undo' | 'redo' | null.
 */
export function shouldHandleAnnotationShortcut(e, ctx = {}) {
  const intent = getUndoRedoIntent(e);
  if (!intent) return null;
  if (intent === 'undo' && !ctx.canUndo) return null;
  if (intent === 'redo' && !ctx.canRedo) return null;

  const path = typeof e.composedPath === 'function' ? e.composedPath() : [e.target];
  const deepActive = getDeepActiveElement(ctx.doc);
  const candidates = [];
  for (const n of path) {
    if (n && n.nodeType === 1) candidates.push(n);
  }
  if (deepActive && deepActive.nodeType === 1 && !candidates.includes(deepActive)) {
    candidates.push(deepActive);
  }

  // 1. Always yield to any editable control (inside WebNote sticky notes OR on host page)
  for (const node of candidates) {
    if (isEditableNode(node)) return null;
  }

  // 2. If user is actively using a WebNote drawing/highlight/eraser tool or has a drawing selected,
  //    WebNote owns annotation undo/redo (since we already verified no editable control is focused).
  if ((ctx.activeTool && ctx.activeTool !== 'cursor') || ctx.selectedDrawingId) {
    return intent;
  }

  // 3. In cursor mode with no drawing selected: yield to host interactive canvas/app surfaces
  //    (e.g. Figma, Excalidraw, Google Sheets/Docs) so we never hijack their native Ctrl+Z.
  for (const node of candidates) {
    if (!isInsideShadowHost(node, ctx.shadowHost) && isHostInteractiveAppNode(node)) {
      return null;
    }
  }

  // 4. Handle only if the user's most recent page action belonged to WebNote annotations.
  return ctx.isOwned ? intent : null;
}

export function createAnnotationHistoryManager({ maxSteps = 50 } = {}) {
  const byUrl = new Map();
  let ownedUrl = null;

  function ensureBucket(urlKey) {
    const key = String(urlKey || '');
    let bucket = byUrl.get(key);
    if (!bucket) {
      bucket = { undo: [], redo: [] };
      byUrl.set(key, bucket);
    }
    return bucket;
  }

  function serialize(pageDrawings, pageHighlights) {
    return JSON.stringify({
      drawings: Array.isArray(pageDrawings) ? pageDrawings : [],
      highlights: Array.isArray(pageHighlights) ? pageHighlights : [],
    });
  }

  return {
    pushSnapshot(urlKey, pageDrawings, pageHighlights) {
      const key = String(urlKey || '');
      const bucket = ensureBucket(key);
      bucket.undo.push(serialize(pageDrawings, pageHighlights));
      if (bucket.undo.length > maxSteps) {
        bucket.undo.splice(0, bucket.undo.length - maxSteps);
      }
      bucket.redo = [];
      ownedUrl = key;
    },

    canUndo(urlKey) {
      const bucket = byUrl.get(String(urlKey || ''));
      return Boolean(bucket && bucket.undo.length > 0);
    },

    canRedo(urlKey) {
      const bucket = byUrl.get(String(urlKey || ''));
      return Boolean(bucket && bucket.redo.length > 0);
    },

    undo(urlKey, curDrawings, curHighlights) {
      const key = String(urlKey || '');
      const bucket = byUrl.get(key);
      if (!bucket || bucket.undo.length === 0) return null;
      bucket.redo.push(serialize(curDrawings, curHighlights));
      if (bucket.redo.length > maxSteps) {
        bucket.redo.splice(0, bucket.redo.length - maxSteps);
      }
      ownedUrl = key;
      return JSON.parse(bucket.undo.pop());
    },

    redo(urlKey, curDrawings, curHighlights) {
      const key = String(urlKey || '');
      const bucket = byUrl.get(key);
      if (!bucket || bucket.redo.length === 0) return null;
      bucket.undo.push(serialize(curDrawings, curHighlights));
      if (bucket.undo.length > maxSteps) {
        bucket.undo.splice(0, bucket.undo.length - maxSteps);
      }
      ownedUrl = key;
      return JSON.parse(bucket.redo.pop());
    },

    claimOwnership(urlKey) {
      ownedUrl = String(urlKey || '');
    },

    releaseOwnership() {
      ownedUrl = null;
    },

    isOwned(urlKey) {
      return ownedUrl !== null && ownedUrl === String(urlKey || '');
    },
  };
}

export function createAnnotationUndoController({
  getCurrentUrl,
  getDrawings,
  setDrawings,
  getHighlights,
  setHighlights,
  normUrl,
  clearSelection,
  saveDrawings,
  renderDrawings,
  saveHighlights,
  queryAllHighlightEls,
  paintMissingPageHighlights,
  syncHighlightKeepAliveObserver,
  getActiveTool,
  getSelectedDrawingId,
  maxSteps = 50,
}) {
  const history = createAnnotationHistoryManager({ maxSteps });

  function getPageAnnotations(cur = getCurrentUrl()) {
    return {
      pageDrawings: getDrawings().filter(d => normUrl(d.url) === cur),
      pageHighlights: getHighlights().filter(h => normUrl(h.url) === cur),
    };
  }

  function saveSnapshot(preCaptured) {
    const cur = getCurrentUrl();
    const snap = preCaptured || getPageAnnotations(cur);
    history.pushSnapshot(cur, snap.pageDrawings, snap.pageHighlights);
  }

  function applySnapshot(cur, snap) {
    if (!snap) return;
    setDrawings(getDrawings().filter(d => normUrl(d.url) !== cur).concat(snap.drawings || []));
    clearSelection();
    saveDrawings();
    renderDrawings(true);

    const nextHls = snap.highlights || [];
    setHighlights(getHighlights().filter(h => normUrl(h.url) !== cur).concat(nextHls));
    saveHighlights();

    const nextIds = new Set(nextHls.map(h => h.id));
    queryAllHighlightEls('.webnote-hl').forEach(el => {
      const id = el.dataset?.wn;
      if (!id || !nextIds.has(id)) {
        const parent = el.parentNode;
        if (!parent) return;
        while (el.firstChild) parent.insertBefore(el.firstChild, el);
        el.remove();
        parent.normalize();
      }
    });
    paintMissingPageHighlights();
    syncHighlightKeepAliveObserver();
  }

  function performUndo() {
    const cur = getCurrentUrl();
    const { pageDrawings, pageHighlights } = getPageAnnotations(cur);
    const prev = history.undo(cur, pageDrawings, pageHighlights);
    if (prev) applySnapshot(cur, prev);
  }

  function performRedo() {
    const cur = getCurrentUrl();
    const { pageDrawings, pageHighlights } = getPageAnnotations(cur);
    const next = history.redo(cur, pageDrawings, pageHighlights);
    if (next) applySnapshot(cur, next);
  }

  function handleKeydown(e) {
    const cur = getCurrentUrl();
    const host = document.querySelector('#webnote-shadow-host');
    const intent = shouldHandleAnnotationShortcut(e, {
      activeTool: getActiveTool(),
      selectedDrawingId: getSelectedDrawingId(),
      canUndo: history.canUndo(cur),
      canRedo: history.canRedo(cur),
      isOwned: history.isOwned(cur),
      shadowHost: host,
      doc: document,
    });
    if (intent === 'undo') {
      e.preventDefault();
      e.stopImmediatePropagation();
      performUndo();
      return true;
    }
    if (intent === 'redo') {
      e.preventDefault();
      e.stopImmediatePropagation();
      performRedo();
      return true;
    }
    return false;
  }

  function bindHostOwnershipRelease(signal = null) {
    document.addEventListener('pointerdown', (e) => {
      if (getActiveTool() !== 'cursor') return;
      const host = document.querySelector('#webnote-shadow-host');
      const path = e.composedPath ? e.composedPath() : [e.target];
      if (host && path.some(n => n === host)) return;
      history.releaseOwnership();
    }, signal ? { capture: true, signal } : true);
  }

  return {
    getPageAnnotations,
    saveSnapshot,
    performUndo,
    performRedo,
    handleKeydown,
    bindHostOwnershipRelease,
    releaseOwnership: () => history.releaseOwnership(),
  };
}
