import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createAnnotationHistoryManager,
  shouldHandleAnnotationShortcut,
  isEditableNode,
  isHostInteractiveAppNode,
  getDeepActiveElement,
} from '../../src/content/annotation-history.js';

const PAGE_A = ['http:', '', 'localhost:3000', 'mail#inbox/1'].join('/');
const PAGE_B = ['http:', '', 'localhost:3000', 'mail#inbox/2'].join('/');

function makeKeyEvent({ key = 'z', ctrlKey = true, metaKey = false, shiftKey = false, altKey = false, isComposing = false, defaultPrevented = false, target = null, path = null } = {}) {
  return {
    key,
    ctrlKey,
    metaKey,
    shiftKey,
    altKey,
    isComposing,
    defaultPrevented,
    target,
    composedPath: () => path || (target ? [target] : []),
  };
}

function makeEl(tag, { attrs = {}, isContentEditable = false, type = '', shadowRoot = null, closestMatch = null, rootHost = null } = {}) {
  return {
    nodeType: 1,
    tagName: tag.toUpperCase(),
    type,
    isContentEditable,
    shadowRoot,
    getAttribute: (k) => (k in attrs ? attrs[k] : null),
    closest: (sel) => (closestMatch && sel.includes(closestMatch) ? {} : null),
    getRootNode: () => (rootHost ? { host: rootHost } : {}),
  };
}

test('BUG-019: createAnnotationHistoryManager tracks drawings + highlights together and isolates per URL', () => {
  const hist = createAnnotationHistoryManager({ maxSteps: 10 });

  assert.equal(hist.canUndo(PAGE_A), false);
  assert.equal(hist.isOwned(PAGE_A), false);

  // Step 1: draw a rect on PAGE_A
  hist.pushSnapshot(PAGE_A, [], []);
  const d1 = [{ id: 'rect-1', type: 'rect', url: PAGE_A }];

  // Step 2: add a highlight on PAGE_A
  hist.pushSnapshot(PAGE_A, d1, []);
  const h1 = [{ id: 'hl-1', text: 'important', url: PAGE_A }];

  assert.equal(hist.canUndo(PAGE_A), true);
  assert.equal(hist.canUndo(PAGE_B), false);
  assert.equal(hist.isOwned(PAGE_A), true);
  assert.equal(hist.isOwned(PAGE_B), false);

  // Undo step 2 -> highlight removed, rect preserved
  const afterUndo1 = hist.undo(PAGE_A, d1, h1);
  assert.deepEqual(afterUndo1, { drawings: d1, highlights: [] });
  assert.equal(hist.canRedo(PAGE_A), true);

  // Undo step 1 -> rect removed
  const afterUndo2 = hist.undo(PAGE_A, d1, []);
  assert.deepEqual(afterUndo2, { drawings: [], highlights: [] });
  assert.equal(hist.canUndo(PAGE_A), false);

  // Redo step 1 & step 2 -> both rect and highlight restored
  assert.deepEqual(hist.redo(PAGE_A, [], []), { drawings: d1, highlights: [] });
  assert.deepEqual(hist.redo(PAGE_A, d1, []), { drawings: d1, highlights: h1 });
  assert.equal(hist.canRedo(PAGE_A), false);

  // Ownership release clears ownership without wiping undo stack
  hist.releaseOwnership();
  assert.equal(hist.isOwned(PAGE_A), false);
  assert.equal(hist.canUndo(PAGE_A), true);
});

test('BUG-019: shouldHandleAnnotationShortcut handles active tool, selected drawing, and recent owned cursor action', () => {
  const body = makeEl('body');
  const doc = { activeElement: body };
  const baseCtx = {
    activeTool: 'cursor',
    selectedDrawingId: null,
    canUndo: true,
    canRedo: true,
    isOwned: false,
    shadowHost: null,
    doc,
  };

  // Active drawing tool (e.g. rect) -> handles Ctrl+Z, Ctrl+Shift+Z, Ctrl+Y, Cmd+Z
  assert.equal(shouldHandleAnnotationShortcut(makeKeyEvent({ key: 'z', target: body }), { ...baseCtx, activeTool: 'rect' }), 'undo');
  assert.equal(shouldHandleAnnotationShortcut(makeKeyEvent({ key: 'z', shiftKey: true, target: body }), { ...baseCtx, activeTool: 'rect' }), 'redo');
  assert.equal(shouldHandleAnnotationShortcut(makeKeyEvent({ key: 'y', target: body }), { ...baseCtx, activeTool: 'rect' }), 'redo');
  assert.equal(shouldHandleAnnotationShortcut(makeKeyEvent({ key: 'z', ctrlKey: false, metaKey: true, target: body }), { ...baseCtx, activeTool: 'highlight' }), 'undo');

  // Cursor mode with selected drawing -> handles
  assert.equal(shouldHandleAnnotationShortcut(makeKeyEvent({ key: 'z', target: body }), { ...baseCtx, selectedDrawingId: 'rect-1' }), 'undo');

  // Cursor mode immediately after WebNote highlight/drawing (isOwned = true) -> handles
  assert.equal(shouldHandleAnnotationShortcut(makeKeyEvent({ key: 'z', target: body }), { ...baseCtx, isOwned: true }), 'undo');

  // Cursor mode after user interacted with host page (isOwned = false) -> yields to host page
  assert.equal(shouldHandleAnnotationShortcut(makeKeyEvent({ key: 'z', target: body }), baseCtx), null);

  // Empty stack -> yields
  assert.equal(shouldHandleAnnotationShortcut(makeKeyEvent({ key: 'z', target: body }), { ...baseCtx, activeTool: 'rect', canUndo: false }), null);
  assert.equal(shouldHandleAnnotationShortcut(makeKeyEvent({ key: 'y', target: body }), { ...baseCtx, activeTool: 'rect', canRedo: false }), null);

  // IME composing / AltGr / already prevented -> yields
  assert.equal(shouldHandleAnnotationShortcut(makeKeyEvent({ key: 'z', isComposing: true, target: body }), { ...baseCtx, activeTool: 'rect' }), null);
  assert.equal(shouldHandleAnnotationShortcut(makeKeyEvent({ key: 'z', altKey: true, target: body }), { ...baseCtx, activeTool: 'rect' }), null);
  assert.equal(shouldHandleAnnotationShortcut(makeKeyEvent({ key: 'z', defaultPrevented: true, target: body }), { ...baseCtx, activeTool: 'rect' }), null);
});

test('BUG-019: shouldHandleAnnotationShortcut always yields to editable controls (including Shadow DOM & note editors) and host canvas apps', () => {
  const shadowHost = makeEl('div', { attrs: { id: 'webnote-shadow-host' } });
  const noteEditor = makeEl('div', { isContentEditable: true, rootHost: shadowHost });
  const hostTextarea = makeEl('textarea');
  const hostInput = makeEl('input', { type: 'text' });
  const hostButton = makeEl('input', { type: 'button' });
  const geminiRichBox = makeEl('div', { attrs: { role: 'textbox', 'aria-multiline': 'true' } });
  const deepShadowInput = makeEl('div', { isContentEditable: true });
  const deepShadowHost = makeEl('rich-textarea', { shadowRoot: { activeElement: deepShadowInput } });
  const hostCanvas = makeEl('canvas');
  const hostAppGrid = makeEl('div', { attrs: { role: 'application' } });

  assert.equal(isEditableNode(hostTextarea), true);
  assert.equal(isEditableNode(hostInput), true);
  assert.equal(isEditableNode(hostButton), false);
  assert.equal(isEditableNode(geminiRichBox), true);
  assert.equal(isHostInteractiveAppNode(hostCanvas), true);
  assert.equal(isHostInteractiveAppNode(hostAppGrid), true);
  assert.equal(getDeepActiveElement({ activeElement: deepShadowHost }), deepShadowInput);

  // Even when activeTool !== 'cursor', editable controls MUST win Ctrl+Z
  for (const editableEl of [noteEditor, hostTextarea, hostInput, geminiRichBox]) {
    assert.equal(
      shouldHandleAnnotationShortcut(makeKeyEvent({ key: 'z', target: editableEl }), {
        activeTool: 'rect',
        selectedDrawingId: 'rect-1',
        canUndo: true,
        canRedo: true,
        isOwned: true,
        shadowHost,
        doc: { activeElement: editableEl },
      }),
      null,
      `Must yield Ctrl+Z to editable element ${editableEl.tagName}`,
    );
  }

  // Deep Shadow DOM editable activeElement (e.g. Gemini composer) must win even if event.target is host
  assert.equal(
    shouldHandleAnnotationShortcut(makeKeyEvent({ key: 'z', target: deepShadowHost }), {
      activeTool: 'highlight',
      selectedDrawingId: null,
      canUndo: true,
      canRedo: true,
      isOwned: true,
      shadowHost,
      doc: { activeElement: deepShadowHost },
    }),
    null,
  );

  // In cursor mode, host interactive canvas / [role=application] (e.g. Figma/Excalidraw/Sheets) must win
  for (const appEl of [hostCanvas, hostAppGrid]) {
    assert.equal(
      shouldHandleAnnotationShortcut(makeKeyEvent({ key: 'z', target: appEl }), {
        activeTool: 'cursor',
        selectedDrawingId: null,
        canUndo: true,
        canRedo: true,
        isOwned: true,
        shadowHost,
        doc: { activeElement: appEl },
      }),
      null,
    );
  }

  // Clicking a non-editable WebNote toolbar button does NOT block Ctrl+Z
  const toolbarBtn = makeEl('button', { rootHost: shadowHost });
  assert.equal(
    shouldHandleAnnotationShortcut(makeKeyEvent({ key: 'z', target: toolbarBtn }), {
      activeTool: 'rect',
      selectedDrawingId: null,
      canUndo: true,
      canRedo: true,
      isOwned: true,
      shadowHost,
      doc: { activeElement: toolbarBtn },
    }),
    'undo',
  );
});
