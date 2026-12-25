// L2 interactive spotlight onboarding tour controller (10 steps / 4 phases).
// Strictly never imports index.js; receives DOM/data hooks via createOnboardingTour(deps).
import { escapeHtml } from './parsers.js';
import { getLocale, setLocaleFromPref, t } from './state.js';
import {
  TOUR_ROOT_HTML,
  getTourDemoTitle,
  getTourDemoContent,
  getOnboardingSteps,
  buildShortcutsStepBodyHtml,
  computeTourSpotlightLayout,
  applyTourSpotlightDOM,
  openNotePaletteDropdown,
} from './onboarding-steps.js';

export function createOnboardingTour(deps) {
  const {
    state, normUrl, createNote, deleteNoteInstance, closeDropdowns,
    applyToolbarStateToDOM, applyPageNotesVisibility, refreshBoundCommands,
    createFocusNoteAtCursor, clipToActiveNote, triggerVideoScreenshot,
    hasVideoSource, showToast, saveNote, updateSidebarList, onLocaleChanged,
  } = deps;

  const clearTourAdvanceTimer = (st) => {
    if (st?.advancingTimer) { clearTimeout(st.advancingTimer); st.advancingTimer = null; }
  };

  function showTourPositiveHint(msg) {
    const hintEl = state.shadow?.querySelector('#wn-tour-root .wn-tour-hint');
    if (!hintEl) return;
    hintEl.textContent = msg;
    hintEl.classList.add('is-success');
    hintEl.style.display = '';
  }

  function notifyOnboardingOpacityChange(pct) {
    if (!state.onboardingTourActive || state.onboardingTourState?.stepId !== 'note-opacity') return;
    showTourPositiveHint(pct <= 1 ? t('tour.hint.opacityZero') : t('tour.hint.opacityValue', { pct }));
  }

  function notifyOnboardingPaletteInteraction(msg) {
    if (!state.onboardingTourActive || state.onboardingTourState?.stepId !== 'note-opacity') return;
    showTourPositiveHint(t('tour.hint.palette', { msg }));
  }

  function advanceOnboardingTourFromAction(expectedStepId, createdNote = null) {
    if (!state.onboardingTourActive || !state.onboardingTourState) return;
    const st = state.onboardingTourState;
    if (createdNote?.id) st.focusNoteId = createdNote.id;
    if (st.stepId !== expectedStepId) return;
    clearTourAdvanceTimer(st);
    showTourPositiveHint(expectedStepId === 'create-page' ? t('tour.hint.createdPage') : t('tour.hint.createdGlobal'));
    st.advancingTimer = setTimeout(() => {
      st.advancingTimer = null;
      if (!state.onboardingTourActive || state.onboardingTourState !== st || st.stepId !== expectedStepId) return;
      const steps = getOnboardingSteps(t);
      st.stepIndex = Math.min(steps.length - 1, st.stepIndex + 1);
      renderOnboardingStep();
    }, 360);
  }

  function ensureTourDemoNoteData(st) {
    const pool = [...state.notes, ...state.globalNotes];
    if (st?.focusNoteId) {
      const found = pool.find(n => n.id === st.focusNoteId);
      if (found) return found;
    }
    const cur = normUrl(location.href);
    const existing = pool.find(n => (n.scope === 'global' || normUrl(n.url) === cur) && n.displayMode !== 'icon');
    if (existing) { st.focusNoteId = existing.id; return existing; }
    const demoTitle = getTourDemoTitle(t);
    const demoContent = getTourDemoContent(t);
    const demo = createNote({
      x: Math.max(40, Math.round((window.innerWidth || 960) * 0.12)),
      y: 96, width: 332, height: 268, exactPos: true, scope: 'page',
      title: demoTitle, content: demoContent, focus: false,
    });
    st.tourDemoNoteId = demo.id;
    st.tourDemoTitleBaseline = demoTitle;
    st.tourDemoBaseline = demoContent;
    st.focusNoteId = demo.id;
    return demo;
  }

  function syncDemoNoteLocale(prevTitle, prevContent) {
    const st = state.onboardingTourState;
    if (!st?.tourDemoNoteId) return;
    const demo = state.notes.find(n => n.id === st.tourDemoNoteId)
      || state.globalNotes.find(n => n.id === st.tourDemoNoteId);
    if (!demo) return;
    const nextTitle = getTourDemoTitle(t);
    const nextContent = getTourDemoContent(t);
    let changed = false;

    const titleMatchesBase = (demo.title || '') === (st.tourDemoTitleBaseline || prevTitle || '');
    if (titleMatchesBase && prevTitle && demo.title === prevTitle) {
      demo.title = nextTitle;
      st.tourDemoTitleBaseline = nextTitle;
      changed = true;
    }
    const curTrim = (demo.content || '').trim();
    const baseTrim = (st.tourDemoBaseline || prevContent || '').trim();
    if (prevContent && curTrim === baseTrim && curTrim === prevContent.trim()) {
      demo.content = nextContent;
      st.tourDemoBaseline = nextContent;
      changed = true;
    }
    if (!changed) return;

    const el = state.shadow?.querySelector(`#note-${demo.id}`);
    if (el) {
      const inp = el.querySelector('.t-inp');
      if (inp && inp.readOnly) inp.value = demo.title;
      const fi = el.querySelector('.note-float-icon');
      if (fi) fi.setAttribute('data-title', demo.title || t('note.untitled'));
      if (el._wnReloadContent) el._wnReloadContent(demo.content || '');
    }
    saveNote?.(demo);
    updateSidebarList?.();
  }

  function ensureTourDemoNote(st) {
    const target = getTourTargetElement('note-header');
    if (target) return target;
    const demo = ensureTourDemoNoteData(st);
    return state.shadow?.querySelector(`#note-${demo.id}`) || null;
  }

  function getTourTargetElement(stepId) {
    const shadow = state.shadow;
    if (!shadow) return null;
    if (stepId === 'capsule') return shadow.querySelector('#webnote-quick-capsule');
    if (stepId === 'create-page' || stepId === 'create-global') return shadow.querySelector('#wn-qc-add');
    if (stepId === 'settings-vault') return shadow.querySelector('#wn-qc-set');
    if (stepId === 'drawbar-tools' || stepId === 'floating-orbs') return shadow.querySelector('#webnote-drawbar');
    if (stepId === 'shortcuts-clip' && state.onboardingTourState?.step9SpotlightId) {
      return shadow.querySelector(`#note-${state.onboardingTourState.step9SpotlightId}`);
    }
    if (stepId === 'note-header' || stepId === 'note-opacity' || stepId === 'note-editor') {
      const pref = state.onboardingTourState?.focusNoteId
        ? shadow.querySelector(`#note-${state.onboardingTourState.focusNoteId}`) : null;
      const noteEl = (pref && !pref.classList.contains('wn-page-hidden'))
        ? pref
        : (shadow.querySelector('.webnote-sticky:not(.m-icon):not(.wn-page-hidden)')
          || shadow.querySelector('.webnote-sticky:not(.wn-page-hidden)'));
      if (!noteEl) return null;
      if (stepId === 'note-header') return noteEl.querySelector('.nh') || noteEl;
      if (stepId === 'note-opacity') return noteEl.querySelector('.nc-dp:not(.hidden)') || noteEl;
      if (stepId === 'note-editor') return noteEl.querySelector('.nb-wrap') || noteEl;
    }
    return null;
  }

  function completeOnboardingShortcutTry(kind, targetNote = null, opts = {}) {
    if (!state.onboardingTourActive || !state.onboardingTourState || state.onboardingTourState.stepId !== 'shortcuts-clip') return;
    const st = state.onboardingTourState;
    if (!st.step9Done) st.step9Done = { focus: false, clip: false, video: false };
    st.step9Done[kind] = true;
    if (kind === 'focus' && targetNote?.id) {
      st.tourTempFocusNoteId = targetNote.id;
      st.step9SpotlightId = targetNote.id;
    } else if (targetNote?.id) {
      st.step9SpotlightId = targetNote.id;
    }

    const root = state.shadow?.querySelector('#wn-tour-root');
    if (!root) return;
    const row = root.querySelector(`[data-try-row="${kind}"]`);
    if (row) row.classList.add('is-done');
    const btn = root.querySelector(`[data-tour-try="${kind}"]`);
    if (btn) btn.textContent = t('tour.step9.tried');

    if (opts.customHint) {
      showTourPositiveHint(opts.customHint);
    } else {
      const labelMap = {
        focus: t('tour.step9.toastFocus'),
        clip: t('tour.step9.toastClip'),
        video: t('tour.step9.toastVideo'),
      };
      showTourPositiveHint(t('tour.step9.toastHint', { msg: labelMap[kind] || t('tour.step9.toastDefault') }));
    }

    const nextBtn = root.querySelector('[data-tour-act="next"]');
    if (nextBtn) {
      nextBtn.classList.remove('muted-next');
      nextBtn.classList.add('primary');
      nextBtn.textContent = t('tour.continue');
    }
    positionOnboardingUI();
  }

  function bindTourStep9Buttons(root) {
    root.querySelectorAll('[data-tour-try]').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const kind = btn.getAttribute('data-tour-try');
        if (kind === 'focus') {
          createFocusNoteAtCursor({ x: 42, y: 108 });
        } else if (kind === 'clip') {
          clipToActiveNote({ tourSample: true });
        } else if (kind === 'video') {
          const hasVideo = typeof hasVideoSource === 'function' ? !!hasVideoSource() : false;
          if (hasVideo && typeof triggerVideoScreenshot === 'function') {
            Promise.resolve(triggerVideoScreenshot({ forcePicker: false }))
              .catch(() => {})
              .finally(() => completeOnboardingShortcutTry('video'));
          } else {
            const kVideo = state.boundCommands?.['video-screenshot'] || t('tour.step9.unbound');
            const hintMsg = t('tour.step9.videoNoSourceHint', { shortcut: kVideo });
            showToast?.(hintMsg);
            completeOnboardingShortcutTry('video', null, { customHint: hintMsg });
          }
        }
      };
    });
  }

  function positionOnboardingUI() {
    const shadow = state.shadow;
    if (!state.onboardingTourActive || !state.onboardingTourState || !shadow) return;
    const root = shadow.querySelector('#wn-tour-root');
    if (!root) return;
    const step = getOnboardingSteps(t)[state.onboardingTourState.stepIndex];
    if (!step) return;
    const vw = window.innerWidth || 1000;
    const vh = window.innerHeight || 700;
    const card = root.querySelector('.wn-tour-card');
    const target = getTourTargetElement(step.id);
    const hasStep9Spotlight = step.id === 'shortcuts-clip' && !!target;
    const layout = computeTourSpotlightLayout({
      step,
      targetRect: target ? target.getBoundingClientRect() : null,
      vw, vh,
      cardOffsetHeight: card ? card.offsetHeight : 0,
      hasStep9Spotlight,
    });
    applyTourSpotlightDOM(root, layout, vw, vh);
  }

  function createTourRoot(st) {
    const root = document.createElement('div');
    root.id = 'wn-tour-root';
    root.innerHTML = TOUR_ROOT_HTML;
    root.querySelector('.wn-tour-lang-btn').onclick = (e) => {
      e.stopPropagation();
      const prevTitle = getTourDemoTitle(t);
      const prevContent = getTourDemoContent(t);
      const next = getLocale() === 'en' ? 'zh-CN' : 'en';
      setLocaleFromPref(next, chrome.i18n?.getUILanguage?.() || navigator?.language || '');
      try { chrome.storage.local.set({ uiLanguage: next }); } catch (_) {}
      syncDemoNoteLocale(prevTitle, prevContent);
      onLocaleChanged?.(next);
      renderOnboardingStep();
    };
    root.querySelector('.wn-tour-skip').onclick = () => endOnboardingTour({ markDone: true, keepDemoNote: false });
    root.querySelector('[data-tour-act="prev"]').onclick = () => {
      if (st.stepIndex > 0) { st.stepIndex--; renderOnboardingStep(); }
    };
    root.querySelector('[data-tour-act="next"]').onclick = () => {
      const curSteps = getOnboardingSteps(t);
      if (st.stepIndex < curSteps.length - 1) { st.stepIndex++; renderOnboardingStep(); }
      else endOnboardingTour({ markDone: true, keepDemoNote: false });
    };
    root.querySelectorAll('[data-tour-link]').forEach(btn => {
      btn.onclick = () => {
        const hash = btn.getAttribute('data-tour-link');
        endOnboardingTour({ markDone: true, keepDemoNote: false });
        try { chrome.runtime.sendMessage({ action: 'OPEN_SETTINGS', hash }); } catch (_) {}
      };
    });
    return root;
  }

  function renderOnboardingStep() {
    const shadow = state.shadow;
    if (!state.onboardingTourActive || !state.onboardingTourState || !shadow) return;
    const st = state.onboardingTourState;
    clearTourAdvanceTimer(st);
    const steps = getOnboardingSteps(t);
    const step = steps[st.stepIndex];
    if (!step) return;
    st.stepId = step.id;
    const hasStep9Spotlight = step.id === 'shortcuts-clip' && !!getTourTargetElement('shortcuts-clip');
    const qc = shadow.querySelector('#webnote-quick-capsule');
    const bar = shadow.querySelector('#webnote-drawbar');

    if (st.prevRenderedStepId === 'shortcuts-clip' && step.id !== 'shortcuts-clip' && st.tourTempFocusNoteId) {
      const tempF = state.notes.find(n => n.id === st.tourTempFocusNoteId);
      if (tempF && !(tempF.content || '').trim()) deleteNoteInstance(tempF);
      st.tourTempFocusNoteId = null;
      st.step9SpotlightId = null;
    }
    st.prevRenderedStepId = step.id;
    closeDropdowns();

    if (step.id === 'drawbar-tools' || step.id === 'floating-orbs') {
      if (qc) qc.classList.add('hidden');
      if (bar) {
        state.toolbarState.hidden = false;
        state.toolbarState.min = (step.id === 'floating-orbs');
        applyToolbarStateToDOM(bar, { instant: true });
      }
    } else {
      if (bar) {
        state.toolbarState.hidden = st.prevBarHidden;
        state.toolbarState.min = st.prevBarMin;
        applyToolbarStateToDOM(bar, { instant: true });
      }
      if (['note-header', 'note-opacity', 'note-editor'].includes(step.id) || hasStep9Spotlight) {
        if (qc) qc.classList.add('hidden');
        state.urlExclusionOverridden = true;
        if (state.pageNotesHidden) state.pageNotesHidden = false;
        applyPageNotesVisibility();
        const noteEl = ensureTourDemoNote(st);
        if (step.id === 'note-opacity' && noteEl) openNotePaletteDropdown(noteEl);
      } else if (step.centered) {
        if (qc) qc.classList.add('hidden');
      } else if (qc) {
        shadow.appendChild(qc);
        qc.classList.remove('hidden');
        if (qc._syncEye) qc._syncEye();
      }
    }

    const root = shadow.querySelector('#wn-tour-root') || createTourRoot(st);
    shadow.appendChild(root);

    const langBtn = root.querySelector('.wn-tour-lang-btn');
    if (langBtn) {
      langBtn.textContent = t('tour.langBtn');
      langBtn.title = t('tour.langBtnTitle');
      langBtn.setAttribute('aria-label', t('tour.langBtnTitle'));
    }
    root.querySelector('.wn-tour-skip').textContent = t('tour.skip');
    root.querySelector('[data-tour-link="#settings"]').textContent = t('tour.quickSettings');
    root.querySelector('[data-tour-link="#obsidian"]').textContent = t('tour.quickObsidian');
    root.querySelector('.wn-tour-step-badge').textContent = `${step.phase} · ${st.stepIndex + 1} / ${steps.length}`;
    root.querySelector('.wn-tour-progress-fill').style.width = `${Math.round(((st.stepIndex + 1) / steps.length) * 100)}%`;
    root.querySelector('.wn-tour-title').textContent = step.title;
    root.querySelector('.wn-tour-body').innerHTML = (step.id === 'shortcuts-clip')
      ? buildShortcutsStepBodyHtml(st, { t, boundCommands: state.boundCommands, escapeHtml })
      : step.body;
    if (step.id === 'shortcuts-clip') bindTourStep9Buttons(root);

    const hintEl = root.querySelector('.wn-tour-hint');
    hintEl.classList.remove('is-success');
    hintEl.textContent = step.hint || '';
    hintEl.style.display = step.hint ? '' : 'none';
    root.querySelector('.wn-tour-quick-links')?.classList.toggle('hidden', step.id !== 'settings-vault');
    root.querySelector('.wn-tour-dots').innerHTML = steps.map((_, i) => `<span class="wn-tour-dot ${i === st.stepIndex ? 'active' : ''}"></span>`).join('');

    const prevBtn = root.querySelector('[data-tour-act="prev"]');
    const nextBtn = root.querySelector('[data-tour-act="next"]');
    prevBtn.textContent = t('tour.prev');
    prevBtn.style.display = st.stepIndex === 0 ? 'none' : '';
    const step9AnyDone = st.step9Done && Object.values(st.step9Done).some(Boolean);
    const isMutedSkip = step.id === 'shortcuts-clip' && !step9AnyDone;
    nextBtn.classList.toggle('muted-next', isMutedSkip);
    nextBtn.classList.toggle('primary', !isMutedSkip);
    nextBtn.textContent = isMutedSkip
      ? t('tour.skipShort')
      : (step.id === 'shortcuts-clip' && step9AnyDone)
        ? t('tour.continue')
        : (st.stepIndex === steps.length - 1 ? t('tour.done') : t('tour.next'));

    positionOnboardingUI();
    requestAnimationFrame(() => positionOnboardingUI());
    setTimeout(() => positionOnboardingUI(), 260);
  }

  function endOnboardingTour({ markDone = true, keepDemoNote = false } = {}) {
    if (!state.onboardingTourActive) return;
    const st = state.onboardingTourState;
    clearTourAdvanceTimer(st);
    state.onboardingTourActive = false;
    state.onboardingTourState = null;

    if (markDone) {
      state.onboardingPending = false;
      state.onboardingDone = true;
      try { chrome.storage.local.set({ onboardingPending: false, onboardingDone: true }); } catch (_) {}
    }

    closeDropdowns();
    if (st?.onResize) window.removeEventListener('resize', st.onResize);
    if (st?.onScroll) window.removeEventListener('scroll', st.onScroll);
    if (st?.onKey) document.removeEventListener('keydown', st.onKey, true);
    state.shadow?.querySelector('#wn-tour-root')?.remove();

    const bar = state.shadow?.querySelector('#webnote-drawbar');
    if (bar && st) {
      state.toolbarState.min = st.prevBarMin;
      state.toolbarState.hidden = st.prevBarHidden;
      applyToolbarStateToDOM(bar, { instant: true });
    }
    const qc = state.shadow?.querySelector('#webnote-quick-capsule');
    if (qc && st?.prevQcHidden) qc.classList.add('hidden');

    if (!keepDemoNote && st?.tourTempFocusNoteId) {
      const tempF = state.notes.find(n => n.id === st.tourTempFocusNoteId);
      if (tempF && !(tempF.content || '').trim()) deleteNoteInstance(tempF);
    }
    if (!keepDemoNote && st?.tourDemoNoteId) {
      const demo = state.notes.find(n => n.id === st.tourDemoNoteId)
        || state.globalNotes.find(n => n.id === st.tourDemoNoteId);
      const baseTxt = (st.tourDemoBaseline || getTourDemoContent(t)).trim();
      const baseTitle = st.tourDemoTitleBaseline || getTourDemoTitle(t);
      if (demo && (demo.content || '').trim() === baseTxt && (demo.title || '') === baseTitle) {
        deleteNoteInstance(demo);
      }
    }
  }

  function startOnboardingTour({ force = false } = {}) {
    const shadow = state.shadow;
    if (!shadow || state.onboardingTourActive) return;
    if (!force && (!state.onboardingPending || state.onboardingDone)) return;
    refreshBoundCommands();
    const qc = shadow.querySelector('#webnote-quick-capsule');
    state.onboardingTourActive = true;
    const onResize = () => positionOnboardingUI();
    const onScroll = () => positionOnboardingUI();
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        endOnboardingTour({ markDone: true, keepDemoNote: false });
      }
    };
    const steps = getOnboardingSteps(t);
    state.onboardingTourState = {
      stepIndex: 0, stepId: steps[0].id, prevRenderedStepId: null,
      prevBarMin: state.toolbarState.min, prevBarHidden: state.toolbarState.hidden,
      prevQcHidden: qc ? qc.classList.contains('hidden') : true,
      focusNoteId: null, tourDemoNoteId: null,
      tourDemoTitleBaseline: getTourDemoTitle(t), tourDemoBaseline: getTourDemoContent(t),
      tourTempFocusNoteId: null, step9SpotlightId: null,
      step9Done: { focus: false, clip: false, video: false },
      advancingTimer: null, onResize, onScroll, onKey,
    };
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('keydown', onKey, true);
    renderOnboardingStep();
  }

  return {
    startOnboardingTour, endOnboardingTour, renderOnboardingStep, positionOnboardingUI,
    notifyOnboardingOpacityChange, notifyOnboardingPaletteInteraction,
    advanceOnboardingTourFromAction, completeOnboardingShortcutTry,
    openNotePaletteDropdown, ensureTourDemoNoteData, syncDemoNoteLocale,
  };
}
