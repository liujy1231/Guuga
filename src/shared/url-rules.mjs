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
  if (/^(chrome|edge|extension|about|chrome-extension|ms-browser-extension|edge-extension|devtools|view-source|chrome-search|edge-search|read):/i.test(url)) {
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

export function isRestrictedPdfDocumentMeta({
  contentType = '',
  bodyChildCount = 0,
  firstChildTag = '',
  firstChildType = '',
} = {}) {
  const ct = String(contentType || '').split(';')[0].trim().toLowerCase();
  if (ct === 'application/pdf') return true;
  const tag = String(firstChildTag || '').toUpperCase();
  const embedType = String(firstChildType || '').split(';')[0].trim().toLowerCase();
  return Number(bodyChildCount) === 1 && tag === 'EMBED' && embedType === 'application/pdf';
}

export function analyzeBoundCommands(commands, expectedOrder = ['new-focus-note', 'clip-to-note', 'video-screenshot']) {
  const list = Array.isArray(commands) ? commands : [];
  const byName = new Map();
  for (const c of list) {
    if (c?.name) byName.set(c.name, c);
  }
  const names = (Array.isArray(expectedOrder) && expectedOrder.length)
    ? expectedOrder.filter((name) => byName.has(name))
    : Array.from(byName.keys());

  const sigCounts = new Map();
  const sigDisplay = new Map();
  const rawEntries = names.map((name) => {
    const c = byName.get(name);
    const shortcut = String(c?.shortcut || '').trim();
    const sig = shortcut ? shortcut.toLowerCase().replace(/\s+/g, '') : '';
    if (sig) {
      sigCounts.set(sig, (sigCounts.get(sig) || 0) + 1);
      if (!sigDisplay.has(sig)) sigDisplay.set(sig, shortcut);
    }
    return {
      name,
      description: String(c?.description || ''),
      shortcut,
      sig,
    };
  });

  const duplicateShortcuts = [];
  for (const [sig, count] of sigCounts.entries()) {
    if (count > 1) duplicateShortcuts.push(sigDisplay.get(sig));
  }
  const entries = rawEntries.map(({ sig, ...rest }) => ({
    ...rest,
    isUnbound: !rest.shortcut,
    isDuplicate: !!(sig && sigCounts.get(sig) > 1),
  }));
  const unboundNames = entries.filter((e) => e.isUnbound).map((e) => e.name);
  return {
    entries,
    unboundNames,
    duplicateShortcuts,
    hasIssues: unboundNames.length > 0 || duplicateShortcuts.length > 0,
  };
}
