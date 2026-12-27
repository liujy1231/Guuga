// L2 pure data, HTML templates & spotlight geometry helpers for the v3.2.0 10-step onboarding tour.
// Strictly never imports index.js; all user-facing strings resolve dynamically via t(...).

export function getTourDemoTitle(t) {
  return t('tour.demoTitle');
}

export function getTourDemoContent(t) {
  return t('tour.demoContent');
}

const STEP_SPECS = [
  { id: 'capsule', n: 1, interactive: false },
  { id: 'create-page', n: 2, interactive: true },
  { id: 'create-global', n: 3, interactive: true },
  { id: 'note-header', n: 4, interactive: true },
  { id: 'note-opacity', n: 5, interactive: true },
  { id: 'note-editor', n: 6, interactive: true },
  { id: 'drawbar-tools', n: 7, interactive: false },
  { id: 'floating-orbs', n: 8, interactive: false },
  { id: 'shortcuts-clip', n: 9, interactive: true, centered: true },
  { id: 'settings-vault', n: 10, interactive: true },
];

export function getOnboardingSteps(t) {
  return STEP_SPECS.map((s) => ({
    id: s.id,
    phase: t(`tour.step${s.n}.phase`),
    title: t(`tour.step${s.n}.title`),
    body: t(`tour.step${s.n}.body`),
    hint: t(`tour.step${s.n}.hint`),
    interactive: s.interactive,
    ...(s.centered ? { centered: true } : {}),
  }));
}

export function buildShortcutsStepBodyHtml(st, { t, boundCommands = {}, escapeHtml }) {
  const done = st?.step9Done || {};
  const unbound = t('tour.step9.unbound');
  const tried = t('tour.step9.tried');
  const kFocus = boundCommands['new-focus-note'] || unbound;
  const kClip = boundCommands['clip-to-note'] || unbound;
  const kVideo = boundCommands['video-screenshot'] || unbound;
  const rows = [
    { key: 'focus', title: t('tour.step9.focusTitle'), desc: t('tour.step9.focusDesc'), label: done.focus ? tried : kFocus },
    { key: 'clip', title: t('tour.step9.clipTitle'), desc: t('tour.step9.clipDesc'), label: done.clip ? tried : kClip },
    { key: 'video', title: t('tour.step9.videoTitle'), desc: t('tour.step9.videoDesc'), label: done.video ? tried : kVideo },
  ];
  const rowsHtml = rows.map((r) => `
    <div class="wn-tour-kbd-row ${done[r.key] ? 'is-done' : ''}" data-try-row="${r.key}">
      <div class="wn-tour-kbd-info">
        <strong>${escapeHtml(r.title)}</strong>
        <span>${escapeHtml(r.desc)}</span>
      </div>
      <button type="button" class="wn-tour-kbd-btn" data-tour-try="${r.key}">${escapeHtml(r.label)}</button>
    </div>`).join('');
  return `<div class="wn-tour-kbd-list">${rowsHtml}
    <div class="wn-tour-sample-clip">${escapeHtml(t('tour.step9.clipSample'))}</div>
  </div>`;
}

export const TOUR_ROOT_HTML = `
  <svg class="wn-tour-mask" aria-hidden="true">
    <defs>
      <mask id="wn-tour-hole">
        <rect x="0" y="0" width="100%" height="100%" fill="white"/>
        <rect class="wn-tour-cutout" x="0" y="0" width="0" height="0" rx="14" ry="14" fill="black"/>
      </mask>
    </defs>
    <rect x="0" y="0" width="100%" height="100%" fill="rgba(15, 23, 42, 0.48)" mask="url(#wn-tour-hole)"/>
  </svg>
  <div class="wn-tour-block t"></div>
  <div class="wn-tour-block b"></div>
  <div class="wn-tour-block l"></div>
  <div class="wn-tour-block r"></div>
  <div class="wn-tour-ring"></div>
  <div class="wn-tour-card" role="dialog" aria-modal="true">
    <div class="wn-tour-head">
      <span class="wn-tour-step-badge"></span>
      <div class="wn-tour-head-actions">
        <button type="button" class="wn-tour-lang-btn"></button>
        <button type="button" class="wn-tour-skip"></button>
      </div>
    </div>
    <div class="wn-tour-progress"><div class="wn-tour-progress-fill"></div></div>
    <h3 class="wn-tour-title"></h3>
    <div class="wn-tour-body"></div>
    <div class="wn-tour-hint"></div>
    <div class="wn-tour-quick-links hidden">
      <button type="button" class="wn-tour-btn" data-tour-link="#settings"></button>
      <button type="button" class="wn-tour-btn" data-tour-link="#obsidian"></button>
    </div>
    <div class="wn-tour-foot">
      <div class="wn-tour-dots"></div>
      <div class="wn-tour-actions">
        <button type="button" class="wn-tour-btn" data-tour-act="prev"></button>
        <button type="button" class="wn-tour-btn primary" data-tour-act="next"></button>
      </div>
    </div>
  </div>
`;

const ROUND_STEPS = new Set(['create-page', 'create-global', 'settings-vault', 'floating-orbs']);
const SIDE_STEPS = new Set(['note-header', 'note-opacity', 'note-editor']);

export function computeTourSpotlightLayout({ step, targetRect, vw, vh, cardOffsetHeight, hasStep9Spotlight }) {
  if (step.centered && !hasStep9Spotlight) {
    const cw = Math.min(368, vw - 24);
    const ch = cardOffsetHeight || 280;
    return {
      centered: true,
      cardWidth: cw,
      cx: Math.max(12, Math.round((vw - cw) / 2)),
      cy: Math.max(12, Math.round((vh - ch) / 2)),
    };
  }

  let rx = Math.round(vw / 2 - 140), ry = 80, rw = 280, rh = 56;
  if (targetRect && targetRect.width > 0 && targetRect.height > 0) {
    const pad = ROUND_STEPS.has(step.id) ? 6 : 8;
    rx = Math.max(4, Math.round(targetRect.left - pad));
    ry = Math.max(4, Math.round(targetRect.top - pad));
    const right = Math.min(vw - 4, Math.round(targetRect.right + pad));
    const bottom = Math.min(vh - 4, Math.round(targetRect.bottom + pad));
    rw = Math.max(24, right - rx);
    rh = Math.max(24, bottom - ry);
  }

  const radius = ROUND_STEPS.has(step.id)
    ? Math.round(Math.min(rw, rh) / 2)
    : (step.id === 'capsule' || step.id === 'drawbar-tools') ? 24 : 14;

  const cw = Math.min(348, vw - 24);
  const ch = cardOffsetHeight || 240;
  const gap = 14;
  let cx = rx;
  let cy = ry + rh + gap;

  if (SIDE_STEPS.has(step.id) || hasStep9Spotlight) {
    if (rx + rw + gap + cw <= vw - 12) {
      cx = rx + rw + gap;
      cy = Math.max(12, Math.min(ry, vh - ch - 12));
    } else if (rx - gap - cw >= 12) {
      cx = rx - gap - cw;
      cy = Math.max(12, Math.min(ry, vh - ch - 12));
    } else {
      cx = Math.max(12, Math.min(rx, vw - cw - 12));
      cy = (ry + rh + gap + ch <= vh - 12) ? (ry + rh + gap) : Math.max(12, ry - ch - gap);
    }
  } else {
    if (cy + ch > vh - 12) {
      cy = (ry - ch - gap >= 12) ? (ry - ch - gap) : Math.max(12, vh - ch - 12);
    }
    cx = (step.id === 'drawbar-tools' || step.id === 'floating-orbs')
      ? Math.max(12, Math.min(Math.round(rx + rw / 2 - cw / 2), vw - cw - 12))
      : Math.max(12, Math.min(rx + rw - cw, vw - cw - 12));
  }

  return {
    centered: false,
    rx, ry, rw, rh, radius,
    cardWidth: null,
    cx: Math.round(cx),
    cy: Math.round(cy),
  };
}

export function applyTourSpotlightDOM(root, layout, vw, vh) {
  const cutout = root.querySelector('.wn-tour-cutout');
  const ring = root.querySelector('.wn-tour-ring');
  const card = root.querySelector('.wn-tour-card');
  const setBlock = (sel, x, y, w, h) => {
    const b = root.querySelector(sel);
    if (!b) return;
    b.style.left = `${Math.max(0, x)}px`; b.style.top = `${Math.max(0, y)}px`;
    b.style.width = `${Math.max(0, w)}px`; b.style.height = `${Math.max(0, h)}px`;
  };
  if (layout.centered) {
    if (cutout) ['x', 'y', 'width', 'height'].forEach(a => cutout.setAttribute(a, '0'));
    if (ring) ring.style.display = 'none';
    setBlock('.wn-tour-block.t', 0, 0, vw, vh);
    ['.b', '.l', '.r'].forEach(s => setBlock(`.wn-tour-block${s}`, 0, 0, 0, 0));
  } else {
    const { rx, ry, rw, rh, radius } = layout;
    if (ring) {
      ring.style.display = '';
      ring.style.left = `${rx}px`; ring.style.top = `${ry}px`;
      ring.style.width = `${rw}px`; ring.style.height = `${rh}px`;
      ring.style.borderRadius = `${radius}px`;
    }
    if (cutout) {
      cutout.setAttribute('x', String(rx)); cutout.setAttribute('y', String(ry));
      cutout.setAttribute('width', String(rw)); cutout.setAttribute('height', String(rh));
      cutout.setAttribute('rx', String(radius)); cutout.setAttribute('ry', String(radius));
    }
    setBlock('.wn-tour-block.t', 0, 0, vw, ry);
    setBlock('.wn-tour-block.b', 0, ry + rh, vw, vh - (ry + rh));
    setBlock('.wn-tour-block.l', 0, ry, rx, rh);
    setBlock('.wn-tour-block.r', rx + rw, ry, vw - (rx + rw), rh);
  }
  if (card) {
    card.style.width = layout.cardWidth ? `${layout.cardWidth}px` : '';
    card.style.left = `${layout.cx}px`;
    card.style.top = `${layout.cy}px`;
  }
}

export function openNotePaletteDropdown(noteEl) {
  if (!noteEl) return null;
  const dp = noteEl.querySelector('.nc-dp');
  if (!dp) return null;
  dp.classList.remove('hidden');
  dp.style.left = '';
  dp.style.right = '0';
  const noteRect = noteEl.getBoundingClientRect();
  const dpRect = dp.getBoundingClientRect();
  const wrapRect = dp.parentElement.getBoundingClientRect();
  if (dpRect.left < noteRect.left + 8) {
    dp.style.right = 'auto';
    dp.style.left = `${Math.round((noteRect.left + 8) - wrapRect.left)}px`;
  } else if (dpRect.right > noteRect.right - 8) {
    dp.style.right = 'auto';
    dp.style.left = `${Math.round((noteRect.right - 8 - dpRect.width) - wrapRect.left)}px`;
  }
  return dp;
}
