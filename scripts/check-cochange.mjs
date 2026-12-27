import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { countLines } from './lib/doc-checks.mjs';
import { RATCHET_CEILINGS } from './lib/code-checks.mjs';

function getArg(flag) {
  const idx = process.argv.indexOf(flag);
  return idx !== -1 && idx + 1 < process.argv.length ? process.argv[idx + 1] : null;
}

export function parsePorcelainPath(line) {
  const body = line.slice(3).trim();
  const renameIdx = body.indexOf(' -> ');
  const raw = renameIdx !== -1 ? body.slice(renameIdx + 4).trim() : body;
  return raw.replace(/^"|"$/g, '').replace(/\\/g, '/');
}

export function parsePorcelainOutput(raw) {
  const trimmed = (raw || '').trimEnd();
  if (!trimmed) return [];
  return trimmed.split(/\r?\n/).filter(Boolean).map(parsePorcelainPath);
}

export function evaluateCochange({
  changed = [],
  title = '',
  sizeDeltas = [],
  ratchetCeilings = RATCHET_CEILINGS,
  enforceRatchetShrink = false,
}) {
  const errors = [];
  const warnings = [];
  const hasTestChange = changed.some((f) => /^tests\//.test(f));
  const hasDocChange = changed.some((f) => /^(docs\/|AGENTS\.md)/.test(f));
  const hasSrcChange = changed.some((f) => /^src\//.test(f));

  const isFix = /^fix(\(.+\))?:/.test(title) && !title.includes('[skip-test-check]');
  if (isFix && !hasTestChange) {
    errors.push('PR/commit starts with `fix:` but no files under tests/ were changed.');
  }

  for (const { file, before, after } of sizeDeltas) {
    if (
      Object.prototype.hasOwnProperty.call(ratchetCeilings, file)
      && before !== null
      && after !== null
      && after > before
    ) {
      const msg = `Ratchet grew on ${file}: ${before} → ${after} lines. Ratchets only shrink.`;
      if (enforceRatchetShrink) errors.push(msg);
      else warnings.push(msg);
    }
  }

  if (hasSrcChange && !hasTestChange) {
    warnings.push('Source files changed without any test updates under tests/.');
  }
  if (hasSrcChange && !hasDocChange) {
    warnings.push('Source files changed without doc updates — confirm via .agents/skills/doc-sync-gate/SKILL.md.');
  }

  return { errors, warnings, hasSrcChange, hasTestChange, hasDocChange };
}

function main() {
  const root = path.resolve(getArg('--root') || process.cwd());
  const base = getArg('--base');
  const title = process.env.PR_TITLE || getArg('--title') || '';

  let changed = [];
  try {
    if (base) {
      const raw = execFileSync('git', ['diff', '--name-only', `${base}...HEAD`], { cwd: root, encoding: 'utf8' }).trimEnd();
      changed = raw ? raw.split(/\r?\n/).filter(Boolean).map((p) => p.replace(/\\/g, '/')) : [];
    } else {
      const raw = execFileSync('git', ['status', '--porcelain'], { cwd: root, encoding: 'utf8' });
      changed = parsePorcelainOutput(raw);
    }
  } catch (err) {
    console.log(`[cochange:SKIP] Unable to inspect git diff: ${err.message}`);
    process.exit(0);
  }

  if (changed.length === 0) {
    console.log('[cochange:OK] Working tree clean; no diff to check.');
    process.exit(0);
  }

  const baseRef = base || 'HEAD';
  const changedCode = changed.filter((f) => /\.(?:m?js)$/.test(f));
  const sizeDeltas = [];
  if (changedCode.length > 0) {
    console.log('\n[cochange] Size report (changed JS/MJS files):');
    for (const rel of changedCode) {
      let before = null;
      try {
        const oldContent = execFileSync('git', ['show', `${baseRef}:${rel}`], {
          cwd: root,
          encoding: 'utf8',
          stdio: ['ignore', 'pipe', 'ignore'],
        });
        before = countLines(oldContent);
      } catch (_) {
        before = null;
      }
      const full = path.join(root, rel);
      const after = fs.existsSync(full) ? countLines(fs.readFileSync(full, 'utf8')) : null;
      sizeDeltas.push({ file: rel, before, after });

      const beforeLabel = before === null ? 'new' : String(before);
      const afterLabel = after === null ? 'deleted' : String(after);
      const delta = (before !== null && after !== null) ? ` (${after - before >= 0 ? '+' : ''}${after - before})` : '';
      console.log(`  - ${rel}: ${beforeLabel} → ${afterLabel} lines${delta}`);
    }
  }

  const result = evaluateCochange({
    changed,
    title,
    sizeDeltas,
    ratchetCeilings: RATCHET_CEILINGS,
    enforceRatchetShrink: Boolean(base),
  });

  for (const w of result.warnings) console.warn(`[cochange:WARN] ${w}`);
  if (result.errors.length > 0) {
    for (const e of result.errors) console.error(`[cochange:FAIL] ${e}`);
    process.exit(1);
  }
  console.log(`[cochange:OK] Checked ${changed.length} file(s) (src=${result.hasSrcChange}, tests=${result.hasTestChange}, docs=${result.hasDocChange}).`);
}

const isEntry = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntry) main();
