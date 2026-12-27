// Zero-dependency JS lexical stripper and line-number helper for static boundary checks.

export function lineNumberAt(text, index) {
  let line = 1;
  for (let i = 0; i < index; i++) {
    if (text.charCodeAt(i) === 10) line++;
  }
  return line;
}

/**
 * Zero-dependency JS lexical stripper that removes comments, string literals,
 * regex literals, and static template text (preserving `${...}` expressions
 * and all newline positions) so static boundary checks do not false-positive
 * on comments, URLs, or regexes like `/^chrome:/i`.
 */
const REGEX_PRECEDING_KEYWORDS = new Set([
  'return', 'throw', 'case', 'in', 'of', 'typeof', 'void', 'delete',
  'new', 'else', 'do', 'yield', 'await', 'instanceof',
]);

export function stripJsNonCode(src) {
  let out = '';
  const n = src.length;
  let i = 0;
  let lastToken = 'punct'; // 'ident' | 'number' | 'close' | 'keyword' | 'punct'
  const templateBraceStack = []; // tracks nested `{` depth inside `${...}`

  while (i < n) {
    const ch = src[i];
    const next = src[i + 1];

    // Single-line comment
    if (ch === '/' && next === '/') {
      out += '  ';
      i += 2;
      while (i < n && src[i] !== '\n') {
        out += ' ';
        i++;
      }
      continue;
    }

    // Multi-line comment
    if (ch === '/' && next === '*') {
      out += '  ';
      i += 2;
      while (i < n && !(src[i] === '*' && src[i + 1] === '/')) {
        out += src[i] === '\n' ? '\n' : ' ';
        i++;
      }
      if (i < n) {
        out += '  ';
        i += 2;
      }
      continue;
    }

    // Single or double quoted string
    if (ch === "'" || ch === '"') {
      const quote = ch;
      out += ' ';
      i++;
      while (i < n && src[i] !== quote) {
        if (src[i] === '\\' && i + 1 < n) {
          out += src[i + 1] === '\n' ? ' \n' : '  ';
          i += 2;
        } else {
          out += src[i] === '\n' ? '\n' : ' ';
          i++;
        }
      }
      if (i < n) {
        out += ' ';
        i++;
      }
      lastToken = 'close';
      continue;
    }

    // Template literal start
    if (ch === '`') {
      out += ' ';
      i++;
      while (i < n) {
        if (src[i] === '\\' && i + 1 < n) {
          out += src[i + 1] === '\n' ? ' \n' : '  ';
          i += 2;
        } else if (src[i] === '$' && src[i + 1] === '{') {
          out += '  ';
          i += 2;
          templateBraceStack.push(0);
          lastToken = 'punct';
          break;
        } else if (src[i] === '`') {
          out += ' ';
          i++;
          lastToken = 'close';
          break;
        } else {
          out += src[i] === '\n' ? '\n' : ' ';
          i++;
        }
      }
      continue;
    }

    // Closing brace that may resume a template literal
    if (ch === '}' && templateBraceStack.length > 0) {
      const depth = templateBraceStack[templateBraceStack.length - 1];
      if (depth === 0) {
        templateBraceStack.pop();
        out += ' ';
        i++;
        // Resume scanning template literal static text
        while (i < n) {
          if (src[i] === '\\' && i + 1 < n) {
            out += src[i + 1] === '\n' ? ' \n' : '  ';
            i += 2;
          } else if (src[i] === '$' && src[i + 1] === '{') {
            out += '  ';
            i += 2;
            templateBraceStack.push(0);
            lastToken = 'punct';
            break;
          } else if (src[i] === '`') {
            out += ' ';
            i++;
            lastToken = 'close';
            break;
          } else {
            out += src[i] === '\n' ? '\n' : ' ';
            i++;
          }
        }
        continue;
      }
      templateBraceStack[templateBraceStack.length - 1] = depth - 1;
      out += ch;
      i++;
      lastToken = 'punct';
      continue;
    }

    if (ch === '{' && templateBraceStack.length > 0) {
      templateBraceStack[templateBraceStack.length - 1]++;
      out += ch;
      i++;
      lastToken = 'punct';
      continue;
    }

    // Regex literal vs division operator
    if (ch === '/' && (lastToken === 'punct' || lastToken === 'keyword')) {
      out += ' ';
      i++;
      let inClass = false;
      while (i < n && src[i] !== '\n') {
        if (src[i] === '\\' && i + 1 < n) {
          out += '  ';
          i += 2;
        } else if (src[i] === '[') {
          inClass = true;
          out += ' ';
          i++;
        } else if (src[i] === ']') {
          inClass = false;
          out += ' ';
          i++;
        } else if (src[i] === '/' && !inClass) {
          out += ' ';
          i++;
          while (i < n && /[a-z]/i.test(src[i])) {
            out += ' ';
            i++;
          }
          break;
        } else {
          out += ' ';
          i++;
        }
      }
      lastToken = 'close';
      continue;
    }

    // Identifiers & keywords
    if (/[A-Za-z_$]/.test(ch)) {
      const start = i;
      while (i < n && /[A-Za-z0-9_$]/.test(src[i])) i++;
      const word = src.slice(start, i);
      out += word;
      lastToken = REGEX_PRECEDING_KEYWORDS.has(word) ? 'keyword' : 'ident';
      continue;
    }

    // Numbers
    if (/[0-9]/.test(ch)) {
      const start = i;
      while (i < n && /[0-9a-fA-FxXoObB._n]/.test(src[i])) i++;
      out += src.slice(start, i);
      lastToken = 'number';
      continue;
    }

    // Whitespace (do not change lastToken)
    if (/\s/.test(ch)) {
      out += ch;
      i++;
      continue;
    }

    // Postfix ++ / -- preserves expression-end state so subsequent `/` lexes as division, not regex
    if ((ch === '+' && next === '+') || (ch === '-' && next === '-')) {
      out += ch + next;
      i += 2;
      lastToken = (lastToken === 'ident' || lastToken === 'close') ? 'close' : 'punct';
      continue;
    }

    // Punctuation
    out += ch;
    i++;
    if (ch === ')' || ch === ']') {
      lastToken = 'close';
    } else {
      lastToken = 'punct';
    }
  }

  return out;
}
