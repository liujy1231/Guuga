// SVG drawing surface pointer interaction (draw/shape/arrow/blur/sticker/eraser) with scroll-container promotion.
import { normUrl } from './parsers.js';
import {
  getWindowScrollOffset,
  findScrollContainerAtPoint,
  getScrollContainerSelector,
  promoteDrawingIfCrossesContainer,
} from './scroll-anchor.js';

export function setupDrawingSurface({
  svg,
  lifecycleSignal,
  getActiveTool,
  getActiveColor,
  getSelectedDrawingId,
  setSelectedDrawingId,
  isEraserDragging,
  setIsEraserDragging,
  getDrawings,
  scrollContainerCache,
  collectElementsAtPointDeep,
  removeHighlight,
  saveDrawingSnapshot,
  saveDrawings,
  renderDrawings,
}) {
  const findHighlightAtPoint = (clientX, clientY) => {
    const hits = collectElementsAtPointDeep(clientX, clientY);
    for (const el of hits) {
      const hlEl = el?.classList?.contains?.('webnote-hl') ? el : el?.closest?.('.webnote-hl');
      if (hlEl && hlEl.dataset?.wn) return hlEl;
    }
    return null;
  };

  let isDrawing = false;
  let currentShape = null;
  let activePreviewGroup = null;
  let activeScrollContainer = null;
  let activeScrollSelector = null;
  let startX = 0;
  let startY = 0;
  let pathData = '';

  const getPointInContainer = (ev, container) => {
    if (container && container.isConnected) {
      const r = container.getBoundingClientRect();
      return { x: ev.clientX - r.left + container.scrollLeft, y: ev.clientY - r.top + container.scrollTop };
    }
    const { x: winX, y: winY } = getWindowScrollOffset();
    return { x: ev.clientX + winX, y: ev.clientY + winY };
  };

  svg.addEventListener('mousedown', (e) => {
    const activeTool = getActiveTool();
    if (activeTool === 'eraser') {
      setIsEraserDragging(true);
      svg.style.pointerEvents = 'none';
      const hlEl = findHighlightAtPoint(e.clientX, e.clientY);
      svg.style.pointerEvents = 'all';
      if (hlEl) {
        removeHighlight(hlEl.dataset.wn);
      }
      return;
    }

    if (activeTool === 'cursor') {
      if (getSelectedDrawingId()) {
        setSelectedDrawingId(null);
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
        'sticker-rocket': '🚀',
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
      getDrawings().push(d);
      saveDrawings();
      setSelectedDrawingId(d.id);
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

    const svgNS = 'http://www.w3.org/2000/svg';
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
      currentShape.setAttribute('stroke', getActiveColor());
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

  svg.addEventListener('mousemove', (e) => {
    const activeTool = getActiveTool();
    if (activeTool === 'eraser' && isEraserDragging()) {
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
      currentShape.setAttribute('x', x);
      currentShape.setAttribute('y', y);
      currentShape.setAttribute('width', w);
      currentShape.setAttribute('height', h);
    } else if (activeTool === 'ellipse') {
      const rx = Math.abs(cx - startX) / 2;
      const ry = Math.abs(cy - startY) / 2;
      const cxCenter = Math.min(startX, cx) + rx;
      const cyCenter = Math.min(startY, cy) + ry;
      currentShape.setAttribute('cx', cxCenter);
      currentShape.setAttribute('cy', cyCenter);
      currentShape.setAttribute('rx', rx);
      currentShape.setAttribute('ry', ry);
    }
  });

  window.addEventListener('mouseup', () => {
    setIsEraserDragging(false);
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

    const activeTool = getActiveTool();
    const d = {
      id: Date.now().toString(),
      url: normUrl(location.href),
      color: getActiveColor(),
      type: activeTool === 'draw' ? 'path' : activeTool,
      ...(activeScrollSelector ? { scrollSelector: activeScrollSelector } : {}),
    };

    if (activeTool === 'draw') {
      if (!pathData.includes('L')) { cleanupPreview(); return; }
      d.data = pathData;
    } else if (activeTool === 'rect' || activeTool === 'blur' || activeTool.startsWith('censor-')) {
      d.x = currentShape.getAttribute('x');
      d.y = currentShape.getAttribute('y');
      d.w = currentShape.getAttribute('width');
      d.h = currentShape.getAttribute('height');
      if (d.w < 5 && d.h < 5) { cleanupPreview(); return; }
    } else if (activeTool === 'ellipse') {
      d.cx = currentShape.getAttribute('cx');
      d.cy = currentShape.getAttribute('cy');
      d.rx = currentShape.getAttribute('rx');
      d.ry = currentShape.getAttribute('ry');
      if (d.rx < 5 && d.ry < 5) { cleanupPreview(); return; }
    } else if (activeTool === 'line' || activeTool === 'arrow') {
      d.type = activeTool;
      const pts = pathData.split(' ');
      d.x1 = pts[1];
      d.y1 = pts[2];
      d.x2 = pts[4];
      d.y2 = pts[5];
      if (d.x1 === d.x2 && d.y1 === d.y2) { cleanupPreview(); return; }
    }

    if (activeScrollContainer && d.scrollSelector) {
      promoteDrawingIfCrossesContainer(d, activeScrollContainer);
    }
    cleanupPreview();
    saveDrawingSnapshot();
    getDrawings().push(d);
    saveDrawings();
    renderDrawings();
  }, { signal: lifecycleSignal });
}
