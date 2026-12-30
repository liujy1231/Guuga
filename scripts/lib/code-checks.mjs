// Code & architecture harness checks: bundles, manifest, ratchets, zero-DOM, layers/cycles, registry, core helpers.

import fs from 'node:fs';
import path from 'node:path';
import esbuild from 'esbuild';
import { DEFAULT_IGNORE_DIRS, walkFiles, countLines } from './doc-checks.mjs';
import { stripJsNonCode, lineNumberAt } from './js-lexer.mjs';
import { findUndeclaredIdentifiers } from './free-vars.mjs';

export const MAX_MODULE_LINES = 500;

// Shrink-only ceilings for legacy/transitional large files; all other src/ modules must stay <= 500 lines.
export const RATCHET_CEILINGS = {
  // Legacy top-level orchestrator & extension pages (shrink-only)
  'src/content/index.js': 3300,
  'dashboard.js': 1025,
  'background.js': 700,
  'assets/wn-render.js': 1000,
  'assets/wn-dashboard-export.js': 800,
  'assets/wn-asset-db.js': 300,
  // Transitional extracted modules currently > 500 lines (shrink toward <= 500)
  'src/content/editor/mount-editor.js': 1180,
  'src/content/clipping.js': 1280,
  'src/content/editor/context-menu.js': 850,
  'src/content/video.js': 560,
};

export const FORBIDDEN_SHARED_GLOBALS = [
  'window',
  'document',
  'location',
  'chrome',
  'navigator',
  'localStorage',
  'sessionStorage',
  'HTMLElement',
];

export const L1_FOUNDATION = new Set([
  'src/content/state.js',
  'src/content/icons.js',
  'src/content/parsers.js',
]);

export const PROTECTED_CORE_HELPERS = ['normUrl', 'isRestrictedUrl', 'normalizeBareLatexInTex', 'normalizeMarkdownMathForObsidian'];

const DEFAULT_RUNTIME_SCRIPTS = [
  'background.js',
  'popup.js',
  'dashboard.js',
  'offscreen.js',
  'assets/wn-render.js',
  'assets/wn-dashboard-export.js',
  'assets/wn-asset-db.js',
];

function toRel(root, absPath) {
  return path.relative(root, absPath).replace(/\\/g, '/');
}

async function checkBundle(root, entryRel, outRel, banner, { ok, fail }) {
  const entry = path.join(root, entryRel);
  const outPath = path.join(root, outRel);
  if (!fs.existsSync(entry) || !fs.existsSync(outPath)) {
    fail(`Bundle pair missing: ${entryRel} -> ${outRel}`);
    return null;
  }
  const result = await esbuild.build({
    absWorkingDir: root,
    entryPoints: [entry],
    bundle: true,
    format: 'iife',
    target: ['chrome114'],
    outfile: outPath,
    minify: false,
    charset: 'utf8',
    write: false,
    metafile: true,
    banner: { js: banner },
  });
  const built = result.outputFiles[0].text.replace(/\r\n/g, '\n');
  const disk = fs.readFileSync(outPath, 'utf8').replace(/\r\n/g, '\n');
  if (built !== disk) {
    fail(`Bundle stale: ${outRel} differs from ${entryRel}. Run \`npm run build\`.`);
  } else {
    ok(`Bundle fresh: ${outRel} matches ${entryRel}`);
  }
  return result.metafile;
}

export async function runCodeChecks(root, io, options = {}) {
  const { ok, fail, tip } = io;
  const ignoreDirs = new Set(options.ignoreDirs ?? DEFAULT_IGNORE_DIRS);
  const maxModuleLines = options.maxModuleLines ?? MAX_MODULE_LINES;
  const ratchetCeilings = options.ratchetCeilings ?? RATCHET_CEILINGS;
  const runtimeScripts = options.rootRuntimeScripts ?? DEFAULT_RUNTIME_SCRIPTS;

  // 5. Build freshness check: rebuild bundles in memory with metafile for layer/cycle gates
  let coreMeta = null;
  let contentMeta = null;
  if (!options.skipBundles) {
    coreMeta = await checkBundle(
      root,
      'src/shared/bundle-entry.mjs',
      'assets/wn-core.js',
      '// assets/wn-core.js - Built from src/shared/ via `npm run build`. Do not edit directly.',
      io,
    );
    contentMeta = await checkBundle(
      root,
      'src/content/index.js',
      'content.js',
      '// content.js - Built from src/content/ via `npm run build`. Do not edit directly.',
      io,
    );
  }

  // 6. manifest.json referenced file verification
  if (!options.skipManifest) {
    const manifestPath = path.join(root, 'manifest.json');
    if (!fs.existsSync(manifestPath)) {
      fail('Missing manifest.json');
    } else {
      const m = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      const refs = [
        m.background?.service_worker,
        m.options_page,
        ...Object.values(m.icons || {}),
        ...Object.values(m.action?.default_icon || {}),
        ...(m.content_scripts || []).flatMap((cs) => [...(cs.js || []), ...(cs.css || [])]),
      ].filter(Boolean);
      const missingManifest = refs.filter((r) => !fs.existsSync(path.join(root, r)));
      if (missingManifest.length) fail(`manifest.json missing files: ${missingManifest.join(', ')}`);
      else ok(`manifest.json file references verified (${refs.length} entries)`);
    }
  }

  // 7. Line-count ratchet ceilings & new-module size budget (ADR-0004)
  const srcModules = [
    ...walkFiles(path.join(root, 'src/shared'), (name) => /\.(?:m?js)$/.test(name), ignoreDirs),
    ...walkFiles(path.join(root, 'src/content'), (name) => /\.(?:m?js)$/.test(name), ignoreDirs),
  ].sort();

  let ratchetErrors = 0;
  const checkedSizedFiles = new Set();

  for (const [relFile, ceiling] of Object.entries(ratchetCeilings)) {
    const abs = path.join(root, relFile);
    if (!fs.existsSync(abs)) {
      ratchetErrors++;
      fail(`Stale ratchet entry in scripts/lib/code-checks.mjs: ${relFile} no longer exists (remove it).`);
      continue;
    }
    const lines = countLines(fs.readFileSync(abs, 'utf8'));
    checkedSizedFiles.add(relFile);
    if (lines > ceiling) {
      ratchetErrors++;
      fail(`Ratchet ceiling exceeded: ${relFile} has ${lines} lines (max: ${ceiling}). Extract logic into focused <= ${maxModuleLines}-line modules instead of expanding this file.`);
    } else if (ceiling - lines >= 100 && lines < ceiling) {
      tip(`Ratchet can tighten: ${relFile} is now ${lines} lines (ceiling: ${ceiling}). Consider lowering its cap in scripts/lib/code-checks.mjs.`);
    }
  }

  for (const abs of srcModules) {
    const relFile = toRel(root, abs);
    if (checkedSizedFiles.has(relFile)) continue;
    const lines = countLines(fs.readFileSync(abs, 'utf8'));
    checkedSizedFiles.add(relFile);
    if (lines > maxModuleLines) {
      ratchetErrors++;
      fail(`Module size budget exceeded: ${relFile} has ${lines} lines (budget: <= ${maxModuleLines} lines). Split into focused modules.`);
    }
  }
  if (ratchetErrors === 0) {
    ok(`Modularity ratchet & size budget passed (${checkedSizedFiles.size} files checked; default cap <= ${maxModuleLines} lines)`);
  }

  // 8. Pure-core zero-DOM static boundary check on src/shared/*.mjs (ADR-0002 / ADR-0004)
  const sharedGlobalRe = new RegExp(
    `(?:globalThis\\s*\\??\\.\\s*)?\\b(${FORBIDDEN_SHARED_GLOBALS.join('|')})\\b`,
    'g',
  );
  const sharedFiles = walkFiles(path.join(root, 'src/shared'), (name) => /\.(?:m?js)$/.test(name), ignoreDirs).sort();
  let zeroDomErrors = 0;

  for (const abs of sharedFiles) {
    const relFile = toRel(root, abs);
    const code = stripJsNonCode(fs.readFileSync(abs, 'utf8'));
    let m;
    sharedGlobalRe.lastIndex = 0;
    while ((m = sharedGlobalRe.exec(code)) !== null) {
      const matched = m[0];
      const globalName = m[1];
      if (!matched.startsWith('globalThis')) {
        let prevIdx = m.index - 1;
        while (prevIdx >= 0 && /\s/.test(code[prevIdx])) prevIdx--;
        if (prevIdx >= 0 && code[prevIdx] === '.') continue;
      }
      zeroDomErrors++;
      fail(`Pure-core zero-DOM violation in ${relFile}:${lineNumberAt(code, m.index)}: forbidden browser/DOM global "${globalName}". Pass data as plain arguments instead.`);
    }
  }
  if (zeroDomErrors === 0) {
    ok(`Pure-core zero-DOM boundary clean (${sharedFiles.length} files in src/shared/)`);
  }

  // 9. Layer import direction & circular dependency gate via esbuild metafile (ADR-0004)
  if (!options.skipBundles) {
    let layerErrors = 0;
    const graph = new Map();
    for (const meta of [coreMeta, contentMeta]) {
      if (!meta?.inputs) continue;
      for (const [inputPath, info] of Object.entries(meta.inputs)) {
        const normInput = inputPath.replace(/\\/g, '/');
        if (!graph.has(normInput)) graph.set(normInput, new Set());
        for (const imp of info.imports || []) {
          if (!imp.path) continue;
          graph.get(normInput).add(imp.path.replace(/\\/g, '/'));
        }
      }
    }

    for (const [fromFile, targets] of graph.entries()) {
      for (const toFile of targets) {
        if (fromFile.startsWith('src/shared/') && !toFile.startsWith('src/shared/')) {
          layerErrors++;
          fail(`Layer violation: pure-core ${fromFile} must not import ${toFile} (L0 may only import src/shared/*).`);
        }
        if (L1_FOUNDATION.has(fromFile) && !toFile.startsWith('src/shared/') && !L1_FOUNDATION.has(toFile)) {
          layerErrors++;
          fail(`Layer violation: L1 foundation ${fromFile} must not import L2/L3 ${toFile} (L1 may only import src/shared/* or L1 foundation modules).`);
        }
        if (toFile === 'src/content/index.js') {
          layerErrors++;
          fail(`Layer violation: ${fromFile} must not import top-level orchestrator src/content/index.js (extract shared state/helpers to L0/L1).`);
        }
      }
    }

    const visited = new Set();
    const onStack = new Set();
    const reportedCycles = new Set();
    function detectCycles(node, trail) {
      visited.add(node);
      onStack.add(node);
      for (const next of graph.get(node) || []) {
        if (!graph.has(next)) continue;
        if (onStack.has(next)) {
          const cycle = [...trail.slice(trail.indexOf(next)), next].join(' -> ');
          if (!reportedCycles.has(cycle)) {
            reportedCycles.add(cycle);
            layerErrors++;
            fail(`Circular dependency detected: ${cycle}`);
          }
        } else if (!visited.has(next)) {
          detectCycles(next, [...trail, next]);
        }
      }
      onStack.delete(node);
    }
    for (const node of graph.keys()) {
      if (!visited.has(node)) detectCycles(node, [node]);
    }
    if (layerErrors === 0) {
      ok(`Layer import direction & acyclic DAG verified (${graph.size} modules, 0 cycles)`);
    }
  }

  // 10. Module registration check (every module under src/shared/ & src/content/ registered in 01-overview-c4.md)
  const archDocRel = 'docs/architecture/01-overview-c4.md';
  const archDocPath = path.join(root, archDocRel);
  let regErrors = 0;
  if (!fs.existsSync(archDocPath)) {
    regErrors++;
    fail(`Missing architecture registry doc: ${archDocRel}`);
  } else {
    const archText = fs.readFileSync(archDocPath, 'utf8');
    for (const abs of srcModules) {
      const relFile = toRel(root, abs);
      if (!archText.includes(`\`${relFile}\``)) {
        regErrors++;
        fail(`Unregistered module: ${relFile} is not listed in ${archDocRel}. Register its layer, responsibility, and size budget.`);
      }
    }
  }
  if (regErrors === 0) {
    ok(`Module registration verified (${srcModules.length} src/ modules documented in ${archDocRel})`);
  }

  // 11. No duplicate src/shared/ core helper re-definitions outside src/shared/ (ADR-0002 / ADR-0004)
  const helperGroup = PROTECTED_CORE_HELPERS.join('|');
  const dupHelperPatterns = [
    new RegExp(`\\bfunction\\s+(${helperGroup})\\b`, 'g'),
    new RegExp(`\\b(?:const|let|var)\\s+(${helperGroup})\\s*=\\s*(?:async\\s*)?(?:function\\b|\\([^)]*\\)\\s*=>|[A-Za-z_$][\\w$]*\\s*=>)`, 'g'),
    new RegExp(`\\b(?:globalThis|window|self)\\s*\\.\\s*(${helperGroup})\\s*=\\s*(?:async\\s*)?(?:function\\b|\\([^)]*\\)\\s*=>|[A-Za-z_$][\\w$]*\\s*=>)`, 'g'),
  ];

  const nonSharedScripts = [
    ...walkFiles(path.join(root, 'src/content'), (name) => /\.(?:m?js)$/.test(name), ignoreDirs),
    ...runtimeScripts.map((f) => path.join(root, f)).filter((p) => fs.existsSync(p)),
  ].sort();

  let dupErrors = 0;
  for (const abs of nonSharedScripts) {
    const relFile = toRel(root, abs);
    const code = stripJsNonCode(fs.readFileSync(abs, 'utf8'));
    for (const re of dupHelperPatterns) {
      re.lastIndex = 0;
      let m;
      while ((m = re.exec(code)) !== null) {
        dupErrors++;
        fail(`Duplicate core helper definition in ${relFile}:${lineNumberAt(code, m.index)}: "${m[1]}" must not be re-defined outside src/shared/. Import from src/shared/url-rules.mjs or read from globalThis.WNCore.`);
      }
    }
  }
  if (dupErrors === 0) {
    ok(`Core helper single-source guard clean (${nonSharedScripts.length} files scanned for ${PROTECTED_CORE_HELPERS.join(', ')})`);
  }

  // 12. Free-identifier gate: no undeclared references (catches missing imports/definitions from module extraction)
  const freeVarTargets = [
    ...srcModules,
    ...runtimeScripts.map((f) => path.join(root, f)).filter((p) => fs.existsSync(p)),
  ].sort();
  let freeVarErrors = 0;
  let freeVarFiles = 0;
  for (const abs of freeVarTargets) {
    const relFile = toRel(root, abs);
    freeVarFiles++;
    for (const { name, line } of findUndeclaredIdentifiers(fs.readFileSync(abs, 'utf8'))) {
      freeVarErrors++;
      fail(`Undeclared identifier in ${relFile}:${line}: "${name}" is not imported/declared in this module (would throw ReferenceError at runtime).`);
    }
  }
  if (freeVarErrors === 0) {
    ok(`Free-identifier gate clean (${freeVarFiles} files; all references resolve to imports/declarations/globals)`);
  }
}
