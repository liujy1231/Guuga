// Webpage text highlighter helpers: range wrapping, whitespace-normalized restore, and unique IDs.

import { t } from './state.js';

const SKIP_HIGHLIGHT_TAGS = new Set([
  'SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'INPUT', 'OPTION', 'SVG', 'TSPAN', 'MATH',
]);

let highlightSeq = 0;

export function createHighlightId(now = Date.now()) {
  highlightSeq = (highlightSeq + 1) % 100000;
  return `${now}-${highlightSeq.toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function normalizeHighlightColor(rawColor) {
  const c = String(rawColor || '#facc15').trim();
  return c.length === 7 && c.startsWith('#') ? `${c}80` : c;
}

export function makeHighlightEl(hl) {
  const span = document.createElement('span');
  span.className = 'webnote-hl';
  if (typeof span.style?.setProperty === 'function') {
    span.style.setProperty('background-color', hl.color, 'important');
  } else if (span.style) {
    span.style.backgroundColor = hl.color;
  }
  if (span.dataset) span.dataset.wn = hl.id;
  else span.setAttribute?.('data-wn', hl.id);
  span.title = t('highlight.tooltip');
  return span;
}

export function isSkippableHighlightParent(parentEl) {
  if (!parentEl) return true;
  const tag = parentEl.tagName?.toUpperCase?.() || '';
  if (SKIP_HIGHLIGHT_TAGS.has(tag)) return true;
  if (parentEl.closest?.('#webnote-shadow-host, .webnote-hl, svg, math')) return true;
  if (parentEl.dataset?.wn) return true;
  return false;
}

export function wrapTextSliceWithMark(textNode, start, end, hl) {
  if (!textNode || textNode.nodeType !== 3) return false;
  const len = (textNode.textContent || '').length;
  const s = Math.max(0, Math.min(start, len));
  const e = Math.max(s, Math.min(end, len));
  if (s >= e) return false;
  let target = textNode;
  if (e < target.textContent.length) target.splitText(e);
  if (s > 0) target = target.splitText(s);
  const mark = makeHighlightEl(hl);
  target.parentNode?.insertBefore(mark, target);
  mark.appendChild(target);
  return true;
}

export function applyHighlightRange(range, hl) {
  if (!range || !hl) return 0;
  const segments = [];
  const root = range.commonAncestorContainer;
  if (!root) return 0;

  if (root.nodeType === 3) {
    const p = root.parentElement;
    if (!isSkippableHighlightParent(p)) {
      const s = range.startOffset;
      const e = range.endOffset;
      if (s < e && (root.textContent || '').slice(s, e).trim().length > 0) {
        segments.push({ node: root, start: s, end: e });
      }
    }
  } else {
    const doc = root.ownerDocument || document;
    const walker = doc.createTreeWalker(
      root,
      4, // NodeFilter.SHOW_TEXT
      {
        acceptNode: (n) => {
          if (!n.textContent) return 2; // FILTER_REJECT
          try {
            if (!range.intersectsNode(n)) return 2;
          } catch (_) {
            return 2;
          }
          if (isSkippableHighlightParent(n.parentElement)) return 2;
          return 1; // FILTER_ACCEPT
        },
      },
    );
    while (walker.nextNode()) {
      const n = walker.currentNode;
      let start = 0;
      let end = n.textContent.length;
      if (n === range.startContainer) {
        start = range.startOffset;
      } else if (typeof doc.createRange === 'function' && typeof range.compareBoundaryPoints === 'function') {
        try {
          const nodeR = doc.createRange();
          nodeR.selectNodeContents(n);
          const END_TO_START = typeof Range !== 'undefined' && typeof Range.END_TO_START === 'number' ? Range.END_TO_START : 3;
          const START_TO_END = typeof Range !== 'undefined' && typeof Range.START_TO_END === 'number' ? Range.START_TO_END : 1;
          // Skip text nodes strictly ending at/before range start or starting at/after range end
          if (range.compareBoundaryPoints(END_TO_START, nodeR) >= 0) continue; // range.start >= node.end
          if (range.compareBoundaryPoints(START_TO_END, nodeR) <= 0) continue; // range.end <= node.start
        } catch (_) {}
      }
      if (n === range.endContainer) {
        end = range.endOffset;
      }
      if (start < end && n.textContent.slice(start, end).length > 0) {
        segments.push({ node: n, start, end });
      }
    }
  }

  let wrapped = 0;
  for (let i = segments.length - 1; i >= 0; i--) {
    const seg = segments[i];
    try {
      if (wrapTextSliceWithMark(seg.node, seg.start, seg.end, hl)) wrapped += 1;
    } catch (_) {}
  }
  return wrapped;
}

export function collapseWhitespaceWithMap(str) {
  let norm = '';
  const map = [];
  let inSpace = false;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (/\s/.test(ch)) {
      if (!inSpace && norm.length > 0) {
        norm += ' ';
        map.push(i);
        inSpace = true;
      }
    } else {
      norm += ch;
      map.push(i);
      inSpace = false;
    }
  }
  if (norm.endsWith(' ')) {
    norm = norm.slice(0, -1);
    map.pop();
  }
  return { norm, map };
}

export function findHighlightMatchSpan(fullText, hl) {
  if (!fullText || !hl?.text) return null;
  const target = hl.text;

  // 1. Exact substring match (preferring saved prefix/suffix context)
  const findBest = (haystack, needle, preHint, postHint) => {
    if (!needle) return -1;
    let bestIdx = -1;
    let bestScore = -1;
    let from = 0;
    while (from <= haystack.length - needle.length) {
      const idx = haystack.indexOf(needle, from);
      if (idx === -1) break;
      let score = 0;
      if (preHint) {
        const candPre = haystack.slice(Math.max(0, idx - preHint.length), idx);
        if (candPre === preHint) score += 2;
        else if (candPre.endsWith(preHint.slice(-8))) score += 1;
      }
      if (postHint) {
        const candPost = haystack.slice(idx + needle.length, idx + needle.length + postHint.length);
        if (candPost === postHint) score += 2;
        else if (candPost.startsWith(postHint.slice(0, 8))) score += 1;
      }
      if (score > bestScore) {
        bestScore = score;
        bestIdx = idx;
      }
      from = idx + 1;
    }
    return bestIdx;
  };

  const exactIdx = findBest(fullText, target, hl.prefix || '', hl.suffix || '');
  if (exactIdx !== -1) {
    return { start: exactIdx, end: exactIdx + target.length };
  }

  // 2. Whitespace-normalized fallback (handles multi-paragraph sel.toString() vs raw DOM textContent)
  const { norm: normFull, map } = collapseWhitespaceWithMap(fullText);
  const normNeedle = target.replace(/\s+/g, ' ').trim();
  if (!normNeedle) return null;
  const normPre = (hl.prefix || '').replace(/\s+/g, ' ').trim();
  const normPost = (hl.suffix || '').replace(/\s+/g, ' ').trim();
  const normIdx = findBest(normFull, normNeedle, normPre, normPost);
  if (normIdx === -1) return null;
  const rawStart = map[normIdx];
  const rawEnd = map[normIdx + normNeedle.length - 1] + 1;
  return { start: rawStart, end: rawEnd };
}

function collectOpenShadowRoots(root, out = [], visited = new Set()) {
  if (!root || visited.has(root)) return out;
  visited.add(root);
  if (typeof root.querySelectorAll !== 'function') return out;
  let all;
  try {
    all = root.querySelectorAll('*');
  } catch (_) {
    return out;
  }
  for (const el of all) {
    if (!el || el.id === 'webnote-shadow-host') continue;
    if (el.shadowRoot && !visited.has(el.shadowRoot)) {
      out.push(el.shadowRoot);
      collectOpenShadowRoots(el.shadowRoot, out, visited);
    }
  }
  return out;
}

export function queryAllHighlightEls(selector = '.webnote-hl', root = typeof document !== 'undefined' ? document : null) {
  if (!root || typeof root.querySelectorAll !== 'function') return [];
  const results = [];
  const collectFrom = (r) => {
    try {
      r.querySelectorAll(selector).forEach((el) => results.push(el));
    } catch (_) {}
  };
  collectFrom(root);
  const shadows = collectOpenShadowRoots(root);
  for (const sr of shadows) collectFrom(sr);
  return results;
}

export function hasHighlightInDom(id, root = typeof document !== 'undefined' ? document : null) {
  if (!id || !root) return false;
  const sel = `.webnote-hl[data-wn="${id}"]`;
  if (root.querySelector?.(sel)) return true;
  const shadows = collectOpenShadowRoots(root);
  for (const sr of shadows) {
    if (sr.querySelector?.(sel)) return true;
  }
  return false;
}

function paintHighlightInRoot(hl, root, doc) {
  if (!root || !doc || typeof doc.createTreeWalker !== 'function') return 0;
  const walker = doc.createTreeWalker(root, 4, {
    acceptNode: (n) => (isSkippableHighlightParent(n.parentElement) ? 2 : 1),
  });

  const nodes = [];
  let fullText = '';
  let node;
  while ((node = walker.nextNode())) {
    nodes.push({ node, start: fullText.length, end: fullText.length + node.textContent.length });
    fullText += node.textContent;
  }

  const span = findHighlightMatchSpan(fullText, hl);
  if (!span) return 0;

  const matchNodes = nodes.filter((n) => n.end > span.start && n.start < span.end);
  let wrapped = 0;
  for (let i = matchNodes.length - 1; i >= 0; i--) {
    const nInfo = matchNodes[i];
    const nodeStart = Math.max(0, span.start - nInfo.start);
    const nodeEnd = Math.min(nInfo.node.textContent.length, span.end - nInfo.start);
    if (nodeStart >= nodeEnd) continue;
    try {
      if (wrapTextSliceWithMark(nInfo.node, nodeStart, nodeEnd, hl)) wrapped += 1;
    } catch (_) {}
  }
  return wrapped;
}

export function paintHighlight(hl, root = document.body) {
  if (!root || !hl?.text) return 0;
  const doc = root.ownerDocument || document;
  if (hasHighlightInDom(hl.id, doc)) return 0;

  const wrappedLight = paintHighlightInRoot(hl, root, doc);
  if (wrappedLight > 0) return wrappedLight;

  // Fallback: search open Shadow DOM trees (e.g. Web Components / Gemini / modern SPAs)
  const shadows = collectOpenShadowRoots(root);
  for (const sr of shadows) {
    const wrappedShadow = paintHighlightInRoot(hl, sr, doc);
    if (wrappedShadow > 0) return wrappedShadow;
  }
  return 0;
}
