import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright-core';

const EXT_DIR = path.resolve(process.cwd());
const FIXTURES_DIR = path.join(EXT_DIR, 'tests', 'e2e', 'fixtures');

function findBrowserExecutable() {
  const candidates = [
    path.join(process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
    path.join(process.env.ProgramFiles || 'C:\\Program Files', 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
    path.join(process.env.ProgramFiles || 'C:\\Program Files', 'Google', 'Chrome', 'Application', 'chrome.exe'),
    path.join(process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'Google', 'Chrome', 'Application', 'chrome.exe'),
    path.join(process.env.LocalAppData || '', 'Google', 'Chrome', 'Application', 'chrome.exe'),
  ];
  return candidates.find((p) => p && fs.existsSync(p)) || null;
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

export async function startFixtureServer() {
  const server = http.createServer((req, res) => {
    const reqUrl = (req.url || '/').split('?')[0];
    const rel = reqUrl === '/' ? 'normal.html' : reqUrl.replace(/^\/+/, '');
    const filePath = path.join(FIXTURES_DIR, rel);
    if (!filePath.startsWith(FIXTURES_DIR) || !fs.existsSync(filePath)) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext = path.extname(filePath);
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  const baseUrl = `http://127.0.0.1:${addr.port}`;
  return {
    baseUrl,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}

export async function launchExtensionContext({ headless = 'new' } = {}) {
  const executablePath = findBrowserExecutable();
  if (!executablePath) throw new Error('No Chrome/Edge executable found on this machine');

  const tmpBase = path.join(EXT_DIR, 'tests', '.tmp');
  fs.mkdirSync(tmpBase, { recursive: true });
  const userDataDir = fs.mkdtempSync(path.join(tmpBase, 'profile-'));

  const args = [
    `--disable-extensions-except=${EXT_DIR}`,
    `--load-extension=${EXT_DIR}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu-sandbox',
    '--window-size=1280,860',
  ];
  if (headless === 'new') {
    args.push('--headless=new');
  } else if (headless === false) {
    args.push('--window-position=100,60');
  }

  const context = await chromium.launchPersistentContext(userDataDir, {
    executablePath,
    headless: false, // required by Playwright for extensions; --headless=new handles headless mode
    args,
    viewport: { width: 1280, height: 860 },
    permissions: ['clipboard-read', 'clipboard-write'],
  });

  // Wait for MV3 service worker to start
  let sw = context.serviceWorkers()[0];
  if (!sw) {
    sw = await context.waitForEvent('serviceworker', { timeout: 10000 }).catch(() => null);
  }
  const extensionId = sw ? new URL(sw.url()).host : null;
  // Disable first-install onboarding tour so it doesn't intercept E2E pointer actions
  if (sw) {
    await sw.evaluate(() => chrome.storage.local.set({ onboardingPending: false, onboardingDone: true })).catch(() => {});
  }

  return {
    context,
    sw,
    extensionId,
    userDataDir,
    async cleanup() {
      await context.close().catch(() => {});
      for (let i = 0; i < 5; i++) {
        try {
          fs.rmSync(userDataDir, { recursive: true, force: true });
          break;
        } catch (_) {
          await new Promise((r) => setTimeout(r, 150));
        }
      }
    },
  };
}

export async function waitForWebNote(page, timeout = 10000) {
  await page.waitForFunction(() => {
    const host = document.querySelector('#webnote-shadow-host');
    return !!(host && host.shadowRoot && host.shadowRoot.querySelector('#webnote-drawbar'));
  }, { timeout });
  await page.waitForFunction(() => {
    const host = document.querySelector('#webnote-shadow-host');
    return !!(host && getComputedStyle(host).visibility === 'visible');
  }, { timeout }).catch(() => {});
}

export async function expandDrawbar(page) {
  await page.evaluate(() => {
    const host = document.querySelector('#webnote-shadow-host');
    const bar = host?.shadowRoot?.querySelector('#webnote-drawbar');
    if (bar && bar.classList.contains('minimized')) {
      bar.querySelector('.db-min-icon')?.click();
    }
  });
  await page.waitForTimeout(120);
}

export async function sendMessageToActiveTab(sw, urlPattern, msg) {
  if (!sw) throw new Error('Service worker not available');
  return sw.evaluate(async ({ urlPattern, msg }) => {
    const tabs = await chrome.tabs.query({});
    const target = tabs.find((t) => t.url && t.url.includes(urlPattern)) || tabs.find((t) => /^https?:/.test(t.url || ''));
    if (!target?.id) throw new Error(`No matching tab found for ${urlPattern}`);
    await chrome.tabs.sendMessage(target.id, msg);
    return target.id;
  }, { urlPattern, msg });
}

export async function triggerExtensionClip(sw, urlPattern, extraMsg = {}) {
  return sendMessageToActiveTab(sw, urlPattern, { action: 'CLIP_TO_NOTE', ...extraMsg });
}
