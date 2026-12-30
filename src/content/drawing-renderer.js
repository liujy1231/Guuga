// SVG drawing board renderer with scroll-container clipPath groups, drag move, and resize handles.
import { normUrl } from './parsers.js';

export function createDrawingRenderer({
  getShadow,
  getDrawings,
  setDrawings,
  getActiveTool,
  getSelectedDrawingId,
  setSelectedDrawingId,
  isEraserDragging,
  makeClipId,
  saveDrawingSnapshot,
  getPageAnnotations,
  saveDrawings,
  syncDrawingScrollTransforms,
}) {
  let lastRenderedDrawingsKey = '';

  function updateArrowHead(headEl, d) {
    const x1 = parseFloat(d.x1);
    const y1 = parseFloat(d.y1);
    const x2 = parseFloat(d.x2);
    const y2 = parseFloat(d.y2);
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const L = 15;
    const alpha = 0.5;
    const h1x = x2 + L * Math.cos(angle + Math.PI - alpha);
    const h1y = y2 + L * Math.sin(angle + Math.PI - alpha);
    const h2x = x2 + L * Math.cos(angle + Math.PI + alpha);
    const h2y = y2 + L * Math.sin(angle + Math.PI + alpha);
    headEl.setAttribute('d', `M ${h1x} ${h1y} L ${x2} ${y2} L ${h2x} ${h2y}`);
  }

  function renderDrawings(force = false) {
    const svg = getShadow()?.querySelector('#webnote-drawing-board');
    if (!svg) return;
    const cur = normUrl(location.href);
    const drawings = getDrawings();
    const curDrawings = drawings.filter((d) => normUrl(d.url) === cur);
    const selectedDrawingId = getSelectedDrawingId();
    const nextKey = JSON.stringify({ cur, selectedDrawingId, curDrawings });
    if (!force && nextKey === lastRenderedDrawingsKey && (svg.childNodes.length > 0 || curDrawings.length === 0)) {
      return;
    }
    lastRenderedDrawingsKey = nextKey;
    svg.innerHTML = '';

    const svgNS = 'http://www.w3.org/2000/svg';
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

    const activeTool = getActiveTool();

    curDrawings.forEach((d) => {
      const targetGroup = getGroupForDrawing(d);
      const tag = d.type === 'arrow'
        ? 'g'
        : (d.type === 'sticker' ? 'text' : (d.type === 'blur' || d.type.startsWith('censor-') ? 'foreignObject' : d.type));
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
        el.setAttribute('x', d.x);
        el.setAttribute('y', d.y);
        el.setAttribute('width', d.w);
        el.setAttribute('height', d.h);
      } else if (d.type === 'blur' || d.type.startsWith('censor-')) {
        el.setAttribute('x', d.x);
        el.setAttribute('y', d.y);
        el.setAttribute('width', d.w);
        el.setAttribute('height', d.h);

        let html = '';
        if (d.type === 'censor-glass' || d.type === 'blur') {
          html = '<div style="width:100%; height:100%; backdrop-filter: blur(20px) saturate(160%); -webkit-backdrop-filter: blur(20px) saturate(160%); background-color: rgba(255, 255, 255, 0.15); border: 1.5px dashed rgba(99, 102, 241, 0.45); border-radius: 4px; pointer-events: none; box-shadow: 0 4px 30px rgba(0, 0, 0, 0.03);"></div>';
        } else if (d.type === 'censor-solid') {
          html = '<div style="width:100%; height:100%; background: #0f172a; border: 1.5px dashed rgba(255, 255, 255, 0.3); border-radius: 4px; pointer-events: none;"></div>';
        }
        el.innerHTML = html;
      } else if (d.type === 'ellipse') {
        el.setAttribute('cx', d.cx);
        el.setAttribute('cy', d.cy);
        el.setAttribute('rx', d.rx);
        el.setAttribute('ry', d.ry);
      } else if (d.type === 'line') {
        el.setAttribute('stroke-linecap', 'round');
        el.setAttribute('x1', d.x1);
        el.setAttribute('y1', d.y1);
        el.setAttribute('x2', d.x2);
        el.setAttribute('y2', d.y2);
      } else if (d.type === 'sticker') {
        el.textContent = d.text;
        el.setAttribute('x', d.x);
        el.setAttribute('y', d.y);
        el.setAttribute('font-size', d.size || '36');
        el.setAttribute('text-anchor', 'middle');
        el.setAttribute('dominant-baseline', 'middle');
        el.style.userSelect = 'none';
      } else if (d.type === 'arrow') {
        const line = document.createElementNS(svgNS, 'line');
        line.setAttribute('x1', d.x1);
        line.setAttribute('y1', d.y1);
        line.setAttribute('x2', d.x2);
        line.setAttribute('y2', d.y2);
        line.setAttribute('stroke-linecap', 'round');

        const head = document.createElementNS(svgNS, 'path');
        head.setAttribute('stroke-linecap', 'round');
        head.setAttribute('stroke-linejoin', 'round');
        head.setAttribute('fill', 'none');
        updateArrowHead(head, d);
        el.appendChild(line);
        el.appendChild(head);
      }

      const eraseSelf = () => {
        saveDrawingSnapshot();
        setDrawings(getDrawings().filter((x) => x.id !== d.id));
        saveDrawings();
        el.remove();
      };

      el.addEventListener('mouseenter', () => {
        if (getActiveTool() === 'eraser' && isEraserDragging()) {
          eraseSelf();
        }
      });

      el.addEventListener('mousedown', (e) => {
        const curTool = getActiveTool();
        if (curTool === 'eraser') {
          e.stopPropagation();
          eraseSelf();
        } else if (curTool === 'cursor') {
          // Drag logic using clientX/clientY so inner scroll containers never jump
          e.stopPropagation();
          const sX = e.clientX;
          const sY = e.clientY;
          const initialD = JSON.parse(JSON.stringify(d));
          const preDragSnap = getPageAnnotations();
          let dragRecorded = false;

          const mv = (me) => {
            const dx = me.clientX - sX;
            const dy = me.clientY - sY;
            if (!dragRecorded && (dx !== 0 || dy !== 0)) {
              dragRecorded = true;
              saveDrawingSnapshot(preDragSnap);
            }
            if (d.type === 'path') {
              const initParts = initialD.data.split(' ');
              const parts = initParts.slice();
              for (let i = 1; i < parts.length; i += 3) {
                if (!isNaN(parts[i])) parts[i] = (parseFloat(initParts[i]) + dx).toFixed(1);
                if (!isNaN(parts[i + 1])) parts[i + 1] = (parseFloat(initParts[i + 1]) + dy).toFixed(1);
              }
              d.data = parts.join(' ');
              el.setAttribute('d', d.data);
            } else if (d.type === 'rect' || d.type === 'blur' || d.type.startsWith('censor-')) {
              d.x = (parseFloat(initialD.x) + dx).toFixed(1);
              d.y = (parseFloat(initialD.y) + dy).toFixed(1);
              el.setAttribute('x', d.x);
              el.setAttribute('y', d.y);
            } else if (d.type === 'ellipse') {
              d.cx = (parseFloat(initialD.cx) + dx).toFixed(1);
              d.cy = (parseFloat(initialD.cy) + dy).toFixed(1);
              el.setAttribute('cx', d.cx);
              el.setAttribute('cy', d.cy);
            } else if (d.type === 'sticker') {
              d.x = (parseFloat(initialD.x) + dx).toFixed(1);
              d.y = (parseFloat(initialD.y) + dy).toFixed(1);
              el.setAttribute('x', d.x);
              el.setAttribute('y', d.y);
            } else if (d.type === 'line' || d.type === 'arrow') {
              d.x1 = (parseFloat(initialD.x1) + dx).toFixed(1);
              d.y1 = (parseFloat(initialD.y1) + dy).toFixed(1);
              d.x2 = (parseFloat(initialD.x2) + dx).toFixed(1);
              d.y2 = (parseFloat(initialD.y2) + dy).toFixed(1);
              if (d.type === 'line') {
                el.setAttribute('x1', d.x1);
                el.setAttribute('y1', d.y1);
                el.setAttribute('x2', d.x2);
                el.setAttribute('y2', d.y2);
              } else {
                el.childNodes[0].setAttribute('x1', d.x1);
                el.childNodes[0].setAttribute('y1', d.y1);
                el.childNodes[0].setAttribute('x2', d.x2);
                el.childNodes[0].setAttribute('y2', d.y2);
                updateArrowHead(el.childNodes[1], d);
              }
            }
          };

          const up = () => {
            saveDrawings();
            window.removeEventListener('mousemove', mv);
            window.removeEventListener('mouseup', up);
          };

          if (getSelectedDrawingId() !== d.id) {
            setSelectedDrawingId(d.id);
            renderDrawings();
          }

          window.addEventListener('mousemove', mv);
          window.addEventListener('mouseup', up);
        }
      });

      targetGroup.appendChild(el);

      // Selection & Resize Handles for rect / ellipse / blur / censor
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
          const sX = e.clientX;
          const sY = e.clientY;
          const initialD = JSON.parse(JSON.stringify(d));
          const preResizeSnap = getPageAnnotations();
          let resizeRecorded = false;

          const mv = (me) => {
            const dx = me.clientX - sX;
            const dy = me.clientY - sY;
            if (!resizeRecorded && (dx !== 0 || dy !== 0)) {
              resizeRecorded = true;
              saveDrawingSnapshot(preResizeSnap);
            }
            if (d.type === 'rect' || d.type === 'blur' || d.type.startsWith('censor-')) {
              d.w = Math.max(10, parseFloat(initialD.w) + dx).toFixed(1);
              d.h = Math.max(10, parseFloat(initialD.h) + dy).toFixed(1);
              el.setAttribute('width', d.w);
              el.setAttribute('height', d.h);
            } else {
              d.rx = Math.max(5, parseFloat(initialD.rx) + dx).toFixed(1);
              d.ry = Math.max(5, parseFloat(initialD.ry) + dy).toFixed(1);
              el.setAttribute('rx', d.rx);
              el.setAttribute('ry', d.ry);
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
          const sX = e.clientX;
          const initialSize = parseFloat(d.size || 36);
          const preStickerSnap = getPageAnnotations();
          let stickerRecorded = false;

          const mv = (me) => {
            const dx = me.clientX - sX;
            if (!stickerRecorded && dx !== 0) {
              stickerRecorded = true;
              saveDrawingSnapshot(preStickerSnap);
            }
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
        [1, 2].forEach((i) => {
          const h = document.createElementNS(svgNS, 'circle');
          h.setAttribute('fill', '#fff');
          h.setAttribute('stroke', '#6366f1');
          h.setAttribute('stroke-width', '2');
          h.setAttribute('r', '6');
          h.style.cursor = 'move';
          h.style.pointerEvents = 'all';
          h.setAttribute('cx', d[`x${i}`]);
          h.setAttribute('cy', d[`y${i}`]);

          h.addEventListener('mousedown', (e) => {
            e.stopPropagation();
            const sX = e.clientX;
            const sY = e.clientY;
            const initValX = parseFloat(d[`x${i}`]);
            const initValY = parseFloat(d[`y${i}`]);
            const preEndSnap = getPageAnnotations();
            let endRecorded = false;
            const mv = (me) => {
              if (!endRecorded && (me.clientX !== sX || me.clientY !== sY)) {
                endRecorded = true;
                saveDrawingSnapshot(preEndSnap);
              }
              d[`x${i}`] = (initValX + (me.clientX - sX)).toFixed(1);
              d[`y${i}`] = (initValY + (me.clientY - sY)).toFixed(1);
              h.setAttribute('cx', d[`x${i}`]);
              h.setAttribute('cy', d[`y${i}`]);
              if (d.type === 'line') {
                el.setAttribute(`x${i}`, d[`x${i}`]);
                el.setAttribute(`y${i}`, d[`y${i}`]);
              } else {
                el.childNodes[0].setAttribute(`x${i}`, d[`x${i}`]);
                el.childNodes[0].setAttribute(`y${i}`, d[`y${i}`]);
                updateArrowHead(el.childNodes[1], d);
              }
            };
            const up = () => {
              saveDrawings();
              window.removeEventListener('mousemove', mv);
              window.removeEventListener('mouseup', up);
            };
            window.addEventListener('mousemove', mv);
            window.addEventListener('mouseup', up);
          });
          targetGroup.appendChild(h);
        });
      }
    });
    syncDrawingScrollTransforms();
  }

  return {
    renderDrawings,
    resetRenderCache: () => { lastRenderedDrawingsKey = ''; },
  };
}
