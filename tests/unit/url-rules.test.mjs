import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normUrl,
  isRestrictedUrl,
  formatVideoTimestamp,
  buildVideoTimestampUrl,
  stripVideoTimeParam,
} from '../../src/shared/url-rules.mjs';

test('normUrl strips hash and trailing slash while preserving query', () => {
  assert.equal(normUrl('https://example.com/path/?a=1#section'), 'https://example.com/path/?a=1');
  assert.equal(normUrl('https://example.com/docs/'), 'https://example.com/docs');
  assert.equal(normUrl('not-a-valid-url'), 'not-a-valid-url');
  assert.equal(normUrl(''), '');
});

test('isRestrictedUrl blocks browser internal pages, webstores, and PDFs', () => {
  const blocked = [
    '',
    null,
    'chrome://extensions/',
    'edge://settings/profiles',
    'about:blank',
    'devtools://devtools/bundled/inspector.html',
    'view-source:https://example.com',
    'https://chromewebstore.google.com/detail/abc',
    'https://microsoftedge.microsoft.com/addons/detail/xyz',
    'https://example.com/paper.pdf',
    'https://example.com/paper.pdf?download=1',
    'ftp://example.com/file',
  ];
  for (const url of blocked) {
    assert.equal(isRestrictedUrl(url), true, `Expected restricted: ${String(url)}`);
  }

  const allowed = [
    'https://example.com/article',
    'http://127.0.0.1:3000/normal.html',
    'file:///C:/notes/index.html',
    'https://example.com/docs/pdf-guide',
  ];
  for (const url of allowed) {
    assert.equal(isRestrictedUrl(url), false, `Expected allowed: ${url}`);
  }
});

test('formatVideoTimestamp formats MM:SS and HH:MM:SS cleanly', () => {
  assert.equal(formatVideoTimestamp(-5), '00:00');
  assert.equal(formatVideoTimestamp(0), '00:00');
  assert.equal(formatVideoTimestamp(65.9), '01:05');
  assert.equal(formatVideoTimestamp(3661), '01:01:01');
});

test('buildVideoTimestampUrl handles YouTube, Bilibili, and generic pages', () => {
  assert.equal(
    buildVideoTimestampUrl('https://www.youtube.com/watch?v=abc', 95),
    'https://www.youtube.com/watch?v=abc&t=95s',
  );
  assert.equal(
    buildVideoTimestampUrl('https://www.bilibili.com/video/BV1xx', 120.7),
    'https://www.bilibili.com/video/BV1xx?t=120',
  );
  assert.equal(
    buildVideoTimestampUrl('https://course.example.com/lesson/1', 42),
    'https://course.example.com/lesson/1#wn-t=42',
  );
});

test('round-trip invariant: stripVideoTimeParam(buildVideoTimestampUrl(u, t)) === normUrl(u)', () => {
  const cases = [
    ['https://www.youtube.com/watch?v=abc', 15],
    ['https://www.bilibili.com/video/BV1xx?p=2', 300],
    ['https://course.example.com/lesson/1', 88],
  ];
  for (const [url, sec] of cases) {
    const built = buildVideoTimestampUrl(url, sec);
    assert.equal(stripVideoTimeParam(built, url), normUrl(url));
  }
});
