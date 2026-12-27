import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

import {
  WN_ASSET_SCHEME,
  mimeToExt,
  extToMime,
  isAssetUri,
  parseAssetId,
  buildAssetUri,
  extractAssetIdsFromMarkdown,
  collectReferencedAssetIds,
  extractDataImagesFromMarkdown,
  replaceAssetUrisForObsidian,
  rewriteAssetUrisForCopy,
} from '../../src/shared/asset-protocol.mjs';
import { crc32, createZipBytes, parseZipBytes } from '../../src/shared/zip-store.mjs';
import { parseImageRowLine } from '../../src/content/parsers.js';

const ROOT = path.resolve(import.meta.dirname, '..', '..');

function loadWNRender() {
  const code = fs.readFileSync(path.join(ROOT, 'assets', 'wn-render.js'), 'utf8');
  const ctx = { window: {}, globalThis: {} };
  ctx.globalThis = ctx;
  vm.runInNewContext(code, ctx);
  return ctx.window.WNRender;
}

test('asset-protocol validates, parses, and builds wn-asset:// URIs', () => {
  assert.equal(WN_ASSET_SCHEME, 'wn-asset://');
  assert.equal(isAssetUri('wn-asset://wn_0123456789abcdef.webp'), true);
  assert.equal(isAssetUri('wn-asset://../evil.png'), false);
  assert.equal(isAssetUri('javascript:alert(1)'), false);
  assert.equal(parseAssetId('wn-asset://wn_deadbeef12345678.png'), 'wn_deadbeef12345678.png');
  assert.equal(buildAssetUri('wn_deadbeef12345678.png'), 'wn-asset://wn_deadbeef12345678.png');
  assert.equal(buildAssetUri('../bad.png'), '');
  assert.equal(mimeToExt('image/jpeg'), 'jpg');
  assert.equal(mimeToExt('image/webp'), 'webp');
  assert.equal(extToMime('png'), 'image/png');
});

test('asset-protocol extracts asset IDs and rewrites for Obsidian without base64', () => {
  const md = [
    '![video 01:23|480](wn-asset://wn_a1b2c3d4e5f60708.webp)',
    'Inline ![diagram](wn-asset://wn_1122334455667788.png) text',
  ].join('\n');

  const ids = extractAssetIdsFromMarkdown(md);
  assert.deepEqual([...ids].sort(), ['wn_1122334455667788.png', 'wn_a1b2c3d4e5f60708.webp']);

  const allRefs = collectReferencedAssetIds([{ content: md }, { content: 'no image' }]);
  assert.equal(allRefs.size, 2);

  const obMd = replaceAssetUrisForObsidian(md);
  assert.ok(!obMd.includes('wn-asset://'));
  assert.ok(!obMd.includes('data:image/'));
  assert.ok(obMd.includes('![[attachments/wn_a1b2c3d4e5f60708.webp|480]]'));
  assert.ok(obMd.includes('![[attachments/wn_1122334455667788.png]]'));

  const stdMd = replaceAssetUrisForObsidian(md, { style: 'markdown' });
  assert.ok(stdMd.includes('![video 01:23](attachments/wn_a1b2c3d4e5f60708.webp)'));

  const copied = rewriteAssetUrisForCopy(md);
  assert.equal(copied, obMd);
});

test('extractDataImagesFromMarkdown locates legacy inline base64 images for migration', () => {
  const md = 'Intro\n![cap|320](data:image/png;base64,iVBORw0KGgo=)\nEnd';
  const found = extractDataImagesFromMarkdown(md);
  assert.equal(found.length, 1);
  assert.equal(found[0].alt, 'cap|320');
  assert.equal(found[0].dataUrl, 'data:image/png;base64,iVBORw0KGgo=');
});

test('zip-store round-trips UTF-8 filenames and binary payloads cleanly', () => {
  assert.equal(crc32(new TextEncoder().encode('123456789')), 0xcbf43926);

  const binImg = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 1, 2, 255]);
  const zip = createZipBytes([
    { name: '深度学习笔记.md', data: '# 标题\n![[attachments/wn_0123456789abcdef.png|400]]\n' },
    { name: 'attachments/wn_0123456789abcdef.png', data: binImg },
  ]);

  const parsed = parseZipBytes(zip);
  assert.equal(parsed.size, 2);
  assert.equal(
    new TextDecoder('utf-8').decode(parsed.get('深度学习笔记.md')),
    '# 标题\n![[attachments/wn_0123456789abcdef.png|400]]\n',
  );
  assert.deepEqual(parsed.get('attachments/wn_0123456789abcdef.png'), binImg);

  assert.throws(() => parseZipBytes(new Uint8Array([1, 2, 3])), /Invalid ZIP/);
});

test('wn-render and parsers support wn-asset:// with safe hydration placeholder', () => {
  const parsed = parseImageRowLine('![frame|360](wn-asset://wn_abcdef0123456789.webp)');
  assert.ok(parsed);
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].widthPx, '360');
  assert.equal(parsed[0].src, 'wn-asset://wn_abcdef0123456789.webp');

  const WNRender = loadWNRender();
  const html = WNRender.renderMarkdownToRichHtml('![shot|300](wn-asset://wn_abcdef0123456789.webp)');
  assert.match(html, /data-wn-asset="wn-asset:\/\/wn_abcdef0123456789\.webp"/);
  assert.doesNotMatch(html, /src="wn-asset:\/\//);
  assert.match(html, /max-width:min\(100%, 300px\)/);
});
