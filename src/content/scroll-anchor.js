// Shared scroll-container detection, stable selector generation, and pinned-coordinate math
// for both pinned sticky notes and SVG drawings across window-scroll and inner-scroll SPAs.

export function getWindowScrollOffset(win = typeof window !== 'undefined' ? window : null, doc = typeof document !== 'undefined' ? document : null) {
  const x = win?.scrollX || doc?.documentElement?.scrollLeft || doc?.body?.scrollLeft || 0;
  const y = win?.scrollY || doc?.documentElement?.scrollTop || doc?.body?.scrollTop || 0;
  return { x, y };
}

export function getParentAcrossShadow(node) {
  if (!node) return null;
  if (node.parentElement) return node.parentElement;
  const root = typeof node.getRootNode === 'function' ? node.getRootNode() : null;
  if (root && root !== node && root.host) return root.host;
  return null;
}

export function isDocumentWindowScrollable(
  doc = typeof document !== 'undefined' ? document : null,
  win = typeof window !== 'undefined' ? window : null,
) {
  if (!doc) return false;
  const vh = win?.innerHeight || doc.documentElement?.clientHeight || 0;
  if (vh <= 0) return false;
  const docH = Math.max(doc.documentElement?.scrollHeight || 0, doc.body?.scrollHeight || 0);
  return docH > vh + 24;
}

export function isScrollableContainer(el, {
  allowUnoverflowed = false,
  doc = typeof document !== 'undefined' ? document : null,
  win = typeof window !== 'undefined' ? window : null,
} = {}) {
  if (!el || el.nodeType !== 1) return false;
  if (doc && (el === doc.documentElement || el === doc.body)) return false;
  if (el.id === 'webnote-shadow-host') return false;
  const getCS = typeof getComputedStyle === 'function' ? getComputedStyle : null;
  if (!getCS) return false;
  let cs;
  try {
    cs = getCS(el);
  } catch (_) {
    return false;
  }
  if (!cs) return false;
  const oy = cs.overflowY;
  const scrollYStyle = oy === 'auto' || oy === 'scroll' || oy === 'overlay';
  // Never bind horizontal-only overflow elements (wide math, code blocks, tables).
  if (!scrollYStyle) return false;

  const cw = el.clientWidth || 0;
  const ch = el.clientHeight || 0;
  // Reject tiny widgets / dropdowns / mini boxes.
  if (cw < 260 || ch < 180) return false;

  // On standard window-scrolling documents, ignore auxiliary narrow sidebars (e.g. TOC navs).
  if (isDocumentWindowScrollable(doc, win)) {
    const vw = win?.innerWidth || doc?.documentElement?.clientWidth || 0;
    if (vw > 0 && cw < Math.max(320, vw * 0.55)) return false;
  }

  const canScrollY = el.scrollHeight > ch + 2;
  if (canScrollY) return true;

  if (allowUnoverflowed && cw >= 320 && ch >= 200) {
    return true;
  }
  return false;
}

function isWebNoteHostNode(el) {
  return !!(el && (el.id === 'webnote-shadow-host' || el.closest?.('#webnote-shadow-host')));
}

function collectCandidateElementsAtPoint(clientX, clientY, doc) {
  if (!doc || typeof doc.elementsFromPoint !== 'function') return [];
  const raw = doc.elementsFromPoint(clientX, clientY) || [];
  const out = [];
  const seen = new Set();
  const push = (el) => {
    if (!el || seen.has(el) || isWebNoteHostNode(el)) return;
    seen.add(el);
    out.push(el);
  };
  for (const el of raw) {
    if (!el || isWebNoteHostNode(el)) continue;
    push(el);
    let cur = el;
    let guard = 0;
    while (cur && cur.shadowRoot && guard++ < 4) {
      const inner = typeof cur.shadowRoot.elementsFromPoint === 'function'
        ? cur.shadowRoot.elementsFromPoint(clientX, clientY)
        : [];
      let nextHost = null;
      for (const sEl of inner) {
        push(sEl);
        if (!nextHost && sEl !== cur && sEl.shadowRoot) nextHost = sEl;
      }
      cur = nextHost;
    }
  }
  return out;
}

export function findScrollContainerAtPoint(clientX, clientY, doc = typeof document !== 'undefined' ? document : null) {
  const candidates = collectCandidateElementsAtPoint(clientX, clientY, doc);
  if (!candidates.length) return null;

  // Pass 1: find an actually overflowed scrollable container across the full hit stack (never stop at a top overlay)
  for (const el of candidates) {
    let cur = el;
    let guard = 0;
    while (cur && cur !== doc.body && cur !== doc.documentElement && guard++ < 40) {
      if (isScrollableContainer(cur, { allowUnoverflowed: false, doc })) return cur;
      cur = getParentAcrossShadow(cur);
    }
  }

  // Pass 2: fallback for SPAs whose main scroll pane isn't overflowed yet (e.g. short email or new chat)
  for (const el of candidates) {
    let cur = el;
    let guard = 0;
    while (cur && cur !== doc.body && cur !== doc.documentElement && guard++ < 40) {
      if (isScrollableContainer(cur, { allowUnoverflowed: true, doc })) return cur;
      cur = getParentAcrossShadow(cur);
    }
  }
  return null;
}

export function findScrollContainerForRect(rect, doc = typeof document !== 'undefined' ? document : null) {
  if (!rect || !doc) return null;
  const cx = rect.left + Math.max(8, (rect.width || 0) / 2);
  const cy = rect.top + Math.max(8, (rect.height || 0) / 2);
  const points = [
    [cx, cy],
    [rect.left + 16, rect.top + 16],
    [rect.left + Math.max(16, (rect.width || 0) - 16), rect.top + 16],
    [rect.left + 16, rect.top + Math.max(16, (rect.height || 0) - 16)],
  ];
  for (const [px, py] of points) {
    const hit = findScrollContainerAtPoint(px, py, doc);
    if (hit) return hit;
  }
  return null;
}

export function isLikelyDynamicId(id) {
  if (!id || typeof id !== 'string') return true;
  if (/^\d/.test(id)) return true;
  if (id.includes(':')) return true; // Closure/React/Gmail dynamic IDs like ":2k" or ":r1:"
  if (/^[a-z]{1,2}\d{3,}$/i.test(id)) return true;
  if (/[0-9a-f]{8}-[0-9a-f]{4}/i.test(id)) return true;
  return false;
}

function escapeCssIdent(str) {
  if (typeof CSS !== 'undefined' && typeof CSS.escape === 'function') return CSS.escape(str);
  return String(str).replace(/([^\w-])/g, '\\$1');
}

function isUniqueSelectorForEl(sel, el, doc) {
  if (!sel || !doc) return false;
  try {
    const matches = doc.querySelectorAll(sel);
    return matches.length === 1 && matches[0] === el;
  } catch (_) {
    return false;
  }
}

export function getScrollContainerSelector(el, doc = typeof document !== 'undefined' ? document : null) {
  if (!el || !doc || el === doc.body || el === doc.documentElement) return null;
  // Elements inside a ShadowRoot cannot be matched by document.querySelector; climb to their light-DOM host
  let target = el;
  const root = typeof target.getRootNode === 'function' ? target.getRootNode() : null;
  if (root && root !== doc && root.host) return null;

  if (target.id && !isLikelyDynamicId(target.id)) {
    const sel = `#${escapeCssIdent(target.id)}`;
    if (isUniqueSelectorForEl(sel, target, doc)) return sel;
  }
  const testId = target.getAttribute?.('data-testid');
  if (testId) {
    const sel = `[data-testid="${escapeCssIdent(testId)}"]`;
    if (isUniqueSelectorForEl(sel, target, doc)) return sel;
  }
  const role = target.getAttribute?.('role');
  if (role === 'main') {
    const sel = '[role="main"]';
    if (isUniqueSelectorForEl(sel, target, doc)) return sel;
  }
  if (target.tagName === 'MAIN' && isUniqueSelectorForEl('main', target, doc)) {
    return 'main';
  }
  const ariaLabel = target.getAttribute?.('aria-label');
  if (ariaLabel && ariaLabel.length <= 80 && !/[\r\n"\\]/.test(ariaLabel)) {
    const sel = `${target.tagName.toLowerCase()}[aria-label="${escapeCssIdent(ariaLabel)}"]`;
    if (isUniqueSelectorForEl(sel, target, doc)) return sel;
  }

  const parts = [];
  let cur = target;
  let guard = 0;
  while (cur && cur !== doc.body && cur !== doc.documentElement && guard++ < 20) {
    let seg = cur.tagName.toLowerCase();
    if (cur.id && !isLikelyDynamicId(cur.id)) {
      parts.unshift(`#${escapeCssIdent(cur.id)}`);
      const cand = parts.join(' > ');
      if (isUniqueSelectorForEl(cand, target, doc)) return cand;
      break;
    }
    const parent = cur.parentElement;
    if (parent) {
      const sameTag = Array.from(parent.children).filter(c => c.tagName === cur.tagName);
      if (sameTag.length > 1) {
        seg += `:nth-of-type(${sameTag.indexOf(cur) + 1})`;
      }
    }
    parts.unshift(seg);
    const cand = parts.join(' > ');
    if (isUniqueSelectorForEl(cand, target, doc)) return cand;
    cur = parent;
  }

  if (parts.length) {
    const rooted = `body > ${parts.join(' > ')}`;
    if (isUniqueSelectorForEl(rooted, target, doc)) return rooted;
    const raw = parts.join(' > ');
    if (isUniqueSelectorForEl(raw, target, doc)) return raw;
  }
  return null;
}

export function resolveScrollContainer(selStr, cache, doc = typeof document !== 'undefined' ? document : null) {
  if (!selStr || selStr === '__window__' || !doc) return null;
  const cached = cache?.get?.(selStr);
  if (cached && cached.isConnected) return cached;
  try {
    const found = doc.querySelector(selStr);
    if (found) cache?.set?.(selStr, found);
    else cache?.delete?.(selStr);
    return found;
  } catch (_) {
    return null;
  }
}

export function computePinnedAnchor(clientLeft, clientTop, container, win, doc) {
  if (container && container.isConnected && typeof container.getBoundingClientRect === 'function') {
    const r = container.getBoundingClientRect();
    const sel = getScrollContainerSelector(container, doc);
    if (sel) {
      return {
        pageX: clientLeft - r.left + (container.scrollLeft || 0),
        pageY: clientTop - r.top + (container.scrollTop || 0),
        scrollSelector: sel,
      };
    }
  }
  const { x: winX, y: winY } = getWindowScrollOffset(win, doc);
  return {
    pageX: clientLeft + winX,
    pageY: clientTop + winY,
    scrollSelector: null,
  };
}

export function computePinnedViewportPos(note, container, win, doc) {
  if (note?.scrollSelector) {
    if (container && container.isConnected && typeof container.getBoundingClientRect === 'function') {
      const r = container.getBoundingClientRect();
      return {
        left: r.left - (container.scrollLeft || 0) + (note.pageX ?? 0),
        top: r.top - (container.scrollTop || 0) + (note.pageY ?? 0),
        unresolved: false,
      };
    }
    return {
      left: note.x ?? 60,
      top: note.y ?? 120,
      unresolved: true,
    };
  }
  const { x: winX, y: winY } = getWindowScrollOffset(win, doc);
  return {
    left: (note?.pageX ?? 0) - winX,
    top: (note?.pageY ?? 0) - winY,
    unresolved: false,
  };
}

export function computePinnedContainerClip(noteRect, containerRect) {
  if (!noteRect || !containerRect || containerRect.width <= 0 || containerRect.height <= 0) {
    return { clipPath: '', clippedOut: false };
  }
  const nLeft = noteRect.left;
  const nTop = noteRect.top;
  const nRight = noteRect.right ?? (nLeft + (noteRect.width || 0));
  const nBottom = noteRect.bottom ?? (nTop + (noteRect.height || 0));
  const cLeft = containerRect.left;
  const cTop = containerRect.top;
  const cRight = containerRect.right ?? (cLeft + containerRect.width);
  const cBottom = containerRect.bottom ?? (cTop + containerRect.height);

  if (nBottom <= cTop || nTop >= cBottom || nRight <= cLeft || nLeft >= cRight) {
    return { clipPath: 'inset(100%)', clippedOut: true };
  }
  const topInset = Math.max(0, Math.round((cTop - nTop) * 10) / 10);
  const rightInset = Math.max(0, Math.round((nRight - cRight) * 10) / 10);
  const bottomInset = Math.max(0, Math.round((nBottom - cBottom) * 10) / 10);
  const leftInset = Math.max(0, Math.round((cLeft - nLeft) * 10) / 10);
  if (topInset === 0 && rightInset === 0 && bottomInset === 0 && leftInset === 0) {
    return { clipPath: '', clippedOut: false };
  }
  return {
    clipPath: `inset(${topInset}px ${rightInset}px ${bottomInset}px ${leftInset}px)`,
    clippedOut: false,
  };
}

function formatCoord(n) {
  return Number.isInteger(n) ? String(n) : String(Math.round(n * 10) / 10);
}

export function promoteDrawingIfCrossesContainer(
  drawing,
  container,
  win = typeof window !== 'undefined' ? window : null,
  doc = typeof document !== 'undefined' ? document : null,
  marginPx = 12,
) {
  if (!drawing || !drawing.scrollSelector || !container || !container.isConnected || typeof container.getBoundingClientRect !== 'function') {
    return false;
  }
  const r = container.getBoundingClientRect();
  if (!r || r.width <= 0 || r.height <= 0) return false;
  const cRight = r.right ?? (r.left + r.width);
  const cBottom = r.bottom ?? (r.top + r.height);
  const baseVx = r.left - (container.scrollLeft || 0);
  const baseVy = r.top - (container.scrollTop || 0);

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  const includePt = (x, y) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  };

  if (drawing.type === 'path' && typeof drawing.data === 'string') {
    const re = /([ML])\s*(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g;
    let m;
    while ((m = re.exec(drawing.data)) !== null) {
      includePt(Number(m[2]), Number(m[3]));
    }
  } else if (drawing.type === 'line' || drawing.type === 'arrow') {
    includePt(Number(drawing.x1), Number(drawing.y1));
    includePt(Number(drawing.x2), Number(drawing.y2));
  } else if (drawing.type === 'ellipse') {
    const cx = Number(drawing.cx);
    const cy = Number(drawing.cy);
    const rx = Number(drawing.rx);
    const ry = Number(drawing.ry);
    includePt(cx - rx, cy - ry);
    includePt(cx + rx, cy + ry);
  } else if (drawing.x !== undefined && drawing.y !== undefined) {
    const x = Number(drawing.x);
    const y = Number(drawing.y);
    const w = Number(drawing.w) || 0;
    const h = Number(drawing.h) || 0;
    includePt(x, y);
    includePt(x + w, y + h);
  }

  if (!Number.isFinite(minX)) return false;
  const minVx = minX + baseVx;
  const maxVx = maxX + baseVx;
  const minVy = minY + baseVy;
  const maxVy = maxY + baseVy;
  const crosses =
    minVx < r.left - marginPx ||
    maxVx > cRight + marginPx ||
    minVy < r.top - marginPx ||
    maxVy > cBottom + marginPx;
  if (!crosses) return false;

  const { x: winX, y: winY } = getWindowScrollOffset(win, doc);
  const dx = baseVx + winX;
  const dy = baseVy + winY;

  if (drawing.type === 'path' && typeof drawing.data === 'string') {
    drawing.data = drawing.data.replace(/([ML])\s*(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g, (_, cmd, xs, ys) =>
      `${cmd} ${formatCoord(Number(xs) + dx)} ${formatCoord(Number(ys) + dy)}`,
    );
  } else if (drawing.type === 'line' || drawing.type === 'arrow') {
    drawing.x1 = formatCoord(Number(drawing.x1) + dx);
    drawing.y1 = formatCoord(Number(drawing.y1) + dy);
    drawing.x2 = formatCoord(Number(drawing.x2) + dx);
    drawing.y2 = formatCoord(Number(drawing.y2) + dy);
  } else if (drawing.type === 'ellipse') {
    drawing.cx = formatCoord(Number(drawing.cx) + dx);
    drawing.cy = formatCoord(Number(drawing.cy) + dy);
  } else if (drawing.x !== undefined && drawing.y !== undefined) {
    drawing.x = formatCoord(Number(drawing.x) + dx);
    drawing.y = formatCoord(Number(drawing.y) + dy);
  }
  delete drawing.scrollSelector;
  return true;
}
