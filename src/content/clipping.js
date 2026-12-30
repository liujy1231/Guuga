// Format-preserving webpage clipper, formula/MathML/KaTeX extractor, and offscreen clipboard fallback.
import { storeImageDataUrl } from './asset-client.js';
import { t } from './state.js';
import {
  normUrl,
  escapeCellPipesOutsideMath, escapeTableCellMd, isTableSeparatorLine,
  stripTexDelimiters, cleanExtractedTex, wrapBareLatexEnvs,
  normalizeAiMarkdown, looksLikeRawMarkdownSource, wrapInlineMarker,
  cleanDomMarkdownOutput, convertTsvToGfmTable, isPlausibleEmbeddedTex,
} from './parsers.js';
import {
  convertEmbeddedTsvToGfmTables, hasGfmTableBlock,
  matchFenceOpen, isFenceClose,
} from '../shared/table-core.mjs';
import {
  mathmlToLatex,
  extractMathJaxOrAltTex,
} from './formula/mathml-extractor.js';
import {
  katexHtmlToLatex as katexHtmlToLatexPure,
  wrapOrphanKatexBases,
} from './formula/katex-extractor.js';
import {
  extractCodeBlockLanguage,
  formatFencedCodeBlock,
  tryExtractCodeBlockContainer,
  tryExtractLineNumberCodeTable,
} from './editor/code-blocks.js';
import {
  notifyOversizedTable, parseHtmlTablesToMarkdown, convertHtmlTableElementToGfm,
} from './editor/tables.js';
import {
  isUiChromeNode, isAriaTableElement, convertAriaTableElementToGfm,
  renderChildrenWithOrphanTables, wrapOrphanTableHtml, wrapOrphanTableDomNodes,
  isTableOnlyClipboardBody,
} from './editor/table-extract.js';
import { isAtomicBlock } from './editor/blocks.js';

export function createClippingModule(deps) {
  const {
    state: st,
    applyPageNotesVisibility,
    applyStyle,
    clearSelectedFormulaBox,
    completeOnboardingShortcutTry,
    createNote,
    dataURLToBlob,
    defaultNoteTitle,
    ensureHostAttached,
    ensureTourDemoNoteData,
    findFormulaElement,
    getDeepWebpageSelection,
    getShadowSelection,
    isWebNoteFormulaOrFallbackImg,
    positionNote,
    renderNote,
    resolveHoveredTargetsAtPoint,
    saveNote,
    showToast,
    updateBadge,
    updateSidebarList,
  } = deps;

// ── Image Compression & Fetch ────────────────────────────────────────────────
function compressImageBlob(blob, maxWidth = 1200, quality = 0.85) {
  return new Promise((resolve, reject) => {
    if (blob.type === 'image/gif') {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
      return;
    }
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      let canvas = null;
      try {
        let w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
        if (w > maxWidth) { h = Math.round(h * (maxWidth / w)); w = maxWidth; }
        canvas = document.createElement('canvas');
        canvas.width = Math.max(1, w); canvas.height = Math.max(1, h);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        const outType = blob.type === 'image/png' && blob.size < 250000 ? 'image/png' : 'image/jpeg';
        const dataUrl = canvas.toDataURL(outType, quality);
        resolve(dataUrl);
      } catch (err) {
        reject(err);
      } finally {
        if (canvas) { canvas.width = 0; canvas.height = 0; }
        URL.revokeObjectURL(url);
      }
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Image decode error')); };
    img.src = url;
  });
}

function extractImgUrl(im) {
  if (!im) return '';
  return im.currentSrc || im.getAttribute('src') || im.getAttribute('data-src') || im.getAttribute('data-original') || im.src || '';
}

function canvasCaptureLoadedImage(imgEl, maxWidth = 1000, quality = 0.85) {
  let canvas = null;
  try {
    if (!imgEl || !imgEl.complete || !(imgEl.naturalWidth > 0)) return null;
    let w = imgEl.naturalWidth;
    let h = imgEl.naturalHeight;
    if (w > maxWidth) { h = Math.round(h * (maxWidth / w)); w = maxWidth; }
    canvas = document.createElement('canvas');
    canvas.width = Math.max(1, w);
    canvas.height = Math.max(1, h);
    canvas.getContext('2d').drawImage(imgEl, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', quality);
  } catch (_) {
    return null;
  } finally {
    if (canvas) { canvas.width = 0; canvas.height = 0; }
  }
}

async function fetchImageAsCompressedDataUrl(url, imgEl = null) {
  if (!url) return null;
  if (url.startsWith('wn-asset://')) return url;
  if (url.startsWith('data:image/')) return await storeImageDataUrl(url);
  if (url.startsWith('blob:')) {
    try {
      const blob = await (await fetch(url)).blob();
      const compressed = await compressImageBlob(blob, 1000, 0.85);
      return await storeImageDataUrl(compressed);
    } catch (_) {
      const localData = canvasCaptureLoadedImage(imgEl);
      return localData ? await storeImageDataUrl(localData) : url;
    }
  }
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ action: 'FETCH_IMAGE_DATA', url }, async (res) => {
      if (chrome.runtime.lastError || !res || !res.dataUrl) {
        const localData = canvasCaptureLoadedImage(imgEl);
        resolve(localData ? await storeImageDataUrl(localData) : url);
        return;
      }
      try {
        const blob = dataURLToBlob(res.dataUrl);
        const compressed = await compressImageBlob(blob, 1000, 0.85);
        resolve(await storeImageDataUrl(compressed));
      } catch (_) {
        resolve(await storeImageDataUrl(res.dataUrl));
      }
    });
  });
}

// MathML, MathJax v2/v3, img[alt], and KaTeX extractors live in ./formula/*.js.



// BARE_MATH_ENVS imported from ./parsers.js (src/shared/formula-markdown.mjs)



const NON_FORMULA_TAGS = new Set([
  'BODY', 'HTML', 'MAIN', 'ARTICLE', 'SECTION', 'P', 'UL', 'OL', 'LI',
  'TABLE', 'THEAD', 'TBODY', 'TFOOT', 'TR', 'TD', 'TH', 'BLOCKQUOTE',
  'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'STRONG', 'B', 'EM', 'I', 'DEL',
  'S', 'MARK', 'A', 'PRE', 'CODE'
]);

function isMathContainerEl(el) {
  if (!el || el.nodeType !== 1) return false;
  const tag = el.tagName.toUpperCase();
  if (NON_FORMULA_TAGS.has(tag)) return false;
  if (tag === 'MATH' || tag === 'MJX-CONTAINER') return true;
  const cls = typeof el.className === 'string' ? el.className : (el.getAttribute?.('class') || '');
  if (/\b(?:katex|katex-display|MathJax|MathJax_Display|mwe-math-element|math-inline|math-display|math-block|block-math|display-math|ztext-math)\b/i.test(cls)) {
    return true;
  }
  if (cls.includes('katex-html') && !el.parentElement?.querySelector?.('.katex-mathml, math, annotation')) {
    return true;
  }
  if ((tag === 'SPAN' || tag === 'DIV') &&
      !el.querySelector?.('p, ul, ol, li, table, h1, h2, h3, h4, h5, h6, strong, b, em, i, a, blockquote, pre, code, br') &&
      el.querySelector?.('.katex, .katex-html, .katex-display, math, mjx-container, .MathJax, .MathJax_Display, .mwe-math-element')) {
    const probe = el.cloneNode(true);
    probe.querySelectorAll('.katex, .katex-html, .katex-display, math, mjx-container, .MathJax, .MathJax_Display, .mwe-math-element').forEach(n => n.remove());
    if (!probe.textContent.replace(/\u200B|\u00A0/g, '').trim()) {
      return true;
    }
  }
  return false;
}

// isPlausibleEmbeddedTex imported from ./parsers.js (src/shared/formula-markdown.mjs)

function findEmbeddedLatexAttr(el, hasMathContext) {
  if (!el || el.nodeType !== 1 || !el.attributes) return null;
  const attrs = Array.from(el.attributes);
  const isMathAttrName = (n) => n.startsWith('data-') || n === 'copy-text' || /^(?:tex|latex|formula|katex|math-source|source-tex)$/.test(n);
  // Pass 1: self-identifying delimited TeX on any data-* / copy-text attribute
  for (const attr of attrs) {
    const name = attr.name.toLowerCase();
    if (!isMathAttrName(name) || !attr.value) continue;
    const parsed = stripTexDelimiters(attr.value);
    if (parsed.hadDelimiters && isPlausibleEmbeddedTex(attr.value, hasMathContext)) {
      return parsed;
    }
  }
  const technicalAttrRe = /(?:^data-(?:id|index|key|hash|uid|testid|track|spm|log|stat|type|role|state|status|mode|theme|lang|size|width|height|style|class|dir|pos|offset|line|col|node|token|block|inline)$|[-_](?:id|uid|key|index|hash|testid|type|role|state|status|mode|style|class)$)/i;
  const mathSemanticNameRe = /^data-(?:[a-z0-9-]*-)?(?:tex|latex|math|formula)(?:-[a-z0-9-]*)?$/i;

  if (!hasMathContext) {
    for (const attr of attrs) {
      const name = attr.name.toLowerCase();
      if (!mathSemanticNameRe.test(name) || technicalAttrRe.test(name) || !attr.value) continue;
      if (isPlausibleEmbeddedTex(attr.value, true)) {
        return stripTexDelimiters(attr.value);
      }
    }
    return null;
  }

  // Pass 2: undelimited TeX on a confirmed math container
  let best = null;
  let bestScore = 0;
  for (const attr of attrs) {
    const name = attr.name.toLowerCase();
    if (!isMathAttrName(name) || !attr.value || technicalAttrRe.test(name)) continue;
    if (!isPlausibleEmbeddedTex(attr.value, true)) continue;
    const parsed = stripTexDelimiters(attr.value);
    let score = 1;
    if (/[\\^_{}]/.test(parsed.tex)) score += 4;
    if (/[=+\-*/<>|∈∑∫∏√α-ωΑ-Ω⋆]/.test(parsed.tex)) score += 2;
    if (/(?:tex|math|formula|eqn|eq|src|source|raw|copy|text|val|content)/i.test(name)) score += 3;
    if (score > bestScore) {
      bestScore = score;
      best = parsed;
    }
  }
  return best;
}

function isFormulaBlockElement(el) {
  if (!el || el.nodeType !== 1) return false;
  const cls = typeof el.className === 'string' ? el.className : (el.getAttribute?.('class') || '');
  const disp = (el.getAttribute('display') || '').toLowerCase();
  if (/\b(?:katex-display|MathJax_Display|math-display|math-block|block-math|display-math|formula-block)\b/i.test(cls)) return true;
  if (disp === 'true' || disp === 'block') return true;
  if (el.tagName.toUpperCase() === 'MJX-CONTAINER' && el.hasAttribute('display') && disp !== 'false' && disp !== 'inline') return true;
  if (el.querySelector?.('.katex-display, .MathJax_Display, mjx-container[display]:not([display="false"]), math[display="block"], .math-display, .math-block, .mwe-math-fallback-image-display')) return true;
  if (/\b(?:math-inline|inline-math|katex-inline)\b/i.test(cls)) return false;
  if (el.tagName.toUpperCase() === 'DIV' && isMathContainerEl(el)) return true;
  return false;
}

const katexHtmlToLatex = (rootEl, mathOps = deps.MATH_OPS) => katexHtmlToLatexPure(rootEl, mathOps);

function extractFormulaTexFromElement(el) {
  if (!el || el.nodeType !== 1) return null;
  const tag = el.tagName.toUpperCase();
  if (NON_FORMULA_TAGS.has(tag)) return null;
  if (tag === 'SCRIPT' && (el.getAttribute('type') || '').startsWith('math/tex')) {
    return extractMathJaxOrAltTex(el, false);
  }

  const hasMathContext = isMathContainerEl(el);
  const isBlock = isFormulaBlockElement(el);

  // Tier 1: Standard W3C <annotation> inside a math container
  if (hasMathContext) {
    const ann = el.querySelector('annotation[encoding="application/x-tex"], annotation');
    if (ann && ann.textContent.trim()) {
      const parsed = stripTexDelimiters(ann.textContent);
      const cleaned = cleanExtractedTex(parsed.tex);
      if (cleaned) return { tex: cleaned, block: parsed.explicitBlock !== null ? parsed.explicitBlock : isBlock };
    }
  }

  // Tier 2: Generic data-* embedded LaTeX discovery (delimited anywhere, or undelimited on math containers)
  const ownAttrTex = findEmbeddedLatexAttr(el, hasMathContext);
  if (ownAttrTex) {
    const cleaned = cleanExtractedTex(ownAttrTex.tex);
    if (cleaned) {
      return { tex: cleaned, block: ownAttrTex.explicitBlock !== null ? ownAttrTex.explicitBlock : isBlock };
    }
  }
  if (hasMathContext) {
    const subCandidates = el.querySelectorAll('span, div, mjx-container, math');
    for (const sub of Array.from(subCandidates)) {
      if (sub.querySelector?.('p, ul, ol, li, table, h1, h2, h3, h4, h5, h6')) continue;
      const subAttrTex = findEmbeddedLatexAttr(sub, isMathContainerEl(sub) || hasMathContext);
      if (subAttrTex) {
        const cleaned = cleanExtractedTex(subAttrTex.tex);
        if (cleaned) {
          return { tex: cleaned, block: subAttrTex.explicitBlock !== null ? subAttrTex.explicitBlock : isBlock };
        }
      }
    }
  }

  if (!hasMathContext) return null;

  // Tier 3: Standard MathJax v2/v3 (<script type="math/tex">, <mjx-assistive-mml>) and <img alt>
  const mjOrAlt = extractMathJaxOrAltTex(el, isBlock);
  if (mjOrAlt) return mjOrAlt;

  // Tier 4: Standard W3C <math> (MathML)
  const mathEl = tag === 'MATH' ? el : el.querySelector('math');
  if (mathEl) {
    const converted = cleanExtractedTex(mathmlToLatex(mathEl));
    if (converted) return { tex: converted, block: isBlock };
  }

  // Tier 5: Standard KaTeX visual DOM (.katex-html) structural fallback
  const katexHtmlFallback = katexHtmlToLatex(el, deps.MATH_OPS);
  if (katexHtmlFallback) {
    return { tex: katexHtmlFallback, block: isBlock };
  }

  return null;
}

function extractMarkdownFromClipboardHtml(rawHtml, rawText = '') {
  if (!rawHtml || typeof rawHtml !== 'string') return null;
  const isSelfHtml = /wn-lp-token|wn-math-inline|wn-math-block|wn-table-block/.test(rawHtml);
  if (isSelfHtml) return null;

  let baseUrl = '';
  const srcM = rawHtml.match(/SourceURL:([^\r\n]+)/i);
  if (srcM && srcM[1]) {
    try { baseUrl = new URL(srcM[1].trim()).href; } catch (_) {}
  }

  const hasTableDom = /<(?:table|thead|tbody|tfoot|tr|td|th)\b|role\s*=\s*(?:"|')(?:table|grid|treegrid|rowgroup|row)(?:"|')/i.test(rawHtml);
  const hasMathDom = /(<math\b|<mjx-container\b|<annotation\b|class=(?:"|')[^"']*\b(?:katex|katex-html|mwe-math-element|MathJax|math-inline|math-display|math-block|ztext-math)\b|class=(?:"|')[^"']*\b(?:mord|mrel|mbin|vlist-t)\b|type=(?:"|')math\/tex|data-[a-z0-9-]+=(?:"|')\s*(?:\$\$|\$[^$]|\\\[|\\\()|data-[a-z0-9-]*(?:tex|math|formula)[a-z0-9-]*=|copy-text=(?:"|')\s*(?:\\\(|\\\[|\$))/i.test(rawHtml);
  const hasRichSemanticDom = /<(?:h[1-6]|ul|ol|li|strong|b|em|i|del|s|mark|blockquote|pre|code|hr|a)\b/i.test(rawHtml);

  const hasPlainText = typeof rawText === 'string' && rawText.trim().length > 0;
  if (!hasTableDom && hasPlainText && rawText.includes('\t') && convertTsvToGfmTable(rawText)) return null;
  if (!hasTableDom && !hasMathDom && !hasRichSemanticDom && hasPlainText) return null;
  const hasStructuralMarkdown = typeof rawText === 'string' && (
    /(?:^|\n)#{1,6} \S/.test(rawText) || /(?:^|\n)```/.test(rawText) ||
    /\*\*[^*\n]+\*\*/.test(rawText) || hasGfmTableBlock(rawText)
  );
  if (looksLikeRawMarkdownSource(rawText) && (!(hasMathDom && hasRichSemanticDom) || hasStructuralMarkdown)) return null;

  try {
    const doc = new DOMParser().parseFromString(wrapOrphanTableHtml(rawHtml), 'text/html');
    if (!doc?.body) return null;
    wrapOrphanTableDomNodes(doc.body);
    wrapOrphanKatexBases(doc.body);
    if (hasTableDom && isTableOnlyClipboardBody(doc.body)) {
      const parsedTbl = parseHtmlTablesToMarkdown(rawHtml, baseUrl);
      if (parsedTbl?.oversized) return parsedTbl;
      if (parsedTbl?.gfm) return { md: parsedTbl.gfm, isTableOnly: true };
      return null;
    }
    const oversizedRef = {};
    const md = cleanDomMarkdownOutput(domNodeToMarkdown(doc.body, { baseUrl: baseUrl || location.href, oversizedRef }));
    if (oversizedRef.oversized) return oversizedRef.oversized;
    if (md && !hasGfmTableBlock(md) && rawText.includes('\t') && convertTsvToGfmTable(rawText)) return null;
    if (md) return { md, isTableOnly: false };
  } catch (_) {}
  return null;
}

function domNodeToMarkdown(node, opts = {}) {
  if (!node) return '';
  const listDepth = opts.listDepth || 0;
  const inPre = !!opts.inPre;
  const baseUrl = opts.baseUrl || location.href;
  const oversizedRef = opts.oversizedRef || null;

  if (node.nodeType === 3) {
    if (inPre) return node.textContent;
    return node.textContent.replace(/\u00A0/g, ' ').replace(/[\r\n\t]+/g, ' ').replace(/ {2,}/g, ' ');
  }
  if (node.nodeType !== 1) return '';
  const tag = node.tagName.toUpperCase();
  if (['STYLE', 'NOSCRIPT', 'IFRAME', 'SVG', 'BUTTON', 'TEMPLATE', 'TEXTAREA', 'SELECT', 'CANVAS'].includes(tag)) return '';
  if (node.hasAttribute('hidden')) return '';
  const inlineStyle = (node.getAttribute('style') || '').toLowerCase().replace(/\s+/g, '');
  if (/display:none|visibility:hidden/.test(inlineStyle)) return '';
  const rawCls = typeof node.className === 'string' ? node.className : (node.getAttribute('class') || '');
  if (/\b(?:sr-only|visually-hidden|visuallyhidden|screen-reader-text)\b/i.test(rawCls) || (node.getAttribute('role') || '').toLowerCase() === 'toolbar') return '';
  if (tag === 'SCRIPT' && !(node.getAttribute('type') || '').startsWith('math/tex')) return '';
  if (tag === 'SCRIPT' && node.previousElementSibling && (node.previousElementSibling.classList?.contains('MathJax') || node.previousElementSibling.classList?.contains('MathJax_Display'))) return '';

  const formula = extractFormulaTexFromElement(node);
  if (formula && formula.tex) {
    let isBlockFormula = formula.block;
    if (!isBlockFormula && !opts.inlineOnly && (/\\begin\{/.test(formula.tex) || formula.tex.length >= 16)) {
      // A formula that sits alone between block siblings (no adjacent inline text) is a display formula.
      const parentTag = node.parentElement?.tagName?.toUpperCase() || '';
      const isSeparator = (el) => el.nodeType === 1 && /line-?break/i.test(typeof el.className === 'string' ? el.className : '') && !el.textContent.trim();
      const blockTags = new Set(['DIV', 'UL', 'OL', 'BLOCKQUOTE', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'HR', 'TABLE', 'PRE', 'P']);
      const neighborIsBlock = (start, dir) => {
        let sib = start;
        while (sib && (isSeparator(sib) || (sib.nodeType === 3 && !sib.textContent.trim()))) {
          sib = dir < 0 ? sib.previousSibling : sib.nextSibling;
        }
        if (!sib) return true;
        if (sib.nodeType !== 1) return false;
        return blockTags.has(sib.tagName.toUpperCase()) || isMathContainerEl(sib);
      };
      if (['DIV', 'BODY', 'BLOCKQUOTE', 'SECTION', 'ARTICLE', 'MAIN'].includes(parentTag) &&
          neighborIsBlock(node.previousSibling, -1) && neighborIsBlock(node.nextSibling, 1)) {
        isBlockFormula = true;
      }
    }
    return isBlockFormula ? `\n$$${formula.tex}$$\n` : `$${formula.tex}$`;
  }
  if (node.getAttribute('aria-hidden') === 'true' || isUiChromeNode(node)) return '';
  if ((node.classList.contains('katex-html') && node.parentElement?.querySelector?.('.katex-mathml, math, annotation')) ||
      node.classList.contains('MathJax_Preview') || tag === 'MJX-MATH' || tag === 'MJX-ASSISTIVE-MML') return '';

  const childOpts = { listDepth, inPre, baseUrl, oversizedRef };
  const childrenMd = (customOpts = childOpts) => {
    const res = renderChildrenWithOrphanTables(node, domNodeToMarkdown, customOpts, oversizedRef);
    if (oversizedRef?.oversized && !opts.oversizedRef) notifyOversizedTable(oversizedRef.oversized.rows, oversizedRef.oversized.cols);
    return res;
  };

  if (tag === 'BR') return '\n';
  if (tag === 'DIV' && /line-?break/i.test(typeof node.className === 'string' ? node.className : '') && !node.textContent.trim() && !node.children.length) return '\n';
  if (tag === 'HR') return '\n---\n';
  if (tag === 'IMG') {
    const alt = (node.getAttribute('alt') || '').trim();
    if (node.classList.contains('mwe-math-fallback-image-inline') || node.classList.contains('mwe-math-fallback-image-display')) {
      const tex = alt.replace(/^\{\\displaystyle\s*([\s\S]*)\}$/, '$1').trim();
      if (tex) return `$${tex}$`;
    }
    const src = node.getAttribute('src') || '';
    return src ? `\n![${alt || 'image'}](${src})\n` : '';
  }
  if (tag === 'STRONG' || tag === 'B') {
    const inner = childrenMd();
    return node.parentElement?.closest?.('strong, b, h1, h2, h3, h4, h5, h6') ? inner : wrapInlineMarker(inner, '**', '**');
  }
  if (tag === 'EM' || tag === 'I') {
    const inner = childrenMd();
    return node.parentElement?.closest?.('em, i') ? inner : wrapInlineMarker(inner, '*', '*');
  }
  if (tag === 'DEL' || tag === 'S') return wrapInlineMarker(childrenMd(), '~~', '~~');
  if (tag === 'MARK') return wrapInlineMarker(childrenMd(), '==', '==');
  if (tag === 'CODE') {
    if (inPre || (node.parentElement && node.parentElement.tagName === 'PRE')) {
      return childrenMd({ ...childOpts, inPre: true });
    }
    const txt = node.textContent.replace(/[\r\n]+/g, ' ').trim();
    return txt ? `\`${txt}\`` : '';
  }
  if (tag === 'PRE') {
    const codeEl = node.children.length === 1 && node.firstElementChild?.tagName === 'CODE'
      ? node.firstElementChild
      : node.querySelector('code');
    const lang = extractCodeBlockLanguage(node, codeEl);
    const codeTxt = (codeEl && node.children.length === 1
      ? domNodeToMarkdown(codeEl, { ...childOpts, inPre: true })
      : childrenMd({ ...childOpts, inPre: true }));
    return formatFencedCodeBlock(lang, codeTxt);
  }
  if (!inPre) {
    const codeContainerMd = tryExtractCodeBlockContainer(node, (preNode, codeEl) => (
      codeEl && preNode.children.length === 1
        ? domNodeToMarkdown(codeEl, { ...childOpts, inPre: true })
        : Array.from(preNode.childNodes || []).map((ch) => domNodeToMarkdown(ch, { ...childOpts, inPre: true })).join('')
    ));
    if (codeContainerMd !== null) return codeContainerMd;
  }
  if (tag === 'A') {
    const href = node.getAttribute('href') || '';
    const inner = childrenMd().trim();
    // If anchor wraps an image (e.g. MIT Vision Book clickable figures), keep raw image Markdown so it renders as an image!
    if (node.querySelector('img') || /^!\[/.test(inner)) return inner ? `\n${inner}\n` : '';
    return (href && /^https?:\/\//i.test(href) && inner) ? `[${inner}](${href})` : inner;
  }
  const cls = node.classList;
  const isCaptionOrNote = tag === 'FIGCAPTION' || tag === 'ASIDE' || node.getAttribute('role') === 'note' ||
    (cls && (cls.contains('figcaption') || cls.contains('figure-caption') || cls.contains('caption') ||
             cls.contains('sidenote') || cls.contains('marginnote') || cls.contains('column-margin')));
  if (isCaptionOrNote) {
    const inner = childrenMd().replace(/\s*\n\s*/g, ' ').trim();
    return inner ? `\n<small>${inner}</small>\n` : '';
  }
  if (/^H[1-6]$/.test(tag)) {
    const inner = childrenMd().replace(/\s*\n+\s*/g, ' ').trim();
    return inner ? `\n${'#'.repeat(Number(tag[1]))} ${inner}\n` : '';
  }
  if (tag === 'TABLE') {
    const codeFromTbl = tryExtractLineNumberCodeTable(node, (ch) => domNodeToMarkdown(ch, { ...childOpts, inPre: true }));
    if (codeFromTbl !== null) return codeFromTbl;
    const res = convertHtmlTableElementToGfm(node, baseUrl);
    if (res?.oversized) {
      if (oversizedRef) oversizedRef.oversized = res;
      else notifyOversizedTable(res.rows, res.cols);
      return '';
    }
    return res?.gfm ? `\n${res.gfm}\n` : '';
  }
  if (isAriaTableElement(node)) {
    const res = convertAriaTableElementToGfm(node, baseUrl);
    if (res?.oversized) { if (oversizedRef) oversizedRef.oversized = res; else notifyOversizedTable(res.rows, res.cols); return ''; }
    return res?.gfm ? `\n${res.gfm}\n` : '';
  }
  if (tag === 'BLOCKQUOTE') {
    const inner = childrenMd().trim();
    return inner ? '\n' + inner.split('\n').filter(l => l.trim()).map(l => `> ${l.trim()}`).join('\n') + '\n' : '';
  }

  const formatListItem = (li, prefix) => {
    const indentPrefix = '  '.repeat(Math.min(3, listDepth));
    const headParts = [];
    const nestedParts = [];
    const collectLiChild = (ch) => {
      if (ch.nodeType === 1) {
        const cTag = ch.tagName.toUpperCase();
        if (cTag === 'UL' || cTag === 'OL') {
          const sub = domNodeToMarkdown(ch, { ...childOpts, listDepth: listDepth + 1 }).replace(/^\n+|\n+$/g, '');
          if (sub) nestedParts.push(sub);
          return;
        }
        if ((cTag === 'DIV' || cTag === 'SECTION' || cTag === 'ARTICLE') && ch.querySelector(':scope > ul, :scope > ol')) {
          Array.from(ch.childNodes).forEach(collectLiChild);
          return;
        }
      }
      headParts.push(domNodeToMarkdown(ch, childOpts));
    };
    Array.from(li.childNodes).forEach(collectLiChild);
    const headRaw = headParts.join('').replace(/\n{2,}/g, '\n').replace(/^\n+|\n+$/g, '');
    const rawHeadLines = headRaw ? headRaw.split('\n') : [];
    const headLines = [];
    let fenceState = null;
    for (const rawLine of rawHeadLines) {
      if (fenceState) {
        headLines.push(rawLine);
        if (isFenceClose(rawLine, fenceState.char, fenceState.len)) fenceState = null;
        continue;
      }
      const fo = matchFenceOpen(rawLine);
      if (fo) {
        fenceState = fo;
        headLines.push(rawLine.trim());
        continue;
      }
      const trimmedLine = rawLine.trim();
      if (trimmedLine) headLines.push(trimmedLine);
    }
    const ordinal = prefix.match(/^\s*(-?\d+)\.\s+$/)?.[1];
    if (ordinal && headLines.length > 0) {
      const repeatedMarker = headLines[0].match(new RegExp(`^${ordinal}\\.($|\\s+)(.*)$`));
      if (repeatedMarker) {
        headLines.shift();
        const contentAfterMarker = repeatedMarker[2].trim();
        if (contentAfterMarker) headLines.unshift(contentAfterMarker);
      }
    }
    let itemStr = '';
    if (headLines.length > 0) {
      itemStr = `${indentPrefix}${prefix}${headLines[0]}`;
      for (let i = 1; i < headLines.length; i++) {
        itemStr += `\n${headLines[i]}`;
      }
    } else if (nestedParts.length > 0) {
      itemStr = `${indentPrefix}${prefix.trimEnd()}`;
    }
    if (nestedParts.length > 0) {
      itemStr = itemStr ? `${itemStr}\n${nestedParts.join('\n')}` : nestedParts.join('\n');
    }
    return itemStr;
  };

  if (tag === 'UL') {
    const items = Array.from(node.children).filter(c => c.tagName === 'LI').map(li => formatListItem(li, '- ')).filter(Boolean);
    return items.length ? `\n${items.join('\n')}\n` : '';
  }
  if (tag === 'OL') {
    const listItems = Array.from(node.children).filter(c => c.tagName === 'LI');
    const step = node.hasAttribute('reversed') ? -1 : 1;
    const parseInteger = (raw) => {
      if (raw == null || !/^[+-]?\d+$/.test(raw.trim())) return null;
      const value = Number(raw);
      return Number.isSafeInteger(value) ? value : null;
    };
    let nextNum = parseInteger(node.getAttribute('start')) ?? (step < 0 ? listItems.length : 1);
    const items = listItems.map((li) => {
      const itemNum = parseInteger(li.getAttribute('value')) ?? nextNum;
      nextNum = itemNum + step;
      return formatListItem(li, `${itemNum}. `);
    }).filter(Boolean);
    return items.length ? `\n${items.join('\n')}\n` : '';
  }
  if (tag === 'LI') {
    const pTag = node.parentElement?.tagName;
    if (pTag !== 'UL' && pTag !== 'OL') {
      const formatted = formatListItem(node, '- ');
      return formatted ? `\n${formatted}\n` : '';
    }
    return formatListItem(node, '');
  }

  let out = childrenMd();
  if (inPre) {
    if (['P', 'DIV', 'SECTION', 'ARTICLE', 'LABEL'].includes(tag)) {
      if (!out) return '';
      const hasTrailNl = out.endsWith('\n') || (node.nextSibling?.nodeType === 3 && node.nextSibling.textContent.startsWith('\n'));
      return hasTrailNl ? out : `${out}\n`;
    }
    return out;
  }
  if (tag === 'SPAN' && !node.querySelector('p, div, h1, h2, h3, h4, h5, h6, ul, ol, li, table, blockquote, pre')) {
    const isBoldAttr = node.getAttribute('data-wn-bold') === '1' || /font-weight\s*:\s*(?:bold|[6-9]00)/.test(inlineStyle);
    const isItalicAttr = node.getAttribute('data-wn-italic') === '1' || /font-style\s*:\s*italic/.test(inlineStyle);
    if (isBoldAttr && !node.closest('strong, b, h1, h2, h3, h4, h5, h6')) out = wrapInlineMarker(out, '**', '**');
    if (isItalicAttr && !node.closest('em, i')) out = wrapInlineMarker(out, '*', '*');
  } else {
    if (node.getAttribute('data-wn-bold') === '1' && !node.closest('strong, b, h1, h2, h3, h4, h5, h6')) out = wrapInlineMarker(out, '**', '**');
    if (node.getAttribute('data-wn-italic') === '1' && !node.closest('em, i')) out = wrapInlineMarker(out, '*', '*');
  }
  if (['P', 'DIV', 'SECTION', 'ARTICLE', 'LABEL'].includes(tag)) {
    const cleaned = out.replace(/^[ \t]+|[ \t]+$/g, '');
    return cleaned ? `\n${cleaned}\n` : '';
  }
  return out;
}

function cloneSelectionWithComputedStyles(range) {
  const tagged = [];
  const isBoldWeight = (cs) => {
    const fwStr = cs?.fontWeight || '';
    return fwStr === 'bold' || fwStr === 'bolder' || parseInt(fwStr, 10) >= 600;
  };
  const root = range.commonAncestorContainer.nodeType === 1 ? range.commonAncestorContainer : range.commonAncestorContainer.parentElement;
  if (root) {
    [root, ...Array.from(root.querySelectorAll('*'))].forEach((el) => {
      if (!range.intersectsNode(el)) return;
      if (el.closest('.katex, mjx-container, .mwe-math-element, .MathJax, math, pre, code') || isMathContainerEl(el)) return;
      if (['STRONG', 'B', 'EM', 'I', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'BODY', 'HTML', 'TABLE', 'THEAD', 'TBODY', 'TFOOT', 'TR', 'TH', 'TD'].includes(el.tagName)) return;
      try {
        const cs = getComputedStyle(el);
        const parentCs = el.parentElement ? getComputedStyle(el.parentElement) : null;
        if (isBoldWeight(cs) && !(parentCs && isBoldWeight(parentCs)) && !el.closest('strong, b, h1, h2, h3, h4, h5, h6')) {
          el.setAttribute('data-wn-bold', '1'); tagged.push([el, 'data-wn-bold']);
        }
        const parentFs = parentCs ? parentCs.fontStyle : 'normal';
        if (cs.fontStyle === 'italic' && parentFs !== 'italic' && !el.closest('em, i')) {
          el.setAttribute('data-wn-italic', '1'); tagged.push([el, 'data-wn-italic']);
        }
      } catch (_) {}
    });
  }
  const frag = range.cloneContents();
  tagged.forEach(([el, attr]) => el.removeAttribute(attr));
  return frag;
}

function getOrActivateTargetNote() {
  const cur = normUrl(location.href);
  const pageNotes = st.notes.filter(n => normUrl(n.url) === cur);
  const pool = [...pageNotes, ...st.globalNotes];
  let target = pool.find(n => n.id === st.activeNoteId) || pageNotes[pageNotes.length - 1] || st.globalNotes[st.globalNotes.length - 1];
  if (!target) {
    target = createNote({
      x: Math.max(20, (window.innerWidth || 900) - 340),
      y: 80, width: 320, height: 280,
      title: defaultNoteTitle(), content: '', focus: false,
    });
  }
  st.activeNoteId = target.id;
  if (!st.shadow?.querySelector(`#note-${target.id}`)) {
    ensureHostAttached();
    if (!st.shadow?.querySelector(`#note-${target.id}`)) renderNote(target);
  }
  if (target.displayMode === 'icon') {
    target.displayMode = 'full';
    const el = st.shadow?.querySelector(`#note-${target.id}`);
    if (el) { applyStyle(el, target); positionNote(el, target); }
  }
  return target;
}

async function clipToActiveNote(msg = {}) {
  const now = Date.now();
  if (!msg.tourSample && !msg.fromContextMenu && now - st.lastClipTriggerAt < 350) return;
  st.lastClipTriggerAt = now;

  const host = document.querySelector('#webnote-shadow-host');
  const pageHasFocus = typeof document.hasFocus === 'function' ? document.hasFocus() : true;
  const fromContextMenu = !!msg.fromContextMenu;
  const isOutsidePage = !pageHasFocus && !st.isPointerInPage;
  let clipMd = '';
  let fromClipboard = false;

  const convertRangeToMarkdown = async (range, rawText) => {
    const wrap = document.createElement('div');
    const ancestorEl = range.commonAncestorContainer.nodeType === 1 ? range.commonAncestorContainer : range.commonAncestorContainer.parentElement;
    const mathAncestor = findFormulaElement(ancestorEl);
    if (mathAncestor) {
      wrap.appendChild(mathAncestor.cloneNode(true));
    } else {
      wrap.appendChild(cloneSelectionWithComputedStyles(range));
      const startLi = ancestorEl?.closest?.('li');
      if (startLi && !wrap.querySelector('ul, ol, li')) {
        const li = document.createElement('li');
        while (wrap.firstChild) li.appendChild(wrap.firstChild);
        wrap.appendChild(li);
      }
    }

    wrapOrphanTableDomNodes(wrap);
    wrapOrphanKatexBases(wrap);
    const includedUrls = new Set();
    for (const im of Array.from(wrap.querySelectorAll('img'))) {
      if (isWebNoteFormulaOrFallbackImg(im)) continue;
      const src = extractImgUrl(im);
      if (src) {
        try {
          const absUrl = new URL(src, location.href).href;
          includedUrls.add(absUrl);
          im.setAttribute('src', await fetchImageAsCompressedDataUrl(absUrl, im));
        } catch (_) {}
      }
    }

    const oversizedRef = {};
    const domMd = cleanDomMarkdownOutput(domNodeToMarkdown(wrap, { oversizedRef }));
    if (oversizedRef.oversized) return oversizedRef.oversized;
    let md = domMd ? normalizeClippedMarkdown(domMd, { fromDom: true }) : normalizeClippedMarkdown(rawText || '');
    if (md && typeof md === 'object' && md.oversized) return md;
    if (msg.srcUrl && !includedUrls.has(msg.srcUrl)) {
      const imgData = await fetchImageAsCompressedDataUrl(msg.srcUrl);
      md = md ? `${md}\n\n![image](${imgData})` : `![image](${imgData})`;
    }
    return md;
  };

  const extractPageClipTarget = async () => {
    let md = '';

    // 1. Live webpage selection (standard, open st.shadow DOM, or form field)
    const liveSel = getDeepWebpageSelection();
    if (liveSel) {
      if (liveSel.range) {
        md = await convertRangeToMarkdown(liveSel.range, liveSel.text);
        if (md) {
          st.lastSelectionSnapshot = null;
          return md;
        }
      } else if (liveSel.text && liveSel.text.trim()) {
        st.lastSelectionSnapshot = null;
        return normalizeClippedMarkdown(liveSel.text);
      }
    }
    if (fromContextMenu) {
      if (msg.srcUrl) {
        const imgMd = `![image](${await fetchImageAsCompressedDataUrl(msg.srcUrl, st.lastImageTarget)})`;
        return (msg.text && msg.text.trim()) ? `${normalizeClippedMarkdown(msg.text)}\n\n${imgMd}` : imgMd;
      }
      if (msg.text && msg.text.trim()) return normalizeClippedMarkdown(msg.text);
      if (st.lastFormulaTarget && document.contains(st.lastFormulaTarget)) {
        const f = extractFormulaTexFromElement(st.lastFormulaTarget);
        if (f && f.tex) return f.block ? `$$${f.tex}$$` : `$${f.tex}$`;
      }
      if (st.lastImageTarget && document.contains(st.lastImageTarget)) {
        const rawSrc = extractImgUrl(st.lastImageTarget);
        if (rawSrc) {
          try {
            const absUrl = new URL(rawSrc, location.href).href;
            return `![image](${await fetchImageAsCompressedDataUrl(absUrl, st.lastImageTarget)})`;
          } catch (_) {}
        }
      }
      if (st.lastPageRange) {
        try {
          if (st.lastPageRange.startContainer?.isConnected && st.lastPageRange.endContainer?.isConnected) {
            const rMd = await convertRangeToMarkdown(st.lastPageRange, st.lastPageRange.toString());
            if (rMd) return rMd;
          }
        } catch (_) {}
      }
    }

    // 3. Explicitly selected unselectable formula box
    if (st.selectedFormulaEl && document.contains(st.selectedFormulaEl)) {
      const f = extractFormulaTexFromElement(st.selectedFormulaEl);
      if (f && f.tex) {
        md = f.block ? `$$${f.tex}$$` : `$${f.tex}$`;
        clearSelectedFormulaBox();
        return md;
      }
    }

    // 4. Hovered formula or hovered image under cursor (formula takes priority over image)
    const hovered = resolveHoveredTargetsAtPoint();
    if (hovered.formulaEl) {
      const f = extractFormulaTexFromElement(hovered.formulaEl);
      if (f && f.tex) {
        return f.block ? `$$${f.tex}$$` : `$${f.tex}$`;
      }
    }
    if (hovered.imgEl) {
      const rawSrc = extractImgUrl(hovered.imgEl);
      if (rawSrc) {
        try {
          const absUrl = new URL(rawSrc, location.href).href;
          return `![image](${await fetchImageAsCompressedDataUrl(absUrl, hovered.imgEl)})`;
        } catch (_) {}
      }
    }

    // 5. Fresh unconsumed selection snapshot (when pressing a shortcut briefly lost selection)
    if (!msg.tourSample && st.lastSelectionSnapshot && !st.lastSelectionSnapshot.consumed &&
        st.lastSelectionSnapshot.t >= st.lastPageMouseDownAt && Date.now() - st.lastSelectionSnapshot.t < 15000) {
      const snap = st.lastSelectionSnapshot;
      try {
        if (snap.range.startContainer.isConnected && snap.range.endContainer.isConnected && !(host && host.contains(snap.range.commonAncestorContainer))) {
          const snapMd = await convertRangeToMarkdown(snap.range, snap.text);
          if (snapMd) {
            snap.consumed = true;
            return snapMd;
          }
        }
      } catch (_) {}
    }

    return '';
  };

  const extractSubframeClipTarget = async () => {
    if (!msg.frameHtml && !msg.frameText) return '';
    let md = '';
    const includedUrls = new Set();
    if (msg.frameHtml) {
      try {
        const frameBaseUrl = msg.frameUrl || location.href;
        const doc = new DOMParser().parseFromString(wrapOrphanTableHtml(msg.frameHtml), 'text/html');
        if (doc?.body) {
          wrapOrphanTableDomNodes(doc.body);
          wrapOrphanKatexBases(doc.body);
          for (const im of Array.from(doc.body.querySelectorAll('img'))) {
            if (isWebNoteFormulaOrFallbackImg(im)) continue;
            const src = extractImgUrl(im);
            if (src) {
              try {
                const absUrl = new URL(src, frameBaseUrl).href;
                includedUrls.add(absUrl);
                im.setAttribute('src', await fetchImageAsCompressedDataUrl(absUrl));
              } catch (_) {}
            }
          }
          const oversizedRef = {};
          md = cleanDomMarkdownOutput(domNodeToMarkdown(doc.body, { baseUrl: frameBaseUrl, oversizedRef }));
          if (oversizedRef.oversized) return oversizedRef.oversized;
        }
      } catch (_) {}
    }
    md = md ? normalizeClippedMarkdown(md, { fromDom: true }) : normalizeClippedMarkdown(msg.frameText || '');
    if (md && typeof md === 'object' && md.oversized) return md;
    if (msg.srcUrl && !includedUrls.has(msg.srcUrl)) {
      const imgData = await fetchImageAsCompressedDataUrl(msg.srcUrl);
      md = md ? `${md}\n\n![image](${imgData})` : `![image](${imgData})`;
    }
    return md;
  };

  if (msg.frameHtml || msg.frameText) {
    const subRes = await extractSubframeClipTarget();
    if (subRes && typeof subRes === 'object' && subRes.oversized) {
      notifyOversizedTable(subRes.rows, subRes.cols);
      return;
    }
    if (subRes) clipMd = subRes;
  }

  const resolveOffscreenPayload = async (off) => {
    if (!off) return '';
    if (off.imageDataUrl) {
      try {
        const blob = dataURLToBlob(off.imageDataUrl);
        const compressed = await compressImageBlob(blob);
        const assetSrc = await storeImageDataUrl(compressed);
        return `![image](${assetSrc})`;
      } catch (_) {
        const assetSrc = await storeImageDataUrl(off.imageDataUrl);
        return `![image](${assetSrc})`;
      }
    }
    return resolveClipboardTextsToMarkdown(off.plain || '', off.html || '');
  };

  if (!clipMd && isOutsidePage && !fromContextMenu && !msg.tourSample) {
    // Focus & pointer are outside the webpage (e.g. Chrome Side Panel or Edge Sidebar/Copilot): prioritize clipboard
    const cbRes = msg.offscreenClipboard
      ? await resolveOffscreenPayload(msg.offscreenClipboard)
      : await readClipboardForNote();
    if (cbRes && typeof cbRes === 'object' && cbRes.oversized) {
      notifyOversizedTable(cbRes.rows, cbRes.cols);
      return;
    }
    if (cbRes) {
      clipMd = cbRes;
      fromClipboard = true;
    } else {
      const pageRes = await extractPageClipTarget();
      if (pageRes && typeof pageRes === 'object' && pageRes.oversized) { notifyOversizedTable(pageRes.rows, pageRes.cols); return; }
      clipMd = pageRes;
    }
  } else if (!clipMd) {
    const pageRes = await extractPageClipTarget();
    if (pageRes && typeof pageRes === 'object' && pageRes.oversized) { notifyOversizedTable(pageRes.rows, pageRes.cols); return; }
    clipMd = pageRes;
    if (!clipMd && !msg.tourSample) {
      const cbRes = msg.offscreenClipboard
        ? await resolveOffscreenPayload(msg.offscreenClipboard)
        : await readClipboardForNote();
      if (cbRes && typeof cbRes === 'object' && cbRes.oversized) {
        notifyOversizedTable(cbRes.rows, cbRes.cols);
        return;
      }
      if (cbRes) {
        clipMd = cbRes;
        fromClipboard = true;
      }
    }
  }

  const inTourStep9 = st.onboardingTourActive && st.onboardingTourState?.stepId === 'shortcuts-clip';
  if (!clipMd && inTourStep9) {
    const shSel = getShadowSelection();
    const shTxt = (shSel && !shSel.isCollapsed) ? shSel.toString().trim() : '';
    clipMd = shTxt || t('clip.sampleInline');
  }
  if (!clipMd) {
    showToast(t('clip.noSelection'));
    return;
  }
  st.urlExclusionOverridden = true;
  if (st.pageNotesHidden) {
    st.pageNotesHidden = false;
  }
  applyPageNotesVisibility();
  const target = inTourStep9
    ? ensureTourDemoNoteData(st.onboardingTourState)
    : getOrActivateTargetNote();
  const noteEl = st.shadow?.querySelector(`#note-${target.id}`);
  if (noteEl && noteEl._wnAppendMarkdown) {
    const ok = noteEl._wnAppendMarkdown(clipMd);
    if (ok === false) return;
  } else {
    target.content = target.content ? `${target.content}\n\n${clipMd}` : clipMd;
    saveNote(target);
  }
  if (inTourStep9 && st.onboardingTourState?.tourDemoNoteId === target.id) {
    st.onboardingTourState.tourDemoBaseline = target.content || '';
  }
  updateSidebarList();
  updateBadge();
  showToast(fromClipboard ? t('clip.clippedFromClipboard', { title: target.title }) : t('clip.clipped', { title: target.title }));
  if (inTourStep9) {
    completeOnboardingShortcutTry('clip', target);
  }
}

function readClipboardViaExecCommand() {
  const prevActive = st.shadow?.activeElement || null;
  const prevSel = getShadowSelection();
  const prevRange = (prevSel && prevSel.rangeCount > 0) ? prevSel.getRangeAt(0).cloneRange() : null;
  try {
    const ta = document.createElement('textarea');
    ta.setAttribute('aria-hidden', 'true');
    ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;width:1px;height:1px;opacity:0;pointer-events:none;';
    let plain = '';
    let html = '';
    const onPasteCapture = (ev) => {
      if (ev.clipboardData) {
        plain = ev.clipboardData.getData('text/plain') || '';
        html = ev.clipboardData.getData('text/html') || '';
      }
      ev.preventDefault();
      ev.stopPropagation();
      ev.stopImmediatePropagation();
    };
    ta.addEventListener('paste', onPasteCapture, true);
    document.body.appendChild(ta);
    ta.focus({ preventScroll: true });
    const ok = document.execCommand('paste');
    if (ok && !plain && ta.value) plain = ta.value;
    ta.removeEventListener('paste', onPasteCapture, true);
    ta.remove();
    return { plain, html };
  } catch (_) {
    return { plain: '', html: '' };
  } finally {
    if (prevActive && prevActive.isConnected && typeof prevActive.focus === 'function') {
      try { prevActive.focus({ preventScroll: true }); } catch (_) {}
    }
    if (prevRange) {
      try {
        const s = getShadowSelection();
        if (s) {
          s.removeAllRanges();
          s.addRange(prevRange);
        }
      } catch (_) {}
    }
  }
}

async function requestOffscreenClipboard() {
  try {
    const res = await chrome.runtime.sendMessage({ action: 'READ_CLIPBOARD_OFFSCREEN' });
    if (res && (res.plain || res.html || res.imageDataUrl)) return res;
  } catch (_) {}
  return null;
}

async function readRawClipboardPayload() {
  if (navigator.clipboard?.read) {
    try {
      const items = await navigator.clipboard.read();
      for (const item of items) {
        const imgType = item.types.find(t => t.startsWith('image/'));
        if (imgType) {
          const blob = await item.getType(imgType);
          return { plain: '', html: '', imageFile: blob };
        }
      }
      let plain = '';
      let html = '';
      for (const item of items) {
        if (!plain && item.types.includes('text/plain')) {
          plain = await (await item.getType('text/plain')).text();
        }
        if (!html && item.types.includes('text/html')) {
          html = await (await item.getType('text/html')).text();
        }
      }
      if (plain || html) return { plain, html, imageFile: null };
    } catch (_) {}
  }
  if (navigator.clipboard?.readText) {
    try {
      const plain = await navigator.clipboard.readText();
      if (plain) return { plain, html: '', imageFile: null };
    } catch (_) {}
  }
  const { plain, html } = readClipboardViaExecCommand();
  if (plain || html) return { plain, html, imageFile: null };
  // 4. MV3 Offscreen Document fallback (works even when page is unfocused / side panel has focus)
  const off = await requestOffscreenClipboard();
  if (off) {
    if (off.imageDataUrl) {
      try {
        return { plain: '', html: '', imageFile: dataURLToBlob(off.imageDataUrl) };
      } catch (_) {}
    }
    return { plain: off.plain || '', html: off.html || '', imageFile: null };
  }
  return { plain: '', html: '', imageFile: null };
}

function normalizeClippedMarkdown(raw, { fromDom = false } = {}) {
  if (!raw || typeof raw !== 'string') return '';
  if (!fromDom) { const tsv = convertTsvToGfmTable(raw); if (tsv?.oversized || typeof tsv === 'string') return tsv; }
  const normalized = normalizeAiMarkdown(raw).trim();
  const withEmbedded = convertEmbeddedTsvToGfmTables(normalized);
  return (withEmbedded?.oversized || typeof withEmbedded === 'string') ? withEmbedded : normalized;
}
function resolveClipboardTextsToMarkdown(plainTxt, htmlTxt) {
  const extracted = extractMarkdownFromClipboardHtml(htmlTxt, plainTxt);
  if (extracted?.oversized) return extracted;
  if (extracted?.md) return normalizeClippedMarkdown(extracted.md, { fromDom: true });
  return plainTxt && plainTxt.trim() ? normalizeClippedMarkdown(plainTxt) : '';
}

async function readClipboardForNote() {
  let clipMd = '';
  // 1. Try modern Clipboard API (supports both images and rich text)
  if (navigator.clipboard?.read) {
    try {
      const items = await navigator.clipboard.read();
      for (const item of items) {
        const imgType = item.types.find(t => t.startsWith('image/'));
        if (imgType) {
          const blob = await item.getType(imgType);
          const dataUrl = await compressImageBlob(blob);
          const assetSrc = await storeImageDataUrl(dataUrl);
          return `![image](${assetSrc})`;
        }
      }
      let plainTxt = '';
      let htmlTxt = '';
      for (const item of items) {
        if (!plainTxt && item.types.includes('text/plain')) {
          plainTxt = await (await item.getType('text/plain')).text();
        }
        if (!htmlTxt && item.types.includes('text/html')) {
          htmlTxt = await (await item.getType('text/html')).text();
        }
      }
      const resolved = resolveClipboardTextsToMarkdown(plainTxt, htmlTxt);
      if (resolved && typeof resolved === 'object' && resolved.oversized) return resolved;
      if (resolved) clipMd = resolved;
    } catch (_) {}
  }

  // 2. Fallback: readText (when document is focused)
  if (!clipMd && navigator.clipboard?.readText) {
    try {
      const txt = await navigator.clipboard.readText();
      const resolved = resolveClipboardTextsToMarkdown(txt, '');
      if (resolved && typeof resolved === 'object' && resolved.oversized) return resolved;
      if (resolved) clipMd = resolved;
    } catch (_) {}
  }

  // 3. Fallback: execCommand('paste') with clipboardRead permission
  if (!clipMd) {
    const { plain, html } = readClipboardViaExecCommand();
    const resolved = resolveClipboardTextsToMarkdown(plain, html);
    if (resolved && typeof resolved === 'object' && resolved.oversized) return resolved;
    if (resolved) clipMd = resolved;
  }

  // 4. Fallback: MV3 Offscreen Document clipboard read (reliable even when sidebar/side panel holds focus)
  if (!clipMd) {
    const off = await requestOffscreenClipboard();
    if (off) {
      if (off.imageDataUrl) {
        try {
          const blob = dataURLToBlob(off.imageDataUrl);
          const dataUrl = await compressImageBlob(blob);
          const assetSrc = await storeImageDataUrl(dataUrl);
          return `![image](${assetSrc})`;
        } catch (_) {
          const assetSrc = await storeImageDataUrl(off.imageDataUrl);
          return `![image](${assetSrc})`;
        }
      }
      const resolved = resolveClipboardTextsToMarkdown(off.plain || '', off.html || '');
      if (resolved && typeof resolved === 'object' && resolved.oversized) return resolved;
      if (resolved) clipMd = resolved;
    }
  }

  return clipMd;
}

async function clipFromClipboardToActiveNote(preferredNote = null, opts = {}) {
  const inTourStep9 = st.onboardingTourActive && st.onboardingTourState?.stepId === 'shortcuts-clip';
  let clipMd = await readClipboardForNote();
  if (clipMd && typeof clipMd === 'object' && clipMd.oversized) {
    notifyOversizedTable(clipMd.rows, clipMd.cols);
    return;
  }
  if (!clipMd && (inTourStep9 || opts.tourSample)) {
    clipMd = t('clip.sampleAi');
  }
  if (!clipMd) {
    showToast(t('clip.clipboardEmpty'));
    return;
  }
  st.urlExclusionOverridden = true;
  if (st.pageNotesHidden) {
    st.pageNotesHidden = false;
  }
  applyPageNotesVisibility();
  if (preferredNote?.id) st.activeNoteId = preferredNote.id;
  const target = inTourStep9
    ? ensureTourDemoNoteData(st.onboardingTourState)
    : getOrActivateTargetNote();
  const noteEl = st.shadow?.querySelector(`#note-${target.id}`);
  if (noteEl && noteEl._wnAppendMarkdown) {
    const ok = noteEl._wnAppendMarkdown(clipMd);
    if (ok === false) return;
  } else {
    target.content = target.content ? `${target.content}\n\n${clipMd}` : clipMd;
    saveNote(target);
  }
  if (inTourStep9 && st.onboardingTourState?.tourDemoNoteId === target.id) {
    st.onboardingTourState.tourDemoBaseline = target.content || '';
  }
  updateSidebarList();
  updateBadge();
  showToast(t('clip.clippedFromClipboard', { title: target.title }));
  if (inTourStep9) {
    completeOnboardingShortcutTry('clip', target);
  }
}


  return {
    compressImageBlob,
    extractImgUrl,
    canvasCaptureLoadedImage,
    fetchImageAsCompressedDataUrl,
    isMathContainerEl,
    findEmbeddedLatexAttr,
    isFormulaBlockElement,
    katexHtmlToLatex,
    extractFormulaTexFromElement,
    wrapOrphanKatexBases,
    extractMarkdownFromClipboardHtml,
    domNodeToMarkdown,
    cloneSelectionWithComputedStyles,
    getOrActivateTargetNote,
    clipToActiveNote,
    readClipboardViaExecCommand,
    requestOffscreenClipboard,
    readRawClipboardPayload,
    resolveClipboardTextsToMarkdown,
    readClipboardForNote,
    clipFromClipboardToActiveNote,
  };
}
