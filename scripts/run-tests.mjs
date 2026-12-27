import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const fastOnly = process.argv.includes('--fast');

function collectTests(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.test.mjs'))
    .sort()
    .map((f) => path.join(dir, f));
}

function runSuite(name, files, extraArgs = []) {
  if (files.length === 0) {
    console.log(`[test] Skipping ${name}: no test files found.`);
    return Promise.resolve(0);
  }
  console.log(`\n[test] Running ${name} (${files.length} files)...`);
  return new Promise((resolve) => {
    const child = spawn(process.execPath, ['--test', ...extraArgs, ...files], {
      cwd: root,
      stdio: 'inherit',
    });
    child.on('exit', (code) => resolve(code ?? 1));
    child.on('error', () => resolve(1));
  });
}

const harnessFiles = collectTests(path.join(root, 'tests', 'harness'));
const unitFiles = collectTests(path.join(root, 'tests', 'unit'));
const regressionFiles = collectTests(path.join(root, 'tests', 'regression'));
const e2eFiles = fastOnly ? [] : collectTests(path.join(root, 'tests', 'e2e'));

const harnessCode = await runSuite('harness', harnessFiles);
const unitCode = await runSuite('unit', unitFiles);
const regCode = await runSuite('regression', regressionFiles);
const e2eCode = fastOnly ? 0 : await runSuite('e2e', e2eFiles, ['--test-concurrency=1']);

if (harnessCode !== 0 || unitCode !== 0 || regCode !== 0 || e2eCode !== 0) {
  console.error(`\n[test] FAILED (harness=${harnessCode}, unit=${unitCode}, regression=${regCode}, e2e=${e2eCode})`);
  process.exit(1);
}
console.log('\n[test] ALL PASSED');
