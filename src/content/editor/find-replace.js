// In-note Find & Batch Replace controller (Ctrl+F / Ctrl+H / Ctrl+D).
import { t, normalizeShortcutKey } from '../state.js';
import { TOKEN_SPEC, syncMathBlockLivePreview } from './inline-tokens.js';
import { isAtomicBlock } from './blocks.js';

export function createFindReplaceController({
  noteEl,
  nb,
  nbWrap,
  getShadowSelection,
  pushHistory,
  persist,
  showToast,
}) {
  const bar = noteEl.querySelector('.wn-findbar');
  if (!bar) return null;
  const findInp = bar.querySelector('.wn-find-inp');
  const repRow = bar.querySelector('.wn-replace-row');
  const repInp = bar.querySelector('.wn-rep-inp');
  const countEl = bar.querySelector('.wn-find-count');
  const prevBtn = bar.querySelector('.wn-find-prev');
  const nextBtn = bar.querySelector('.wn-find-next');
  const toggleRepBtn = bar.querySelector('.wn-find-toggle-rep');
  const closeBtn = bar.querySelector('.wn-find-close');
  const repOneBtn = bar.querySelector('.wn-rep-one');
  const repAllBtn = bar.querySelector('.wn-rep-all');

  let hlLayer = nbWrap ? nbWrap.querySelector('.wn-find-highlights') : null;
  if (nbWrap && !hlLayer) {
    hlLayer = document.createElement('div');
    hlLayer.className = 'wn-find-highlights';
    hlLayer.setAttribute('aria-hidden', 'true');
    nbWrap.prepend(hlLayer);
  }

  let matches = [];
  let currentIdx = -1;
  let multiSelected = new Set();

  const clearHighlights = () => {
    if (hlLayer) hlLayer.innerHTML = '';
  };

  const collectMatches = (query) => {
    const out = [];
    if (!query) return out;
    const qLow = query.toLowerCase();
    const lines = Array.from(nb.children);
    for (const line of lines) {
      if (isAtomicBlock(line)) continue;
      const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT, null);
      let node;
      while ((node = walker.nextNode())) {
        const parent = node.parentElement;
        if (!parent) continue;
        if (parent.closest('.wn-d-open, .wn-d-close, .wn-block-prefix, .wn-mathblk-preview, .wn-math-inline, .wn-math-block, .wn-comment-pill, .wn-todo-cb')) continue;
        const txt = node.textContent || '';
        if (!txt || txt === '\u200B') continue;
        const low = txt.toLowerCase();
        let pos = 0;
        while (pos <= low.length - qLow.length) {
          const hit = low.indexOf(qLow, pos);
          if (hit === -1) break;
          const hitText = txt.slice(hit, hit + query.length);
          if (!hitText.includes('\u200B')) {
            out.push({ node, start: hit, end: hit + query.length, line, tok: parent.closest('.wn-lp-token') });
          }
          pos = hit + Math.max(1, query.length);
        }
      }
    }
    return out;
  };

  const redraw = () => {
    clearHighlights();
    if (!hlLayer || bar.classList.contains('hidden') || !matches.length || !nbWrap) return;
    const wrapRect = nbWrap.getBoundingClientRect();
    const sTop = nbWrap.scrollTop;
    const sLeft = nbWrap.scrollLeft;
    const frag = document.createDocumentFragment();
    matches.forEach((m, idx) => {
      if (!m.node.isConnected) return;
      try {
        const r = document.createRange();
        r.setStart(m.node, m.start);
        r.setEnd(m.node, m.end);
        const rects = r.getClientRects();
        for (const rc of rects) {
          if (rc.width <= 0 || rc.height <= 0) continue;
          const box = document.createElement('div');
          box.className = 'wn-find-hl';
          if (idx === currentIdx) box.classList.add('is-current');
          else if (multiSelected.has(idx)) box.classList.add('is-multi');
          box.style.top = `${rc.top - wrapRect.top + sTop}px`;
          box.style.left = `${rc.left - wrapRect.left + sLeft}px`;
          box.style.width = `${rc.width}px`;
          box.style.height = `${rc.height}px`;
          frag.appendChild(box);
        }
      } catch (_) {}
    });
    hlLayer.appendChild(frag);
  };

  const updateCountBadge = () => {
    if (!countEl) return;
    if (!findInp.value) {
      countEl.textContent = '0/0';
    } else if (multiSelected.size > 1) {
      countEl.textContent = t('editor.findSelectedCount', { selected: multiSelected.size, total: matches.length });
    } else {
      countEl.textContent = matches.length ? `${currentIdx + 1}/${matches.length}` : '0/0';
    }
    if (repOneBtn) {
      repOneBtn.textContent = multiSelected.size > 1 ? t('editor.findReplaceSelected', { count: multiSelected.size }) : t('editor.findReplaceOne');
    }
  };

  const scrollToMatch = (m) => {
    if (!m || !nbWrap || !m.node.isConnected) return;
    try {
      const r = document.createRange();
      r.setStart(m.node, m.start);
      r.setEnd(m.node, m.end);
      const rc = r.getBoundingClientRect();
      const wr = nbWrap.getBoundingClientRect();
      if (rc.top < wr.top + 16) nbWrap.scrollTop -= (wr.top - rc.top + 28);
      else if (rc.bottom > wr.bottom - 16) nbWrap.scrollTop += (rc.bottom - wr.bottom + 28);
    } catch (_) {}
  };

  const selectMatchInEditor = (m) => {
    if (!m || !m.node.isConnected) return;
    const sel = getShadowSelection();
    if (!sel) return;
    const r = document.createRange();
    r.setStart(m.node, m.start);
    r.setEnd(m.node, m.end);
    sel.removeAllRanges();
    sel.addRange(r);
  };

  const refresh = (keepSelection = false) => {
    const q = findInp.value || '';
    matches = collectMatches(q);
    if (!matches.length) {
      currentIdx = -1;
      multiSelected.clear();
    } else {
      if (!keepSelection || currentIdx < 0 || currentIdx >= matches.length) {
        currentIdx = 0;
        multiSelected.clear();
      }
    }
    updateCountBadge();
    redraw();
  };

  const syncTokenMdAfterEdit = (tok) => {
    if (!tok || !tok.isConnected) return;
    const kind = tok.getAttribute('data-kind');
    if (tok.classList.contains('is-src')) {
      const spec = kind ? TOKEN_SPEC[kind] : null;
      const body = tok.querySelector('.wn-tok-body');
      if (spec && body) {
        const inner = body.textContent.replace(/\u200B/g, '');
        if (!inner) { tok.remove(); return; }
        tok.setAttribute('data-md', spec.open + inner + spec.close);
        if (kind === 'mathblk') syncMathBlockLivePreview(tok);
      }
      return;
    }
    const txt = (tok.textContent || '').replace(/\u200B/g, '');
    if (!txt) { tok.remove(); return; }
    const spec = kind ? TOKEN_SPEC[kind] : null;
    if (spec) {
      tok.setAttribute('data-md', spec.open + txt + spec.close);
    } else if (kind === 'link') {
      const a = tok.querySelector('a');
      const href = a?.getAttribute('href') || '';
      if (href) tok.setAttribute('data-md', `[${txt}](${href})`);
    }
  };

  const replaceAtIndices = (indices, repText) => {
    if (!indices.length) return 0;
    pushHistory(true);
    const touchedTokens = new Set();
    const sorted = [...indices].sort((a, b) => b - a);
    let count = 0;
    for (const idx of sorted) {
      const m = matches[idx];
      if (!m || !m.node.isConnected) continue;
      const old = m.node.textContent || '';
      m.node.textContent = old.slice(0, m.start) + repText + old.slice(m.end);
      if (m.tok) touchedTokens.add(m.tok);
      count++;
    }
    touchedTokens.forEach(syncTokenMdAfterEdit);
    if (count > 0) persist(true);
    return count;
  };

  const open = ({ showReplace = false, prefill = '', focusFind = true } = {}) => {
    bar.classList.remove('hidden');
    if (showReplace) repRow.classList.remove('hidden');
    if (prefill) findInp.value = prefill;
    refresh(false);
    if (matches.length && currentIdx >= 0) scrollToMatch(matches[currentIdx]);
    if (focusFind) {
      findInp.focus();
      findInp.select();
    }
  };

  const close = () => {
    bar.classList.add('hidden');
    multiSelected.clear();
    clearHighlights();
    nb.focus({ preventScroll: true });
  };

  const step = (dir) => {
    if (!matches.length) return;
    multiSelected.clear();
    currentIdx = (currentIdx + dir + matches.length) % matches.length;
    updateCountBadge();
    redraw();
    scrollToMatch(matches[currentIdx]);
  };

  const handleCtrlD = () => {
    const sel = getShadowSelection();
    if (!sel || sel.rangeCount === 0) return false;
    const range = sel.getRangeAt(0);
    if (!nb.contains(range.startContainer)) return false;

    if (range.collapsed) {
      const sc = range.startContainer;
      if (sc.nodeType !== 3) return false;
      const txt = sc.textContent || '';
      const off = range.startOffset;
      let start = off;
      let end = off;
      const isWordCh = (c) => /[a-zA-Z0-9_\u4e00-\u9fff]/.test(c);
      while (start > 0 && isWordCh(txt[start - 1])) start--;
      while (end < txt.length && isWordCh(txt[end])) end++;
      if (start === end) return false;
      const nr = document.createRange();
      nr.setStart(sc, start);
      nr.setEnd(sc, end);
      sel.removeAllRanges();
      sel.addRange(nr);
      const word = nr.toString().replace(/\u200B/g, '');
      if (!word) return false;
      open({ showReplace: true, prefill: word, focusFind: false });
      const hitIdx = matches.findIndex(m => m.node === sc && m.start === start && m.end === end);
      currentIdx = hitIdx >= 0 ? hitIdx : 0;
      multiSelected = new Set(matches.length ? [currentIdx] : []);
      updateCountBadge();
      redraw();
      return true;
    }

    const selText = range.toString().replace(/\u200B/g, '').trim();
    if (!selText || selText.includes('\n')) return false;
    if (bar.classList.contains('hidden') || findInp.value !== selText) {
      open({ showReplace: true, prefill: selText, focusFind: false });
      const hitIdx = matches.findIndex(m => m.node === range.startContainer && m.start === range.startOffset);
      currentIdx = hitIdx >= 0 ? hitIdx : 0;
      multiSelected = new Set(matches.length ? [currentIdx] : []);
      updateCountBadge();
      redraw();
      return true;
    }

    if (!matches.length) return true;
    if (multiSelected.size === 0 && currentIdx >= 0) multiSelected.add(currentIdx);
    let nextIdx = -1;
    for (let stepOffset = 1; stepOffset <= matches.length; stepOffset++) {
      const cand = (Math.max(0, currentIdx) + stepOffset) % matches.length;
      if (!multiSelected.has(cand)) {
        nextIdx = cand;
        break;
      }
    }
    if (nextIdx >= 0) {
      currentIdx = nextIdx;
      multiSelected.add(nextIdx);
      selectMatchInEditor(matches[nextIdx]);
      scrollToMatch(matches[nextIdx]);
      updateCountBadge();
      redraw();
    } else {
      showToast(t('editor.findSelectAllToast', { count: multiSelected.size }));
    }
    return true;
  };

  bar.addEventListener('mousedown', (e) => { e.stopPropagation(); });
  findInp.addEventListener('input', () => refresh(false));
  findInp.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'Enter') { e.preventDefault(); step(e.shiftKey ? -1 : 1); }
    else if ((e.ctrlKey || e.metaKey) && normalizeShortcutKey(e) === 'h') {
      e.preventDefault();
      repRow.classList.remove('hidden');
      repInp.focus();
    }
  });
  repInp.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'Enter') { e.preventDefault(); repOneBtn.click(); }
  });
  prevBtn.addEventListener('click', () => step(-1));
  nextBtn.addEventListener('click', () => step(1));
  toggleRepBtn.addEventListener('click', () => {
    repRow.classList.toggle('hidden');
    if (!repRow.classList.contains('hidden')) repInp.focus();
  });
  closeBtn.addEventListener('click', close);
  repOneBtn.addEventListener('click', () => {
    if (!matches.length) return;
    const targets = multiSelected.size > 1
      ? Array.from(multiSelected)
      : (currentIdx >= 0 ? [currentIdx] : [0]);
    const replaced = replaceAtIndices(targets, repInp.value || '');
    multiSelected.clear();
    refresh(true);
    if (replaced > 1) showToast(t('editor.findReplacedCount', { count: replaced }));
  });
  repAllBtn.addEventListener('click', () => {
    if (!matches.length) return;
    const all = matches.map((_, i) => i);
    const replaced = replaceAtIndices(all, repInp.value || '');
    multiSelected.clear();
    refresh(false);
    if (replaced > 0) showToast(t('editor.findReplacedAllCount', { count: replaced }));
  });

  return {
    open,
    close,
    isOpen: () => !bar.classList.contains('hidden'),
    refresh: () => { if (!bar.classList.contains('hidden')) refresh(true); },
    redraw,
    handleCtrlD,
  };
}
