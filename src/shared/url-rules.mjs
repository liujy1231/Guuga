// Pure URL normalization, restriction checks, and video timestamp URL helpers.
// Single source of truth shared by content script, background service worker, popup, and Node tests.

export function normUrl(u) {
  try {
    const x = new URL(u);
    const h = x.hash || '';
    // Preserve SPA hash routes containing a path segment (e.g. #inbox/msgId, #/app/123, #!/route)
    // while stripping plain document fragment anchors (#section, #top) and video timestamp hashes (#wn-t=...).
    const isHashRoute = h.length > 1 && h.includes('/') && !/^#(?:wn-t|t)=/i.test(h);
    if (isHashRoute) {
      x.hash = h.replace(/\/+$/, '');
      return x.toString();
    }
    x.hash = '';
    return x.toString().replace(/\/$/, '');
  } catch (_) {
    return u || '';
  }
}

export function isRestrictedUrl(url) {
  if (!url) return true;
  if (/^(chrome|edge|extension|about|chrome-extension|ms-browser-extension|devtools|view-source|chrome-search|edge-search|read):/i.test(url)) {
    return true;
  }
  if (/^https?:\/\/(chromewebstore\.google\.com|chrome\.google\.com\/webstore|microsoftedge\.microsoft\.com\/addons|addons\.mozilla\.org|ntp\.msn\.com)/i.test(url)) {
    return true;
  }
  if (/\.pdf($|[?#])/i.test(url)) return true;
  return !/^(https?|file):/i.test(url);
}

export function formatVideoTimestamp(seconds) {
  const s = Math.max(0, Math.floor(Number(seconds) || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`;
}

export function buildVideoTimestampUrl(pageUrl, seconds) {
  const sec = Math.max(0, Math.floor(Number(seconds) || 0));
  try {
    const u = new URL(pageUrl);
    const host = u.hostname.toLowerCase();
    if (host.includes('youtube.com') || host.includes('youtu.be')) {
      u.searchParams.set('t', `${sec}s`);
      return u.toString();
    }
    if (host.includes('bilibili.com')) {
      u.searchParams.set('t', String(sec));
      return u.toString();
    }
    u.hash = `wn-t=${sec}`;
    return u.toString();
  } catch (_) {
    return pageUrl || '';
  }
}

export function stripVideoTimeParam(rawUrl, baseUrl) {
  try {
    const u = baseUrl ? new URL(rawUrl, baseUrl) : new URL(rawUrl);
    u.searchParams.delete('t');
    u.searchParams.delete('start');
    if (/^#?(?:wn-t|t)=/i.test(u.hash || '')) u.hash = '';
    else u.hash = '';
    return u.toString().replace(/\/$/, '');
  } catch (_) {
    return normUrl(rawUrl || '');
  }
}

export function getBrowserShortcutsUrl(userAgent = '') {
  return /\bEdg\//i.test(String(userAgent || ''))
    ? 'edge://extensions/shortcuts'
    : 'chrome://extensions/shortcuts';
}
