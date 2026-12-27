// popup.js - Native Fallback 3-icon Popup
const EYE_OPEN = `<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>`;
const EYE_CLOSED = `<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c6.5 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3.5 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/>`;

const { isRestrictedUrl, resolveLocale, t } = globalThis.WNCore;

function getBrowserLang() {
  return chrome.i18n?.getUILanguage?.() || (typeof navigator !== 'undefined' ? navigator.language : '') || '';
}

let currentLocale = resolveLocale('auto', getBrowserLang());
let currentHidden = false;
let isPageDisabled = false;
let customDisabledReason = null;

function applyPopupI18n() {
  document.documentElement?.setAttribute?.('lang', currentLocale);
  document.title = t(currentLocale, 'popup.title');
  document.querySelectorAll('[data-i18n-title]').forEach((el) => {
    el.title = t(currentLocale, el.dataset.i18nTitle);
  });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    el.setAttribute('aria-label', t(currentLocale, el.dataset.i18nAria));
  });
  if (isPageDisabled) {
    disablePageActions(customDisabledReason);
  } else {
    renderEye(currentHidden);
  }
}

function renderEye(hidden) {
  currentHidden = !!hidden;
  const btn = document.getElementById('toggle-notes');
  const svg = document.getElementById('eye-icon');
  svg.innerHTML = currentHidden ? EYE_CLOSED : EYE_OPEN;
  btn.classList.toggle('is-hidden-state', currentHidden);
  const label = t(currentLocale, currentHidden ? 'popup.toggleShow' : 'popup.toggleHide');
  btn.title = label;
  btn.setAttribute('aria-label', label);
}

function disablePageActions(reason) {
  isPageDisabled = true;
  customDisabledReason = reason || null;
  const msg = reason || t(currentLocale, 'popup.restrictedReason');
  const addBtn = document.getElementById('add-note');
  const eyeBtn = document.getElementById('toggle-notes');
  addBtn.disabled = true;
  eyeBtn.disabled = true;
  addBtn.title = msg;
  eyeBtn.title = msg;
  addBtn.setAttribute('aria-label', msg);
  eyeBtn.setAttribute('aria-label', msg);
}

function bindLongPressPlus(btn, onShortPress, onLongPress) {
  const ring = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  ring.setAttribute('class', 'wn-lp-ring');
  ring.setAttribute('viewBox', '0 0 40 40');
  ring.innerHTML = '<circle class="wn-lp-track" cx="20" cy="20" r="18"/><circle class="wn-lp-prog" cx="20" cy="20" r="18"/>';
  btn.appendChild(ring);

  let timer = null;
  let holding = false;
  let suppressClick = false;

  const cancel = () => {
    clearTimeout(timer);
    timer = null;
    holding = false;
    btn.classList.remove('wn-charging');
  };

  btn.addEventListener('pointerdown', (e) => {
    if (btn.disabled || e.button !== 0 || !e.isPrimary) return;
    suppressClick = false;
    holding = true;
    btn.classList.remove('wn-lp-pop');
    void btn.offsetWidth;
    btn.classList.add('wn-charging');
    timer = setTimeout(() => {
      if (!holding) return;
      holding = false;
      suppressClick = true;
      btn.classList.remove('wn-charging');
      btn.classList.add('wn-lp-pop');
      setTimeout(() => btn.classList.remove('wn-lp-pop'), 260);
      onLongPress();
    }, 450);
  });

  btn.addEventListener('pointerup', () => { if (holding) cancel(); });
  btn.addEventListener('pointerleave', cancel);
  btn.addEventListener('pointercancel', cancel);
  btn.addEventListener('click', (e) => {
    if (btn.disabled) return;
    if (suppressClick) {
      e.preventDefault();
      e.stopImmediatePropagation();
      suppressClick = false;
      return;
    }
    onShortPress(e);
  });
}

async function sendToActiveTab(msg) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id || isRestrictedUrl(tab.url)) return null;
  try {
    return await chrome.tabs.sendMessage(tab.id, msg);
  } catch (_) {
    try {
      await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['assets/wn-render.js', 'content.js'] });
    } catch (_) {
      return null;
    }
    for (const delay of [100, 250]) {
      await new Promise(r => setTimeout(r, delay));
      try {
        return await chrome.tabs.sendMessage(tab.id, msg);
      } catch (_) {}
    }
    return null;
  }
}

async function initPopup() {
  try {
    const prefData = await chrome.storage?.local?.get?.('uiLanguage');
    currentLocale = resolveLocale(prefData?.uiLanguage, getBrowserLang());
  } catch (_) {
    currentLocale = resolveLocale('auto', getBrowserLang());
  }
  applyPopupI18n();
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id || isRestrictedUrl(tab.url)) {
      disablePageActions();
      return;
    }
    const res = await sendToActiveTab({ action: 'GET_NOTES_VISIBILITY' });
    if (!res || res.restricted) {
      disablePageActions();
      return;
    }
    chrome.action.setPopup({ tabId: tab.id, popup: '' }).catch(() => {});
    if (typeof res.hidden === 'boolean') {
      renderEye(res.hidden);
    }
  } catch (_) {
    disablePageActions();
  }
}

chrome.storage?.onChanged?.addListener?.((changes, area) => {
  if (area === 'local' && changes?.uiLanguage) {
    currentLocale = resolveLocale(changes.uiLanguage.newValue, getBrowserLang());
    applyPopupI18n();
  }
});

bindLongPressPlus(
  document.getElementById('add-note'),
  async () => {
    const res = await sendToActiveTab({ action: 'ADD_NOTE', scope: 'page' });
    if (res) window.close();
  },
  async () => {
    const res = await sendToActiveTab({ action: 'ADD_NOTE', scope: 'global' });
    if (res) window.close();
  }
);

document.getElementById('toggle-notes').onclick = async () => {
  const res = await sendToActiveTab({ action: 'TOGGLE_PAGE_NOTES' });
  if (res && typeof res.hidden === 'boolean') {
    renderEye(res.hidden);
  }
};

document.getElementById('open-settings').onclick = () => {
  chrome.runtime.openOptionsPage();
  window.close();
};

initPopup();
