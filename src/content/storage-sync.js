// Storage write queue, cross-tab isolation (INV-02), in-place note sync (INV-01), and chrome.storage.onChanged.
import { t, setLocaleFromPref } from './state.js';
import { normUrl, migrateNote } from './parsers.js';
import { canonicalJson } from '../shared/stable-json.mjs';
import { getTourDemoTitle, getTourDemoContent } from './onboarding-steps.js';

export function createStorageSyncController({
  getShadow,
  getNotes,
  setNotes,
  getGlobalNotes,
  setGlobalNotes,
  getHighlights,
  setHighlights,
  getDrawings,
  setDrawings,
  getRules,
  setRules,
  getToolbarState,
  setToolbarState,
  getSidebarPrefs,
  getVideoSourcePrefs,
  setVideoSourcePrefs,
  getOnboardingTourActive,
  setOnboardingPending,
  setOnboardingDone,
  isToolbarDragging,
  isExtensionContextValid,
  cleanupOnContextInvalidated,
  destroyNoteElement,
  renderNote,
  applyPageNotesVisibility,
  applyToolbarStateToDOM,
  updateSidebarList,
  updateBadge,
  unwrapHighlights,
  restoreHighlights,
  renderDrawings,
  syncDemoNoteLocale,
  applyContentI18n,
}) {
  let storageQueue = Promise.resolve();

  function enqueueStorageWrite(task) {
    storageQueue = storageQueue.then(() => {
      if (!isExtensionContextValid()) {
        cleanupOnContextInvalidated();
        return;
      }
      return task();
    }).catch((err) => {
      if (/Extension context invalidated/i.test(String(err?.message || err || ''))) {
        cleanupOnContextInvalidated();
        return;
      }
      console.warn('[WebNote] Storage write error:', err);
    });
    return storageQueue;
  }

  function syncGlobalNotesFromStorage(newGlobals) {
    const prevById = new Map(getGlobalNotes().map((n) => [n.id, n]));
    const pendingUpdates = [];
    const nextGlobals = [];
    (newGlobals || []).forEach((raw) => {
      const migrated = migrateNote({ ...raw, scope: 'global' });
      const existing = prevById.get(migrated.id);
      if (existing) {
        nextGlobals.push(existing);
        pendingUpdates.push({ existing, migrated });
      } else {
        nextGlobals.push(migrated);
        pendingUpdates.push({ existing: migrated, migrated, isNew: true });
      }
    });
    setGlobalNotes(nextGlobals);
    const shadow = getShadow();
    if (!shadow) {
      pendingUpdates.forEach(({ existing, migrated, isNew }) => {
        if (!isNew) Object.assign(existing, migrated);
      });
      return;
    }
    const activeIds = new Set(nextGlobals.map((n) => n.id));
    shadow.querySelectorAll('.webnote-sticky[data-scope="global"]').forEach((el) => {
      const id = el.id.replace('note-', '');
      if (!activeIds.has(id)) destroyNoteElement(el);
    });
    pendingUpdates.forEach(({ existing, migrated, isNew }) => {
      const el = shadow.querySelector(`#note-${existing.id}`);
      if (!el) {
        if (!isNew) Object.assign(existing, migrated);
        renderNote(existing);
        applyPageNotesVisibility();
      } else if (!el.contains(shadow.activeElement)) {
        if (el._wnSyncExternal) el._wnSyncExternal(migrated);
        else if (!isNew) Object.assign(existing, migrated);
      }
    });
    updateSidebarList();
    updateBadge();
  }

  function syncPageNotesFromStorage(newNotes) {
    const prevById = new Map(getNotes().map((n) => [n.id, n]));
    const pendingUpdates = [];
    const nextNotes = [];
    (newNotes || []).forEach((raw) => {
      const migrated = migrateNote({ ...raw, scope: raw.scope || 'page' });
      const existing = prevById.get(migrated.id);
      if (existing) {
        nextNotes.push(existing);
        pendingUpdates.push({ existing, migrated });
      } else {
        nextNotes.push(migrated);
        pendingUpdates.push({ existing: migrated, migrated, isNew: true });
      }
    });
    setNotes(nextNotes);
    const shadow = getShadow();
    if (!shadow) {
      pendingUpdates.forEach(({ existing, migrated, isNew }) => {
        if (!isNew) Object.assign(existing, migrated);
      });
      return;
    }
    const cur = normUrl(location.href);
    const curIdSet = new Set();
    pendingUpdates.forEach(({ existing, migrated, isNew }) => {
      if (normUrl(existing.url) !== cur) {
        if (!isNew) Object.assign(existing, migrated);
        return;
      }
      curIdSet.add(existing.id);
      const el = shadow.querySelector(`#note-${existing.id}`);
      if (!el) {
        if (!isNew) Object.assign(existing, migrated);
        renderNote(existing);
        applyPageNotesVisibility();
      } else if (!el.contains(shadow.activeElement)) {
        if (el._wnSyncExternal) el._wnSyncExternal(migrated);
        else if (!isNew) Object.assign(existing, migrated);
      }
    });
    shadow.querySelectorAll('.webnote-sticky[data-scope="page"]').forEach((el) => {
      const id = el.id.replace('note-', '');
      if (!curIdSet.has(id)) destroyNoteElement(el);
    });
    updateSidebarList();
    updateBadge();
  }

  function saveGlobalNotes() {
    return enqueueStorageWrite(() => {
      const snapshot = getGlobalNotes().map((n) => ({ ...n, scope: 'global', pinned: false }));
      return chrome.storage.local.set({ global_notes: snapshot });
    });
  }

  function savePageNotes() {
    const cur = normUrl(location.href);
    return enqueueStorageWrite(async () => {
      const localPageNotes = getNotes().filter((n) => normUrl(n.url) === cur).map((n) => ({ ...n, scope: 'page' }));
      const data = await chrome.storage.local.get('notes');
      const otherNotes = (data.notes || []).filter((n) => normUrl(n.url) !== cur);
      const merged = [...otherNotes, ...localPageNotes];
      await chrome.storage.local.set({ notes: merged });
    });
  }

  function saveNote(note) {
    return (note && note.scope === 'global') ? saveGlobalNotes() : savePageNotes();
  }

  function saveNotes() {
    return Promise.all([saveGlobalNotes(), savePageNotes()]);
  }

  function saveSidebarPrefs() {
    const { sidebarSort, sidebarGroup } = getSidebarPrefs();
    return enqueueStorageWrite(() => chrome.storage.local.set({ sidebarSort, sidebarGroup }));
  }

  function saveToolbarState() {
    const snapshot = { ...getToolbarState() };
    return enqueueStorageWrite(() => chrome.storage.local.set({ toolbarState: snapshot }));
  }

  function saveDrawings() {
    const cur = normUrl(location.href);
    const localDr = getDrawings().filter((d) => normUrl(d.url) === cur);
    return enqueueStorageWrite(async () => {
      const data = await chrome.storage.local.get('drawings');
      const others = (data.drawings || []).filter((d) => normUrl(d.url) !== cur);
      const merged = [...others, ...localDr];
      setDrawings(merged);
      await chrome.storage.local.set({ drawings: merged });
    });
  }

  function deleteNoteInstance(note) {
    if (!note) return;
    const wasGlobal = note.scope === 'global';
    setNotes(getNotes().filter((n) => n.id !== note.id));
    setGlobalNotes(getGlobalNotes().filter((n) => n.id !== note.id));
    destroyNoteElement(getShadow()?.querySelector(`#note-${note.id}`));
    if (wasGlobal) saveGlobalNotes();
    else savePageNotes();
    updateSidebarList();
    updateBadge();
  }

  function bindStorageChangeListener() {
    if (!chrome?.storage?.onChanged) return;
    chrome.storage.onChanged.addListener((changes, area) => {
      if (!isExtensionContextValid()) {
        cleanupOnContextInvalidated();
        return;
      }
      if (area !== 'local') return;
      if (changes.global_notes) {
        syncGlobalNotesFromStorage(changes.global_notes.newValue || []);
      }
      if (changes.notes) {
        syncPageNotesFromStorage(changes.notes.newValue || []);
      }
      if (changes.toolbarState && !isToolbarDragging()) {
        const next = changes.toolbarState.newValue;
        if (next && typeof next === 'object') {
          setToolbarState({ x: null, y: 20, min: true, vert: false, hidden: false, ...next });
          applyToolbarStateToDOM(getShadow()?.querySelector('#webnote-drawbar'), { instant: true });
        }
      }
      if (changes.rules) {
        setRules(changes.rules.newValue || { hiddenUrls: [] });
        applyPageNotesVisibility();
        applyToolbarStateToDOM(getShadow()?.querySelector('#webnote-drawbar'), { instant: true });
      }
      if (changes.highlights) {
        const cur = normUrl(location.href);
        const prevJson = canonicalJson(getHighlights().filter((h) => normUrl(h.url) === cur));
        const nextHighlights = changes.highlights.newValue || [];
        setHighlights(nextHighlights);
        const nextJson = canonicalJson(nextHighlights.filter((h) => normUrl(h.url) === cur));
        if (nextJson !== prevJson) {
          unwrapHighlights();
          restoreHighlights();
        }
      }
      if (changes.drawings) {
        setDrawings(changes.drawings.newValue || []);
        renderDrawings();
      }
      if (changes.videoSourcePrefs) {
        setVideoSourcePrefs(
          (changes.videoSourcePrefs.newValue && typeof changes.videoSourcePrefs.newValue === 'object')
            ? changes.videoSourcePrefs.newValue
            : {},
        );
      }
      if (changes.onboardingPending) {
        setOnboardingPending(!!changes.onboardingPending.newValue);
      }
      if (changes.onboardingDone) {
        setOnboardingDone(!!changes.onboardingDone.newValue);
      }
      if (changes.uiLanguage) {
        const prevTitle = getTourDemoTitle(t);
        const prevContent = getTourDemoContent(t);
        setLocaleFromPref(changes.uiLanguage.newValue, chrome.i18n?.getUILanguage?.() || navigator?.language || '');
        if (getOnboardingTourActive()) syncDemoNoteLocale(prevTitle, prevContent);
        applyContentI18n();
      }
    });
  }

  return {
    enqueueStorageWrite,
    syncGlobalNotesFromStorage,
    syncPageNotesFromStorage,
    deleteNoteInstance,
    saveGlobalNotes,
    savePageNotes,
    saveNote,
    saveNotes,
    saveSidebarPrefs,
    saveToolbarState,
    saveDrawings,
    bindStorageChangeListener,
  };
}
