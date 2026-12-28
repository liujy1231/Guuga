// Screenshot overlay module: area crop, element target capture, fullscreen capture, and video-frame dispatch.
import { t } from './state.js';

export function dataURLToBlob(dataURL) {
  const parts = String(dataURL || '').split(';base64,');
  const contentType = (parts[0] && parts[0].includes(':')) ? parts[0].split(':')[1] : 'image/png';
  const raw = window.atob(parts[1] || '');
  const uInt8Array = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; ++i) {
    uInt8Array[i] = raw.charCodeAt(i);
  }
  return new Blob([uInt8Array], { type: contentType });
}

export function computeVisualViewportCrop(rect, win = (typeof window !== 'undefined' ? window : null)) {
  if (!rect || ![rect.left, rect.top, rect.right, rect.bottom].every(Number.isFinite)) return null;
  const winW = Math.floor(Number.isFinite(win?.innerWidth) && win.innerWidth > 0 ? win.innerWidth : rect.right);
  const winH = Math.floor(Number.isFinite(win?.innerHeight) && win.innerHeight > 0 ? win.innerHeight : rect.bottom);
  const vv = win?.visualViewport;
  const vvScale = (vv && Number.isFinite(Number(vv.scale)) && Number(vv.scale) > 0) ? Number(vv.scale) : 1;
  const offX = (vv && Number.isFinite(Number(vv.offsetLeft))) ? Number(vv.offsetLeft) : 0;
  const offY = (vv && Number.isFinite(Number(vv.offsetTop))) ? Number(vv.offsetTop) : 0;
  const vpW = vvScale === 1 ? winW : (winW / vvScale);
  const vpH = vvScale === 1 ? winH : (winH / vvScale);
  const vx = Math.max(0, Math.round(rect.left - offX));
  const vy = Math.max(0, Math.round(rect.top - offY));
  const vw = Math.min(Math.round(vpW), Math.round(rect.right - offX)) - vx;
  const vh = Math.min(Math.round(vpH), Math.round(rect.bottom - offY)) - vy;
  if (vw < 10 || vh < 10) return null;
  const rawDpr = Number(win?.devicePixelRatio);
  const baseDpr = Number.isFinite(rawDpr) && rawDpr > 0 ? rawDpr : 1;
  const dpr = Math.min(4, Math.max(0.5, baseDpr * vvScale));
  return {
    crop: { x: vx, y: vy, w: vw, h: vh, dpr },
    viewport: { w: vpW, h: vpH },
    layoutRect: { x: vx + offX, y: vy + offY, w: vw, h: vh },
  };
}

export function cropCapturedDataUrl(dataUrl, crop, viewport, { maxWidth = 0, mime = 'image/png', quality = 0.92 } = {}) {
  if (!dataUrl || !crop) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      let canvas = null;
      try {
        const imgW = Number(img.naturalWidth || img.width);
        const imgH = Number(img.naturalHeight || img.height);
        if (!Number.isFinite(imgW) || !Number.isFinite(imgH) || imgW <= 0 || imgH <= 0) { resolve(null); return; }
        const vpW = Number(viewport?.w), vpH = Number(viewport?.h);
        const scale = Number.isFinite(Number(crop.dpr)) && Number(crop.dpr) > 0 ? Math.min(4, Number(crop.dpr)) : 1;
        const sx = Number.isFinite(vpW) && vpW > 0 ? (imgW / vpW) : scale;
        const sy = Number.isFinite(vpH) && vpH > 0 ? (imgH / vpH) : scale;
        const rawX = Number(crop.x) * sx;
        const rawY = Number(crop.y) * sy;
        const rawW = Number(crop.w) * sx;
        const rawH = Number(crop.h) * sy;
        if (![rawX, rawY, rawW, rawH].every(Number.isFinite)) { resolve(null); return; }
        const rx = Math.max(0, Math.round(rawX));
        const ry = Math.max(0, Math.round(rawY));
        const rw = Math.min(imgW - rx, Math.round(rawW));
        const rh = Math.min(imgH - ry, Math.round(rawH));
        if (rw <= 0 || rh <= 0) { resolve(null); return; }
        let outW = rw, outH = rh;
        if (maxWidth > 0 && outW > maxWidth) {
          outH = Math.max(1, Math.round(outH * (maxWidth / outW)));
          outW = maxWidth;
        }
        canvas = document.createElement('canvas');
        canvas.width = outW;
        canvas.height = outH;
        const ctx = canvas.getContext('2d');
        if (!ctx) { resolve(null); return; }
        ctx.drawImage(img, rx, ry, rw, rh, 0, 0, outW, outH);
        resolve(canvas.toDataURL(mime, mime === 'image/png' ? undefined : quality));
      } catch (_) {
        resolve(null);
      } finally {
        if (canvas) { canvas.width = 0; canvas.height = 0; }
      }
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

export function hideOverlappingShadowElements(shadowRoot, rect, pad = 16) {
  if (!shadowRoot?.children || !rect) return { count: 0, restore() {} };
  const rx = Number(rect.x ?? rect.left ?? 0);
  const ry = Number(rect.y ?? rect.top ?? 0);
  const rw = Number(rect.w ?? rect.width ?? 0);
  const rh = Number(rect.h ?? rect.height ?? 0);
  if (![rx, ry, rw, rh].every(Number.isFinite) || rw <= 0 || rh <= 0) return { count: 0, restore() {} };
  const left = rx - pad, top = ry - pad, right = rx + rw + pad, bottom = ry + rh + pad;
  const intersects = (r) => r && r.width > 0 && r.height > 0 && r.right > left && r.left < right && r.bottom > top && r.top < bottom;
  const saved = [];
  for (const el of Array.from(shadowRoot.children)) {
    const tag = String(el?.tagName || '').toUpperCase();
    if (!el || tag === 'STYLE' || tag === 'SCRIPT' || tag === 'LINK') continue;
    const cs = typeof getComputedStyle === 'function' ? getComputedStyle(el) : null;
    if (cs && (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0)) continue;
    if (el.id === 'webnote-drawing-board') {
      const shapes = el.querySelectorAll ? Array.from(el.querySelectorAll('path,line,rect,ellipse,circle,polyline,polygon,text')) : [];
      if (!shapes.some((s) => intersects(s.getBoundingClientRect?.()))) continue;
    } else if (!intersects(el.getBoundingClientRect?.())) {
      continue;
    }
    saved.push([el, el.style.visibility]);
    el.style.visibility = 'hidden';
  }
  let restored = false;
  return {
    count: saved.length,
    restore() {
      if (restored) return;
      restored = true;
      for (const [el, prev] of saved) el.style.visibility = prev;
    },
  };
}

export function createScreenshotOverlayModule({ ICONS, showToast, triggerVideoScreenshot }) {
  function downloadBlob(blob) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `webnote-ss-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  function startScreenshotMode() {
    const container = document.querySelector('#webnote-shadow-host');
    if (!container) return;
    const shadow = container.shadowRoot;
    if (!shadow) return;

    const old = shadow.querySelector('.wn-ss-overlay');
    if (old) old.remove();

    const overlay = document.createElement('div');
    overlay.className = 'wn-ss-overlay';
    overlay.style.pointerEvents = 'all';
    let mode = 'crop';
    let dest = 'clipboard'; // 'clipboard' or 'download'

    overlay.innerHTML = `
      <div class="wn-ss-tools">
        <button class="wn-ss-tool active" data-m="crop" title="${t('screenshot.crop')}">${ICONS.crop}</button>
        <button class="wn-ss-tool" data-m="target" title="${t('screenshot.target')}">${ICONS.target}</button>
        <button class="wn-ss-tool" data-m="screen" title="${t('screenshot.screen')}">${ICONS.monitor}</button>
        <div class="db-sep"></div>
        <button class="wn-ss-tool" data-m="video" title="${t('screenshot.video')}">${ICONS.ctxVideo}</button>
        <button class="wn-ss-tool" data-m="video-pick" title="${t('screenshot.videoPick')}">${ICONS.ctxVideoPick}</button>
        <div class="db-sep"></div>
        <button class="wn-ss-tool wn-ss-dest active" data-d="clipboard" title="${t('screenshot.clipboard')}">${ICONS.clipboard}</button>
        <button class="wn-ss-tool wn-ss-dest" data-d="download" title="${t('screenshot.download')}">${ICONS.download}</button>
        <div class="db-sep"></div>
        <button class="wn-ss-tool wn-ss-close" title="${t('screenshot.cancel')}">${ICONS.close}</button>
      </div>
      <div class="wn-ss-hint">${t('screenshot.hintCrop')}</div>
      <div class="wn-ss-area" style="display:none; position:absolute; border:2px solid #6366f1; background:rgba(99,102,241,0.1); pointer-events:none;"></div>
      <div class="wn-ss-target" style="display:none; position:absolute; border:2px solid #6366f1; background:rgba(99,102,241,0.2); pointer-events:none; z-index:2147483646;"></div>
    `;

    shadow.appendChild(overlay);

    const tools = overlay.querySelectorAll('.wn-ss-tool[data-m]');
    const hint = overlay.querySelector('.wn-ss-hint');
    const areaEl = overlay.querySelector('.wn-ss-area');
    const targetEl = overlay.querySelector('.wn-ss-target');
    const destBtns = overlay.querySelectorAll('.wn-ss-dest');

    destBtns.forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        dest = btn.dataset.d;
        destBtns.forEach(b => b.classList.toggle('active', b.dataset.d === dest));
      };
    });

    const setMode = (m) => {
      mode = m;
      tools.forEach(t => t.classList.toggle('active', t.dataset.m === m));
      hint.textContent = m === 'crop' ? t('screenshot.hintCrop') :
        m === 'target' ? t('screenshot.hintTarget') : t('screenshot.hintScreen');
      areaEl.style.display = 'none';
      targetEl.style.display = 'none';
    };

    tools.forEach(t => {
      t.onclick = (e) => {
        e.stopPropagation();
        const m = t.dataset.m;
        if (m === 'video' || m === 'video-pick') {
          overlay.remove();
          triggerVideoScreenshot({ forcePicker: m === 'video-pick' });
          return;
        }
        setMode(m);
      };
    });
    overlay.querySelector('.wn-ss-close').onclick = (e) => { e.stopPropagation(); overlay.remove(); };

    let isDragging = false;
    let sX;
    let sY;

    overlay.addEventListener('mousedown', (e) => {
      if (e.target.closest('.wn-ss-tools')) return;
      if (e.target !== overlay && e.target !== areaEl) return;

      if (mode === 'screen') { doCapture(); return; }
      if (mode === 'target') return;

      isDragging = true;
      sX = e.clientX;
      sY = e.clientY;
      areaEl.style.left = sX + 'px';
      areaEl.style.top = sY + 'px';
      areaEl.style.width = '0px';
      areaEl.style.height = '0px';
      areaEl.style.display = 'block';
    });

    overlay.addEventListener('mousemove', (e) => {
      if (mode === 'target') {
        overlay.style.pointerEvents = 'none';
        const el = document.elementFromPoint(e.clientX, e.clientY);
        overlay.style.pointerEvents = 'all';

        if (el && el.id !== 'webnote-shadow-host' && el !== document.documentElement && el !== document.body) {
          const r = el.getBoundingClientRect();
          targetEl.style.left = r.left + 'px';
          targetEl.style.top = r.top + 'px';
          targetEl.style.width = r.width + 'px';
          targetEl.style.height = r.height + 'px';
          targetEl.style.display = 'block';
        } else {
          targetEl.style.display = 'none';
        }
      }
      if (!isDragging) return;
      const curX = e.clientX;
      const curY = e.clientY;
      const x = Math.min(sX, curX);
      const y = Math.min(sY, curY);
      const w = Math.abs(curX - sX);
      const h = Math.abs(curY - sY);
      areaEl.style.left = x + 'px';
      areaEl.style.top = y + 'px';
      areaEl.style.width = w + 'px';
      areaEl.style.height = h + 'px';
    });

    overlay.addEventListener('mouseup', (e) => {
      if (e.target.closest('.wn-ss-tools')) return;

      if (mode === 'target') {
        overlay.style.pointerEvents = 'none';
        const el = document.elementFromPoint(e.clientX, e.clientY);
        overlay.style.pointerEvents = 'all';

        if (el && el.id !== 'webnote-shadow-host' && el !== document.documentElement && el !== document.body) {
          const r = el.getBoundingClientRect();
          if (r.width > 5 && r.height > 5) {
            doCapture(r.left, r.top, r.width, r.height);
          }
        }
        return;
      }
      if (!isDragging) return;
      isDragging = false;
      const r = areaEl.getBoundingClientRect();
      if (r.width > 5 && r.height > 5) {
        doCapture(r.left, r.top, r.width, r.height);
      }
    });

    function doCapture(x, y, w, h) {
      overlay.remove();
      setTimeout(() => {
        const isFullscreen = (x === undefined || y === undefined);
        const dpr = window.devicePixelRatio || 1;

        const msg = { action: 'CAPTURE_VISIBLE' };
        if (!isFullscreen) {
          const geo = computeVisualViewportCrop({ left: x, top: y, right: x + w, bottom: y + h });
          if (!geo) return;
          msg.crop = geo.crop;
          msg.viewport = geo.viewport;
        }

        chrome.runtime.sendMessage(msg, async (res) => {
          if (!res || !res.dataUrl) {
            console.error('[WebNote] Capture failed or no dataUrl');
            return;
          }
          if (!isFullscreen && res.cropped === false) {
            const cropped = await cropCapturedDataUrl(res.dataUrl, msg.crop, msg.viewport, { mime: 'image/png' });
            if (!cropped) return;
            handleResult(cropped);
            return;
          }
          handleResult(res.dataUrl);
        });
      }, 150);
    }

    async function handleResult(dataUrl) {
      if (dest === 'clipboard') {
        window.focus();
        try {
          const blob = dataURLToBlob(dataUrl);
          const item = new ClipboardItem({ [blob.type]: blob });
          await navigator.clipboard.write([item]);
          showToast(t('screenshot.copiedToast'));
        } catch (err) {
          console.error('[WebNote] Clipboard error:', err);
          try {
            const blob = dataURLToBlob(dataUrl);
            downloadBlob(blob);
          } catch (_) {}
        }
      } else {
        try {
          const blob = dataURLToBlob(dataUrl);
          downloadBlob(blob);
        } catch (_) {}
      }
    }
  }

  return { startScreenshotMode };
}
