// Floating drawing toolbar controller: tool switching, submenus, drag/collapse, Esc/Delete, and highlight capture.
import { ICONS } from './icons.js';
import { t } from './state.js';
import { normUrl } from './parsers.js';

export function setupDrawingToolbar({
  svg,
  bar,
  shadow,
  lifecycleSignal,
  annotationHistory,
  getActiveTool,
  setActiveTool,
  setActiveColor,
  getSelectedDrawingId,
  setSelectedDrawingId,
  getToolbarState,
  setIsToolbarDragging,
  getDrawings,
  setDrawings,
  getHighlights,
  setHighlights,
  getOnboardingPending,
  getOnboardingDone,
  getOnboardingTourActive,
  startOnboardingTour,
  getDeepWebpageSelection,
  setLastPageRange,
  addHighlight,
  unwrapHighlights,
  saveHighlights,
  syncHighlightKeepAliveObserver,
  saveDrawingSnapshot,
  saveDrawings,
  renderDrawings,
  closeDropdowns,
  measureToolbarExpandedSize,
  getClampedToolbarCoords,
  saveToolbarState,
  toggleSidebar,
  bindLongPressPlus,
  createNote,
  performUndo,
  performRedo,
  startScreenshotMode,
}) {
  const tools = bar.querySelectorAll('.db-tool[data-tool]');
  const moreMenuBtn = bar.querySelector('#db-more-menu');
  const setTool = (toolName) => {
    setActiveTool(toolName);
    tools.forEach((b) => {
      if (b.dataset.tool === toolName) b.classList.add('active');
      else b.classList.remove('active');
    });
    if (moreMenuBtn) {
      moreMenuBtn.classList.toggle('active', toolName === 'eraser' || toolName.startsWith('sticker-'));
    }
    const needsSurface = ['draw', 'rect', 'ellipse', 'line', 'eraser', 'arrow', 'blur'].includes(toolName)
      || toolName.startsWith('sticker-')
      || toolName.startsWith('censor-');
    svg.style.pointerEvents = needsSurface ? 'all' : 'none';
    svg.classList.toggle('wn-passthrough', !needsSurface);
    svg.style.userSelect = needsSurface ? 'none' : 'auto';
    svg.style.cursor = (toolName === 'cursor') ? 'default' : (toolName === 'highlight' ? 'text' : 'crosshair');
  };

  let pendingHighlightSel = null;
  tools.forEach((btn) => {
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
        setLastPageRange(snap.range);
        addHighlight(snap.text);
        try { snap.selection?.removeAllRanges(); } catch (_) {}
      }
    };
  });

  // Capture-phase ESC, Delete, and focus-safe Ctrl+Z / Ctrl+Shift+Z / Ctrl+Y for page annotations
  window.addEventListener('keydown', (e) => {
    if (annotationHistory.handleKeydown(e)) return;

    const path = e.composedPath ? e.composedPath() : [e.target];
    if (path.some((n) => n && (n.tagName === 'INPUT' || n.tagName === 'TEXTAREA' || n.isContentEditable))) return;

    if (e.key === 'Escape') {
      shadow?.querySelectorAll('.db-sub-menu').forEach((m) => m.classList.add('hidden'));
      closeDropdowns();
      if (getActiveTool() !== 'cursor') {
        setTool('cursor');
      }
    }
    const selId = getSelectedDrawingId();
    if ((e.key === 'Delete' || e.key === 'Backspace') && selId) {
      e.preventDefault();
      saveDrawingSnapshot();
      setDrawings(getDrawings().filter((d) => d.id !== selId));
      setSelectedDrawingId(null);
      saveDrawings();
      renderDrawings();
    }
  }, { capture: true, signal: lifecycleSignal });

  const fullBar = bar.querySelector('.db-full');
  const minIcon = bar.querySelector('.db-min-icon');

  minIcon.onclick = () => {
    if (minIcon.dataset.dragged === 'true') {
      minIcon.dataset.dragged = 'false';
      return;
    }
    const toolbarState = getToolbarState();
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
        bar.style.width = '';
        bar.style.height = '';
      }
    }, 600);

    toolbarState.min = false;
    saveToolbarState();
    if (getOnboardingPending() && !getOnboardingDone() && !getOnboardingTourActive()) {
      setTimeout(() => startOnboardingTour(), 360);
    }
  };

  bar.querySelector('.db-btn-clear').onclick = () => {
    if (confirm(t('common.confirmClearDrawings'))) {
      const cur = normUrl(location.href);
      saveDrawingSnapshot();
      setDrawings(getDrawings().filter((d) => normUrl(d.url) !== cur));
      setHighlights(getHighlights().filter((h) => normUrl(h.url) !== cur));
      unwrapHighlights();
      saveHighlights();
      syncHighlightKeepAliveObserver();
      saveDrawings();
      renderDrawings(true);
    }
  };
  bar.querySelector('.db-btn-min').onclick = () => {
    if (getActiveTool() !== 'cursor') setTool('cursor');
    bar.style.width = bar.offsetWidth + 'px';
    bar.style.height = bar.offsetHeight + 'px';
    void bar.offsetWidth;

    getToolbarState().min = true;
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
    const toolbarState = getToolbarState();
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
    () => createNote({ x: 60, y: 120, scope: 'global' }),
  );
  bar.querySelector('.db-btn-undo').onclick = performUndo;
  bar.querySelector('.db-btn-redo').onclick = performRedo;
  bar.querySelector('.db-btn-screenshot').onclick = () => {
    startScreenshotMode();
  };
  bar.querySelector('.db-btn-close').onclick = () => {
    if (getActiveTool() !== 'cursor') setTool('cursor');
    getToolbarState().hidden = true;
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
    if (getToolbarState().vert) {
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

  bar.querySelectorAll('#db-shape-popup .db-tool').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      shapeMenuBtn.innerHTML = btn.innerHTML;
      shapeMenuBtn.dataset.tool = btn.dataset.tool;
      closeBarSubmenus();
    });
  });

  if (morePopup) {
    morePopup.addEventListener('click', (e) => e.stopPropagation());
    morePopup.querySelectorAll('[data-tool], .db-btn-clear, .db-toggle-dir, .db-btn-close').forEach((btn) => {
      btn.addEventListener('click', () => closeBarSubmenus());
    });
  }

  // Toolbar Drag Logic (drag anywhere on collapsed ball or expanded pill)
  const setupDrag = (dragEl, isExpandedBar = false) => {
    if (!dragEl) return;
    let dragging = false;
    let pointerId = null;
    let sX = 0;
    let sY = 0;
    let oL = 0;
    let oT = 0;

    const finishDrag = () => {
      if (!dragging) return;
      const didDrag = dragEl.dataset.dragged === 'true';
      dragging = false;
      setIsToolbarDragging(false);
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
      setIsToolbarDragging(true);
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
      const toolbarState = getToolbarState();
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

  bar.querySelectorAll('.db-color').forEach((sw) => {
    sw.onclick = (e) => {
      e.stopPropagation();
      const nextColor = sw.dataset.c;
      setActiveColor(nextColor);
      bar.querySelectorAll('.db-color').forEach((s) => {
        s.classList.toggle('active', s === sw);
      });
      const dot = colorMenuBtn?.querySelector('.db-color-dot');
      if (dot) dot.style.background = nextColor;
      closeBarSubmenus();
    };
  });

  // Highlighting Mode: capture-phase listeners on window so host stopPropagation() or Shadow DOM never drops highlights
  let lastHlTriggerAt = 0;
  const tryHighlightCurrentWebpageSelection = () => {
    if (getActiveTool() !== 'highlight') return false;
    const deep = getDeepWebpageSelection();
    if (!deep || !deep.range || !deep.text || !deep.text.trim()) return false;
    lastHlTriggerAt = Date.now();
    setLastPageRange(deep.range.cloneRange());
    addHighlight(deep.text);
    try { deep.selection?.removeAllRanges(); } catch (_) {}
    return true;
  };
  const onHighlightPointerEnd = (e) => {
    if (getActiveTool() !== 'highlight') return;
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

  return { setTool };
}
