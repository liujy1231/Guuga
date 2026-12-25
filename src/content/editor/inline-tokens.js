
import { escapeHtml } from '../parsers.js';
import { t } from '../state.js';

export const INLINE_TOKEN_RE = /(\$\$[^$\n]+\$\$|\$[^$\n]+\$|!\[[^\]]*\]\((?:https?:\/\/|data:image\/|blob:|wn-asset:\/\/)[^)\s]+\)|\[[^\]\n]+\]\(https?:\/\/[^)\s]+\)|\*\*(?!\s+\*\*)(?:[^*$`\n]+|\$(?:(?!\*\*)[^$\n])+\$|`(?:(?!\*\*)[^`\n])+`|\$(?!(?:(?!\*\*)[^$\n])+\$)|`(?!(?:(?!\*\*)[^`\n])+`))+\*\*|~~[^~\n]+~~|==[^=\n]+==|`[^`\n]+`|%%[^%\n]+%%|\*[^\s*](?:[^*\n]*[^\s*])?\*)/g;

export const TOKEN_SPEC = {
  bold:      { open: '**', close: '**' },
  italic:    { open: '*',  close: '*'  },
  strike:    { open: '~~', close: '~~' },
  highlight: { open: '==', close: '==' },
  code:      { open: '`',  close: '`'  },
  math:      { open: '$',  close: '$'  },
  mathblk:   { open: '$$', close: '$$' },
  comment:   { open: '%%', close: '%%' },
};

export function normalizeBareLatexSymbols(tex) {
  return window.WNRender.normalizeBareLatexSymbols(tex);
}

export function splitTopLevelLatex(str, sep) {
  return window.WNRender.splitTopLevelLatex(str, sep);
}

export function renderLatexToHtml(tex, displayMode = false) {
  return window.WNRender.renderLatexToHtml(tex, displayMode);
}

export function highlightLatexSource(rawMath) {
  let out = '', i = 0;
  while (i < rawMath.length) {
    const ch = rawMath[i];
    if (ch === '\\') {
      const m = rawMath.slice(i).match(/^\\[a-zA-Z]+|^\\[^a-zA-Z]/);
      if (m) { out += `<span class="wn-tok-cmd">${escapeHtml(m[0])}</span>`; i += m[0].length; continue; }
    }
    if (ch === '_' || ch === '^') { out += `<span class="wn-tok-op">${ch}</span>`; i++; }
    else if ('{}()[]'.includes(ch)) { out += `<span class="wn-tok-brace">${ch}</span>`; i++; }
    else if (/[0-9]/.test(ch)) {
      const m = rawMath.slice(i).match(/^\d+(?:\.\d+)?/);
      out += `<span class="wn-tok-num">${m[0]}</span>`; i += m[0].length;
    } else if (/[a-zA-Z]/.test(ch)) { out += `<span class="wn-tok-var">${ch}</span>`; i++; }
    else { out += escapeHtml(ch); i++; }
  }
  return out;
}

export function detectTokenKind(raw) {
  if (raw.length > 4 && raw.startsWith('$$') && raw.endsWith('$$') && !/^\$+$/.test(raw)) return ['mathblk', raw.slice(2, -2)];
  if (raw.length > 2 && raw.startsWith('$') && raw.endsWith('$') && !/^\$+$/.test(raw)) return ['math', raw.slice(1, -1)];
  if (raw.length > 4 && raw.startsWith('**') && raw.endsWith('**') && !/^\*+$/.test(raw)) return ['bold', raw.slice(2, -2)];
  if (raw.length > 4 && raw.startsWith('~~') && raw.endsWith('~~') && !/^~+$/.test(raw)) return ['strike', raw.slice(2, -2)];
  if (raw.length > 4 && raw.startsWith('==') && raw.endsWith('==') && !/^=+$/.test(raw)) return ['highlight', raw.slice(2, -2)];
  if (raw.length > 2 && raw.startsWith('`') && raw.endsWith('`') && !/^`+$/.test(raw)) return ['code', raw.slice(1, -1)];
  if (raw.length > 4 && raw.startsWith('%%') && raw.endsWith('%%') && !/^%+$/.test(raw)) return ['comment', raw.slice(2, -2)];
  if (raw.length > 2 && raw.startsWith('*') && raw.endsWith('*') && !/^\*+$/.test(raw)) return ['italic', raw.slice(1, -1)];
  if (raw.startsWith('![')) return ['img', raw];
  if (raw.startsWith('[')) return ['link', raw];
  return [null, raw];
}

export function renderInlineInnerHtml(inner) {
  if (!inner) return '';
  const nestedRe = /(\$[^$\n]+\$|`[^`\n]+`|\[[^\]\n]+\]\(https?:\/\/[^)\s]+\))/g;
  let out = '';
  let last = 0;
  let m;
  while ((m = nestedRe.exec(inner)) !== null) {
    if (m.index > last) out += escapeHtml(inner.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith('$') && tok.endsWith('$')) {
      out += renderLatexToHtml(normalizeBareLatexSymbols(tok.slice(1, -1)), false);
    } else if (tok.startsWith('`') && tok.endsWith('`')) {
      out += `<code>${escapeHtml(tok.slice(1, -1))}</code>`;
    } else {
      const lm = tok.match(/^\[([^\]\n]+)\]\((https?:\/\/[^)\s]+)\)$/);
      out += lm ? `<a class="wn-link" href="${escapeHtml(lm[2])}" target="_blank" rel="noopener noreferrer">${escapeHtml(lm[1])}</a>` : escapeHtml(tok);
    }
    last = nestedRe.lastIndex;
  }
  if (last < inner.length) out += escapeHtml(inner.slice(last));
  return out;
}

export function buildRenderedTokenHtml(raw) {
  const [kind, inner] = detectTokenKind(raw);
  if (kind === 'mathblk') return renderLatexToHtml(inner, true);
  if (kind === 'math') return renderLatexToHtml(inner, false);
  if (kind === 'bold') return `<strong>${renderInlineInnerHtml(inner)}</strong>`;
  if (kind === 'italic') return `<em>${renderInlineInnerHtml(inner)}</em>`;
  if (kind === 'strike') return `<del>${renderInlineInnerHtml(inner)}</del>`;
  if (kind === 'highlight') return `<mark class="wn-mark">${renderInlineInnerHtml(inner)}</mark>`;
  if (kind === 'code') return `<code>${escapeHtml(inner)}</code>`;
  if (kind === 'comment') return `<span class="wn-comment-pill" title="${t('token.commentTooltip')}">%%</span>`;
  if (kind === 'img') {
    const m = raw.match(/^!\[([^\]]*)\]\(((?:https?:\/\/|data:image\/|blob:|wn-asset:\/\/)[^)\s]+)\)$/i);
    if (m) return `<img class="wn-img" src="${escapeHtml(m[2])}" alt="${escapeHtml(m[1])}">`;
  }
  if (kind === 'link') {
    const m = raw.match(/^\[([^\]\n]+)\]\((https?:\/\/[^)\s]+)\)$/);
    if (m) {
      const label = m[1].trim();
      const tsMatch = label.match(/^(?:(\d{1,2}):)?(\d{1,2}):(\d{2})$/);
      if (tsMatch) {
        const sec = tsMatch[1]
          ? (Number(tsMatch[1]) * 3600 + Number(tsMatch[2]) * 60 + Number(tsMatch[3]))
          : (Number(tsMatch[2]) * 60 + Number(tsMatch[3]));
        return `<a class="wn-link wn-ts-link" data-ts-sec="${sec}" href="${escapeHtml(m[2])}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a>`;
      }
      return `<a class="wn-link" href="${escapeHtml(m[2])}" target="_blank" rel="noopener noreferrer">${escapeHtml(m[1])}</a>`;
    }
  }
  return escapeHtml(raw);
}

export function createRenderedToken(raw) {
  const [kind, inner] = detectTokenKind(raw);
  if ((kind === 'math' || kind === 'mathblk') && inner) {
    const normalized = normalizeBareLatexSymbols(inner);
    if (normalized !== inner) {
      raw = TOKEN_SPEC[kind].open + normalized + TOKEN_SPEC[kind].close;
    }
  }
  const span = document.createElement('span');
  span.className = 'wn-lp-token';
  if (kind) span.setAttribute('data-kind', kind);
  span.setAttribute('data-md', raw);
  span.setAttribute('contenteditable', 'false');
  span.innerHTML = buildRenderedTokenHtml(raw);
  return span;
}

export function syncMathBlockLivePreview(tok) {
  if (!tok || !tok.classList?.contains('is-src')) return;
  const kind = tok.getAttribute('data-kind');
  let preview = tok.querySelector(':scope > .wn-mathblk-preview');
  if (kind !== 'mathblk') {
    if (preview) preview.remove();
    return;
  }
  const body = tok.querySelector('.wn-tok-body');
  const inner = (body ? body.textContent : '').replace(/\u200B/g, '').trim();
  if (!preview) {
    preview = document.createElement('span');
    preview.className = 'wn-mathblk-preview';
    preview.setAttribute('contenteditable', 'false');
    tok.appendChild(preview);
  }
  if (!inner) {
    preview.innerHTML = '';
    preview.classList.add('is-empty');
    return;
  }
  preview.classList.remove('is-empty');
  preview.innerHTML = renderLatexToHtml(inner, true);
}

export function createActiveEditableToken(kind, innerText = '') {
  const spec = TOKEN_SPEC[kind];
  const span = document.createElement('span');
  span.className = 'wn-lp-token is-src';
  span.setAttribute('data-kind', kind);
  span.setAttribute('data-md', spec.open + innerText + spec.close);

  const dOpen = document.createElement('span');
  dOpen.className = 'wn-d-open';
  dOpen.setAttribute('contenteditable', 'true');
  dOpen.title = t('token.delimTooltip');
  dOpen.textContent = spec.open;

  const body = document.createElement('span');
  body.className = 'wn-tok-body';
  if (kind === 'math' || kind === 'mathblk') {
    body.innerHTML = innerText ? highlightLatexSource(innerText) : '\u200B';
  } else {
    body.textContent = innerText || '\u200B';
  }

  const dClose = document.createElement('span');
  dClose.className = 'wn-d-close';
  dClose.setAttribute('contenteditable', 'true');
  dClose.title = t('token.delimTooltip');
  dClose.textContent = spec.close;

  span.append(dOpen, body, dClose);
  if (kind === 'mathblk') syncMathBlockLivePreview(span);
  return span;
}

export function expandTokenEl(tok) {
  if (tok.classList.contains('is-src')) return tok;
  const raw = tok.getAttribute('data-md') || '';
  const [kind, inner] = detectTokenKind(raw);
  if (kind === 'img') return tok; // NEVER expand images into raw URL/base64 text!
  if (kind && TOKEN_SPEC[kind]) {
    const activeTok = createActiveEditableToken(kind, inner);
    tok.replaceWith(activeTok);
    return activeTok;
  }
  // Link or other raw token
  tok.classList.add('is-src');
  tok.removeAttribute('contenteditable');
  tok.textContent = raw;
  return tok;
}

export function collapseTokenEl(tok) {
  if (!tok.classList.contains('is-src')) return tok;
  const kind = tok.getAttribute('data-kind');
  const spec = kind ? TOKEN_SPEC[kind] : null;
  if (spec) {
    const body = tok.querySelector('.wn-tok-body');
    if (!body) {
      tok.remove();
      return null;
    }
    let inner = body.textContent.replace(/\u200B/g, '');
    if (!inner) {
      tok.remove();
      return null;
    }
    if (kind === 'math' || kind === 'mathblk') {
      inner = normalizeBareLatexSymbols(inner);
    }
    const raw = spec.open + inner + spec.close;
    const rendered = createRenderedToken(raw);
    tok.replaceWith(rendered);
    return rendered;
  }
  const raw = tok.textContent.replace(/\u200B/g, '');
  const isSafeImg = /^!\[[^\]\n]*\]\((?:https?:\/\/|data:image\/|blob:|wn-asset:\/\/)[^)\s]+\)$/i.test(raw);
  const isSafeLink = /^\[[^\]\n]+\]\(https?:\/\/[^)\s]+\)$/i.test(raw);
  if (isSafeImg || isSafeLink) {
    const rendered = createRenderedToken(raw);
    tok.replaceWith(rendered);
    return rendered;
  }
  const tn = document.createTextNode(raw);
  tok.replaceWith(tn);
  return tn;
}

export function renderInlineTextToNodes(text) {
  const frag = document.createDocumentFragment();
  const re = new RegExp(INLINE_TOKEN_RE.source, 'g');
  let last = 0, m;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
    frag.appendChild(createRenderedToken(m[0]));
    last = re.lastIndex;
  }
  if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
  return frag;
}
