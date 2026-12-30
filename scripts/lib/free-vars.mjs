// Zero-dependency free-identifier scanner: detects references to names that are neither
// declared in the module nor browser/worker globals. Catches missing imports/definitions
// introduced by module extraction (which only surface as runtime ReferenceError).

import { stripJsNonCode } from './js-lexer.mjs';

const KEYWORDS = new Set(`async await break case catch class const continue debugger default delete do else export extends false finally for from function get if import in instanceof let new null of return set static super switch this throw true try typeof var void while with yield as arguments`.split(/\s+/));

const GLOBALS = new Set(`window self document chrome browser location navigator history screen screenX screenY scrollX scrollY innerWidth innerHeight outerWidth outerHeight devicePixelRatio localStorage sessionStorage indexedDB caches crypto performance console fetch Request Response Headers FormData Blob File FileReader FileList URL URLSearchParams setTimeout clearTimeout setInterval clearInterval requestAnimationFrame cancelAnimationFrame requestIdleCallback cancelIdleCallback queueMicrotask structuredClone atob btoa alert confirm prompt open close focus blur print matchMedia getComputedStyle reportError isSecureContext importScripts createImageBitmap MutationObserver ResizeObserver IntersectionObserver BroadcastChannel Worker SharedWorker WebSocket XMLHttpRequest Event CustomEvent EventTarget InputEvent KeyboardEvent MouseEvent PointerEvent TouchEvent WheelEvent FocusEvent CompositionEvent ClipboardEvent DragEvent StorageEvent MessageEvent ErrorEvent Promise Map Set WeakMap WeakSet Array Object JSON Math Date RegExp String Number Boolean Error TypeError RangeError SyntaxError ReferenceError EvalError Symbol BigInt Intl Uint8Array Uint16Array Uint32Array Int8Array Int16Array Int32Array Float32Array Float64Array Uint8ClampedArray ArrayBuffer DataView TextEncoder TextDecoder Reflect Proxy Function parseInt parseFloat isNaN isFinite encodeURIComponent decodeURIComponent globalThis undefined NaN Infinity module Node Element HTMLElement Document DocumentFragment ShadowRoot Range Selection DOMParser XMLSerializer Image Option Audio HTMLInputElement HTMLTextAreaElement HTMLCanvasElement HTMLVideoElement HTMLImageElement HTMLDivElement HTMLSpanElement HTMLButtonElement HTMLAnchorElement HTMLSelectElement HTMLOptionElement HTMLIFrameElement SVGElement SVGSVGElement ImageData DOMMatrix DOMPoint DOMRect DOMRectReadOnly DOMException DOMTokenList NodeList HTMLCollection NodeFilter TreeWalker CSS CSSStyleSheet CSSStyleDeclaration CanvasRenderingContext2D OffscreenCanvas OfflineAudioContext Animation AbortController AbortSignal ClipboardItem MediaRecorder`.split(/\s+/));

const CONTROL_PAREN = new Set(['if', 'for', 'while', 'switch', 'with', 'await']);

function tokenize(code) {
  const re = /[A-Za-z_$][\w$]*|0[xXoObB][\da-fA-F_]+n?|\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?n?|===|!==|\*\*=|<<=|>>=|>>>|\.\.\.|=>|==|!=|<=|>=|&&=|\|\|=|\?\?=|\+\+|--|&&|\|\||\?\?|\?\.|\*=|\/=|%=|\+=|-=|\^=|&=|\|=|[\s\S]/g;
  const toks = [];
  let m;
  let nl = false;
  let line = 1;
  while ((m = re.exec(code))) {
    const v = m[0];
    if (v === '\n') line++;
    if (/^\s+$/.test(v)) { if (v.includes('\n')) nl = true; continue; }
    toks.push({ v, nlBefore: nl, line, type: /^[A-Za-z_$]/.test(v) ? 'id' : /^[0-9]/.test(v) ? 'num' : 'p' });
    nl = false;
  }
  return toks;
}

const LP = new Set(['(', '[', '{']);
const RP = new Set([')', ']', '}']);
const PAIRS = { '(': ')', '[': ']', '{': '}' };
const ENDS_EXPR = new Set([')', ']', '}', '++', '--']);
const CONTINUATION = new Set(['.', '?.', '+', '-', '*', '/', '%', '**', '?', ':', ',', '=', '=>', '&&', '||', '??', '(', '[', 'in', 'of', 'instanceof', 'as', '===', '!==', '==', '!=', '<', '>', '<=', '>=', '&', '|', '^', '<<', '>>', '>>>', '+=', '-=', '*=', '/=', '%=', '&&=', '||=', '??=']);
const SKIP_DECL_AFTER = new Set(['function', 'class', 'get', 'set', 'import', 'export', 'as', 'break', 'continue']);
const METHOD_PREV = new Set(['{', ',', '}', ';', 'get', 'set', 'async', 'static', '*']);

function isExprEnd(t) {
  return t.type === 'id' || t.type === 'num' || ENDS_EXPR.has(t.v);
}

/**
 * @param {string} source
 * @returns {{ name: string, line: number }[]}
 */
export function findUndeclaredIdentifiers(source) {
  const toks = tokenize(stripJsNonCode(source));
  const n = toks.length;

  const match = new Array(n).fill(-1);
  const stack = [];
  for (let i = 0; i < n; i++) {
    const v = toks[i].v;
    if (PAIRS[v]) { stack.push(i); continue; }
    if (RP.has(v)) {
      while (stack.length) {
        const open = stack.pop();
        if (PAIRS[toks[open].v] === v) { match[open] = i; match[i] = open; break; }
      }
    }
  }

  const declared = new Set();
  const declare = (name) => { if (name) declared.add(name); };
  const skipBalanced = (i) => (match[i] >= 0 ? match[i] + 1 : i + 1);

  function skipExpr(i, stopSet) {
    let j = i;
    while (j < n) {
      const t = toks[j];
      if (LP.has(t.v)) { j = skipBalanced(j); continue; }
      if (RP.has(t.v)) return j;
      if (stopSet.has(t.v)) return j;
      if (t.nlBefore && j > i) {
        const prev = toks[j - 1];
        const curContinues = CONTINUATION.has(t.v) || t.v === '...';
        if (isExprEnd(prev) && !curContinues) return j;
      }
      j++;
    }
    return j;
  }

  function addPattern(i) {
    const t = toks[i];
    if (!t) return i;
    if (t.type === 'id') { declare(t.v); return i + 1; }
    if (t.v === '{') {
      i++;
      while (i < n && toks[i].v !== '}') {
        if (toks[i].v === ',') { i++; continue; }
        if (toks[i].v === '...') { i = advancePattern(i + 1); continue; }
        let keyIdent = null;
        if (toks[i].v === '[') i = skipBalanced(i);
        else { if (toks[i].type === 'id') keyIdent = toks[i].v; i++; }
        if (i < n && toks[i].v === ':') i = advancePattern(i + 1);
        else if (keyIdent) declare(keyIdent);
        if (i < n && toks[i].v === '=') i = skipExpr(i + 1, new Set([',', '}']));
      }
      return i < n ? i + 1 : i;
    }
    if (t.v === '[') {
      i++;
      while (i < n && toks[i].v !== ']') {
        if (toks[i].v === ',') { i++; continue; }
        if (toks[i].v === '...') i = advancePattern(i + 1);
        else i = advancePattern(i);
        if (i < n && toks[i].v === '=') i = skipExpr(i + 1, new Set([',', ']']));
      }
      return i < n ? i + 1 : i;
    }
    return i;
  }

  function advancePattern(i) {
    const next = addPattern(i);
    return next === i ? i + 1 : next;
  }

  function parseParams(openIdx) {
    let i = openIdx + 1;
    while (i < n && toks[i].v !== ')') {
      if (toks[i].v === ',') { i++; continue; }
      if (toks[i].v === '...') { i = advancePattern(i + 1); continue; }
      i = advancePattern(i);
      if (i < n && toks[i].v === '=') i = skipExpr(i + 1, new Set([',', ')']));
    }
  }

  for (let i = 0; i < n; i++) {
    const t = toks[i];
    const v = t.v;
    if (t.type !== 'id') {
      if (v === ')') {
        const open = match[i];
        if (open < 0) continue;
        const prev = toks[open - 1];
        const prevBeforeParen = prev ? prev.v : '';
        const next = toks[i + 1];
        if (next && next.v === '=>') parseParams(open);
        else if (next && next.v === '{' && !CONTROL_PAREN.has(prevBeforeParen)
          && prevBeforeParen !== 'return' && prevBeforeParen !== 'typeof') parseParams(open);
        else if (prevBeforeParen === 'catch') parseParams(open);
      }
      continue;
    }

    if (v === 'import') {
      const next = toks[i + 1];
      if (!next || next.v === '(' || next.v === '.') continue;
      let j = i + 1;
      while (j < n) {
        const tk = toks[j];
        if (tk.v === 'from' || tk.v === ';') break;
        if (tk.nlBefore && j > i + 1 && !'{*, '.includes(tk.v)
          && toks[j - 1].v !== ',' && toks[j - 1].v !== '{' && toks[j - 1].v !== '*') break;
        if (tk.v === '{') {
          const close = match[j];
          let k = j + 1;
          while (k < close) {
            if (toks[k].v === ',') { k++; continue; }
            if (toks[k].type === 'id') {
              if (toks[k + 1] && toks[k + 1].v === 'as') {
                if (toks[k + 2]) declare(toks[k + 2].v);
                k += 3;
              } else {
                declare(toks[k].v);
                k++;
              }
              continue;
            }
            k++;
          }
          j = close < 0 ? j + 1 : close + 1;
          continue;
        }
        if (tk.v === '*') {
          if (toks[j + 1] && toks[j + 1].v === 'as' && toks[j + 2]) { declare(toks[j + 2].v); j += 3; continue; }
          j++;
          continue;
        }
        if (tk.type === 'id' && tk.v !== 'from' && tk.v !== 'as') declare(tk.v);
        j++;
      }
      continue;
    }
    if (v === 'function') {
      let j = i + 1;
      if (toks[j] && toks[j].v === '*') j++;
      if (toks[j] && toks[j].type === 'id') declare(toks[j].v);
      continue;
    }
    if (v === 'class') {
      const next = toks[i + 1];
      if (next && next.type === 'id' && next.v !== 'extends') declare(next.v);
      continue;
    }
    if (v === 'const' || v === 'let' || v === 'var') {
      let j = i + 1;
      while (j < n) {
        const before = j;
        j = addPattern(j);
        if (j === before) break;
        if (toks[j] && toks[j].v === '=') j = skipExpr(j + 1, new Set([',', ';', 'in', 'of', ')']));
        if (toks[j] && toks[j].v === ',') { j++; continue; }
        break;
      }
      continue;
    }
    if (v !== 'async' && toks[i + 1] && toks[i + 1].v === '=>') declare(v);
  }

  const free = [];
  for (let i = 0; i < n; i++) {
    const t = toks[i];
    if (t.type !== 'id') continue;
    const v = t.v;
    if (KEYWORDS.has(v) || GLOBALS.has(v) || declared.has(v)) continue;
    const prev = toks[i - 1];
    const next = toks[i + 1];
    if (prev && (prev.v === '.' || prev.v === '?.')) continue;
    if (prev && SKIP_DECL_AFTER.has(prev.v)) continue;
    // object literal/pattern key: `{ key: value }`
    if (next && next.v === ':' && (!prev || ['{', ',', ';', '}', '?'].includes(prev.v) || prev.nlBefore)) {
      if (!prev || prev.v !== '?') continue;
    }
    // method definition shorthand: `name(...) {`
    if (next && next.v === '(') {
      const close = match[i + 1];
      if (close >= 0 && toks[close + 1] && toks[close + 1].v === '{') {
        const prevOk = !prev || METHOD_PREV.has(prev.v) || prev.nlBefore;
        if (prevOk) continue;
      }
    }
    free.push({ name: v, line: t.line });
  }
  return free;
}
