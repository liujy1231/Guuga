// Zero-dependency public-repo privacy filter scanner for Guuga / WebNote releases.
// Supports --simulate-public (default for dev workspace) and --strict (for staging dir before push).

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const PUBLIC_EXCLUDE_DIR_PREFIXES = [
  '.agents/',
  'docs/adr/',
  'docs/architecture/',
  'docs/bugs/',
  'docs/domain/',
  'docs/issues/',
  'docs/plans/',
  'docs/prd/',
  'docs/testing/',
  'tests/.tmp/',
  'Microsoft/',
  'node_modules/',
  '.git/',
];

export const PUBLIC_EXCLUDE_EXACT_FILES = [
  'AGENTS.md',
  'ARCHITECTURE_AND_LOGIC.md',
  'handoff.md',
  'docs/upstream-dev-guide.md',
  'docs/upstream-pr-plan.md',
];

export const PUBLIC_EXCLUDE_EXTENSIONS = [
  '.mp4',
  '.zip',
  '.pem',
  '.key',
  '.p12',
  '.pfx',
  '.sqlite',
  '.db',
];

export const PUBLIC_EXCLUDE_BASENAME_RE = /^(?:\.env(?:\..+)?|cookies|login data|web data|history|local state)$/i;

const BINARY_EXTENSIONS = new Set([
  '.png', '.jpg', '.jpeg', '.webp', '.gif', '.avif', '.bmp', '.ico',
  '.woff', '.woff2', '.ttf', '.otf', '.eot',
  '.pdf', '.mp4', '.webm', '.mov', '.mp3', '.wav', '.ogg',
  '.zip', '.gz', '.tar', '.7z', '.wasm', '.node',
]);

const MAX_SCAN_FILE_BYTES = 5 * 1024 * 1024;

const SAFE_USERNAMES = new Set([
  'example', 'user', 'username', 'yourname', 'your-name', 'runner',
  'admin', 'alice', 'bob', 'test', 'ci', 'name', 'someone', 'me', 'default',
]);

const SAFE_EMAIL_DOMAINS = new Set([
  'users.noreply.github.com',
  'example.com',
  'example.org',
  'example.net',
  'localhost',
  'test.local',
  'invalid',
]);

const IMAGE_TLDS = new Set(['png', 'jpg', 'jpeg', 'webp', 'svg', 'gif', 'avif', 'ico']);

const WIN_HOME_RE = /(?:file:\/\/\/)?[A-Za-z]:(?:\\{1,2}|\/)Users(?:\\{1,2}|\/)([^\\/\s"'`<>|)\]]+)/gi;
const POSIX_HOME_RE = /(?:file:\/\/)?\/(?:Users|home)\/([^/\s"'`<>|)\]]+)\//g;
const EMAIL_RE = /\b[A-Za-z0-9._%+-]+@([A-Za-z0-9.-]+\.[A-Za-z]{2,})\b/g;
const SECRET_RULES = [
  { rule: 'github-token', label: 'GitHub classic token', re: /\bgh[pousr]_[A-Za-z0-9]{20,}\b/g },
  { rule: 'github-pat', label: 'GitHub fine-grained token', re: /\bgithub_pat_[A-Za-z0-9_]{20,}\b/g },
  { rule: 'aws-access-key', label: 'AWS access key ID', re: /\bAKIA[0-9A-Z]{16}\b/g },
  { rule: 'google-api-key', label: 'Google API key', re: /\bAIza[0-9A-Za-z_-]{35}\b/g },
  { rule: 'private-key', label: 'Private key PEM header', re: /-----BEGIN (?:RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----/g },
];
const LOCAL_PROXY_RE = /\b127\.0\.0\.1:(?:1080\d?|789\d|808\d|1081\d)\b/g;

function normalizeRelPath(relPath) {
  return String(relPath || '')
    .replace(/\\/g, '/')
    .replace(/^\.\//, '');
}

function isPlaceholderUsername(raw) {
  const clean = String(raw || '').trim().toLowerCase();
  if (!clean) return true;
  if (SAFE_USERNAMES.has(clean)) return true;
  if (clean.startsWith('<') || clean.startsWith('$') || clean.startsWith('{') || clean.startsWith('%')) return true;
  return false;
}

function isSafeEmail(fullMatch, domain) {
  const lowerDomain = String(domain || '').toLowerCase();
  if (SAFE_EMAIL_DOMAINS.has(lowerDomain)) return true;
  for (const safe of SAFE_EMAIL_DOMAINS) {
    if (lowerDomain.endsWith(`.${safe}`)) return true;
  }
  const tld = lowerDomain.split('.').pop();
  if (IMAGE_TLDS.has(tld)) return true;
  if (String(fullMatch || '').toLowerCase() === 'git@github.com') return true;
  return false;
}

function maskSnippet(line, startIdx, matchLen) {
  const prefix = line.slice(Math.max(0, startIdx - 12), startIdx);
  const raw = line.slice(startIdx, startIdx + matchLen);
  const masked = raw.length > 10 ? `${raw.slice(0, 4)}***${raw.slice(-3)}` : '***';
  const suffix = line.slice(startIdx + matchLen, startIdx + matchLen + 12);
  return `${prefix}${masked}${suffix}`.trim();
}

export function isPublicExcludedPath(relPath) {
  const norm = normalizeRelPath(relPath);
  const lower = norm.toLowerCase();

  for (const prefix of PUBLIC_EXCLUDE_DIR_PREFIXES) {
    if (lower.startsWith(prefix.toLowerCase())) {
      return { excluded: true, reason: `excluded directory "${prefix}"` };
    }
  }

  for (const exact of PUBLIC_EXCLUDE_EXACT_FILES) {
    if (lower === exact.toLowerCase()) {
      return { excluded: true, reason: `excluded internal file "${exact}"` };
    }
  }

  const baseName = path.posix.basename(norm);
  if (PUBLIC_EXCLUDE_BASENAME_RE.test(baseName)) {
    return { excluded: true, reason: `sensitive basename "${baseName}"` };
  }

  const ext = path.posix.extname(baseName).toLowerCase();
  if (PUBLIC_EXCLUDE_EXTENSIONS.includes(ext)) {
    return { excluded: true, reason: `excluded extension "${ext}"` };
  }

  return { excluded: false, reason: null };
}

function isBinaryOrSkippedExtension(relPath) {
  const ext = path.posix.extname(normalizeRelPath(relPath)).toLowerCase();
  return BINARY_EXTENSIONS.has(ext);
}

export function scanTextForPrivacyLeaks(relPath, text, options = {}) {
  const norm = normalizeRelPath(relPath);
  const extraTerms = (options.extraTerms || [])
    .map((t) => String(t || '').trim())
    .filter(Boolean);
  const lines = String(text || '').split(/\r?\n/);
  const findings = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineNo = i + 1;
    let m;

    WIN_HOME_RE.lastIndex = 0;
    while ((m = WIN_HOME_RE.exec(line)) !== null) {
      if (isPlaceholderUsername(m[1])) continue;
      findings.push({
        type: 'leak',
        rule: 'windows-home-path',
        file: norm,
        line: lineNo,
        message: 'Windows user home directory path detected',
        snippet: maskSnippet(line, m.index, m[0].length),
      });
    }

    POSIX_HOME_RE.lastIndex = 0;
    while ((m = POSIX_HOME_RE.exec(line)) !== null) {
      if (isPlaceholderUsername(m[1])) continue;
      findings.push({
        type: 'leak',
        rule: 'posix-home-path',
        file: norm,
        line: lineNo,
        message: 'macOS/Linux user home directory path detected',
        snippet: maskSnippet(line, m.index, m[0].length),
      });
    }

    EMAIL_RE.lastIndex = 0;
    while ((m = EMAIL_RE.exec(line)) !== null) {
      if (isSafeEmail(m[0], m[1])) continue;
      findings.push({
        type: 'leak',
        rule: 'personal-email',
        file: norm,
        line: lineNo,
        message: 'Non-noreply/non-example email address detected',
        snippet: maskSnippet(line, m.index, m[0].length),
      });
    }

    for (const sr of SECRET_RULES) {
      sr.re.lastIndex = 0;
      while ((m = sr.re.exec(line)) !== null) {
        findings.push({
          type: 'leak',
          rule: sr.rule,
          file: norm,
          line: lineNo,
          message: `${sr.label} detected`,
          snippet: maskSnippet(line, m.index, m[0].length),
        });
      }
    }

    LOCAL_PROXY_RE.lastIndex = 0;
    while ((m = LOCAL_PROXY_RE.exec(line)) !== null) {
      findings.push({
        type: 'leak',
        rule: 'local-proxy-endpoint',
        file: norm,
        line: lineNo,
        message: 'Local proxy endpoint detected',
        snippet: maskSnippet(line, m.index, m[0].length),
      });
    }

    if (extraTerms.length > 0) {
      const lowerLine = line.toLowerCase();
      for (const term of extraTerms) {
        const lowerTerm = term.toLowerCase();
        const idx = lowerLine.indexOf(lowerTerm);
        if (idx !== -1) {
          findings.push({
            type: 'leak',
            rule: 'custom-term',
            file: norm,
            line: lineNo,
            message: 'Custom privacy term matched',
            snippet: maskSnippet(line, idx, term.length),
          });
        }
      }
    }
  }

  return findings;
}

function collectFilesRecursive(rootDir, currentDir = rootDir, out = []) {
  const entries = fs.readdirSync(currentDir, { withFileTypes: true });
  for (const ent of entries) {
    if (ent.name === '.git' || ent.name === 'node_modules') continue;
    const abs = path.join(currentDir, ent.name);
    if (ent.isDirectory()) {
      collectFilesRecursive(rootDir, abs, out);
    } else if (ent.isFile()) {
      out.push(normalizeRelPath(path.relative(rootDir, abs)));
    }
  }
  return out;
}

function collectGitTrackedFiles(rootDir) {
  const raw = execFileSync('git', ['ls-files', '-z'], {
    cwd: rootDir,
    encoding: 'utf8',
    maxBuffer: 10 * 1024 * 1024,
  });
  return raw.split('\0').filter(Boolean).map(normalizeRelPath);
}

export function scanPublishTree(rootDir, options = {}) {
  const absRoot = path.resolve(rootDir);
  const mode = options.mode === 'strict' ? 'strict' : 'simulate-public';
  const extraTerms = options.extraTerms || [];
  const files = options.gitTracked
    ? collectGitTrackedFiles(absRoot)
    : collectFilesRecursive(absRoot);
  files.sort();

  const excludedFiles = [];
  const errors = [];
  let scannedCount = 0;

  for (const relPath of files) {
    const check = isPublicExcludedPath(relPath);
    if (check.excluded) {
      excludedFiles.push({ file: relPath, reason: check.reason });
      if (mode === 'strict') {
        errors.push({
          type: 'excluded-path',
          rule: 'excluded-path',
          file: relPath,
          line: 0,
          message: `Public-excluded path present in strict mode (${check.reason})`,
          snippet: relPath,
        });
      }
      continue;
    }

    if (isBinaryOrSkippedExtension(relPath)) continue;
    const absPath = path.join(absRoot, relPath);
    if (!fs.existsSync(absPath)) continue;
    const stat = fs.statSync(absPath);
    if (!stat.isFile() || stat.size > MAX_SCAN_FILE_BYTES) continue;

    const content = fs.readFileSync(absPath, 'utf8');
    if (content.includes('\0')) continue;
    scannedCount++;
    const findings = scanTextForPrivacyLeaks(relPath, content, { extraTerms });
    errors.push(...findings);
  }

  return {
    ok: errors.length === 0,
    mode,
    scannedCount,
    excludedCount: excludedFiles.length,
    excludedFiles,
    errors,
  };
}

function parseCliArgs(argv) {
  const opts = {
    root: process.cwd(),
    mode: 'simulate-public',
    gitTracked: false,
    json: false,
    extraTerms: [],
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--strict') opts.mode = 'strict';
    else if (arg === '--simulate-public') opts.mode = 'simulate-public';
    else if (arg === '--git-tracked') opts.gitTracked = true;
    else if (arg === '--json') opts.json = true;
    else if (arg === '--root' && i + 1 < argv.length) opts.root = argv[++i];
    else if (arg.startsWith('--root=')) opts.root = arg.slice('--root='.length);
    else if (arg === '--extra-terms' && i + 1 < argv.length) {
      opts.extraTerms.push(...argv[++i].split(','));
    } else if (arg.startsWith('--extra-terms=')) {
      opts.extraTerms.push(...arg.slice('--extra-terms='.length).split(','));
    }
  }

  const envTerms = process.env.GUUGA_PRIVACY_TERMS || '';
  if (envTerms) opts.extraTerms.push(...envTerms.split(','));
  opts.extraTerms = opts.extraTerms.map((t) => t.trim()).filter(Boolean);
  return opts;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const opts = parseCliArgs(process.argv.slice(2));
  const result = scanPublishTree(opts.root, opts);

  if (opts.json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(`[privacy:MODE] ${result.mode} (root: ${path.resolve(opts.root)})`);
    if (result.mode === 'simulate-public' && result.excludedCount > 0) {
      console.log(`[privacy:SKIP] ${result.excludedCount} public-excluded internal/temp file(s) skipped in simulation`);
    }
    if (result.ok) {
      console.log(`[privacy:OK]   Scanned ${result.scannedCount} publishable text file(s), 0 privacy finding(s).`);
    } else {
      for (const err of result.errors) {
        const loc = err.line > 0 ? `${err.file}:${err.line}` : err.file;
        console.error(`[privacy:FAIL] ${loc} [${err.rule}] ${err.message} -> ${err.snippet}`);
      }
      console.error(`\n[privacy] FAILED with ${result.errors.length} finding(s) across ${result.scannedCount} scanned file(s).`);
    }
  }

  process.exit(result.ok ? 0 : 1);
}
