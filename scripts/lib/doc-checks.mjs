// Documentation harness checks: AGENTS.md budget, required docs/skills, Anti-Stale, Anti-Pollution.

import fs from 'node:fs';
import path from 'node:path';

export const DEFAULT_IGNORE_DIRS = ['node_modules', '.git', '.tmp'];

export const REQUIRED_FILES = [
  'docs/prd/00-product-overview.md',
  'docs/prd/01-feature-disambiguation.md',
  'docs/architecture/01-overview-c4.md',
  'docs/architecture/02-data-and-storage.md',
  'docs/architecture/03-ui-layers-and-freeze.md',
  'docs/domain/INVARIANTS.md',
  'docs/adr/README.md',
  'docs/adr/0004-modularity-ratchet-and-layer-gates.md',
  'docs/testing/coverage-matrix.md',
  'docs/bugs/catalog.md',
  'docs/bugs/investigations/README.md',
  '.agents/skills/bugfix-loop/SKILL.md',
  '.agents/skills/doc-sync-gate/SKILL.md',
];

export function walkFiles(dir, predicate, ignoreDirs = new Set(DEFAULT_IGNORE_DIRS)) {
  if (!fs.existsSync(dir)) return [];
  const skipSet = ignoreDirs instanceof Set ? ignoreDirs : new Set(ignoreDirs);
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.isDirectory() && skipSet.has(ent.name)) continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walkFiles(full, predicate, skipSet));
    else if (!predicate || predicate(ent.name, full)) out.push(full);
  }
  return out;
}

export function countLines(text) {
  if (!text) return 0;
  const normalized = text.endsWith('\r\n')
    ? text.slice(0, -2)
    : (text.endsWith('\n') ? text.slice(0, -1) : text);
  return normalized.split(/\r?\n/).length;
}

function toRel(root, absPath) {
  return path.relative(root, absPath).replace(/\\/g, '/');
}

export function runDocChecks(root, io, options = {}) {
  const { ok, fail } = io;
  const ignoreDirs = new Set(options.ignoreDirs ?? DEFAULT_IGNORE_DIRS);
  const requiredFiles = options.requiredFiles ?? REQUIRED_FILES;

  // 1. Root AGENTS.md line budget (Progressive Disclosure L1 <= 110 lines)
  const agentsPath = path.join(root, 'AGENTS.md');
  if (!fs.existsSync(agentsPath)) {
    fail('Missing root AGENTS.md');
  } else {
    const lines = countLines(fs.readFileSync(agentsPath, 'utf8'));
    if (lines > 110) fail(`AGENTS.md has ${lines} lines (budget: <= 110 lines). Move details to docs/.`);
    else ok(`AGENTS.md line budget (${lines}/110 lines)`);
  }

  // 2. Required three-layer documentation & skills
  const missingRequired = requiredFiles.filter((f) => !fs.existsSync(path.join(root, f)));
  if (missingRequired.length) fail(`Missing required harness files: ${missingRequired.join(', ')}`);
  else ok(`Required harness docs & skills present (${requiredFiles.length} files)`);

  // 3. Anti-Stale: verify repo-relative file paths referenced in AGENTS.md & docs/**/*.md
  const mdFiles = [
    agentsPath,
    ...walkFiles(path.join(root, 'docs'), (name) => name.endsWith('.md'), ignoreDirs),
  ].filter((p) => fs.existsSync(p));
  const knownRootPrefixes = /^(?:src|docs|tests|scripts|assets|icons|\.agents|\.github)\//;
  const knownFileExt = /\.(?:m?js|cjs|ts|css|html|json|md|txt|png|svg|yml|yaml)$/;
  let checkedRefs = 0;
  let staleCount = 0;

  for (const file of mdFiles) {
    const relFile = toRel(root, file);
    const content = fs.readFileSync(file, 'utf8');

    // Check backticked paths
    const backtickRe = /`([^`\r\n]+)`/g;
    let m;
    while ((m = backtickRe.exec(content)) !== null) {
      const token = m[1].trim();
      if (!token || token.includes('*') || token.includes('<') || token.includes(' ') || token.startsWith('http')) continue;
      if (knownRootPrefixes.test(token) && (knownFileExt.test(token) || token.endsWith('/'))) {
        checkedRefs++;
        if (!fs.existsSync(path.join(root, token))) {
          staleCount++;
          fail(`Stale path in ${relFile}: \`${token}\` does not exist`);
        }
      }
    }

    // Check markdown relative links
    const linkRe = /\]\(([^)#\s]+)(?:#[^)]*)?\)/g;
    while ((m = linkRe.exec(content)) !== null) {
      const href = m[1].trim();
      if (!href || /^(?:https?:|mailto:|file:|data:)/.test(href) || href.includes('*') || href.includes('<')) continue;
      const resolved = path.resolve(path.dirname(file), href);
      checkedRefs++;
      if (!fs.existsSync(resolved)) {
        staleCount++;
        fail(`Broken link in ${relFile}: (${href})`);
      }
    }
  }
  if (staleCount === 0) {
    ok(`Anti-Stale doc references verified (${checkedRefs} refs across ${mdFiles.length} markdown files)`);
  }

  // 4. Anti-Pollution: block unverified status metadata or TODO(root-cause) in formal docs
  const formalDirs = ['docs/prd', 'docs/architecture', 'docs/domain', 'docs/adr'];
  const formalFiles = [
    ...formalDirs.flatMap((d) => walkFiles(path.join(root, d), (name) => name.endsWith('.md'), ignoreDirs)),
    path.join(root, 'docs/bugs/catalog.md'),
  ].filter((p) => fs.existsSync(p));

  const pollutionRe = /(?:^\s*status:\s*(?:hypothesis|unverified)\b|TODO\(root-cause\))/mi;
  let polluted = 0;
  for (const file of formalFiles) {
    const relFile = toRel(root, file);
    const text = fs.readFileSync(file, 'utf8');
    if (pollutionRe.test(text)) {
      polluted++;
      fail(`Anti-Pollution violation in formal doc ${relFile}: move unverified notes to docs/bugs/investigations/`);
    }
  }
  if (polluted === 0) ok(`Anti-Pollution scan clean (${formalFiles.length} formal docs)`);
}
