// Generic fenced code block component, HTML code-block extraction helpers & ordered list renumbering helper.
import { chooseCodeFence } from '../../shared/table-core.mjs';
import { hooks, t, normalizeShortcutKey } from '../state.js';
import { ICONS } from '../icons.js';

const CODE_LANG_TOKENS = new Set([
  'plaintext', 'text', 'txt', 'plain', 'json', 'jsonc', 'json5', 'jsonl',
  'javascript', 'js', 'mjs', 'cjs', 'typescript', 'ts', 'jsx', 'tsx',
  'python', 'py', 'bash', 'sh', 'shell', 'zsh', 'fish', 'powershell', 'ps1', 'cmd', 'bat', 'batch', 'dos', 'console', 'terminal',
  'html', 'xml', 'svg', 'css', 'scss', 'sass', 'less', 'sql', 'mysql', 'postgresql', 'postgres', 'sqlite', 'plsql',
  'yaml', 'yml', 'toml', 'ini', 'cfg', 'conf', 'env', 'properties', 'markdown', 'md', 'mdx',
  'c', 'h', 'cpp', 'c++', 'cxx', 'cc', 'hpp', 'csharp', 'c#', 'cs', 'java', 'kotlin', 'kt', 'go', 'golang', 'rust', 'rs',
  'ruby', 'rb', 'php', 'swift', 'dart', 'r', 'matlab', 'octave', 'latex', 'tex', 'bibtex',
  'diff', 'patch', 'dockerfile', 'docker', 'nginx', 'apache', 'graphql', 'gql', 'protobuf', 'proto',
  'makefile', 'make', 'cmake', 'lua', 'perl', 'scala', 'haskell', 'hs', 'elixir', 'ex', 'erlang', 'clojure', 'clj',
  'groovy', 'gradle', 'objective-c', 'objc', 'verilog', 'vhdl', 'asm', 'assembly', 'wasm', 'wat',
  'csv', 'tsv', 'log', 'http', 'regex', 'mermaid', 'vue', 'svelte', 'astro', 'solidity', 'sol',
  'zig', 'nim', 'fortran', 'julia', 'jl', 'ocaml', 'f#', 'fsharp', 'vb', 'vba', 'prisma', 'hcl', 'terraform', 'tf', 'nix', 'jq', 'awk', 'sed',
]);

const CODE_CHROME_TEXT_RE = /^(?:copy(?:\s+code)?|copied!?|复制(?:代码)?|已复制|wrap|unwrap|run|运行|edit|编辑|download|下载|collapse|expand|展开|收起)$/i;

function isUiControlNode(el) {
  if (!el || el.nodeType !== 1) return false;
  const tag = el.tagName?.toUpperCase?.() || '';
  if (tag === 'BUTTON' || tag === 'SVG' || tag === 'INPUT' || tag === 'SELECT') return true;
  if ((el.getAttribute?.('role') || '').toLowerCase() === 'button') return true;
  if (el.getAttribute?.('aria-hidden') === 'true') return true;
  return false;
}

function collectNonControlText(node) {
  if (!node) return '';
  if (node.nodeType === 3) return node.textContent || '';
  if (node.nodeType !== 1) return '';
  if (isUiControlNode(node)) return '';
  return Array.from(node.childNodes || []).map(collectNonControlText).join(' ');
}

function normalizeCodeHeaderLang(rawText) {
  const cleaned = String(rawText || '')
    .replace(/\u00A0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return { ok: true, lang: '' };
  if (CODE_CHROME_TEXT_RE.test(cleaned)) return { ok: true, lang: '' };
  const lower = cleaned.toLowerCase();
  if (CODE_LANG_TOKENS.has(lower)) return { ok: true, lang: lower };
  // Handle "Plain text" / "C++" / "Objective-C" etc.
  const compact = lower.replace(/\s+/g, '');
  if (CODE_LANG_TOKENS.has(compact)) return { ok: true, lang: compact };
  // Handle header combining language + chrome text (e.g. "JSON Copy code")
  const parts = cleaned.split(/\s+/);
  if (parts.length >= 2 && CODE_LANG_TOKENS.has(parts[0].toLowerCase())) {
    const rest = parts.slice(1).join(' ');
    if (CODE_CHROME_TEXT_RE.test(rest)) return { ok: true, lang: parts[0].toLowerCase() };
  }
  return { ok: false, lang: '' };
}

function isLineNumberGutterNode(el) {
  if (!el || el.nodeType !== 1) return false;
  const txt = (el.textContent || '').trim();
  if (!txt) return true;
  if (el.getAttribute?.('aria-hidden') === 'true' && /^[\d\s]+$/.test(txt)) return true;
  return false;
}

export function tryExtractCodeBlockContainer(el, renderPreNode) {
  if (!el || el.nodeType !== 1) return null;
  const tag = el.tagName?.toUpperCase?.() || '';
  if (['BODY', 'HTML', 'MAIN', 'PRE', 'CODE', 'TABLE', 'UL', 'OL', 'LI', 'BLOCKQUOTE', 'P'].includes(tag)) {
    return null;
  }
  const pres = Array.from(el.querySelectorAll?.('pre') || []);
  if (pres.length !== 1) return null;
  if (el.querySelector?.('h1, h2, h3, h4, h5, h6, ul, ol, table, blockquote, img')) return null;
  const pre = pres[0];
  let headerLang = '';
  let nonEmptyNonPreSiblings = 0;

  // Walk direct children: one branch holds <pre>, other siblings may be header/toolbar or line-number gutter
  const checkNode = (node) => {
    if (node === pre) return true;
    if (node.nodeType === 3) {
      const t = (node.textContent || '').trim();
      if (!t) return true;
      const parsed = normalizeCodeHeaderLang(t);
      if (!parsed.ok) return false;
      if (parsed.lang) {
        if (headerLang && headerLang !== parsed.lang) return false;
        headerLang = parsed.lang;
      }
      nonEmptyNonPreSiblings += 1;
      return nonEmptyNonPreSiblings <= 2;
    }
    if (node.nodeType !== 1) return true;
    // Container wrapping <pre>
    if (node.querySelector?.('pre') === pre) {
      return Array.from(node.childNodes || []).every(checkNode);
    }
    if (isUiControlNode(node) || isLineNumberGutterNode(node)) return true;
    // Real prose paragraphs should not be treated as a code-block header unless sole short label
    if (node.tagName?.toUpperCase?.() === 'P') return false;
    const txt = collectNonControlText(node).replace(/\s+/g, ' ').trim();
    if (!txt) return true;
    const parsed = normalizeCodeHeaderLang(txt);
    if (!parsed.ok) return false;
    if (parsed.lang) {
      if (headerLang && headerLang !== parsed.lang) return false;
      headerLang = parsed.lang;
    }
    nonEmptyNonPreSiblings += 1;
    return nonEmptyNonPreSiblings <= 2;
  };

  if (!Array.from(el.childNodes || []).every(checkNode)) return null;
  const codeEl = pre.children.length === 1 && pre.firstElementChild?.tagName === 'CODE'
    ? pre.firstElementChild
    : pre.querySelector?.('code');
  const lang = extractCodeBlockLanguage(pre, codeEl) || headerLang;
  const codeTxt = renderPreNode(pre, codeEl);
  return formatFencedCodeBlock(lang, codeTxt);
}

export function extractCodeBlockLanguage(preEl, codeEl) {
  const candidates = [codeEl, preEl, preEl?.parentElement].filter(Boolean);
  for (const el of candidates) {
    const dataLang = (el.getAttribute?.('data-lang') || el.getAttribute?.('data-language') || '').trim();
    if (/^[a-zA-Z0-9_+#.-]+$/.test(dataLang)) return dataLang.toLowerCase();
    const cls = typeof el.className === 'string' ? el.className : (el.getAttribute?.('class') || '');
    const m = cls.match(/(?:^|\s)(?:language|lang|highlight-source)-([a-zA-Z0-9_+#.-]+)/i);
    if (m) return m[1].toLowerCase();
  }
  return '';
}

export function formatFencedCodeBlock(lang, rawCode) {
  const cleaned = String(rawCode ?? '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').replace(/^\n+|\n+$/g, '');
  if (!cleaned) return '';
  const fence = chooseCodeFence(cleaned);
  return `\n${fence}${lang || ''}\n${cleaned}\n${fence}\n`;
}

export function tryExtractLineNumberCodeTable(tableEl, renderNode) {
  if (!tableEl || tableEl.querySelector?.('table, th')) return null;
  const pres = Array.from(tableEl.querySelectorAll('pre'));
  if (pres.length === 0) return null;
  const rows = Array.from(tableEl.querySelectorAll('tr'));
  if (rows.length === 0) return null;
  for (const tr of rows) {
    const cells = Array.from(tr.children).filter((c) => c.tagName === 'TD' || c.tagName === 'TH');
    if (cells.length === 0 || cells.length > 2) return null;
    if (cells.length === 2) {
      const leftTxt = (cells[0].textContent || '').replace(/\s+/g, '');
      if (leftTxt && !/^\d+$/.test(leftTxt)) return null;
    }
    if (cells[cells.length - 1].querySelector('pre') === null && cells[cells.length - 1].textContent.trim()) {
      return null;
    }
  }
  const readPre = (pre) => {
    const codeEl = pre.querySelector('code');
    if (codeEl && pre.children.length === 1) return renderNode(codeEl);
    return Array.from(pre.childNodes).map(renderNode).join('');
  };
  const firstCodeEl = pres[0].querySelector('code');
  const lang = extractCodeBlockLanguage(pres[0], firstCodeEl);
  if (pres.length === 1) return formatFencedCodeBlock(lang, readPre(pres[0]));
  const combined = pres.map((pre) => readPre(pre).replace(/\r\n/g, '\n').replace(/\r/g, '\n').replace(/\n+$/g, '')).join('\n');
  return formatFencedCodeBlock(lang, combined);
}

const CODE_BLOCK_MAX_HEIGHT = 300;

function replaceSelectionPreservingUndo(ta, start, end, text, nextSelStart, nextSelEnd) {
  let replaced = false;
  try {
    ta.setSelectionRange(start, end);
    if (typeof document !== 'undefined' && typeof document.execCommand === 'function') {
      replaced = document.execCommand('insertText', false, text);
    }
  } catch (_) {
    replaced = false;
  }
  if (!replaced) {
    if (typeof ta.setRangeText === 'function') {
      ta.setRangeText(text, start, end, 'end');
    } else {
      const v = ta.value;
      ta.value = v.slice(0, start) + text + v.slice(end);
    }
  }
  ta.selectionStart = nextSelStart;
  ta.selectionEnd = nextSelEnd;
}

export function createCodeBlockElement({ lang = '', code = '', autoFocus = false } = {}) {
  const initialCode = String(code ?? '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const wrap = document.createElement('div');
  wrap.className = 'wn-line wn-code-block';
  wrap.setAttribute('data-block', 'code');
  wrap.setAttribute('data-lang', lang || '');
  wrap.setAttribute('data-code', initialCode);
  wrap.setAttribute('contenteditable', 'false');
  wrap.setAttribute('tabindex', '-1');

  const head = document.createElement('div');
  head.className = 'wn-code-head';

  const langInp = document.createElement('input');
  langInp.type = 'text';
  langInp.className = 'wn-code-lang';
  langInp.placeholder = t('code.langPlaceholder');
  langInp.value = lang || '';
  langInp.spellcheck = false;
  langInp.addEventListener('input', () => {
    wrap.setAttribute('data-lang', langInp.value.trim().toLowerCase());
    wrap._wnOnChange?.();
  });
  langInp.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Enter' || e.key === 'Tab') {
      e.preventDefault();
      ta.focus();
    }
  });

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'wn-code-copy';
  copyBtn.setAttribute('title', t('code.copy'));
  copyBtn.setAttribute('aria-label', t('code.copy'));
  copyBtn.innerHTML = ICONS.ctxCopy;
  copyBtn.addEventListener('click', async (e) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(ta.value || '');
      copyBtn.setAttribute('title', t('code.copied'));
      setTimeout(() => { copyBtn.setAttribute('title', t('code.copy')); }, 1200);
    } catch {
      hooks.showToast?.(t('code.copyFail'));
    }
  });

  head.append(langInp, copyBtn);

  const ta = document.createElement('textarea');
  ta.className = 'wn-code-input';
  ta.spellcheck = false;
  ta.autocomplete = 'off';
  ta.autocapitalize = 'off';
  ta.value = initialCode;
  const initialLineCount = initialCode.split('\n').length;
  ta.rows = Math.max(1, Math.min(18, initialLineCount));
  ta.style.maxHeight = `${CODE_BLOCK_MAX_HEIGHT}px`;
  ta.style.overflowY = initialLineCount > 12 ? 'auto' : 'hidden';

  const autoResize = () => {
    if (ta.scrollHeight === 0) return;
    ta.style.height = 'auto';
    if (ta.scrollHeight === 0) {
      ta.style.height = '';
      return;
    }
    const hBar = ta.scrollWidth > ta.clientWidth ? Math.max(0, ta.offsetHeight - ta.clientHeight) : 0;
    const rawH = Math.max(28, ta.scrollHeight + hBar);
    if (rawH > CODE_BLOCK_MAX_HEIGHT) {
      ta.style.height = `${CODE_BLOCK_MAX_HEIGHT}px`;
      ta.style.overflowY = 'auto';
    } else {
      ta.style.height = `${rawH}px`;
      ta.style.overflowY = 'hidden';
    }
  };

  ta.addEventListener('input', () => {
    wrap.setAttribute('data-code', ta.value);
    autoResize();
    wrap._wnOnChange?.();
  });

  ta.addEventListener('keydown', (e) => {
    const mod = e.ctrlKey || e.metaKey;
    if (!mod && (e.isComposing || e.keyCode === 229 || e.key === 'Process')) {
      e.stopPropagation();
      return;
    }
    const kLow = normalizeShortcutKey(e);
    // Allow Ctrl+Z / Ctrl+Y inside textarea cleanly; stop propagation to contenteditable parent
    if (e.key !== 'Escape') e.stopPropagation();

    if (mod && !e.altKey && !e.shiftKey && kLow === 'a') {
      const allSelected = !ta.value || (ta.selectionStart === 0 && ta.selectionEnd === ta.value.length);
      if (allSelected && typeof wrap._wnSelectAllNote === 'function') {
        e.preventDefault();
        wrap._wnSelectAllNote();
      }
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const s = ta.selectionStart;
      const en = ta.selectionEnd;
      const v = ta.value;
      if (!e.shiftKey) {
        if (s === en) {
          replaceSelectionPreservingUndo(ta, s, en, '  ', s + 2, s + 2);
        } else {
          const lineStart = v.lastIndexOf('\n', s - 1) + 1;
          const block = v.slice(lineStart, en);
          const indented = block.replace(/^/gm, '  ');
          replaceSelectionPreservingUndo(
            ta,
            lineStart,
            en,
            indented,
            s + 2,
            en + (indented.length - block.length),
          );
        }
      } else {
        const lineStart = v.lastIndexOf('\n', s - 1) + 1;
        const lineEnd = v.indexOf('\n', en);
        const endPos = lineEnd === -1 ? v.length : lineEnd;
        const block = v.slice(lineStart, endPos);
        const outdented = block.replace(/^(?: {1,2}|\t)/gm, '');
        const removed = block.length - outdented.length;
        const nextStart = Math.max(lineStart, s - Math.min(2, removed));
        const nextEnd = Math.max(nextStart, en - removed);
        replaceSelectionPreservingUndo(ta, lineStart, endPos, outdented, nextStart, nextEnd);
      }
      wrap.setAttribute('data-code', ta.value);
      autoResize();
      wrap._wnOnChange?.();
      return;
    }

    if (e.key === 'Enter' && mod) {
      e.preventDefault();
      wrap._wnExitAfter?.();
      return;
    }

    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const s = ta.selectionStart;
      const en = ta.selectionEnd;
      const v = ta.value;
      const lineStart = v.lastIndexOf('\n', s - 1) + 1;
      const leading = (v.slice(lineStart, s).match(/^[ \t]*/) || [''])[0];
      const insert = '\n' + leading;
      replaceSelectionPreservingUndo(ta, s, en, insert, s + insert.length, s + insert.length);
      wrap.setAttribute('data-code', ta.value);
      autoResize();
      wrap._wnOnChange?.();
      return;
    }

    if (e.key === 'Backspace' && ta.value === '' && ta.selectionStart === 0 && ta.selectionEnd === 0) {
      e.preventDefault();
      wrap._wnDeleteToParagraph?.();
      return;
    }

    if (e.key === 'ArrowDown' && ta.selectionEnd === ta.value.length && !e.shiftKey) {
      const rest = ta.value.slice(ta.selectionEnd);
      if (!rest.includes('\n')) {
        e.preventDefault();
        wrap._wnExitAfter?.();
        return;
      }
    }

    if (e.key === 'ArrowUp' && ta.selectionStart === 0 && !e.shiftKey) {
      e.preventDefault();
      wrap._wnExitBefore?.();
      return;
    }

    if (e.altKey && !mod && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault();
      wrap._wnMoveVertically?.(e.key === 'ArrowUp' ? -1 : 1);
      return;
    }
  });

  ta.addEventListener('focus', autoResize);
  ta.addEventListener('mousedown', (e) => {
    if (e.button === 2 && ((ta.selectionEnd ?? 0) > (ta.selectionStart ?? 0) || wrap.closest?.('.webnote-sticky')?._wnIsAllSelected?.())) {
      e.preventDefault();
    }
    e.stopPropagation();
  });
  ta.addEventListener('click', (e) => e.stopPropagation());

  wrap.append(head, ta);
  wrap._wnFocusInput = () => {
    autoResize();
    ta.focus({ preventScroll: true });
  };
  requestAnimationFrame(autoResize);
  if (autoFocus) {
    requestAnimationFrame(() => ta.focus({ preventScroll: true }));
  }
  return wrap;
}

export function renumberOrderedLists(container) {
  if (!container) return;
  const counters = [0, 0, 0, 0];
  let inList = false;
  Array.from(container.children).forEach((el) => {
    const blk = el.getAttribute?.('data-block') || 'p';
    if (blk === 'ol') {
      const ind = Math.max(0, Math.min(3, Number(el.getAttribute('data-indent') || 0)));
      if (!inList) counters.fill(0);
      inList = true;
      for (let d = ind + 1; d < counters.length; d++) counters[d] = 0;
      counters[ind] += 1;
      el.setAttribute('data-ol-num', String(counters[ind]));
    } else if (blk === 'ul' || blk === 'todo') {
      // Keep outer ol counter alive across nested child lists
      const ind = Number(el.getAttribute('data-indent') || 0);
      if (ind === 0) {
        inList = false;
        counters.fill(0);
      }
    } else {
      inList = false;
      counters.fill(0);
    }
  });
}
