// Video Learning Screenshot Module (multi-source picker, auto-pause, timestamp jump-back)
import { formatVideoTimestamp, buildVideoTimestampUrl, stripVideoTimeParam, extractVideoTimestampFromUrl } from './parsers.js';
import { t } from './state.js';
import { storeImageDataUrl } from './asset-client.js';
import { computeVisualViewportCrop, cropCapturedDataUrl, hideOverlappingShadowElements } from './screenshot-overlay.js';

export function createVideoModule(deps) {
  const {
    state: st,
    applyPageNotesVisibility,
    compressImageBlob,
    getOrActivateTargetNote,
    saveNote,
    showToast,
    updateBadge,
    updateSidebarList,
  } = deps;

  const safeNonNeg = (v) => { const n = Number(v); return Number.isFinite(n) && n >= 0 ? n : 0; };
  const clampSeekTarget = (sec, dur) => { const d = Number(dur); return Number.isFinite(d) && d > 0 ? Math.min(sec, d) : sec; };
  const safeViewport = () => ({
    vw: Number.isFinite(window.innerWidth) && window.innerWidth > 0 ? window.innerWidth : 1280,
    vh: Number.isFinite(window.innerHeight) && window.innerHeight > 0 ? window.innerHeight : 720,
  });
  const parseSafeUrl = (raw, base) => { try { return raw ? new URL(raw, base) : null; } catch (_) { return null; } };
  const isVisibleBox = (el) => {
    if (!el || typeof el.getBoundingClientRect !== 'function') return false;
    const r = el.getBoundingClientRect();
    if (!Number.isFinite(r.width) || !Number.isFinite(r.height) || r.width < 80 || r.height < 60) return false;
    const cs = getComputedStyle(el);
    return cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity) !== 0;
  };
  const isLiveMediaEl = (el) => Boolean(el && el.isConnected && isVisibleBox(el));
  const playSafe = (el) => { const p = el?.play?.(); if (p && typeof p.catch === 'function') p.catch(() => {}); };
  const getPref = () => st.videoSourcePrefs?.[location.hostname || 'default'] || null;

  function normalizeVideoPageKey(rawUrl) {
    const stripped = stripVideoTimeParam(rawUrl);
    const u = parseSafeUrl(stripped);
    if (!u) return stripped;
    u.searchParams.sort();
    return u.hash ? u.toString() : u.toString().replace(/\/$/, '');
  }

  function isSameVideoPageUrl(href) {
    if (!href || !href.trim()) return false;
    return normalizeVideoPageKey(href) === normalizeVideoPageKey(location.href);
  }

  function getElementCssHint(el) {
    if (!el || el.nodeType !== 1) return '';
    const parts = [];
    for (let cur = el, depth = 0; cur && cur.nodeType === 1 && depth < 4; cur = cur.parentElement, depth++) {
      if (cur.id) { parts.unshift(`#${cur.id}`); break; }
      const cls = Array.from(cur.classList || []).filter(c => !/^wn-/.test(c) && c.length < 32).slice(0, 2);
      parts.unshift(cur.tagName.toLowerCase() + (cls.length ? '.' + cls.join('.') : ''));
    }
    return parts.join(' > ');
  }

  function walkShadowTag(tag, cb) {
    const visit = (root, inShadow, hostHint) => {
      if (!root || !root.querySelectorAll) return;
      root.querySelectorAll(tag).forEach((el) => cb(el, inShadow, hostHint));
      root.querySelectorAll('*').forEach((el) => {
        if (el.id !== 'webnote-shadow-host' && el.shadowRoot) {
          visit(el.shadowRoot, true, hostHint || getElementCssHint(el));
        }
      });
    };
    visit(document, false, '');
  }

  function collectLocalVideos() {
    const found = [];
    walkShadowTag('video', (v, inShadow, shadowHostHint) => {
      if (!isVisibleBox(v)) return;
      const r = v.getBoundingClientRect();
      found.push({
        kind: 'video', el: v, inShadow, shadowHostHint, rect: r,
        width: Math.round(r.width), height: Math.round(r.height),
        videoWidth: Number(v.videoWidth) || 0, videoHeight: Number(v.videoHeight) || 0,
        currentTime: safeNonNeg(v.currentTime), duration: Number(v.duration), paused: !!v.paused,
        readyState: Number(v.readyState) || 0,
        label: inShadow ? t('video.srcShadow') : t('video.srcPage'),
      });
    });
    return found;
  }

  const dimsClose = (el, f) => {
    const r = el.getBoundingClientRect();
    return Math.abs(r.width - (Number(f.width) || 0)) <= 24 && Math.abs(r.height - (Number(f.height) || 0)) <= 24;
  };

  async function collectAllVideoSources() {
    const local = collectLocalVideos();
    const iframeSources = [];
    try {
      const res = await chrome.runtime.sendMessage({ action: 'PROBE_IFRAME_VIDEOS' });
      const frames = Array.isArray(res?.frames) ? res.frames : [];
      if (frames.length > 0) {
        const iframeEls = [];
        walkShadowTag('iframe', (ifr) => { if (isVisibleBox(ifr)) iframeEls.push(ifr); });
        const used = new Set();
        for (const f of frames) {
          const candidates = iframeEls.filter((ifr) => !used.has(ifr));
          const fUrl = parseSafeUrl(f.frameUrl);
          const getSrc = (ifr) => parseSafeUrl(ifr.getAttribute('src') || ifr.src || '', location.href);
          const matchedEl =
            (fUrl && candidates.find((ifr) => getSrc(ifr)?.href === fUrl.href)) ||
            (fUrl && candidates.find((ifr) => getSrc(ifr)?.origin === fUrl.origin && dimsClose(ifr, f))) ||
            (fUrl && candidates.find((ifr) => getSrc(ifr)?.origin === fUrl.origin)) ||
            candidates.find((ifr) => dimsClose(ifr, f)) ||
            candidates[0];
          if (!matchedEl) continue;
          used.add(matchedEl);
          const r = matchedEl.getBoundingClientRect();
          iframeSources.push({
            kind: 'iframe', iframeEl: matchedEl, frameId: f.frameId, frameUrl: f.frameUrl, rect: r,
            width: Math.round(r.width), height: Math.round(r.height),
            videoWidth: Number(f.videoWidth) || Math.round(r.width),
            videoHeight: Number(f.videoHeight) || Math.round(r.height),
            currentTime: safeNonNeg(f.currentTime), duration: safeNonNeg(f.duration), paused: !!f.paused,
            readyState: Number(f.readyState) || 0, label: t('video.srcIframe'),
          });
        }
      }
    } catch (_) { /* probing unavailable on restricted/reloading frames */ }

    const all = [...local, ...iframeSources];
    all.sort((a, b) => (
      ((b.paused ? 0 : 1e8) + (b.readyState >= 2 ? 1e5 : 0) + b.width * b.height) -
      ((a.paused ? 0 : 1e8) + (a.readyState >= 2 ? 1e5 : 0) + a.width * a.height)
    ));
    return all;
  }

  function buildVideoFingerprint(src) {
    const { vw, vh } = safeViewport();
    const cx = (src.rect.left + src.rect.width / 2) / vw;
    const cy = (src.rect.top + src.rect.height / 2) / vh;
    if (src.kind === 'iframe') {
      const u = parseSafeUrl(src.frameUrl);
      return { kind: 'iframe', id: src.iframeEl?.id || '', hint: getElementCssHint(src.iframeEl), iframeOrigin: u ? u.origin : '', cx, cy };
    }
    return { kind: 'video', id: src.el?.id || '', hint: src.inShadow ? src.shadowHostHint : getElementCssHint(src.el), inShadow: !!src.inShadow, cx, cy };
  }

  function matchVideoByFingerprint(sources, pref) {
    if (!pref || !sources.length) return null;
    const { vw, vh } = safeViewport();
    let best = null;
    let bestScore = 0;
    for (const s of sources) {
      if (s.kind !== pref.kind) continue;
      let score = 15;
      const fp = buildVideoFingerprint(s);
      if (pref.id && fp.id && pref.id === fp.id) score += 60;
      if (pref.hint && fp.hint && pref.hint === fp.hint) score += 45;
      if (pref.kind === 'iframe' && pref.iframeOrigin && fp.iframeOrigin === pref.iframeOrigin) score += 35;
      if (pref.kind === 'video' && pref.inShadow !== undefined) {
        score += Boolean(pref.inShadow) === Boolean(fp.inShadow) ? 10 : -10;
      }
      const dist = Math.hypot(fp.cx - (Number.isFinite(pref.cx) ? pref.cx : fp.cx), fp.cy - (Number.isFinite(pref.cy) ? pref.cy : fp.cy));
      if (dist < 0.15) score += 20;
      else if (dist < 0.3) score += 10;
      if (!s.paused) score += 8;
      if (s.width * s.height >= vw * vh * 0.15) score += 5;
      if (score > bestScore) { bestScore = score; best = s; }
    }
    return bestScore >= 45 ? best : null;
  }

  async function saveSiteVideoPref(src) {
    try {
      if (!st.videoSourcePrefs || typeof st.videoSourcePrefs !== 'object') st.videoSourcePrefs = {};
      st.videoSourcePrefs[location.hostname || 'default'] = buildVideoFingerprint(src);
      await chrome.storage.local.set({ videoSourcePrefs: st.videoSourcePrefs });
    } catch (_) { /* storage unavailable in torn-down context */ }
  }

  function openVideoSourcePicker(sources) {
    return new Promise((resolve) => {
      const fsEl = document.fullscreenElement;
      let pickerShadow = st.shadow;
      let tempHost = null;

      if (fsEl && fsEl.tagName !== 'VIDEO') {
        tempHost = document.createElement('div');
        tempHost.id = 'wn-fs-vid-picker-host';
        tempHost.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:2147483647;pointer-events:all;';
        fsEl.appendChild(tempHost);
        pickerShadow = tempHost.attachShadow({ mode: 'open' });
        const styleEl = document.createElement('style');
        styleEl.textContent = [
          '.wn-vid-picker-root{position:fixed;inset:0;z-index:2147483647;background:rgba(15,23,42,.26);font-family:Inter,system-ui,sans-serif;}',
          '.wn-vid-picker-bar{position:fixed;top:16px;left:50%;transform:translateX(-50%);display:inline-flex;align-items:center;gap:12px;padding:8px 14px;border-radius:999px;background:rgba(15,23,42,.92);color:#f8fafc;font-size:12.5px;box-shadow:0 10px 30px rgba(15,23,42,.28);white-space:nowrap;}',
          '.wn-vid-picker-cancel{border:none;background:rgba(255,255,255,.16);color:#fff;font-size:12px;padding:3px 10px;border-radius:999px;cursor:pointer;}',
          '.wn-vid-frame{position:fixed;box-sizing:border-box;border:2.5px solid #4f46e5;border-radius:8px;background:rgba(79,70,229,.12);cursor:pointer;display:flex;flex-direction:column;justify-content:space-between;padding:8px;}',
          '.wn-vid-frame:hover{background:rgba(79,70,229,.22);border-color:#6366f1;}',
          '.wn-vid-badge{align-self:flex-start;padding:3px 9px;border-radius:6px;background:#4f46e5;color:#fff;font-size:12px;font-weight:600;}',
          '.wn-vid-pick-cta{align-self:flex-end;padding:3px 9px;border-radius:6px;background:rgba(15,23,42,.86);color:#fff;font-size:12px;font-family:monospace;}',
        ].join('');
        pickerShadow.appendChild(styleEl);
      }

      pickerShadow.querySelector('.wn-vid-picker-root')?.remove();
      const pickerContainer = document.createElement('div');
      pickerContainer.className = 'wn-vid-picker-root';

      const bar = document.createElement('div');
      bar.className = 'wn-vid-picker-bar';
      bar.innerHTML = `<span>${t('video.pickerBar', { count: sources.length, max: Math.min(9, sources.length) })}</span><button type="button" class="wn-vid-picker-cancel">${t('video.pickerCancel')}</button>`;
      pickerContainer.appendChild(bar);

      const frameEntries = sources.map((src, idx) => {
        const num = idx + 1;
        const frameEl = document.createElement('div');
        frameEl.className = 'wn-vid-frame';
        const stateStr = t(src.paused ? 'video.statePaused' : 'video.statePlaying');
        const dimStr = `${src.videoWidth || src.width}×${src.videoHeight || src.height}`;
        frameEl.innerHTML = `<span class="wn-vid-badge">${t('video.frameBadge', { num, dims: dimStr, label: src.label, state: stateStr, time: formatVideoTimestamp(src.currentTime) })}</span><span class="wn-vid-pick-cta">${t('video.frameCta', { num })}</span>`;
        frameEl.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); finish(src); });
        pickerContainer.appendChild(frameEl);
        return { src, frameEl };
      });

      const syncPositions = () => {
        const { vw, vh } = safeViewport();
        for (const item of frameEntries) {
          const targetEl = item.src.kind === 'iframe' ? item.src.iframeEl : item.src.el;
          if (!targetEl || !targetEl.isConnected) { item.frameEl.style.display = 'none'; continue; }
          const r = targetEl.getBoundingClientRect();
          item.src.rect = r;
          const left = Math.max(0, r.left), top = Math.max(0, r.top);
          const right = Math.min(vw, r.right), bottom = Math.min(vh, r.bottom);
          if (right - left < 1 || bottom - top < 1) { item.frameEl.style.display = 'none'; continue; }
          item.frameEl.style.display = '';
          item.frameEl.style.left = `${left}px`;
          item.frameEl.style.top = `${top}px`;
          item.frameEl.style.width = `${right - left}px`;
          item.frameEl.style.height = `${bottom - top}px`;
        }
      };

      let settled = false;
      let rafId = 0;
      const loop = () => { if (!settled) { syncPositions(); rafId = requestAnimationFrame(loop); } };
      const onCancel = () => finish(null);
      const onFsChange = () => { if (tempHost && document.fullscreenElement !== fsEl) finish(null); };
      const onKey = (e) => {
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); finish(null); return; }
        if (!e.ctrlKey && !e.metaKey && !e.altKey && /^[1-9]$/.test(e.key)) {
          const idx = Number(e.key) - 1;
          if (idx >= 0 && idx < sources.length) { e.preventDefault(); e.stopPropagation(); finish(sources[idx]); }
        }
      };
      const finish = (chosen) => {
        if (settled) return;
        settled = true;
        cancelAnimationFrame(rafId);
        document.removeEventListener('keydown', onKey, true);
        document.removeEventListener('fullscreenchange', onFsChange);
        ['blur', 'pagehide', 'popstate', 'hashchange'].forEach(ev => window.removeEventListener(ev, onCancel));
        pickerContainer.remove();
        if (tempHost) tempHost.remove();
        resolve(chosen);
      };

      bar.querySelector('.wn-vid-picker-cancel').addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); finish(null); });
      pickerContainer.addEventListener('click', (e) => { if (e.target === pickerContainer) finish(null); });
      pickerShadow.appendChild(pickerContainer);
      syncPositions();
      rafId = requestAnimationFrame(loop);
      document.addEventListener('keydown', onKey, true);
      document.addEventListener('fullscreenchange', onFsChange);
      ['blur', 'pagehide', 'popstate', 'hashchange'].forEach(ev => window.addEventListener(ev, onCancel));
    });
  }

  async function resolveTargetVideoSource(sources, forcePicker = false) {
    if (!sources.length) return null;
    if (!forcePicker) {
      const locked = st.lockedVideoState;
      if (locked?.kind === 'video') {
        if (!isLiveMediaEl(locked.el)) st.lockedVideoState = null;
        else {
          const match = sources.find(s => s.kind === 'video' && s.el === locked.el);
          if (match) return match;
        }
      } else if (locked?.kind === 'iframe') {
        if (locked.iframeEl && !isLiveMediaEl(locked.iframeEl)) st.lockedVideoState = null;
        else {
          const match = sources.find(s => s.kind === 'iframe' && (
            s.iframeEl === locked.iframeEl || (s.frameId === locked.frameId && (!locked.frameUrl || s.frameUrl === locked.frameUrl))
          ));
          if (match) return match;
        }
      }
      const pref = getPref();
      const matched = pref && matchVideoByFingerprint(sources, pref);
      if (matched) return matched;
      if (sources.length === 1) return sources[0];
    }
    const chosen = await openVideoSourcePicker(sources);
    if (chosen) await saveSiteVideoPref(chosen);
    return chosen;
  }

  function captureLocalVideoCanvas(videoEl) {
    if (!videoEl || (typeof videoEl.readyState === 'number' && videoEl.readyState < 2)) return null;
    const vw = Number(videoEl.videoWidth);
    const vh = Number(videoEl.videoHeight);
    if (!Number.isFinite(vw) || !Number.isFinite(vh) || vw <= 0 || vh <= 0) return null;
    let canvas = null;
    try {
      const scale = vw > 1280 ? (1280 / vw) : 1;
      canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(vw * scale));
      canvas.height = Math.max(1, Math.round(vh * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;
      ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL('image/jpeg', 0.88);
    } catch (_) {
      return null;
    } finally {
      if (canvas) { canvas.width = 0; canvas.height = 0; }
    }
  }

  async function captureVisibleRegionFallback(rect) {
    const geo = computeVisualViewportCrop(rect);
    if (!geo) return null;
    const { crop, viewport, layoutRect } = geo;
    const guard = hideOverlappingShadowElements(st.shadow, layoutRect);
    if (guard.count > 0) await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    let res = null;
    try { res = await chrome.runtime.sendMessage({ action: 'CAPTURE_VISIBLE', crop, viewport }); }
    catch (_) { return null; }
    finally { guard.restore(); }
    if (!res?.dataUrl) return null;
    if (res.cropped === false) {
      return await cropCapturedDataUrl(res.dataUrl, crop, viewport, { maxWidth: 1200, mime: 'image/jpeg', quality: 0.85 });
    }
    try { return await compressImageBlob(await (await fetch(res.dataUrl)).blob(), 1200, 0.85); } catch (_) { return res.dataUrl; }
  }

  async function captureFromVideoSource(source) {
    if (source.kind === 'video') {
      const v = source.el;
      const currentTime = safeNonNeg(v.currentTime);
      const wasPlaying = !v.paused;
      if (wasPlaying) { try { v.pause(); } catch (_) { /* ignore pause refusal */ } }
      const dataUrl = captureLocalVideoCanvas(v) || await captureVisibleRegionFallback(v.getBoundingClientRect());
      return { dataUrl, currentTime, wasPlaying };
    }
    let res = null;
    try {
      res = await chrome.runtime.sendMessage({ action: 'CAPTURE_IFRAME_VIDEO', frameId: source.frameId, autoPause: true });
    } catch (_) { res = null; }
    const currentTime = safeNonNeg(res?.currentTime ?? source.currentTime);
    const wasPlaying = Boolean(res?.wasPlaying ?? !source.paused);
    const dataUrl = res?.dataUrl || await captureVisibleRegionFallback(source.iframeEl.getBoundingClientRect());
    return { dataUrl, currentTime, wasPlaying };
  }

  async function triggerVideoScreenshot({ forcePicker = false } = {}) {
    cancelPendingAutoSeek();
    const sources = await collectAllVideoSources();
    if (!sources.length) { showToast(t('video.toastNoSource')); return; }
    const chosen = await resolveTargetVideoSource(sources, forcePicker);
    if (!chosen) return;

    st.lockedVideoState = chosen.kind === 'iframe'
      ? { kind: 'iframe', iframeEl: chosen.iframeEl, frameId: chosen.frameId, frameUrl: chosen.frameUrl }
      : { kind: 'video', el: chosen.el };
    if (sources.length > 1) saveSiteVideoPref(chosen);

    const captured = await captureFromVideoSource(chosen);
    if (!captured?.dataUrl) { showToast(t('video.toastCaptureFail')); return; }

    const ts = formatVideoTimestamp(captured.currentTime);
    const assetSrc = await storeImageDataUrl(captured.dataUrl);
    const clipMd = `[${ts}](${buildVideoTimestampUrl(location.href, captured.currentTime)})\n![video ${ts}](${assetSrc})`;
    st.urlExclusionOverridden = true;
    if (st.pageNotesHidden) st.pageNotesHidden = false;
    applyPageNotesVisibility();

    const target = getOrActivateTargetNote();
    const noteEl = st.shadow?.querySelector(`#note-${target.id}`);
    if (noteEl && noteEl._wnAppendMarkdown) {
      if (noteEl._wnAppendMarkdown(clipMd) === false) return;
    } else {
      target.content = target.content ? `${target.content}\n\n${clipMd}` : clipMd;
      saveNote(target);
    }
    updateSidebarList();
    updateBadge();
    showToast(t(captured.wasPlaying ? 'video.toast.capturedPaused' : 'video.toast.captured', { ts, title: target.title }));
  }

  async function trySeekIframe(frameId, sec) {
    try { return Boolean((await chrome.runtime.sendMessage({ action: 'SEEK_IFRAME_VIDEO', frameId, seconds: sec }))?.ok); }
    catch (_) { return false; }
  }

  async function seekVideoSource(src, sec, { guard = () => true, lock = true } = {}) {
    if (!src) return { ok: false, target: sec };
    const target = clampSeekTarget(sec, src.kind === 'video' ? src.el?.duration : src.duration);
    if (src.kind === 'video' && src.el) {
      src.el.currentTime = target;
      playSafe(src.el);
      if (lock) st.lockedVideoState = { kind: 'video', el: src.el };
      return { ok: true, target };
    }
    if (src.kind === 'iframe' && typeof src.frameId === 'number') {
      const ok = await trySeekIframe(src.frameId, target);
      if (!ok || !guard()) return { ok: false, target };
      if (lock) st.lockedVideoState = { kind: 'iframe', iframeEl: src.iframeEl, frameId: src.frameId, frameUrl: src.frameUrl };
      return { ok: true, target };
    }
    return { ok: false, target };
  }

  let autoSeekGen = 0;
  let autoSeekTimer = 0;
  let autoSeekCleanup = null;
  let activeAutoSeekHref = '';
  let lastHandledAutoSeekHref = '';

  function cancelPendingAutoSeek() {
    autoSeekGen++;
    if (autoSeekTimer) { clearTimeout(autoSeekTimer); autoSeekTimer = 0; }
    if (autoSeekCleanup) { const fn = autoSeekCleanup; autoSeekCleanup = null; fn(); }
    activeAutoSeekHref = '';
  }

  function applyPendingUrlTimestampSeek({ timeoutMs = 12000, intervalMs = 250 } = {}) {
    const href = location.href;
    const sec = extractVideoTimestampFromUrl(href);
    if (sec === null) { lastHandledAutoSeekHref = ''; cancelPendingAutoSeek(); return Promise.resolve(false); }
    if (href === lastHandledAutoSeekHref || href === activeAutoSeekHref) return Promise.resolve(false);
    cancelPendingAutoSeek();
    const gen = ++autoSeekGen;
    activeAutoSeekHref = href;
    const startedAt = Date.now();
    const boundMetaEls = new Map();
    return new Promise((resolve) => {
      let settled = false;
      const isCurrent = () => !settled && gen === autoSeekGen && location.href === href;
      const finish = (ok, markHandled = false) => {
        if (settled) return;
        settled = true;
        for (const [el, h] of boundMetaEls) el.removeEventListener('loadedmetadata', h);
        boundMetaEls.clear();
        if (gen === autoSeekGen) {
          if (autoSeekTimer) { clearTimeout(autoSeekTimer); autoSeekTimer = 0; }
          autoSeekCleanup = null;
          activeAutoSeekHref = '';
          if (markHandled) lastHandledAutoSeekHref = href;
        }
        resolve(ok);
      };
      autoSeekCleanup = () => finish(false, false);

      const attempt = async () => {
        if (!isCurrent()) { finish(false, false); return; }
        const sources = await collectAllVideoSources();
        if (!isCurrent()) { finish(false, false); return; }
        const ready = sources.filter(s => s.readyState >= 1 && (s.kind !== 'video' || isLiveMediaEl(s.el)));
        if (ready.length > 0) {
          const pref = getPref();
          const best = (pref && matchVideoByFingerprint(ready, pref)) || ready[0];
          const res = await seekVideoSource(best, sec, { guard: isCurrent });
          if (!isCurrent()) { finish(false, false); return; }
          if (res.ok) {
            finish(true, true);
            showToast(t('video.toastJumped', { ts: formatVideoTimestamp(res.target) }));
            return;
          }
        }
        for (const s of sources) {
          if (s.kind === 'video' && isLiveMediaEl(s.el) && s.readyState === 0 && !boundMetaEls.has(s.el)) {
            const onMeta = () => {
              boundMetaEls.delete(s.el);
              if (!isCurrent()) return;
              if (autoSeekTimer) { clearTimeout(autoSeekTimer); autoSeekTimer = 0; }
              attempt();
            };
            boundMetaEls.set(s.el, onMeta);
            s.el.addEventListener('loadedmetadata', onMeta, { once: true });
          }
        }
        if (Date.now() - startedAt >= timeoutMs) { finish(false, true); return; }
        autoSeekTimer = setTimeout(attempt, intervalMs);
      };
      attempt();
    });
  }

  async function seekLockedOrBestVideo(seconds) {
    cancelPendingAutoSeek();
    const sec = safeNonNeg(seconds);
    const ts = formatVideoTimestamp(sec);
    const locked = st.lockedVideoState;
    if (locked?.kind === 'video') {
      if (isLiveMediaEl(locked.el) && (await seekVideoSource(locked, sec, { lock: false })).ok) {
        showToast(t('video.toastJumped', { ts })); return true;
      }
      st.lockedVideoState = null;
    } else if (locked?.kind === 'iframe') {
      if ((!locked.iframeEl || isLiveMediaEl(locked.iframeEl)) && (await seekVideoSource(locked, sec, { lock: false })).ok) {
        showToast(t('video.toastJumped', { ts })); return true;
      }
      st.lockedVideoState = null;
    }
    const sources = await collectAllVideoSources();
    if (!sources.length) return false;
    const pref = getPref();
    const best = (pref && matchVideoByFingerprint(sources, pref)) || sources[0];
    if ((await seekVideoSource(best, sec)).ok) {
      showToast(t('video.toastJumped', { ts })); return true;
    }
    return false;
  }

  function handleTimestampLinkClick(anchorEl) {
    if (!anchorEl) return false;
    if (!isSameVideoPageUrl(anchorEl.getAttribute('href') || '')) return false;
    const secAttr = anchorEl.getAttribute('data-ts-sec');
    if (secAttr === null || !secAttr.trim()) return false;
    const sec = Number(secAttr);
    if (!Number.isFinite(sec) || sec < 0) return false;
    seekLockedOrBestVideo(sec);
    return true;
  }

  return { isSameVideoPageUrl, triggerVideoScreenshot, seekLockedOrBestVideo, handleTimestampLinkClick, applyPendingUrlTimestampSeek, cancelPendingAutoSeek };
}
