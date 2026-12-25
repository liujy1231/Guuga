// Pure zero-DOM Obsidian LaTeX bare-command normalizer.
// Single source of truth shared by Dashboard Obsidian sync/export and unit tests.

export const OB_BARE_LATEX_WORDS = new Set([
  'alpha', 'beta', 'gamma', 'delta', 'epsilon', 'varepsilon', 'zeta', 'eta',
  'theta', 'vartheta', 'iota', 'kappa', 'lambda', 'mu', 'nu', 'xi', 'pi',
  'rho', 'sigma', 'tau', 'upsilon', 'phi', 'varphi', 'chi', 'psi', 'omega',
  'Gamma', 'Delta', 'Theta', 'Lambda', 'Xi', 'Pi', 'Sigma', 'Phi', 'Psi', 'Omega',
  'infty', 'nabla', 'partial', 'forall', 'exists', 'approx', 'equiv', 'propto',
  'neq', 'leq', 'geq', 'pm', 'mp', 'times', 'cdot', 'implies', 'iff', 'triangleq',
  'ldots', 'cdots', 'vdots', 'ddots',
]);

const OB_VERBATIM_TEX_CMDS = new Set(['text', 'mathrm', 'texttt', 'operatorname', 'begin', 'end']);

export function normalizeBareLatexInTex(tex) {
  if (!tex || typeof tex !== 'string') return tex || '';
  let out = '';
  let i = 0;
  while (i < tex.length) {
    const ch = tex[i];
    if (ch === '\\') {
      const m = tex.slice(i).match(/^\\([a-zA-Z]+|[^a-zA-Z])/);
      if (m) {
        const cmd = m[1];
        out += m[0];
        i += m[0].length;
        if (OB_VERBATIM_TEX_CMDS.has(cmd)) {
          let j = i;
          while (j < tex.length && tex[j] === ' ') j++;
          if (tex[j] === '{') {
            out += tex.slice(i, j);
            let depth = 0;
            let k = j;
            while (k < tex.length) {
              if (tex[k] === '{' && tex[k - 1] !== '\\') depth++;
              else if (tex[k] === '}' && tex[k - 1] !== '\\') {
                depth--;
                if (depth === 0) {
                  k++;
                  break;
                }
              }
              k++;
            }
            out += tex.slice(j, k);
            i = k;
          }
        }
        continue;
      }
      out += ch;
      i++;
    } else if (/[a-zA-Z]/.test(ch)) {
      const m = tex.slice(i).match(/^[a-zA-Z]+/);
      const word = m[0];
      out += OB_BARE_LATEX_WORDS.has(word) ? `\\${word}` : word;
      i += word.length;
    } else {
      out += ch;
      i++;
    }
  }
  return out;
}

export function normalizeMarkdownMathForObsidian(md) {
  if (!md || typeof md !== 'string') return md || '';
  const lines = md.replace(/\r\n?/g, '\n').split('\n');
  const out = [];
  let fenceChar = '';
  let fenceLen = 0;
  let proseBuf = [];

  const normalizeProseMath = (chunk) => {
    const placeholders = [];
    const protect = (m) => {
      placeholders.push(m);
      return `\uE000OB_CODE_${placeholders.length - 1}\uE001`;
    };
    return chunk
      .replace(/(?<!`)(`+)(?!`)([^\n]*?)(?<!`)\1(?!`)/g, protect)
      .replace(/\$\$([\s\S]*?)\$\$/g, (_, inner) => `$$${normalizeBareLatexInTex(inner)}$$`)
      .replace(/\$([^$\n]+)\$/g, (_, inner) => `$${normalizeBareLatexInTex(inner)}$`)
      .replace(/\uE000OB_CODE_(\d+)\uE001/g, (_, idx) => placeholders[Number(idx)] || '');
  };

  const flushProse = () => {
    if (!proseBuf.length) return;
    out.push(normalizeProseMath(proseBuf.join('\n')));
    proseBuf = [];
  };

  for (const line of lines) {
    if (fenceChar) {
      out.push(line);
      const closeM = line.match(/^ {0,3}(`+|~+)[ \t]*$/);
      if (closeM && closeM[1][0] === fenceChar && closeM[1].length >= fenceLen) {
        fenceChar = '';
        fenceLen = 0;
      }
      continue;
    }
    const openM = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (openM && (openM[1][0] === '~' || !openM[2].includes('`'))) {
      flushProse();
      fenceChar = openM[1][0];
      fenceLen = openM[1].length;
      out.push(line);
    } else {
      proseBuf.push(line);
    }
  }
  flushProse();
  return out.join('\n');
}
