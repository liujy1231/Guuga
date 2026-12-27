import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  isPublicExcludedPath,
  scanTextForPrivacyLeaks,
  scanPublishTree,
} from '../../scripts/check-publish-privacy.mjs';

function makeTempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'wn-privacy-'));
}

function writeRelFile(root, rel, content) {
  const full = path.join(root, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, 'utf8');
}

test('isPublicExcludedPath excludes internal docs, temp caches, archives, and secrets while keeping docs/images/*', () => {
  const excludedCases = [
    'AGENTS.md',
    'ARCHITECTURE_AND_LOGIC.md',
    'handoff.md',
    '.agents/skills/bugfix-loop/SKILL.md',
    'docs/prd/00-product-overview.md',
    'docs/architecture/04-release-and-git.md',
    'docs/plans/PRD-obsidian-bidirectional-sync.md',
    'docs/bugs/catalog.md',
    'docs/issues/README.md',
    'docs/upstream-dev-guide.md',
    'docs/upstream-pr-plan.md',
    'tests/.tmp/profile-abc/Cookies',
    'Microsoft/Windows/PowerShell/ModuleAnalysisCache',
    'demo.mp4',
    'Guuga-v1.0.0.zip',
    '.env.local',
    'cert.pem',
  ];
  for (const rel of excludedCases) {
    assert.equal(isPublicExcludedPath(rel).excluded, true, `expected excluded: ${rel}`);
  }

  const allowedCases = [
    'README.md',
    'README.en.md',
    'manifest.json',
    'src/shared/url-rules.mjs',
    'docs/images/01-math-and-caption.png',
    'scripts/check-publish-privacy.mjs',
    'tests/unit/url-rules.test.mjs',
  ];
  for (const rel of allowedCases) {
    assert.equal(isPublicExcludedPath(rel).excluded, false, `expected allowed: ${rel}`);
  }
});

test('scanTextForPrivacyLeaks detects home paths, emails, secrets, local proxies, and extra terms', () => {
  const winLeak = 'C:\\' + 'Users\\realperson\\secret.txt';
  const macLeak = '/Users/' + 'realperson/notes/todo.md';
  const fileUriLeak = 'file:///C:' + '/Users/' + 'realperson/project/app.js';
  const emailLeak = 'realperson' + '@' + 'private-corp.org';
  const safeNoreply = '12345+octocat' + '@' + 'users.noreply.github.com';
  const safeExample = 'alice' + '@' + 'example.com';
  const ghToken = 'gh' + 'p_' + 'a'.repeat(36);
  const pemHeader = '-----BEGIN ' + 'PRIVATE KEY-----';
  const proxyUrl = 'http://' + '127.0.0.1' + ':10801';

  const sample = [
    `win=${winLeak}`,
    `mac=${macLeak}`,
    `uri=${fileUriLeak}`,
    `mail=${emailLeak}`,
    `ok1=${safeNoreply}`,
    `ok2=${safeExample}`,
    `tok=${ghToken}`,
    pemHeader,
    `proxy=${proxyUrl}`,
    'note=contains secret-codename here',
    'doc=C:\\Users\\<username>\\repo',
  ].join('\n');

  const findings = scanTextForPrivacyLeaks('README.md', sample, { extraTerms: ['secret-codename'] });
  const rules = findings.map((f) => f.rule);

  assert.ok(rules.includes('windows-home-path'));
  assert.ok(rules.includes('posix-home-path'));
  assert.ok(rules.includes('personal-email'));
  assert.ok(rules.includes('github-token'));
  assert.ok(rules.includes('private-key'));
  assert.ok(rules.includes('local-proxy-endpoint'));
  assert.ok(rules.includes('custom-term'));

  assert.equal(findings.filter((f) => f.rule === 'personal-email').length, 1);
  assert.equal(findings.filter((f) => f.rule === 'windows-home-path').length, 2);
});

test('scanPublishTree strict mode fails on excluded paths and passes on clean public tree with docs/images/*', () => {
  const dir = makeTempDir();
  try {
    writeRelFile(dir, 'README.md', '# Guuga\nAll data stays local.\n');
    writeRelFile(dir, 'docs/images/01-math-and-caption.png', 'not-a-real-png');
    writeRelFile(dir, 'src/index.js', 'console.log("ok");\n');

    const cleanRes = scanPublishTree(dir, { mode: 'strict' });
    assert.equal(cleanRes.ok, true);
    assert.equal(cleanRes.scannedCount, 2);
    assert.equal(cleanRes.excludedCount, 0);

    writeRelFile(dir, 'AGENTS.md', '# Internal\n');
    const dirtyRes = scanPublishTree(dir, { mode: 'strict' });
    assert.equal(dirtyRes.ok, false);
    assert.equal(dirtyRes.errors.length, 1);
    assert.equal(dirtyRes.errors[0].rule, 'excluded-path');
    assert.equal(dirtyRes.errors[0].file, 'AGENTS.md');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('scanPublishTree simulate-public skips excluded internal files and catches leaks in publishable files', () => {
  const dir = makeTempDir();
  try {
    const internalLeak = 'C:\\' + 'Users\\realperson\\internal';
    writeRelFile(dir, 'handoff.md', `Internal path: ${internalLeak}\n`);
    writeRelFile(dir, 'README.md', '# Clean README\n');

    const passRes = scanPublishTree(dir, { mode: 'simulate-public' });
    assert.equal(passRes.ok, true);
    assert.equal(passRes.excludedCount, 1);
    assert.equal(passRes.scannedCount, 1);

    writeRelFile(dir, 'src/leak.js', `const p = "${internalLeak.replace(/\\/g, '\\\\')}";\n`);
    const failRes = scanPublishTree(dir, { mode: 'simulate-public' });
    assert.equal(failRes.ok, false);
    assert.equal(failRes.errors.some((e) => e.file === 'src/leak.js' && e.rule === 'windows-home-path'), true);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
