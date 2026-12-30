// offscreen.js - MV3 Offscreen Document for reliable cross-focus clipboard reads
'use strict';

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(reader.error || new Error('FileReader error'));
    reader.readAsDataURL(blob);
  });
}

async function readClipboardInOffscreen() {
  let plain = '';
  let html = '';
  let imageDataUrl = '';

  // 1. Capture rich HTML / plain text / image via execCommand('paste') inside extension origin (no tab focus required)
  const target = document.getElementById('wn-offscreen-paste');
  if (target) {
    target.innerHTML = '';
    let capturedImageBlob = null;
    const onPaste = (ev) => {
      try {
        const cd = ev.clipboardData;
        if (cd) {
          plain = cd.getData('text/plain') || '';
          html = cd.getData('text/html') || '';
          const items = cd.items ? Array.from(cd.items) : [];
          for (const it of items) {
            if (it.kind === 'file' && it.type && it.type.startsWith('image/')) {
              const f = it.getAsFile();
              if (f) {
                capturedImageBlob = f;
                break;
              }
            }
          }
        }
      } catch (_) {}
      ev.preventDefault();
      ev.stopPropagation();
    };
    target.addEventListener('paste', onPaste, true);
    try {
      target.focus();
      const sel = window.getSelection();
      if (sel) {
        const r = document.createRange();
        r.selectNodeContents(target);
        sel.removeAllRanges();
        sel.addRange(r);
      }
      document.execCommand('paste');
    } catch (_) {}
    target.removeEventListener('paste', onPaste, true);
    target.innerHTML = '';
    if (capturedImageBlob) {
      try {
        imageDataUrl = await blobToDataUrl(capturedImageBlob);
      } catch (_) {}
    }
  }

  // 2. Fallback to Async Clipboard API if execCommand yielded nothing
  if (!plain && !html && !imageDataUrl && navigator.clipboard?.read) {
    try {
      const items = await navigator.clipboard.read();
      for (const item of items) {
        const imgType = item.types.find((t) => t.startsWith('image/'));
        if (imgType && !imageDataUrl) {
          const blob = await item.getType(imgType);
          imageDataUrl = await blobToDataUrl(blob);
          break;
        }
        if (!plain && item.types.includes('text/plain')) {
          plain = await (await item.getType('text/plain')).text();
        }
        if (!html && item.types.includes('text/html')) {
          html = await (await item.getType('text/html')).text();
        }
      }
    } catch (_) {}
  }

  if (!plain && !html && !imageDataUrl && navigator.clipboard?.readText) {
    try {
      plain = await navigator.clipboard.readText();
    } catch (_) {}
  }

  return { plain, html, imageDataUrl };
}

async function writeClipboardInOffscreen({ text = '', html = '' } = {}) {
  if (!text) return { ok: false };
  const target = document.getElementById('wn-offscreen-paste');
  if (target) {
    let wrote = false;
    const onCopy = (ev) => {
      try {
        ev.clipboardData?.setData('text/plain', text);
        if (html) ev.clipboardData?.setData('text/html', html);
        ev.preventDefault();
        ev.stopPropagation();
        wrote = true;
      } catch (_) {}
    };
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.addEventListener('copy', onCopy, true);
    document.body.appendChild(ta);
    try {
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, text.length);
      if (document.execCommand('copy') && wrote) return { ok: true };
    } catch (_) {} finally {
      ta.removeEventListener('copy', onCopy, true);
      ta.remove();
    }
  }
  if (navigator.clipboard?.writeText) {
    try { await navigator.clipboard.writeText(text); return { ok: true }; } catch (_) {}
  }
  return { ok: false };
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (!msg || msg.target !== 'offscreen') return;
  if (msg.action === 'READ_CLIPBOARD') {
    readClipboardInOffscreen()
      .then((res) => sendResponse(res))
      .catch((e) => sendResponse({ plain: '', html: '', imageDataUrl: '', error: e?.message || 'Read failed' }));
    return true;
  }
  if (msg.action === 'WRITE_CLIPBOARD') {
    writeClipboardInOffscreen({ text: msg.text || '', html: msg.html || '' })
      .then((res) => sendResponse(res))
      .catch(() => sendResponse({ ok: false }));
    return true;
  }
});
