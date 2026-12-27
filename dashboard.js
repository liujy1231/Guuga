// dashboard.js - Guuga v1.0.0 (Obsidian Vault Sync + Shortcut Manager + i18n)
let notes = [];
let globalNotes = [];
let highlights = [];
let drawings = [];
let rules = { hiddenUrls: [] };
let toolbarState = { x: null, y: 20, min: true, vert: false, hidden: false };
let vaultDirHandle = null;

const {
  getBrowserShortcutsUrl: resolveShortcutsUrl,
  analyzeBoundCommands,
  normalizeMarkdownMathForObsidian,
  isAssetUri,
  rewriteAssetUrisForCopy,
  collectReferencedAssetIds,
  normalizeLanguagePref,
  resolveLocale,
  t,
} = globalThis.WNCore;

function getBrowserLang() {
  return chrome.i18n?.getUILanguage?.() || (typeof navigator !== 'undefined' ? navigator.language : '') || '';
}

let uiLanguagePref = 'auto';
let currentLocale = resolveLocale('auto', getBrowserLang());
let lastObLog = { key: 'dash.obLogHint', vars: null, isHtml: true, ts: null };
let resetFabTimer = null;

function syncLocaleGlobals() {
  globalThis.__WN_LOCALE = currentLocale;
  globalThis.__WN_T = (key, vars) => t(currentLocale, key, vars);
}
syncLocaleGlobals();

function renderObLog() {
  const logEl = document.getElementById('ob-log');
  if (!logEl) return;
  const vars = lastObLog.ts
    ? { ...(lastObLog.vars || {}), time: new Date(lastObLog.ts).toLocaleTimeString(currentLocale) }
    : (lastObLog.vars || undefined);
  const msg = t(currentLocale, lastObLog.key, vars);
  if (lastObLog.isHtml) logEl.innerHTML = msg;
  else logEl.textContent = msg;
}

function setObLog(key, vars = null, isHtml = false, ts = null) {
  lastObLog = { key, vars, isHtml, ts };
  renderObLog();
}

function applyDashboardI18n(nextLocale) {
  if (nextLocale) currentLocale = nextLocale;
  syncLocaleGlobals();
  document.documentElement?.setAttribute?.('lang', currentLocale);
  document.title = t(currentLocale, 'dash.title');

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(currentLocale, el.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    el.innerHTML = t(currentLocale, el.dataset.i18nHtml);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    el.placeholder = t(currentLocale, el.dataset.i18nPlaceholder);
  });
  document.querySelectorAll('[data-i18n-title]').forEach((el) => {
    el.title = t(currentLocale, el.dataset.i18nTitle);
  });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    el.setAttribute?.('aria-label', t(currentLocale, el.dataset.i18nAria));
  });

  const langSelect = document.getElementById('ui-language-select');
  if (langSelect) langSelect.value = uiLanguagePref;
  const langToggleLabel = document.getElementById('lang-toggle-label');
  if (langToggleLabel) {
    langToggleLabel.textContent = t(currentLocale, currentLocale === 'en' ? 'dash.langShortEn' : 'dash.langShortZh');
  }
  const resetBtn = document.getElementById('reset-fab-pos');
  if (resetBtn) {
    resetBtn.textContent = t(currentLocale, resetFabTimer ? 'dash.resetFabDone' : 'dash.resetFabBtn');
  }

  updateObsidianUI();
  renderObLog();
  loadChromeCommandsStatus();
  renderAll();
  if (currentModalNoteId !== null) {
    const activeNote = findNoteById(currentModalNoteId);
    if (activeNote) {
      if (isModalEditing) {
        const isGlobal = activeNote.scope === 'global' || activeNote.url === 'global://';
        const scopeIcon = document.getElementById('note-modal-scope-icon');
        if (scopeIcon) scopeIcon.title = t(currentLocale, isGlobal ? 'dash.modalScopeGlobal' : 'dash.modalScopePage');
        const openUrlBtn = document.getElementById('note-modal-open-url');
        const safeModalUrl = !isGlobal ? safeHttpUrl(activeNote.url) : null;
        if (openUrlBtn && safeModalUrl) openUrlBtn.title = t(currentLocale, 'dash.modalOpenUrlWithHref', { url: safeModalUrl });
        const editBtn = document.getElementById('note-modal-edit-btn');
        if (editBtn) editBtn.textContent = t(currentLocale, 'dash.modalSave');
      } else {
        openNoteModal(activeNote, false);
      }
    }
  }
}

async function setLanguagePreference(nextPref) {
  uiLanguagePref = normalizeLanguagePref(nextPref);
  currentLocale = resolveLocale(uiLanguagePref, getBrowserLang());
  applyDashboardI18n(currentLocale);
  await chrome.storage.local.set({ uiLanguage: uiLanguagePref });
}
const {
  sanitizeFileName, allocateUniqueFileBaseName, isStaleVaultHandleError, buildNoteMarkdownDocument,
  writeNoteToObsidianDir, saveVaultHandle, loadVaultHandle, queryVaultPermission, ensureVaultPermission,
  getAllSyncMeta, deleteSyncMeta, runObsidianSync, syncDirtyNotesToObsidian, resolveConflictAction,
  resolveMissingFileAction, mergePulledNotesInStorage, renderObsidianIssuesPanel,
  downloadSingleNotePortable, exportBackupArchive, importBackupFile, hydrateDashboardAssets,
} = globalThis.WNDashboardExport;
const DASH_IMG_PLACEHOLDER = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

function getBrowserShortcutsUrl() {
  return resolveShortcutsUrl(navigator.userAgent || '');
}
let autoSyncEnabled = false;
let obSyncScope = 'global';
let obSyncBusy = false;
let obSyncDebounceTimer = null;
let obPollTimer = null;
let pendingObIssues = [];
let toastTimer = null;

function showDashToast(msg) {
  const el = document.getElementById('dash-toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('visible'), 2200);
}

// ── Markdown Preview Helper ─────────────────────────────────────────────────
function escapeHtml(s) {
  return (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function safeHttpUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  try {
    const u = new URL(rawUrl.trim());
    return (u.protocol === 'http:' || u.protocol === 'https:') ? u.toString() : null;
  } catch (_) {
    return null;
  }
}

function mdToPlain(md) {
  const codePh = t(currentLocale, 'dash.codePlaceholder');
  const imgPh = t(currentLocale, 'dash.imagePlaceholder');
  return (md || '')
    .replace(/```[\s\S]*?```/g, codePh)
    .replace(/!\[[^\]]*\]\([^)]+\)/g, imgPh)
    .replace(/%%[\s\S]*?%%/g, '')
    .replace(/^\s*\|?(?:\s*:?-{2,}:?\s*\|)+\s*:?-{2,}:?\s*\|?\s*$/gm, '')
    .replace(/^\s*\|\s*|\s*\|\s*$/gm, '')
    .replace(/\\\|/g, '|')
    .replace(/\s*\|\s*/g, ' · ')
    .replace(/<\/?small>/gi, '')
    .replace(/(\*\*|~~|==|`|\*|\$)/g, '')
    .replace(/^\s{0,3}(?:#{1,6}\s+|>\s+|[-*+]\s+)/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

const notePlainCache = new WeakMap();
function getNotePlainText(note) {
  const raw = note?.content || '';
  if (note && typeof note === 'object') {
    const cached = notePlainCache.get(note);
    if (cached && cached.raw === raw && cached.locale === currentLocale) return cached.plain;
    const plain = mdToPlain(raw);
    notePlainCache.set(note, { raw, locale: currentLocale, plain });
    return plain;
  }
  return mdToPlain(raw);
}

function renderCardPreview(md) {
  const emptyHtml = `<i>${escapeHtml(t(currentLocale, 'dash.emptyNote'))}</i>`;
  if (!md || !md.trim()) return emptyHtml;
  const imgs = [];
  const text = md.replace(/!\[[^\]]*\]\((wn-asset:\/\/[^)\s]+|data:image\/[^)\s]+|https?:\/\/[^)\s]+)\)/g, (_, src) => {
    imgs.push(src);
    return '';
  });
  const plain = escapeHtml(mdToPlain(text)).slice(0, 220).replace(/\n/g, '<br>');
  let imgHtml = '';
  if (imgs.length) {
    const first = imgs[0];
    imgHtml = isAssetUri(first)
      ? `<img data-wn-asset="${escapeHtml(first)}" src="${DASH_IMG_PLACEHOLDER}" alt="note image" loading="lazy" decoding="async">`
      : `<img src="${escapeHtml(first)}" alt="note image" loading="lazy" decoding="async">`;
  }
  return `${imgHtml}<div class="body-text">${plain || (imgs.length ? '' : emptyHtml)}</div>`;
}

// VaultDB v2, Obsidian 3-way sync, issue panel, and ZIP export live in assets/wn-dashboard-export.js.

function setObSyncControlsBusy(busy) {
  obSyncBusy = !!busy;
  const syncBtn = document.getElementById('ob-sync-now');
  if (syncBtn) syncBtn.disabled = obSyncBusy || !vaultDirHandle;
}

const getScopedAutoSyncNotes = () => (obSyncScope === 'all' ? [...globalNotes, ...notes] : [...globalNotes]);
const isNoteCurrentlyEditing = (noteId) => isModalEditing && currentModalNoteId !== null && String(currentModalNoteId) === String(noteId);

async function applyObsidianPullUpdates(pulledItems) {
  const res = await mergePulledNotesInStorage(chrome.storage.local, pulledItems, isNoteCurrentlyEditing, { notes, globalNotes });
  if (res.globalChanged) globalNotes = res.globalNotes;
  if (res.pageChanged) notes = res.notes;
  if (!res.changed) return;
  renderNotes();
  if (currentModalNoteId !== null && !isModalEditing) {
    const refreshed = findNoteById(currentModalNoteId);
    if (refreshed) openNoteModal(refreshed, false);
  }
}

async function refreshObIssuesFromDb() {
  const rows = await getAllSyncMeta();
  const byId = new Map([...globalNotes, ...notes].map((n) => [String(n.id), n]));
  pendingObIssues = (rows || [])
    .filter((r) => r && (r.status === 'conflict' || r.status === 'disk-missing') && byId.has(String(r.noteId)))
    .map((r) => ({ ...r, title: byId.get(String(r.noteId)).title || t(currentLocale, 'dash.untitled') }));
  renderObIssues();
}

function renderObIssues() {
  renderObsidianIssuesPanel({
    card: document.getElementById('ob-issues-card'),
    list: document.getElementById('ob-issues-list'),
    issues: pendingObIssues,
    translate: (k, v) => t(currentLocale, k, v),
    onResolve: async (issue, choice) => {
      if (!vaultDirHandle) return;
      const ctx = { notes: [...globalNotes, ...notes], applyPullUpdatesFn: applyObsidianPullUpdates, onBusyChange: setObSyncControlsBusy };
      if (issue.status === 'conflict') await resolveConflictAction(vaultDirHandle, issue.noteId, choice, ctx);
      else {
        await resolveMissingFileAction(vaultDirHandle, issue.noteId, choice, ctx);
        if (choice === 'delete-in-guuga') await deleteNote(issue.noteId);
      }
      await refreshObIssuesFromDb();
    },
  });
}

function updateObLogFromSummary(key, s) {
  setObLog(key, { pushed: s.pushed || 0, pulled: s.pulled || 0, skipped: s.skipped || 0, conflicts: s.conflicts || 0, missing: s.missing || 0 }, false, Date.now());
  const logEl = document.getElementById('ob-log');
  if (logEl && s.deferredEditing) logEl.textContent += t(currentLocale, 'dash.obLogDeferredEditing', { count: s.deferredEditing });
  if (logEl && s.warnings) logEl.textContent += t(currentLocale, 'dash.obLogExternalImgWarn', { count: s.warnings });
}

function scheduleGlobalObsidianSync(delayMs = 800) {
  if (obSyncDebounceTimer) clearTimeout(obSyncDebounceTimer);
  obSyncDebounceTimer = setTimeout(() => { obSyncDebounceTimer = null; syncGlobalNotesToObsidian(false); }, delayMs);
}

async function syncGlobalNotesToObsidian(interactive = false) {
  const scoped = vaultDirHandle ? getScopedAutoSyncNotes() : [];
  if (!scoped.length) return;
  try {
    if (!(await ensureVaultPermission(vaultDirHandle, interactive))) { updateObsidianUI(); return; }
    const summary = await syncDirtyNotesToObsidian(vaultDirHandle, scoped, { onBusyChange: setObSyncControlsBusy });
    if (summary.pushed || summary.conflicts || summary.rebased) updateObLogFromSummary('dash.obLogAutoSynced', summary);
    await refreshObIssuesFromDb();
  } catch (err) {
    console.error('[WebNote] Global Obsidian sync error:', err);
    if (isStaleVaultHandleError(err)) setObLog('dash.obLogExportStaleHandle', { msg: err.message });
  }
}

async function syncAllNotesToObsidian(interactive = true) {
  if (!vaultDirHandle) { setObLog('dash.obLogPickFirst'); return; }
  if (!(await ensureVaultPermission(vaultDirHandle, interactive))) { if (interactive) setObLog('dash.obLogNoPerm'); updateObsidianUI(); return; }
  if (obSyncDebounceTimer) { clearTimeout(obSyncDebounceTimer); obSyncDebounceTimer = null; }
  try {
    const summary = await runObsidianSync(vaultDirHandle, { notes: [...globalNotes, ...notes], isNoteEditingFn: isNoteCurrentlyEditing, applyPullUpdatesFn: applyObsidianPullUpdates, onBusyChange: setObSyncControlsBusy });
    updateObLogFromSummary('dash.obLogExported', summary);
    await refreshObIssuesFromDb();
  } catch (err) {
    console.error('[WebNote] Obsidian sync error:', err);
    setObLog(isStaleVaultHandleError(err) ? 'dash.obLogExportStaleHandle' : 'dash.obLogExportFail', { msg: err.message });
  }
}

async function runSilentObScanIfGranted() {
  if (!vaultDirHandle || obSyncBusy) return;
  const perm = await queryVaultPermission(vaultDirHandle);
  document.getElementById('ob-reauth-btn')?.classList.toggle('hidden', perm !== 'prompt');
  if (perm === 'granted') await syncAllNotesToObsidian(false);
}

function updateObPollTimer() {
  if (obPollTimer) { if (typeof clearInterval === 'function') clearInterval(obPollTimer); obPollTimer = null; }
  if (!autoSyncEnabled || !vaultDirHandle || typeof setInterval !== 'function' || (typeof document !== 'undefined' && document.visibilityState === 'hidden')) return;
  obPollTimer = setInterval(() => { runSilentObScanIfGranted(); }, 20000);
}

// ── Load & Render ───────────────────────────────────────────────────────────
function syncToolbarSwitchUI() {
  const fabEl = document.getElementById('show-global-fab');
  if (fabEl) fabEl.checked = !(toolbarState && toolbarState.hidden);
}

async function loadData() {
  const data = await chrome.storage.local.get(['notes', 'global_notes', 'highlights', 'drawings', 'rules', 'toolbarState', 'obAutoSync', 'obSyncScope', 'uiLanguage']);
  notes = data.notes || [];
  globalNotes = data.global_notes || [];
  highlights = data.highlights || [];
  drawings = data.drawings || [];
  rules = data.rules || { hiddenUrls: [] };
  toolbarState = { x: null, y: 20, min: true, vert: false, hidden: false, ...((data.toolbarState && typeof data.toolbarState === 'object') ? data.toolbarState : {}) };
  autoSyncEnabled = !!data.obAutoSync;
  obSyncScope = data.obSyncScope === 'all' ? 'all' : 'global';
  uiLanguagePref = normalizeLanguagePref(data.uiLanguage);
  currentLocale = resolveLocale(uiLanguagePref, getBrowserLang());
  document.getElementById('ob-auto-sync').checked = autoSyncEnabled;
  const scopeEl = document.getElementById('ob-sync-scope');
  if (scopeEl) scopeEl.value = obSyncScope;
  syncToolbarSwitchUI();

  if (globalThis.WNAssetDB) {
    try {
      const nRes = await globalThis.WNAssetDB.migrateNotesList(notes);
      const gRes = await globalThis.WNAssetDB.migrateNotesList(globalNotes);
      const patch = {};
      if (nRes.changed) { notes = nRes.notes; patch.notes = notes; }
      if (gRes.changed) { globalNotes = gRes.notes; patch.global_notes = globalNotes; }
      if (Object.keys(patch).length) await chrome.storage.local.set(patch);
    } catch (_) {}
  }

  vaultDirHandle = await loadVaultHandle();
  applyDashboardI18n(currentLocale);
  await refreshObIssuesFromDb();
  updateObPollTimer();
  if (vaultDirHandle) {
    const perm = await queryVaultPermission(vaultDirHandle);
    const reauthBtn = document.getElementById('ob-reauth-btn');
    if (reauthBtn) reauthBtn.classList.toggle('hidden', perm !== 'prompt');
    if (perm === 'prompt') setObLog('dash.obLogNeedReauth');
  }
}

function updateObsidianUI() {
  const nameEl = document.getElementById('ob-folder-name');
  const syncBtn = document.getElementById('ob-sync-now');
  const reauthBtn = document.getElementById('ob-reauth-btn');
  if (vaultDirHandle) {
    nameEl.textContent = t(currentLocale, 'dash.obFolderBound', { name: vaultDirHandle.name });
    syncBtn.disabled = obSyncBusy;
    queryVaultPermission(vaultDirHandle).then((perm) => {
      if (reauthBtn) reauthBtn.classList.toggle('hidden', perm !== 'prompt');
    }).catch(() => {});
  } else {
    nameEl.textContent = t(currentLocale, 'dash.obFolderNone');
    syncBtn.disabled = true;
    if (reauthBtn) reauthBtn.classList.add('hidden');
  }
  renderObIssues();
}

async function loadChromeCommandsStatus() {
  const statusEl = document.getElementById('chrome-cmd-status');
  const CMD_LABELS = { 'new-focus-note': t(currentLocale, 'dash.cmdNewFocusNote'), 'clip-to-note': t(currentLocale, 'dash.cmdClipToNote'), 'video-screenshot': t(currentLocale, 'dash.cmdVideoScreenshot') };
  const unboundLabel = t(currentLocale, 'dash.cmdUnbound');
  try {
    const cmds = await chrome.commands.getAll();
    const { entries, unboundNames, duplicateShortcuts } = analyzeBoundCommands(cmds, ['new-focus-note', 'clip-to-note', 'video-screenshot']);
    const items = entries.map((c) => {
      const cls = c.isDuplicate ? ' is-conflict' : (c.isUnbound ? ' is-unbound' : '');
      return `<span class="cmd-chip${cls}"><span>${escapeHtml(CMD_LABELS[c.name] || c.description || c.name)}</span><span class="cmd-key">${escapeHtml(c.shortcut || unboundLabel)}</span></span>`;
    });
    const warns = [
      duplicateShortcuts.length ? `<div class="cmd-warn">${escapeHtml(t(currentLocale, 'dash.chromeCmdDuplicateWarn', { keys: duplicateShortcuts.join(', ') }))}</div>` : '',
      unboundNames.length ? `<div class="cmd-warn">${escapeHtml(t(currentLocale, 'dash.chromeCmdUnboundWarn'))}</div>` : '',
    ].join('');
    statusEl.innerHTML = items.length ? `<div class="cmd-list">${items.join('')}</div>${warns}` : escapeHtml(t(currentLocale, 'dash.chromeCmdEmpty'));
  } catch (_) {
    statusEl.textContent = t(currentLocale, 'dash.chromeCmdFallback', { url: getBrowserShortcutsUrl() });
  }
}

function renderAll() {
  renderNotes();
  renderRules();
}

// ── Tab Switching ───────────────────────────────────────────────────────────
function activateTab(tabId) {
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tabId));
  document.querySelectorAll('.tab-content').forEach(t => t.classList.toggle('active', t.id === tabId));
  const searchBox = document.querySelector('.topbar-search');
  if (searchBox) searchBox.style.visibility = (tabId === 'all-notes') ? 'visible' : 'hidden';
}

document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.onclick = () => activateTab(btn.dataset.tab);
});

function syncTabFromHash() {
  if (location.hash === '#obsidian') {
    activateTab('obsidian');
  } else if (location.hash === '#url-rules') {
    activateTab('url-rules');
  } else if (location.hash === '#settings') {
    activateTab('settings');
  }
}
syncTabFromHash();
window.addEventListener('hashchange', syncTabFromHash);

document.getElementById('lang-toggle-btn')?.addEventListener('click', () => {
  setLanguagePreference(currentLocale === 'en' ? 'zh-CN' : 'en');
});
document.getElementById('ui-language-select')?.addEventListener('change', (e) => {
  setLanguagePreference(e.target.value);
});

document.getElementById('replay-onboarding-tour')?.addEventListener('click', async () => {
  try {
    const res = await chrome.runtime.sendMessage({ action: 'START_TOUR_IN_WEB_TAB' });
    if (res?.launched) {
      showDashToast(t(currentLocale, 'dash.tourLaunched'));
    } else {
      showDashToast(t(currentLocale, 'dash.tourQueued'));
    }
  } catch (_) {
    showDashToast(t(currentLocale, 'dash.tourQueued'));
  }
});

// ── Notes Grid ──────────────────────────────────────────────────────────────
function getUrlHostAndDisplay(rawUrl) {
  if (!rawUrl || !/^https?:\/\//i.test(rawUrl)) return { host: '', display: rawUrl || '' };
  try {
    const u = new URL(rawUrl);
    const host = u.hostname.replace(/^www\./i, '');
    const path = (u.pathname === '/' && !u.search) ? '' : `${u.pathname.replace(/\/$/, '')}${u.search}`;
    return { host, display: `${host}${path}` };
  } catch (_) {
    const cleaned = rawUrl.replace(/^https?:\/\//i, '').replace(/\/$/, '');
    return { host: cleaned.split('/')[0].replace(/^www\./i, ''), display: cleaned };
  }
}

function renderNotes() {
  const grid = document.getElementById('notes-grid');
  const countEl = document.getElementById('notes-count');
  const searchInp = document.getElementById('search-notes');
  const clearBtn = document.getElementById('search-clear');
  const query = searchInp.value.trim().toLowerCase();
  if (clearBtn) clearBtn.classList.toggle('hidden', query.length === 0);

  grid.innerHTML = '';
  const allNotes = [...globalNotes, ...notes];
  const filtered = query
    ? allNotes.filter(n =>
        getNotePlainText(n).toLowerCase().includes(query) ||
        (n.title || '').toLowerCase().includes(query) ||
        (n.url || '').toLowerCase().includes(query)
      )
    : allNotes;

  if (countEl) {
    if (!allNotes.length) {
      countEl.textContent = '';
    } else if (query) {
      countEl.textContent = t(currentLocale, 'dash.countFiltered', { filtered: filtered.length, total: allNotes.length });
    } else {
      countEl.textContent = t(currentLocale, allNotes.length === 1 ? 'dash.countAllOne' : 'dash.countAll', { count: allNotes.length });
    }
  }

  if (filtered.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    if (query) {
      empty.innerHTML = `
        <div class="empty-state-title">${escapeHtml(t(currentLocale, 'dash.emptySearchTitle'))}</div>
        <div class="empty-state-desc">${escapeHtml(t(currentLocale, 'dash.emptySearchDesc'))}</div>
        <button type="button" class="pill-btn pill-neutral" id="empty-clear-search">${escapeHtml(t(currentLocale, 'dash.emptySearchClear'))}</button>
      `;
      empty.querySelector('#empty-clear-search').onclick = () => {
        searchInp.value = '';
        renderNotes();
        searchInp.focus();
      };
    } else {
      empty.innerHTML = `
        <div class="empty-state-title">${escapeHtml(t(currentLocale, 'dash.emptyTitle'))}</div>
        <div class="empty-state-desc">${escapeHtml(t(currentLocale, 'dash.emptyDesc'))}</div>
      `;
    }
    grid.appendChild(empty);
    return;
  }

  const globalBadgeLabel = escapeHtml(t(currentLocale, 'dash.globalBadge'));
  const openUrlTitle = escapeHtml(t(currentLocale, 'dash.openUrlTitle'));
  const exportMdTitle = escapeHtml(t(currentLocale, 'dash.exportMdTitle'));
  const deleteTitle = escapeHtml(t(currentLocale, 'dash.deleteTitle'));
  const deleteAria = escapeHtml(t(currentLocale, 'dash.deleteAria'));

  filtered.forEach(note => {
    const card = document.createElement('div');
    card.className = 'note-card';
    const isGlobal = note.scope === 'global' || note.url === 'global://';
    const rawTitle = note.title || t(currentLocale, isGlobal ? 'dash.globalNoteTitle' : 'dash.untitled');
    let metaHtml = '';

    if (isGlobal) {
      metaHtml = `
        <div class="meta-row">
          <span class="meta-title">${escapeHtml(rawTitle)}</span>
          <span class="global-pill"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>${globalBadgeLabel}</span>
        </div>
      `;
    } else if (note.url && /^https?:\/\//i.test(note.url)) {
      const { host, display } = getUrlHostAndDisplay(note.url);
      const normTitle = rawTitle.trim().toLowerCase().replace(/^www\./i, '');
      const titleIsSameAsHost = normTitle === host.toLowerCase();
      if (titleIsSameAsHost) {
        const hasSubPath = display.length > host.length;
        metaHtml = `
          <div class="meta-row">
            <a class="meta-title-link" href="${escapeHtml(note.url)}" target="_blank" rel="noopener noreferrer" title="${openUrlTitle}">${escapeHtml(rawTitle)}</a>
          </div>
          ${hasSubPath ? `<a class="meta-link" href="${escapeHtml(note.url)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(note.url)}">${escapeHtml(display)}</a>` : ''}
        `;
      } else {
        const safeUrl = safeHttpUrl(note.url);
        const linkHtml = safeUrl
          ? `<a class="meta-link" href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer" title="${openUrlTitle}">${escapeHtml(display)}</a>`
          : `<span class="meta-link">${escapeHtml(display)}</span>`;
        metaHtml = `
          <div class="meta-row"><span class="meta-title">${escapeHtml(rawTitle)}</span></div>
          ${linkHtml}
        `;
      }
    } else {
      metaHtml = `<div class="meta-row"><span class="meta-title">${escapeHtml(rawTitle)}</span></div>`;
    }

    const tagsHtml = (note.tags && note.tags.length)
      ? `<div class="card-tags">${note.tags.map(tg => `<span class="card-tag">#${escapeHtml(tg)}</span>`).join('')}</div>`
      : '';
    card.innerHTML = `
      <div class="meta">${metaHtml}</div>
      <div class="body">${renderCardPreview(note.content)}</div>
      ${tagsHtml}
      <div class="footer">
        <button type="button" class="icon-action-btn export-md-btn" title="${exportMdTitle}" aria-label="${exportMdTitle}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
        </button>
        <button type="button" class="icon-action-btn is-danger delete-btn" data-id="${escapeHtml(String(note.id))}" title="${deleteTitle}" aria-label="${deleteAria}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
        </button>
      </div>
    `;
    card.addEventListener('click', (e) => {
      if (e.target.closest('a, .export-md-btn, .delete-btn')) return;
      openNoteModal(note);
    });
    card.querySelector('.export-md-btn').onclick = (e) => {
      e.stopPropagation();
      downloadSingleMarkdown(note);
    };
    card.querySelector('.delete-btn').onclick = (e) => {
      e.stopPropagation();
      deleteNote(note.id);
    };
    grid.appendChild(card);
  });
  hydrateDashboardAssets(grid);
}

// ── Note Viewer / Editor Modal ──────────────────────────────────────────────
let currentModalNoteId = null;
let isModalEditing = false;

function findNoteById(id) {
  return globalNotes.find(n => String(n.id) === String(id)) || notes.find(n => String(n.id) === String(id)) || null;
}

const MODAL_GLOBAL_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>';
const MODAL_PAGE_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>';

function setModalEditMode(editing) {
  isModalEditing = !!editing;
  const viewEl = document.getElementById('note-modal-view');
  const editWrap = document.getElementById('note-modal-edit');
  const titleEl = document.getElementById('note-modal-title');
  const titleInp = document.getElementById('note-modal-title-inp');
  const editBtn = document.getElementById('note-modal-edit-btn');
  const cancelBtn = document.getElementById('note-modal-cancel-edit');
  if (!viewEl || !editWrap) return;

  viewEl.classList.toggle('hidden', isModalEditing);
  editWrap.classList.toggle('hidden', !isModalEditing);
  titleEl.classList.toggle('hidden', isModalEditing);
  titleInp.classList.toggle('hidden', !isModalEditing);
  if (cancelBtn) cancelBtn.classList.toggle('hidden', !isModalEditing);
  if (editBtn) {
    editBtn.textContent = t(currentLocale, isModalEditing ? 'dash.modalSave' : 'dash.modalEdit');
    editBtn.classList.toggle('pill-primary', isModalEditing);
  }
}

function openNoteModal(note, keepEditState = false) {
  const modal = document.getElementById('note-viewer-modal');
  if (!modal || !note) return;
  currentModalNoteId = note.id;

  const isGlobal = note.scope === 'global' || note.url === 'global://';
  const titleEl = document.getElementById('note-modal-title');
  const titleInp = document.getElementById('note-modal-title-inp');
  const scopeIcon = document.getElementById('note-modal-scope-icon');
  const metaEl = document.getElementById('note-modal-meta');
  const viewEl = document.getElementById('note-modal-view');
  const textarea = document.getElementById('note-modal-textarea');
  const openUrlBtn = document.getElementById('note-modal-open-url');

  const rawTitle = note.title || t(currentLocale, isGlobal ? 'dash.globalNoteTitle' : 'dash.untitled');
  titleEl.textContent = rawTitle;
  titleInp.value = rawTitle;
  if (scopeIcon) {
    scopeIcon.innerHTML = isGlobal ? MODAL_GLOBAL_SVG : MODAL_PAGE_SVG;
    scopeIcon.title = t(currentLocale, isGlobal ? 'dash.modalScopeGlobal' : 'dash.modalScopePage');
  }

  const safeModalUrl = !isGlobal ? safeHttpUrl(note.url) : null;
  if (openUrlBtn) {
    if (safeModalUrl) {
      openUrlBtn.href = safeModalUrl;
      openUrlBtn.title = t(currentLocale, 'dash.modalOpenUrlWithHref', { url: safeModalUrl });
      openUrlBtn.classList.remove('hidden');
    } else {
      openUrlBtn.classList.add('hidden');
    }
  }

  const tagsHtml = (note.tags && note.tags.length)
    ? `<span class="note-modal-tags">${note.tags.map(tg => `<span class="card-tag">#${escapeHtml(tg)}</span>`).join('')}</span>`
    : '';
  if (metaEl) {
    metaEl.innerHTML = tagsHtml;
    metaEl.classList.toggle('hidden', !tagsHtml);
  }

  textarea.value = note.content || '';
  viewEl.innerHTML = window.WNRender
    ? window.WNRender.renderMarkdownToRichHtml(note.content || '')
    : `<pre>${escapeHtml(note.content || '')}</pre>`;
  hydrateDashboardAssets(viewEl);

  if (!keepEditState) setModalEditMode(false);
  modal.classList.remove('hidden');
}

function closeNoteModal() {
  const modal = document.getElementById('note-viewer-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  currentModalNoteId = null;
  setModalEditMode(false);
}

async function saveModalEdits() {
  const note = findNoteById(currentModalNoteId);
  if (!note) return;
  const titleInp = document.getElementById('note-modal-title-inp');
  const textarea = document.getElementById('note-modal-textarea');
  const isGlobal = note.scope === 'global' || note.url === 'global://';
  const nextTitle = (titleInp.value || '').trim() || t(currentLocale, isGlobal ? 'dash.globalNoteTitle' : 'dash.untitled');
  const nextContent = (textarea.value || '').replace(/\r\n/g, '\n');
  const targetId = String(note.id);
  const key = isGlobal ? 'global_notes' : 'notes';
  const latestData = await chrome.storage.local.get(key);
  const latestList = Array.isArray(latestData[key]) ? latestData[key] : (isGlobal ? globalNotes : notes);
  const updatedList = latestList.map((n) =>
    String(n.id) === targetId ? { ...n, title: nextTitle, content: nextContent } : n
  );
  if (isGlobal) globalNotes = updatedList;
  else notes = updatedList;
  await chrome.storage.local.set({ [key]: updatedList });
  const refreshed = findNoteById(targetId) || { ...note, title: nextTitle, content: nextContent };
  renderNotes();
  openNoteModal(refreshed, false);
  showDashToast(t(currentLocale, 'dash.savedNote'));
}

document.getElementById('note-modal-close')?.addEventListener('click', closeNoteModal);
document.getElementById('note-viewer-modal')?.addEventListener('click', (e) => {
  if (e.target && e.target.id === 'note-viewer-modal') closeNoteModal();
});
document.getElementById('note-modal-edit-btn')?.addEventListener('click', () => {
  if (!isModalEditing) {
    setModalEditMode(true);
    document.getElementById('note-modal-textarea')?.focus();
  } else {
    saveModalEdits();
  }
});
document.getElementById('note-modal-cancel-edit')?.addEventListener('click', () => {
  const note = findNoteById(currentModalNoteId);
  if (note) openNoteModal(note, false);
  else setModalEditMode(false);
});
document.getElementById('note-modal-copy-md')?.addEventListener('click', async () => {
  const note = findNoteById(currentModalNoteId);
  if (!note) return;
  try {
    await navigator.clipboard.writeText(rewriteAssetUrisForCopy(note.content || ''));
    showDashToast(t(currentLocale, 'dash.copiedMd'));
  } catch (_) {
    showDashToast(t(currentLocale, 'dash.copyFail'));
  }
});
document.getElementById('note-modal-export-md')?.addEventListener('click', () => {
  const note = findNoteById(currentModalNoteId);
  if (note) downloadSingleMarkdown(note);
});
document.addEventListener('keydown', (e) => {
  const modal = document.getElementById('note-viewer-modal');
  if (!modal || modal.classList.contains('hidden')) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    if (isModalEditing) {
      const note = findNoteById(currentModalNoteId);
      if (note) openNoteModal(note, false);
      else setModalEditMode(false);
    } else {
      closeNoteModal();
    }
  } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && isModalEditing) {
    e.preventDefault();
    saveModalEdits();
  }
});

async function downloadSingleMarkdown(note) {
  try {
    const res = await downloadSingleNotePortable(note);
    if (res?.format === 'zip') {
      showDashToast(t(currentLocale, res.assetCount === 1 ? 'dash.exportedZipOne' : 'dash.exportedZip', { count: res.assetCount }));
    }
  } catch (_) {
    showDashToast(t(currentLocale, 'dash.exportFail'));
  }
}

let searchDebounceTimer = null;
document.getElementById('search-notes').oninput = () => {
  clearTimeout(searchDebounceTimer);
  searchDebounceTimer = setTimeout(renderNotes, 180);
};
document.getElementById('search-clear').onclick = () => {
  clearTimeout(searchDebounceTimer);
  const inp = document.getElementById('search-notes');
  inp.value = '';
  renderNotes();
  inp.focus();
};

async function deleteNote(id) {
  const targetId = String(id);
  const latest = await chrome.storage.local.get(['notes', 'global_notes']);
  notes = (latest.notes || notes).filter(n => String(n.id) !== targetId);
  globalNotes = (latest.global_notes || globalNotes).filter(n => String(n.id) !== targetId);
  await chrome.storage.local.set({ notes, global_notes: globalNotes });
  deleteSyncMeta(targetId).catch(() => {});
  if (globalThis.WNAssetDB) {
    const refs = collectReferencedAssetIds([...notes, ...globalNotes]);
    globalThis.WNAssetDB.pruneUnused(refs).catch(() => {});
  }
  await refreshObIssuesFromDb();
  renderNotes();
}

// ── Obsidian Vault Controls ─────────────────────────────────────────────────
document.getElementById('ob-pick-dir').onclick = async () => {
  try {
    vaultDirHandle = await window.showDirectoryPicker({ mode: 'readwrite' });
    await saveVaultHandle(vaultDirHandle);
    updateObsidianUI();
    updateObPollTimer();
    await syncAllNotesToObsidian(true);
  } catch (err) {
    if (err.name !== 'AbortError') setObLog('dash.obLogPickFail', { msg: err.message });
  }
};

document.getElementById('ob-reauth-btn')?.addEventListener('click', async () => {
  if (!vaultDirHandle) return;
  const ok = await ensureVaultPermission(vaultDirHandle, true);
  updateObsidianUI();
  if (ok) await syncAllNotesToObsidian(true);
});

document.getElementById('ob-sync-now').onclick = () => syncAllNotesToObsidian(true);

document.getElementById('ob-auto-sync').onchange = async (e) => {
  autoSyncEnabled = e.target.checked;
  await chrome.storage.local.set({ obAutoSync: autoSyncEnabled });
  updateObPollTimer();
  if (autoSyncEnabled && vaultDirHandle) await syncAllNotesToObsidian(true);
};

document.getElementById('ob-sync-scope')?.addEventListener('change', async (e) => {
  obSyncScope = e.target.value === 'all' ? 'all' : 'global';
  await chrome.storage.local.set({ obSyncScope });
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local') return;
  let needRenderNotes = false;
  let needRenderRules = false;
  if (changes.obAutoSync) {
    autoSyncEnabled = !!changes.obAutoSync.newValue;
    const autoSyncEl = document.getElementById('ob-auto-sync');
    if (autoSyncEl) autoSyncEl.checked = autoSyncEnabled;
    updateObPollTimer();
  }
  if (changes.obSyncScope) {
    obSyncScope = changes.obSyncScope.newValue === 'all' ? 'all' : 'global';
    const scopeEl = document.getElementById('ob-sync-scope');
    if (scopeEl) scopeEl.value = obSyncScope;
  }
  if (changes.notes) {
    notes = changes.notes.newValue || [];
    needRenderNotes = true;
    if (autoSyncEnabled && vaultDirHandle && obSyncScope === 'all') scheduleGlobalObsidianSync();
  }
  if (changes.global_notes) {
    globalNotes = changes.global_notes.newValue || [];
    needRenderNotes = true;
    if (autoSyncEnabled && vaultDirHandle) scheduleGlobalObsidianSync();
  }
  if (changes.highlights) { highlights = changes.highlights.newValue || []; }
  if (changes.drawings) { drawings = changes.drawings.newValue || []; }
  if (changes.rules) { rules = changes.rules.newValue || { hiddenUrls: [] }; needRenderRules = true; }
  if (changes.toolbarState) {
    toolbarState = { x: null, y: 20, min: true, vert: false, hidden: false, ...((changes.toolbarState.newValue && typeof changes.toolbarState.newValue === 'object') ? changes.toolbarState.newValue : {}) };
    syncToolbarSwitchUI();
  }
  if (changes.uiLanguage) {
    uiLanguagePref = normalizeLanguagePref(changes.uiLanguage.newValue);
    const nextLocale = resolveLocale(uiLanguagePref, getBrowserLang());
    applyDashboardI18n(nextLocale);
  }
  if (needRenderNotes) {
    renderNotes();
    if (currentModalNoteId !== null && !isModalEditing) {
      const latest = findNoteById(currentModalNoteId);
      if (latest) openNoteModal(latest, false);
      else closeNoteModal();
    }
  }
  if (needRenderRules) renderRules();
});

// ── Toolbar Settings ────────────────────────────────────────────────────────
const showGlobalFabEl = document.getElementById('show-global-fab');
if (showGlobalFabEl) {
  showGlobalFabEl.onchange = async (e) => {
    const hidden = !e.target.checked;
    toolbarState = { x: null, y: 20, min: true, vert: false, ...toolbarState, hidden };
    await chrome.storage.local.set({ toolbarState });
  };
}

const resetFabPosBtn = document.getElementById('reset-fab-pos');
if (resetFabPosBtn) {
  resetFabPosBtn.onclick = async () => {
    toolbarState = { x: null, y: 20, min: true, vert: false, hidden: false };
    await chrome.storage.local.set({ toolbarState });
    syncToolbarSwitchUI();
    resetFabPosBtn.textContent = t(currentLocale, 'dash.resetFabDone');
    clearTimeout(resetFabTimer);
    resetFabTimer = setTimeout(() => {
      resetFabTimer = null;
      resetFabPosBtn.textContent = t(currentLocale, 'dash.resetFabBtn');
    }, 1500);
  };
}

// ── Shortcuts Settings ──────────────────────────────────────────────────────
document.getElementById('open-chrome-shortcuts').onclick = () => {
  chrome.tabs.create({ url: getBrowserShortcutsUrl() });
};

window.addEventListener('focus', loadChromeCommandsStatus);
window.addEventListener('focus', runSilentObScanIfGranted);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    loadChromeCommandsStatus();
    runSilentObScanIfGranted();
  }
  updateObPollTimer();
});

// ── Rules Render ────────────────────────────────────────────────────────────
function renderRules() {
  const list = document.getElementById('rules-list');
  list.innerHTML = '';
  if (!rules.hiddenUrls.length) {
    const empty = document.createElement('li');
    empty.className = 'rule-empty';
    empty.textContent = t(currentLocale, 'dash.rulesEmpty');
    list.appendChild(empty);
    return;
  }
  const removeTitle = escapeHtml(t(currentLocale, 'dash.rulesRemoveTitle'));
  const removeAria = escapeHtml(t(currentLocale, 'dash.rulesRemoveAria'));
  rules.hiddenUrls.forEach((rule, index) => {
    const item = document.createElement('li');
    item.className = 'rule-item';
    item.innerHTML = `
      <span>${escapeHtml(rule)}</span>
      <button type="button" class="icon-action-btn is-danger delete-btn" title="${removeTitle}" aria-label="${removeAria}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    `;
    item.querySelector('.delete-btn').onclick = async () => {
      rules.hiddenUrls.splice(index, 1);
      await chrome.storage.local.set({ rules });
      renderRules();
    };
    list.appendChild(item);
  });
}

async function addRuleFromInput() {
  const input = document.getElementById('new-rule');
  const val = input.value.trim();
  if (!val) return;
  rules.hiddenUrls.push(val);
  await chrome.storage.local.set({ rules });
  input.value = '';
  renderRules();
}

document.getElementById('add-rule').onclick = addRuleFromInput;
document.getElementById('new-rule').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    addRuleFromInput();
  }
});

// ── Export / Import Backup (ZIP with binary assets or JSON) ─────────────────
document.getElementById('export-btn').onclick = async () => {
  const payload = {
    version: chrome.runtime.getManifest().version,
    notes,
    global_notes: globalNotes,
    highlights,
    drawings,
    rules,
    toolbarState,
  };
  try {
    const res = await exportBackupArchive(payload);
    showDashToast(res?.format === 'zip'
      ? t(currentLocale, res.assetCount === 1 ? 'dash.backupExportedZipOne' : 'dash.backupExportedZip', { count: res.assetCount })
      : t(currentLocale, 'dash.backupExportedJson'));
  } catch (_) {
    showDashToast(t(currentLocale, 'dash.backupExportFail'));
  }
};

document.getElementById('import-trigger').onclick = () => document.getElementById('import-file').click();

document.getElementById('import-file').onchange = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const data = await importBackupFile(file);
    const toStore = {};
    if (Array.isArray(data.notes)) { notes = data.notes; toStore.notes = notes; }
    if (Array.isArray(data.global_notes)) { globalNotes = data.global_notes; toStore.global_notes = globalNotes; }
    if (Array.isArray(data.highlights)) { highlights = data.highlights; toStore.highlights = highlights; }
    if (Array.isArray(data.drawings)) { drawings = data.drawings; toStore.drawings = drawings; }
    if (data.rules && typeof data.rules === 'object') { rules = data.rules; toStore.rules = rules; }
    if (data.toolbarState && typeof data.toolbarState === 'object') {
      toolbarState = { x: null, y: 20, min: true, vert: false, hidden: false, ...data.toolbarState };
      toStore.toolbarState = toolbarState;
    }
    await chrome.storage.local.set(toStore);
    syncToolbarSwitchUI();
    renderAll();
    showDashToast(t(currentLocale, 'dash.backupImported'));
  } catch (_) {
    showDashToast(t(currentLocale, 'dash.backupImportFail'));
  }
  e.target.value = '';
};

loadData();
