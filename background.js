// background.js - WebNote Rich Text & Obsidian Edition
'use strict';

importScripts('assets/wn-core.js');
importScripts('assets/wn-asset-db.js');
const { normUrl, isRestrictedUrl, getBrowserShortcutsUrl: resolveShortcutsUrl, collectReferencedAssetIds, resolveLocale, getContextMenuSpecs } = globalThis.WNCore;

function getBrowserShortcutsUrl() {
  const ua = (typeof navigator !== 'undefined' && navigator.userAgent) ? navigator.userAgent : '';
  return resolveShortcutsUrl(ua);
}

async function resolveActiveWebTab(candidateTab) {
  if (candidateTab?.id && !isRestrictedUrl(candidateTab.url)) return candidateTab;
  try {
    const lastFocusedTabs = await chrome.tabs.query({ active: true, windowType: 'normal', lastFocusedWindow: true });
    const goodFocused = lastFocusedTabs.find(t => t?.id && !isRestrictedUrl(t.url));
    if (goodFocused) return goodFocused;
  } catch (_) {}
  try {
    const normalTabs = await chrome.tabs.query({ active: true, windowType: 'normal' });
    const goodNormal = normalTabs.find(t => t?.id && !isRestrictedUrl(t.url));
    if (goodNormal) return goodNormal;
  } catch (_) {}
  return candidateTab || null;
}

async function syncTabPopup(tabId, url) {
  if (!tabId) return;
  try {
    await chrome.action.setPopup({ tabId, popup: isRestrictedUrl(url) ? 'popup.html' : '' });
  } catch (_) {}
}

async function syncAllTabPopups() {
  try {
    const tabs = await chrome.tabs.query({});
    await Promise.all(tabs.map(t => syncTabPopup(t.id, t.url)));
  } catch (_) {}
}

async function setupMenus() {
  let pref; try { pref = (await chrome.storage?.local?.get?.('uiLanguage'))?.uiLanguage; } catch (_) {}
  const lang = chrome.i18n?.getUILanguage?.() || (typeof navigator !== 'undefined' ? navigator.language : '') || '';
  const specs = getContextMenuSpecs(resolveLocale(pref, lang));
  chrome.contextMenus.removeAll(() => { specs.forEach((s) => chrome.contextMenus.create(s)); });
}

async function migrateLegacyBase64Notes() {
  try {
    if (!globalThis.WNAssetDB) return;
    const data = await chrome.storage.local.get(['notes', 'global_notes']);
    const nRes = await globalThis.WNAssetDB.migrateNotesList(data.notes || []);
    const gRes = await globalThis.WNAssetDB.migrateNotesList(data.global_notes || []);
    const patch = {};
    if (nRes.changed) patch.notes = nRes.notes;
    if (gRes.changed) patch.global_notes = gRes.notes;
    if (Object.keys(patch).length) await chrome.storage.local.set(patch);
  } catch (e) {
    console.warn('[WebNote] Legacy base64 migration skipped:', e?.message || e);
  }
}

chrome.runtime.onInstalled.addListener((details) => {
  setupMenus();
  syncAllTabPopups();
  chrome.action.setBadgeText({ text: '' }).catch(() => {});
  chrome.storage.local.remove(['customShortcuts', 'customClipShortcut']).catch(() => {});
  if (details?.reason === 'install') {
    chrome.storage.local.set({ onboardingPending: true, onboardingDone: false }).catch(() => {});
  }
  migrateLegacyBase64Notes();
});
chrome.runtime.onStartup.addListener(() => {
  setupMenus();
  syncAllTabPopups();
  chrome.action.setBadgeText({ text: '' }).catch(() => {});
  migrateLegacyBase64Notes();
});
chrome.storage?.onChanged?.addListener?.((c, a) => { if (a === 'local' && c?.uiLanguage) setupMenus(); });

async function sendMessageWithRetry(tabId, msg) {
  try {
    const res = await chrome.tabs.sendMessage(tabId, msg);
    return !res?.restricted;
  } catch (_) {
    try {
      await chrome.scripting.executeScript({ target: { tabId }, files: ['assets/wn-render.js', 'content.js'] });
    } catch (_) {
      return false;
    }
    for (const delay of [100, 250, 500]) {
      await new Promise(r => setTimeout(r, delay));
      try {
        const res = await chrome.tabs.sendMessage(tabId, msg);
        return !res?.restricted;
      } catch (_) {}
    }
    return false;
  }
}

async function ensureOffscreenDocument() {
  if (!chrome.offscreen) return false;
  try {
    if (typeof chrome.runtime.getContexts === 'function') {
      const ctxs = await chrome.runtime.getContexts({
        contextTypes: ['OFFSCREEN_DOCUMENT'],
        documentUrls: [chrome.runtime.getURL('offscreen.html')],
      });
      if (ctxs && ctxs.length > 0) return true;
    }
    await chrome.offscreen.createDocument({
      url: 'offscreen.html',
      reasons: ['CLIPBOARD'],
      justification: 'Read clipboard for WebNote clipping when webpage tab is unfocused (e.g. sidebar AI panel)',
    });
    return true;
  } catch (e) {
    if (/single offscreen/i.test(e?.message || '')) return true;
    return false;
  }
}

let offscreenReadInFlight = 0;
let offscreenCloseTimer = null;

function scheduleOffscreenClose(delayMs = 3000) {
  if (offscreenCloseTimer) clearTimeout(offscreenCloseTimer);
  offscreenCloseTimer = setTimeout(() => {
    offscreenCloseTimer = null;
    if (offscreenReadInFlight > 0) return;
    if (chrome.offscreen && typeof chrome.offscreen.closeDocument === 'function') {
      chrome.offscreen.closeDocument().catch(() => {});
    }
  }, delayMs);
}

async function callOffscreenClipboard(payload, timeoutMs = 800) {
  if (offscreenCloseTimer) { clearTimeout(offscreenCloseTimer); offscreenCloseTimer = null; }
  if (!(await ensureOffscreenDocument())) return null;
  offscreenReadInFlight++;
  try {
    return await Promise.race([
      chrome.runtime.sendMessage({ target: 'offscreen', ...payload }),
      new Promise((resolve) => setTimeout(() => resolve(null), timeoutMs)),
    ]);
  } catch (_) { return null; } finally {
    offscreenReadInFlight = Math.max(0, offscreenReadInFlight - 1);
    if (offscreenReadInFlight === 0) scheduleOffscreenClose();
  }
}

async function readClipboardViaOffscreen(timeoutMs = 800) {
  const reply = await callOffscreenClipboard({ action: 'READ_CLIPBOARD' }, timeoutMs);
  return (reply && (reply.plain || reply.html || reply.imageDataUrl))
    ? { plain: reply.plain || '', html: reply.html || '', imageDataUrl: reply.imageDataUrl || '' }
    : null;
}

async function sendToTabWithFallback(tabId, msg) {
  const ok = await sendMessageWithRetry(tabId, msg);
  if (!ok) {
    console.warn('[WebNote] Unable to message tab:', tabId, msg?.action);
  }
}

async function probeSubframeSelection(tabId, preferredFrameId = null) {
  try {
    const target = (typeof preferredFrameId === 'number' && preferredFrameId > 0)
      ? { tabId, frameIds: [preferredFrameId] }
      : { tabId, allFrames: true };
    const results = await chrome.scripting.executeScript({
      target,
      func: () => {
        const sel = window.getSelection();
        if (!sel || sel.rangeCount === 0 || sel.isCollapsed) {
          return window === window.top
            ? { isTop: true, hasSelection: false, focused: typeof document.hasFocus === 'function' ? document.hasFocus() : true }
            : null;
        }
        const range = sel.getRangeAt(0);
        const isTop = window === window.top;
        const txt = sel.toString();
        const frag = range.cloneContents();
        const hasRichSel = !!(txt.trim() || frag.querySelector('img, math, .katex, mjx-container, .MathJax, .math-inline, .math-display, [copy-text]'));
        if (isTop) {
          const host = document.querySelector('#webnote-shadow-host');
          if (host && host.contains(range.commonAncestorContainer)) {
            return { isTop: true, hasSelection: false, focused: typeof document.hasFocus === 'function' ? document.hasFocus() : true };
          }
          return {
            isTop: true,
            hasSelection: hasRichSel,
            focused: typeof document.hasFocus === 'function' ? document.hasFocus() : true,
          };
        }
        if (!hasRichSel) return null;
        const wrap = document.createElement('div');
        const anc = range.commonAncestorContainer.nodeType === 1
          ? range.commonAncestorContainer
          : range.commonAncestorContainer.parentElement;
        const nonFormula = new Set(['BODY', 'HTML', 'MAIN', 'ARTICLE', 'SECTION', 'P', 'UL', 'OL', 'LI', 'TABLE', 'THEAD', 'TBODY', 'TFOOT', 'TR', 'TD', 'TH', 'BLOCKQUOTE', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'STRONG', 'B', 'EM', 'I', 'DEL', 'S', 'MARK', 'A', 'PRE', 'CODE']);
        const mathAnc = anc?.closest?.('.katex, .katex-display, mjx-container, .mwe-math-element, .MathJax, .MathJax_Display, math, .math-inline, .math-display, .math-block, [copy-text]');
        if (mathAnc && !nonFormula.has(mathAnc.tagName.toUpperCase())) {
          wrap.appendChild(mathAnc.cloneNode(true));
        } else {
          wrap.appendChild(frag);
          const startLi = anc?.closest?.('li');
          if (startLi && !wrap.querySelector('ul, ol, li')) {
            const li = document.createElement('li');
            while (wrap.firstChild) li.appendChild(wrap.firstChild);
            wrap.appendChild(li);
          }
        }
        wrap.querySelectorAll('script:not([type^="math/tex"]), style, noscript').forEach(n => n.remove());
        return {
          isTop: false,
          focused: typeof document.hasFocus === 'function' ? document.hasFocus() : false,
          html: wrap.innerHTML,
          text: txt,
          url: location.href,
        };
      },
    });
    if (!Array.isArray(results)) return null;
    const topRes = results.find(r => r?.result?.isTop)?.result;
    if (topRes?.hasSelection) return { topHasSelection: true, topFocused: !!topRes.focused };
    const candidates = results
      .map(r => r?.result)
      .filter(res => res && !res.isTop && (res.html || res.text?.trim()));
    if (!candidates.length) return { topHasSelection: false, topFocused: !!topRes?.focused };
    const isExplicitFrame = typeof preferredFrameId === 'number' && preferredFrameId > 0;
    const focusedCand = candidates.find(res => res.focused === true);
    if (!isExplicitFrame && !focusedCand && topRes?.focused) {
      return { topHasSelection: false, topFocused: true };
    }
    const best = focusedCand || candidates[0];
    return {
      topHasSelection: false,
      topFocused: !!topRes?.focused,
      frameHtml: best.html || '',
      frameText: best.text || '',
      frameUrl: best.url || '',
    };
  } catch (_) {
    return null;
  }
}

async function openFallbackPopupOrOptions(tabId, url) {
  try {
    await chrome.action.setPopup({ tabId, popup: 'popup.html' });
    await chrome.action.openPopup();
    if (!isRestrictedUrl(url)) {
      setTimeout(() => {
        chrome.action.setPopup({ tabId, popup: '' }).catch(() => {});
      }, 250);
    }
  } catch (_) {
    if (!isRestrictedUrl(url)) {
      chrome.action.setPopup({ tabId, popup: '' }).catch(() => {});
    }
    chrome.runtime.openOptionsPage();
  }
}

// Clicking extension icon toggles the in-page glass capsule on normal pages,
// and falls back to native popup.html on restricted pages.
chrome.action.onClicked.addListener(async (tab) => {
  if (!tab?.id) return;
  if (isRestrictedUrl(tab.url)) {
    await openFallbackPopupOrOptions(tab.id, tab.url);
    return;
  }
  const ok = await sendMessageWithRetry(tab.id, { action: 'TOGGLE_QUICK_CAPSULE' });
  if (!ok) {
    await openFallbackPopupOrOptions(tab.id, tab.url);
  }
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (!tab?.id) return;
  const msgMap = {
    'add-note':         { action: 'ADD_NOTE',      text: info.selectionText || '' },
    'clip-to-note':     { action: 'CLIP_TO_NOTE',  text: info.selectionText || '', srcUrl: info.srcUrl || '', fromContextMenu: true },
    'add-highlight':    { action: 'ADD_HIGHLIGHT', text: info.selectionText || '' },
    'video-screenshot': { action: 'VIDEO_SCREENSHOT' },
    'video-reselect':   { action: 'VIDEO_RESELECT_AND_CAPTURE' },
  };
  const msg = msgMap[info.menuItemId];
  if (!msg) return;
  if (info.menuItemId === 'clip-to-note' && typeof info.frameId === 'number' && info.frameId > 0) {
    const sub = await probeSubframeSelection(tab.id, info.frameId);
    if (sub) Object.assign(msg, sub);
  }
  await sendToTabWithFallback(tab.id, msg);
});

// Browser native keyboard shortcut handler (single source of truth: chrome://extensions/shortcuts or edge://extensions/shortcuts)
chrome.commands.onCommand.addListener(async (command, tab) => {
  try {
    const targetTab = await resolveActiveWebTab(tab);
    if (!targetTab?.id) return;

    if (command === 'clip-to-note' || command === 'clip-clipboard') {
      const sub = await Promise.race([
        probeSubframeSelection(targetTab.id),
        new Promise(r => setTimeout(() => r(null), 300)),
      ]);
      const payload = { action: 'CLIP_TO_NOTE' };
      if (sub?.frameHtml || sub?.frameText) {
        Object.assign(payload, { frameHtml: sub.frameHtml, frameText: sub.frameText, frameUrl: sub.frameUrl });
      }
      if (!payload.frameHtml && !payload.frameText && (!sub?.topHasSelection || !sub?.topFocused)) {
        const offscreenClipboard = await readClipboardViaOffscreen();
        if (offscreenClipboard) payload.offscreenClipboard = offscreenClipboard;
      }
      await sendToTabWithFallback(targetTab.id, payload);
    } else if (command === 'new-focus-note') {
      await sendToTabWithFallback(targetTab.id, { action: 'ADD_FOCUS_NOTE_AT_CURSOR' });
    } else if (command === 'video-screenshot') {
      await sendToTabWithFallback(targetTab.id, { action: 'VIDEO_SCREENSHOT' });
    }
  } catch (e) {
    console.warn('[WebNote] Command error:', e);
  }
});

function dataURLToBlob(dataURL) {
  const parts = dataURL.split(';base64,');
  const contentType = parts[0].split(':')[1];
  const raw = atob(parts[1]);
  const uInt8Array = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; ++i) uInt8Array[i] = raw.charCodeAt(i);
  return new Blob([uInt8Array], { type: contentType });
}

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 8192;
  for (let i = 0; i < bytes.byteLength; i += chunkSize) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

// ── Messages & Badge ────────────────────────────────────────────────────────
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === 'UPDATE_BADGE') {
    const tabId = sender.tab?.id;
    if (tabId) {
      chrome.action.setBadgeText({ text: '', tabId }).catch(() => {});
    }
    sendResponse({ ok: true });
    return;
  }

  if (msg.action === 'OPEN_SETTINGS') {
    if (msg.hash) {
      chrome.tabs.create({ url: chrome.runtime.getURL(`dashboard.html${msg.hash}`) }).catch(() => {
        chrome.runtime.openOptionsPage();
      });
    } else {
      chrome.runtime.openOptionsPage();
    }
    sendResponse({ ok: true });
    return;
  }

  if (msg.action === 'START_TOUR_IN_WEB_TAB') {
    (async () => {
      try {
        await chrome.storage.local.set({ onboardingPending: true, onboardingDone: false });
        const tabs = await chrome.tabs.query({});
        const webTab = tabs.find(t => t.id && !isRestrictedUrl(t.url) && t.active)
          || tabs.find(t => t.id && !isRestrictedUrl(t.url));
        if (webTab?.id) {
          await chrome.tabs.update(webTab.id, { active: true });
          if (webTab.windowId) await chrome.windows.update(webTab.windowId, { focused: true }).catch(() => {});
          const ok = await sendMessageWithRetry(webTab.id, { action: 'START_ONBOARDING_TOUR' });
          sendResponse({ ok, launched: ok });
        } else {
          sendResponse({ ok: true, launched: false });
        }
      } catch (e) {
        sendResponse({ ok: false, error: e?.message || 'Error' });
      }
    })();
    return true;
  }

  if (msg.action === 'OPEN_SHORTCUTS') {
    chrome.tabs.create({ url: getBrowserShortcutsUrl() });
    sendResponse({ ok: true });
    return;
  }

  if (msg.action === 'GET_BOUND_COMMANDS') {
    (async () => {
      try {
        const list = await chrome.commands.getAll();
        const commands = {};
        (list || []).forEach(c => {
          if (c?.name) commands[c.name] = c.shortcut || '';
        });
        sendResponse({ commands });
      } catch (_) {
        sendResponse({ commands: {} });
      }
    })();
    return true;
  }

  if (msg.action === 'OPEN_DASHBOARD_VAULT') {
    chrome.tabs.create({ url: chrome.runtime.getURL('dashboard.html#obsidian') });
    sendResponse({ ok: true });
    return;
  }

  if (msg.action === 'READ_CLIPBOARD_OFFSCREEN') {
    readClipboardViaOffscreen().then((res) => sendResponse(res || { plain: '', html: '', imageDataUrl: '' })).catch(() => sendResponse({ plain: '', html: '', imageDataUrl: '' }));
    return true;
  }
  if (msg.action === 'WRITE_CLIPBOARD_OFFSCREEN') {
    callOffscreenClipboard({ action: 'WRITE_CLIPBOARD', text: msg.text || '', html: msg.html || '' })
      .then((res) => sendResponse({ ok: !!res?.ok })).catch(() => sendResponse({ ok: false }));
    return true;
  }

  if (msg.action === 'FETCH_IMAGE_DATA' && msg.url) {
    (async () => {
      const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);
      try {
        const parsedUrl = new URL(msg.url);
        if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
          throw new Error('Unsupported URL protocol');
        }
        const res = await fetch(parsedUrl.toString(), { signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const headerType = (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
        if (headerType && !headerType.startsWith('image/') && headerType !== 'application/octet-stream') {
          throw new Error('Not an image');
        }
        const contentLen = Number(res.headers.get('content-length') || 0);
        if (Number.isFinite(contentLen) && contentLen > MAX_IMAGE_BYTES) {
          throw new Error('Image exceeds size limit');
        }
        const blob = await res.blob();
        if (blob.size > MAX_IMAGE_BYTES) throw new Error('Image exceeds size limit');
        const contentType = (blob.type || headerType || 'image/png').toLowerCase();
        if (!contentType.startsWith('image/')) throw new Error('Not an image');
        const buf = await blob.arrayBuffer();
        const base64 = arrayBufferToBase64(buf);
        sendResponse({ dataUrl: `data:${contentType};base64,${base64}` });
      } catch (e) {
        sendResponse({ error: e?.name === 'AbortError' ? 'Fetch image timeout' : (e?.message || 'Fetch image failed') });
      } finally {
        clearTimeout(timeoutId);
      }
    })();
    return true;
  }

  function runIframeVideoTask(mode, arg) {
    if (mode === 'probe' && window === window.top) return null;
    const list = [];
    const visit = (root) => {
      if (!root || !root.querySelectorAll) return;
      root.querySelectorAll('video').forEach((v) => list.push(v));
      root.querySelectorAll('*').forEach((el) => { if (el.shadowRoot) visit(el.shadowRoot); });
    };
    visit(document);
    let best = null;
    let bestRect = null;
    let bestScore = -1;
    for (const v of list) {
      const r = v.getBoundingClientRect();
      if (r.width < 80 || r.height < 60) continue;
      if (mode !== 'seek') {
        const cs = getComputedStyle(v);
        if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') continue;
      }
      const score = r.width * r.height + (!v.paused ? 1e8 : 0) + (mode !== 'seek' && v.readyState >= 2 ? 1e5 : 0);
      if (score > bestScore) { bestScore = score; best = v; bestRect = r; }
    }
    if (mode === 'probe') {
      if (!best) return null;
      return {
        frameUrl: location.href,
        width: Math.round(bestRect.width),
        height: Math.round(bestRect.height),
        videoWidth: best.videoWidth || 0,
        videoHeight: best.videoHeight || 0,
        currentTime: Number(best.currentTime) || 0,
        duration: Number(best.duration) || 0,
        paused: !!best.paused,
        readyState: best.readyState || 0,
      };
    }
    if (mode === 'seek') {
      if (!best) return false;
      const dur = Number(best.duration);
      best.currentTime = Number.isFinite(dur) && dur > 0 ? Math.min(arg, dur) : arg;
      const p = best.play?.();
      if (p && typeof p.catch === 'function') p.catch(() => {});
      return true;
    }
    if (!best) return { error: 'No video in frame' };
    const currentTime = Number(best.currentTime) || 0;
    const wasPlaying = !best.paused;
    if (arg && !best.paused) { try { best.pause(); } catch (_) {} }
    const vw = best.videoWidth || 0;
    const vh = best.videoHeight || 0;
    if (!vw || !vh) return { tainted: true, currentTime, wasPlaying, videoWidth: vw, videoHeight: vh };
    let canvas = null;
    try {
      const scale = vw > 1280 ? (1280 / vw) : 1;
      const cw = Math.max(1, Math.round(vw * scale));
      const ch = Math.max(1, Math.round(vh * scale));
      canvas = document.createElement('canvas');
      canvas.width = cw;
      canvas.height = ch;
      canvas.getContext('2d').drawImage(best, 0, 0, cw, ch);
      return { dataUrl: canvas.toDataURL('image/jpeg', 0.88), currentTime, wasPlaying, videoWidth: vw, videoHeight: vh };
    } catch (_) {
      return { tainted: true, currentTime, wasPlaying, videoWidth: vw, videoHeight: vh };
    } finally {
      if (canvas) { canvas.width = 0; canvas.height = 0; }
    }
  }

  if (msg.action === 'PROBE_IFRAME_VIDEOS') {
    const tabId = sender.tab?.id;
    if (!tabId) { sendResponse({ frames: [] }); return; }
    (async () => {
      try {
        const results = await chrome.scripting.executeScript({ target: { tabId, allFrames: true }, func: runIframeVideoTask, args: ['probe', null] });
        const frames = (results || []).filter(r => r && r.result).map(r => ({ frameId: r.frameId, ...r.result }));
        sendResponse({ frames });
      } catch (e) {
        sendResponse({ frames: [], error: e?.message || 'Probe failed' });
      }
    })();
    return true;
  }

  if (msg.action === 'CAPTURE_IFRAME_VIDEO') {
    const tabId = sender.tab?.id;
    const frameId = msg.frameId;
    if (!tabId || typeof frameId !== 'number') { sendResponse({ error: 'Invalid frameId' }); return; }
    (async () => {
      try {
        const results = await chrome.scripting.executeScript({ target: { tabId, frameIds: [frameId] }, func: runIframeVideoTask, args: ['capture', msg.autoPause !== false] });
        sendResponse(results?.[0]?.result || { error: 'Frame capture failed' });
      } catch (e) {
        sendResponse({ error: e?.message || 'Capture iframe failed' });
      }
    })();
    return true;
  }

  if (msg.action === 'SEEK_IFRAME_VIDEO') {
    const tabId = sender.tab?.id;
    const frameId = msg.frameId;
    if (!tabId || typeof frameId !== 'number') { sendResponse({ ok: false }); return; }
    (async () => {
      try {
        const results = await chrome.scripting.executeScript({ target: { tabId, frameIds: [frameId] }, func: runIframeVideoTask, args: ['seek', Math.max(0, Number(msg.seconds) || 0)] });
        sendResponse({ ok: Boolean(results?.[0]?.result) });
      } catch (e) {
        sendResponse({ ok: false, error: e?.message || 'Seek failed' });
      }
    })();
    return true;
  }

  if (msg.action === 'CAPTURE_VISIBLE') {
    chrome.tabs.captureVisibleTab(sender.tab?.windowId ?? null, { format: 'png' }, (dataUrl) => {
      if (!dataUrl) { sendResponse({ error: 'Failed to capture tab' }); return; }
      if (!msg.crop) { sendResponse({ dataUrl }); return; }
      (async () => {
        let bitmap = null;
        try {
          const { x, y, w, h, dpr } = msg.crop;
          bitmap = await createImageBitmap(dataURLToBlob(dataUrl));
          const vpW = Number(msg.viewport?.w), vpH = Number(msg.viewport?.h);
          const scale = Number.isFinite(Number(dpr)) && Number(dpr) > 0 ? Math.min(4, Number(dpr)) : 1;
          const sx = Number.isFinite(vpW) && vpW > 0 ? (bitmap.width / vpW) : scale;
          const sy = Number.isFinite(vpH) && vpH > 0 ? (bitmap.height / vpH) : scale;
          const rx = Math.max(0, Math.min(bitmap.width - 1, Math.round(Number(x) * sx)));
          const ry = Math.max(0, Math.min(bitmap.height - 1, Math.round(Number(y) * sy)));
          const rw = Math.min(bitmap.width - rx, Math.round(Number(w) * sx));
          const rh = Math.min(bitmap.height - ry, Math.round(Number(h) * sy));
          if (!Number.isFinite(rw) || !Number.isFinite(rh) || rw <= 0 || rh <= 0 || rw > 16384 || rh > 16384) throw new Error('Invalid crop dimensions');
          const canvas = new OffscreenCanvas(rw, rh);
          const ctx = canvas.getContext('2d');
          if (!ctx) throw new Error('OffscreenCanvas 2d context unavailable');
          ctx.drawImage(bitmap, rx, ry, rw, rh, 0, 0, rw, rh);
          const base64 = arrayBufferToBase64(await (await canvas.convertToBlob({ type: 'image/png' })).arrayBuffer());
          sendResponse({ dataUrl: `data:image/png;base64,${base64}`, cropped: true });
        } catch (e) {
          console.error('[WebNote] Offscreen crop error:', e);
          sendResponse({ dataUrl, cropped: false, cropError: e?.message || 'crop failed' });
        } finally {
          if (bitmap) try { bitmap.close(); } catch (_) {}
        }
      })();
    });
    return true;
  }

  if (msg.action === 'WN_ASSET_PUT_DATA_URL') {
    (async () => {
      try {
        const saved = await globalThis.WNAssetDB.putDataUrl(msg.dataUrl);
        sendResponse({ ok: true, id: saved.id, uri: saved.uri, mime: saved.mime, ext: saved.ext });
      } catch (e) {
        sendResponse({ ok: false, error: e?.message || 'Asset put failed' });
      }
    })();
    return true;
  }

  if (msg.action === 'WN_ASSET_GET') {
    (async () => {
      try {
        const rec = await globalThis.WNAssetDB.getBase64(msg.id);
        if (!rec) { sendResponse({ ok: false, error: 'Not found' }); return; }
        sendResponse({ ok: true, id: rec.id, mime: rec.mime, ext: rec.ext, base64: rec.base64 });
      } catch (e) {
        sendResponse({ ok: false, error: e?.message || 'Asset get failed' });
      }
    })();
    return true;
  }

  if (msg.action === 'WN_ASSET_PRUNE') {
    (async () => {
      try {
        const data = await chrome.storage.local.get(['notes', 'global_notes']);
        const refs = collectReferencedAssetIds([...(data.notes || []), ...(data.global_notes || [])]);
        const pruned = await globalThis.WNAssetDB.pruneUnused(refs, msg.graceMs);
        sendResponse({ ok: true, pruned });
      } catch (e) {
        sendResponse({ ok: false, error: e?.message || 'Prune failed' });
      }
    })();
    return true;
  }
});

async function updateBadgeForTab(tabId, _url) {
  if (!tabId) return;
  try {
    await chrome.action.setBadgeText({ text: '', tabId });
  } catch (_) {}
}

// Update popup & badge when switching or updating tabs
chrome.tabs.onActivated.addListener(async ({ tabId }) => {
  try {
    const tab = await chrome.tabs.get(tabId);
    await syncTabPopup(tabId, tab.url);
    await updateBadgeForTab(tabId, tab.url);
  } catch (_) {}
});

chrome.tabs.onUpdated.addListener(async (tabId, info, tab) => {
  if (info.url || info.status) {
    const url = info.url || tab?.url;
    await syncTabPopup(tabId, url);
    if (info.status === 'complete' || info.url) {
      await updateBadgeForTab(tabId, url);
    }
  }
});

chrome.tabs.onReplaced.addListener(async (addedTabId) => {
  try {
    const tab = await chrome.tabs.get(addedTabId);
    await syncTabPopup(addedTabId, tab.url);
    await updateBadgeForTab(addedTabId, tab.url);
  } catch (_) {}
});
