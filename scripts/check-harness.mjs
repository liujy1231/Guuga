import path from 'node:path';
import { runDocChecks } from './lib/doc-checks.mjs';
import { runCodeChecks } from './lib/code-checks.mjs';

function getArg(flag) {
  const idx = process.argv.indexOf(flag);
  return idx !== -1 && idx + 1 < process.argv.length ? process.argv[idx + 1] : null;
}

const root = path.resolve(getArg('--root') || process.cwd());
const errors = [];

const io = {
  ok(msg) {
    console.log(`[check:OK]   ${msg}`);
  },
  fail(msg) {
    errors.push(msg);
    console.error(`[check:FAIL] ${msg}`);
  },
  tip(msg) {
    console.log(`[check:TIP]  ${msg}`);
  },
};

runDocChecks(root, io);
await runCodeChecks(root, io);

if (errors.length > 0) {
  console.error(`\n[check] FAILED with ${errors.length} error(s).`);
  process.exit(1);
}
console.log('\nALL HARNESS CHECKS PASSED');
