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
          msg.crop = { x, y, w, h, dpr };
        }

        chrome.runtime.sendMessage(msg, (res) => {
          if (!res || !res.dataUrl) {
            console.error('[WebNote] Capture failed or no dataUrl');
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
