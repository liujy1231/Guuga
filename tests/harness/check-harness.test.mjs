import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import esbuild from 'esbuild';
import { stripJsNonCode, lineNumberAt } from '../../scripts/lib/js-lexer.mjs';
import { REQUIRED_FILES, countLines, runDocChecks } from '../../scripts/lib/doc-checks.mjs';
import { runCodeChecks } from '../../scripts/lib/code-checks.mjs';
import { parsePorcelainOutput, evaluateCochange } from '../../scripts/check-cochange.mjs';

function makeIo() {
  const oks = [];
  const fails = [];
  const tips = [];
  return {
    oks,
    fails,
    tips,
    io: {
      ok: (msg) => oks.push(msg),
      fail: (msg) => fails.push(msg),
      tip: (msg) => tips.push(msg),
    },
  };
}

function writeFiles(root, files) {
  for (const [rel, content] of Object.entries(files)) {
    const full = path.join(root, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content, 'utf8');
  }
}

function makeTempDir(t, prefix = 'wn-harness-') {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

async function buildBundle(root, entryRel, outRel, banner) {
  await esbuild.build({
    absWorkingDir: root,
    entryPoints: [path.join(root, entryRel)],
    bundle: true,
    format: 'iife',
    target: ['chrome114'],
    outfile: path.join(root, outRel),
    minify: false,
    charset: 'utf8',
    banner: { js: banner },
  });
}

function makeDocFixture(dir, overrides = {}) {
  const files = {
    'AGENTS.md': '# WebNote\nSee `docs/prd/00-product-overview.md`.\n',
    'docs/prd/00-product-overview.md': '# PRD\nstatus: active\n',
    'docs/bugs/catalog.md': '# Catalog\n',
    ...overrides,
  };
  writeFiles(dir, files);
  for (const req of REQUIRED_FILES) {
    const full = path.join(dir, req);
    if (!fs.existsSync(full)) writeFiles(dir, { [req]: `# Placeholder ${req}\n` });
  }
}

test('1. stripJsNonCode strips comments, strings, template text, regexes while preserving line numbers and division', () => {
  const src = [
    '// document.body',
    '/* window.alert */',
    "const s = 'chrome.runtime';",
    'const re = /^chrome:/i;',
    'const t = `document ${location.href} window`;',
    'const d = a++ / b;',
    'const real = navigator.userAgent;',
  ].join('\n');

  const stripped = stripJsNonCode(src);
  assert.doesNotMatch(stripped, /\bdocument\b/);
  assert.doesNotMatch(stripped, /\bwindow\b/);
  assert.doesNotMatch(stripped, /\bchrome\b/);
  assert.match(stripped, /\blocation\.href\b/);
  assert.match(stripped, /a\+\+ \/ b;/);
  assert.match(stripped, /\bnavigator\.userAgent\b/);
  assert.equal(lineNumberAt(stripped, stripped.indexOf('navigator')), 7);
});

test('2. countLines aligns with wc -l on trailing newlines', () => {
  assert.equal(countLines(''), 0);
  assert.equal(countLines('a'), 1);
  assert.equal(countLines('a\n'), 1);
  assert.equal(countLines('a\nb'), 2);
  assert.equal(countLines('a\nb\n'), 2);
  assert.equal(countLines('a\r\nb\r\n'), 2);
  assert.equal(countLines('\n'), 1);
});

test('3. runDocChecks passes clean fixture, ignores node_modules/.tmp, and catches budget/stale/pollution errors', (t) => {
  const cleanDir = makeTempDir(t);
  makeDocFixture(cleanDir, {
    'docs/node_modules/ignored.md': 'status: hypothesis\nMissing `src/ghost.mjs`\n',
    'docs/.tmp/ignored.md': 'status: unverified\n',
  });
  const clean = makeIo();
  runDocChecks(cleanDir, clean.io);
  assert.deepEqual(clean.fails, []);

  const badDir = makeTempDir(t);
  const longAgents = Array.from({ length: 115 }, (_, i) => `- line ${i}`).join('\n');
  makeDocFixture(badDir, {
    'AGENTS.md': `${longAgents}\nMissing \`src/does-not-exist.mjs\`.\n`,
    'docs/prd/00-product-overview.md': '---\nstatus: hypothesis\n---\n',
  });
  const bad = makeIo();
  runDocChecks(badDir, bad.io);
  assert.ok(bad.fails.some((f) => /AGENTS\.md has \d+ lines/.test(f)));
  assert.ok(bad.fails.some((f) => /Stale path.*does-not-exist\.mjs/.test(f)));
  assert.ok(bad.fails.some((f) => /Anti-Pollution/.test(f)));
});

test('4. runCodeChecks enforces ratchet ceiling, default size cap, and shrink tip', async (t) => {
  const dir = makeTempDir(t);
  const lines15 = Array.from({ length: 15 }, (_, i) => `export const v${i} = ${i};`).join('\n');
  const lines25 = Array.from({ length: 25 }, (_, i) => `export const v${i} = ${i};`).join('\n');
  writeFiles(dir, {
    'docs/architecture/01-overview-c4.md': '# Reg\n- `src/shared/a.mjs`\n- `src/shared/b.mjs`\n- `src/shared/c.mjs`\n',
    'src/shared/a.mjs': lines25, // over maxModuleLines=20 without ratchet -> FAIL
    'src/shared/b.mjs': lines25, // over ratchet ceiling 22 -> FAIL
    'src/shared/c.mjs': lines15, // under ratchet ceiling 130 by >=100 -> TIP
  });

  const { fails, tips, io } = makeIo();
  await runCodeChecks(dir, io, {
    skipBundles: true,
    skipManifest: true,
    maxModuleLines: 20,
    ratchetCeilings: {
      'src/shared/b.mjs': 22,
      'src/shared/c.mjs': 130,
    },
    rootRuntimeScripts: [],
  });

  assert.ok(fails.some((f) => f.includes('Module size budget exceeded') && f.includes('src/shared/a.mjs')));
  assert.ok(fails.some((f) => f.includes('Ratchet ceiling exceeded') && f.includes('src/shared/b.mjs')));
  assert.ok(tips.some((m) => m.includes('Ratchet can tighten') && m.includes('src/shared/c.mjs')));
});

test('5. runCodeChecks enforces zero-DOM in src/shared/, module registration, and single-source helpers', async (t) => {
  const dir = makeTempDir(t);
  writeFiles(dir, {
    'docs/architecture/01-overview-c4.md': '# Reg\n- `src/shared/ok.mjs`\n- `src/shared/bad.mjs`\n- `src/content/helper.js`\n',
    'src/shared/ok.mjs': [
      '// document window chrome',
      "export const s = 'document';",
      'export const re = /^chrome:/i;',
      'export const getLoc = (opts) => opts.location;',
    ].join('\n'),
    'src/shared/bad.mjs': 'export const a = document.body;\nexport const b = globalThis.chrome;\n',
    'src/content/unregistered.js': 'export const u = 1;\n',
    'src/content/helper.js': 'export function normUrl(u) { return u; }\nexport const isRestrictedUrl = () => false;\n',
  });

  const { fails, io } = makeIo();
  await runCodeChecks(dir, io, {
    skipBundles: true,
    skipManifest: true,
    ratchetCeilings: {},
    rootRuntimeScripts: [],
  });

  assert.ok(fails.some((f) => f.includes('src/shared/bad.mjs:1') && f.includes('"document"')));
  assert.ok(fails.some((f) => f.includes('src/shared/bad.mjs:2') && f.includes('"chrome"')));
  assert.ok(!fails.some((f) => f.includes('src/shared/ok.mjs')));
  assert.ok(fails.some((f) => f.includes('Unregistered module: src/content/unregistered.js')));
  assert.ok(fails.some((f) => f.includes('Duplicate core helper') && f.includes('"normUrl"')));
  assert.ok(fails.some((f) => f.includes('Duplicate core helper') && f.includes('"isRestrictedUrl"')));
});

test('6. runCodeChecks catches L0 layer violation and circular dependency via real esbuild metafile', async (t) => {
  const dir = makeTempDir(t);
  writeFiles(dir, {
    'docs/architecture/01-overview-c4.md': [
      '# Reg',
      '- `src/shared/bundle-entry.mjs`',
      '- `src/content/index.js`',
      '- `src/content/a.js`',
      '- `src/content/b.js`',
    ].join('\n'),
    'src/shared/bundle-entry.mjs': "import { a } from '../content/a.js';\nexport const x = a();\n",
    'src/content/a.js': "import { b } from './b.js';\nexport const a = () => b();\n",
    'src/content/b.js': "import { a } from './a.js';\nexport const b = () => a();\n",
    'src/content/index.js': "import { a } from './a.js';\nconsole.log(a);\n",
  });
  await buildBundle(
    dir,
    'src/shared/bundle-entry.mjs',
    'assets/wn-core.js',
    '// assets/wn-core.js - Built from src/shared/ via `npm run build`. Do not edit directly.',
  );
  await buildBundle(
    dir,
    'src/content/index.js',
    'content.js',
    '// content.js - Built from src/content/ via `npm run build`. Do not edit directly.',
  );

  const { fails, io } = makeIo();
  await runCodeChecks(dir, io, {
    skipManifest: true,
    ratchetCeilings: {},
    rootRuntimeScripts: [],
  });

  assert.ok(fails.some((f) => f.includes('Layer violation: pure-core src/shared/bundle-entry.mjs must not import src/content/a.js')));
  assert.ok(fails.some((f) => f.includes('Circular dependency detected')));
});

test('8. runCodeChecks catches undeclared identifiers (missing imports/consts) without false positives', async (t) => {
  const dir = makeTempDir(t);
  writeFiles(dir, {
    'docs/architecture/01-overview-c4.md': [
      '# Reg',
      '- `src/content/a.js`',
      '- `src/content/missing-import.js`',
      '- `src/content/missing-module-const.js`',
      '- `src/content/clean.js`',
    ].join('\n'),
    'src/content/a.js': 'export const sharedHelper = () => 1;\nexport const OTHER_MODULE_CONST = 2;\n',
    'src/content/missing-import.js': [
      "import { sharedHelper } from './a.js';",
      'export function run(x) { return sharedHelper() + missingHelper(x); }',
      'export function viaShorthand() { return createThing({ dataURLToBlob }); }',
    ].join('\n'),
    'src/content/missing-module-const.js': [
      "import { sharedHelper } from './a.js';",
      'export function jump(txt) { return PAIR_CLOSE_CHARS.has(txt) ? sharedHelper() : 0; }',
    ].join('\n'),
    'src/content/clean.js': [
      "import { sharedHelper } from './a.js';",
      '// freeVarInComment() `freeVarInTemplate()`',
      'export const fn = ({ a, b = 1 }, [c, d] = [], ...rest) => a + b + c + d + rest.length;',
      'export function ok(obj, x) {',
      '  const { key: renamed, shorthand = 2 } = obj;',
      '  const tpl = `${sharedHelper()} ${renamed}`;',
      '  const lit = "notAnIdent()";',
      '  const re = /notAnIdent2/g;',
      '  const method = { shorthand, doIt() { return this.key; } };',
      '  try { return obj?.nested?.value + method.doIt() + tpl.length + lit.length + re.source; }',
      '  catch (err) { return err ? x : 0; }',
      '}',
    ].join('\n'),
  });

  const { fails, io } = makeIo();
  await runCodeChecks(dir, io, {
    skipBundles: true,
    skipManifest: true,
    ratchetCeilings: {},
    rootRuntimeScripts: [],
  });

  assert.ok(fails.some((f) => f.includes('src/content/missing-import.js:2') && f.includes('"missingHelper"')));
  assert.ok(fails.some((f) => f.includes('src/content/missing-import.js:3') && f.includes('"dataURLToBlob"')));
  assert.ok(fails.some((f) => f.includes('src/content/missing-import.js:3') && f.includes('"createThing"')));
  assert.ok(fails.some((f) => f.includes('src/content/missing-module-const.js:2') && f.includes('"PAIR_CLOSE_CHARS"')));
  assert.ok(!fails.some((f) => f.includes('src/content/clean.js')));
  assert.ok(!fails.some((f) => f.includes('src/content/a.js')));
});

test('7. check-cochange parsePorcelainOutput and evaluateCochange enforce fix tests and shrink-only ratchets', () => {
  const porcelain = ' M src/content/index.js\nR  old/a.js -> new/b.js\n?? "path with space/c.mjs"\n';
  assert.deepEqual(parsePorcelainOutput(porcelain), [
    'src/content/index.js',
    'new/b.js',
    'path with space/c.mjs',
  ]);
  assert.deepEqual(parsePorcelainOutput(''), []);

  // fix: without tests fails; [skip-test-check] passes
  const missingTest = evaluateCochange({
    changed: ['src/content/index.js'],
    title: 'fix(editor): guard empty paste',
    ratchetCeilings: {},
  });
  assert.ok(missingTest.errors.some((e) => e.includes('fix:')));

  const skipped = evaluateCochange({
    changed: ['src/content/index.js'],
    title: 'fix(docs): typo [skip-test-check]',
    ratchetCeilings: {},
  });
  assert.deepEqual(skipped.errors, []);

  // Ratchet file growing inside static ceiling fails when enforceRatchetShrink=true
  const grew = evaluateCochange({
    changed: ['src/content/index.js', 'tests/unit/foo.test.mjs'],
    title: 'fix: tighten drag',
    sizeDeltas: [{ file: 'src/content/index.js', before: 4700, after: 4712 }],
    ratchetCeilings: { 'src/content/index.js': 5000 },
    enforceRatchetShrink: true,
  });
  assert.ok(grew.errors.some((e) => e.includes('Ratchet grew on src/content/index.js')));

  const shrunk = evaluateCochange({
    changed: ['src/content/index.js', 'tests/unit/foo.test.mjs'],
    title: 'fix: tighten drag',
    sizeDeltas: [{ file: 'src/content/index.js', before: 4700, after: 4680 }],
    ratchetCeilings: { 'src/content/index.js': 5000 },
    enforceRatchetShrink: true,
  });
  assert.deepEqual(shrunk.errors, []);
});
