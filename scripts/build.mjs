import esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';

// 1. Build shared pure core for background.js, popup.js, and global consumers.
const sharedEntry = path.resolve('src/shared/bundle-entry.mjs');
await esbuild.build({
  entryPoints: [sharedEntry],
  bundle: true,
  format: 'iife',
  target: ['chrome114'],
  outfile: path.resolve('assets/wn-core.js'),
  minify: false,
  charset: 'utf8',
  logLevel: 'info',
  banner: {
    js: '// assets/wn-core.js - Built from src/shared/ via `npm run build`. Do not edit directly.',
  },
});
console.log('[build] Built assets/wn-core.js successfully.');

// 2. Build modular content script bundle.
const entry = path.resolve('src/content/index.js');
if (!fs.existsSync(entry)) {
  console.log('[build] src/content/index.js not present yet; skipping bundle.');
  process.exit(0);
}

await esbuild.build({
  entryPoints: [entry],
  bundle: true,
  format: 'iife',
  target: ['chrome114'],
  outfile: path.resolve('content.js'),
  minify: false,
  charset: 'utf8',
  logLevel: 'info',
  banner: {
    js: '// content.js - Built from src/content/ via `npm run build`. Do not edit directly.',
  },
});
console.log('[build] Built content.js successfully.');
