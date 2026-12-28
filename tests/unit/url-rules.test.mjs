import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isSpaHashRoute,
  normUrl,
  isRestrictedUrl,
  isRestrictedPdfDocumentMeta,
  analyzeBoundCommands,
  formatVideoTimestamp,
  buildVideoTimestampUrl,
  extractVideoTimestampFromUrl,
  stripVideoTimeParam,
} from '../../src/shared/url-rules.mjs';

test('normUrl strips hash, ?wn-t=, and trailing slash while preserving query encoding and SPA hash routes', () => {
  assert.equal(normUrl('https://example.com/path/?a=1#section'), 'https://example.com/path/?a=1');
  assert.equal(normUrl('https://example.com/docs/'), 'https://example.com/docs');
  assert.equal(normUrl('https://example.com/path?a=1%202&b=foo'), 'https://example.com/path?a=1%202&b=foo');
  assert.equal(normUrl('https://mooc.example.com/learn/PKU-123?wn-t=750#/learn/content?type=detail&id=1001'), 'https://mooc.example.com/learn/PKU-123#/learn/content?type=detail&id=1001');
  assert.equal(normUrl('https://mooc.example.com/learn/PKU-123?course=1&wn-t=750#/learn/content?id=1002/'), 'https://mooc.example.com/learn/PKU-123?course=1#/learn/content?id=1002');
  assert.equal(isSpaHashRoute('#/learn/content?id=1001'), true);
  assert.equal(isSpaHashRoute('#!/lesson/2'), true);
  assert.equal(isSpaHashRoute('#wn-t=750'), false);
  assert.equal(isSpaHashRoute('#t=750'), false);
  assert.equal(isSpaHashRoute('#section-1'), false);
  assert.equal(normUrl('not-a-valid-url'), 'not-a-valid-url');
  assert.equal(normUrl(''), '');
});

test('isRestrictedUrl blocks browser internal pages, webstores, and PDFs', () => {
  const blocked = [
    '',
    null,
    'chrome://extensions/',
    'edge://settings/profiles',
    'edge-extension://abc/page.html',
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

test('buildVideoTimestampUrl handles YouTube, Bilibili, generic pages, and SPA hash routes', () => {
  assert.equal(
    buildVideoTimestampUrl('https://www.youtube.com/watch?v=abc', 95),
    'https://www.youtube.com/watch?v=abc&t=95s',
  );
  assert.equal(
    buildVideoTimestampUrl('https://www.youtube.com/watch?v=abc&t=12s&wn-t=30#wn-t=40', 750),
    'https://www.youtube.com/watch?v=abc&t=750s',
  );
  assert.equal(
    buildVideoTimestampUrl('https://www.bilibili.com/video/BV1xx?p=1&wn-t=99#wn-t=10', 120.7),
    'https://www.bilibili.com/video/BV1xx?p=1&t=120',
  );
  assert.equal(
    buildVideoTimestampUrl('https://www.bilibili.com/video/BV1xx?p=2', 750),
    'https://www.bilibili.com/video/BV1xx?p=2&t=750',
  );
  assert.equal(
    buildVideoTimestampUrl('https://course.example.com/lesson/1?wn-t=10', 42),
    'https://course.example.com/lesson/1#wn-t=42',
  );
  assert.equal(
    buildVideoTimestampUrl('https://course.example.com/lesson/1#wn-t=99', 0),
    'https://course.example.com/lesson/1#wn-t=0',
  );
  // SPA hash routes preserve episode identifiers in hash and carry wn-t in query
  const moocEp1 = buildVideoTimestampUrl('https://mooc.example.com/learn/PKU-123#/learn/content?type=detail&id=1001', 750);
  const moocEp2 = buildVideoTimestampUrl('https://mooc.example.com/learn/PKU-123#/learn/content?type=detail&id=1002', 750);
  assert.equal(moocEp1, 'https://mooc.example.com/learn/PKU-123?wn-t=750#/learn/content?type=detail&id=1001');
  assert.equal(moocEp2, 'https://mooc.example.com/learn/PKU-123?wn-t=750#/learn/content?type=detail&id=1002');
  assert.notEqual(moocEp1, moocEp2);
  assert.equal(
    buildVideoTimestampUrl('https://spa.example.com/?lang=zh&wn-t=20#!/lesson/2', 750),
    'https://spa.example.com/?lang=zh&wn-t=750#!/lesson/2',
  );
});

test('extractVideoTimestampFromUrl parses only valid non-negative wn-t timestamps', () => {
  assert.equal(extractVideoTimestampFromUrl('https://course.example.com/lesson/1#wn-t=750'), 750);
  assert.equal(extractVideoTimestampFromUrl('https://course.example.com/lesson/1#wn-t=0'), 0);
  assert.equal(extractVideoTimestampFromUrl('https://course.example.com/lesson/1#wn-t=123.9'), 123);
  assert.equal(extractVideoTimestampFromUrl('https://mooc.example.com/learn/PKU-123?wn-t=750#/learn/content?id=1001'), 750);
  assert.equal(extractVideoTimestampFromUrl('https://mooc.example.com/learn/PKU-123?wn-t=45.8#/learn/content?id=1002'), 45);
  // Must NOT hijack native YouTube/Bilibili/generic ?t= or malformed inputs
  const rejected = [
    'https://www.youtube.com/watch?v=abc&t=750s',
    'https://www.bilibili.com/video/BV1xx?p=1&t=750',
    'https://course.example.com/lesson/1?t=30',
    'https://course.example.com/lesson/1#t=30',
    'https://course.example.com/lesson/1#wn-t=-5',
    'https://course.example.com/lesson/1?wn-t=-5#/ep/1',
    'https://course.example.com/lesson/1#wn-t=',
    'https://course.example.com/lesson/1#wn-t=NaN',
    'https://course.example.com/lesson/1#wn-t=Infinity',
    'https://course.example.com/lesson/1#wn-t=12abc',
    'https://course.example.com/lesson/1?wn-t=12abc#/ep/1',
    'https://course.example.com/lesson/1#section',
    'not-a-valid-url',
    '',
  ];
  for (const url of rejected) {
    assert.equal(extractVideoTimestampFromUrl(url), null, `Expected null for ${url}`);
  }
});

test('round-trip invariant: stripVideoTimeParam(buildVideoTimestampUrl(u, t)) === normUrl(u)', () => {
  const cases = [
    ['https://www.youtube.com/watch?v=abc', 15],
    ['https://www.youtube.com/watch?v=abc&wn-t=9', 750],
    ['https://www.bilibili.com/video/BV1xx?p=2', 300],
    ['https://course.example.com/lesson/1', 88],
    ['https://course.example.com/lesson/1#wn-t=12', 750],
    ['https://mooc.example.com/learn/PKU-123#/learn/content?type=detail&id=1001', 750],
    ['https://spa.example.com/?lang=zh&wn-t=20#!/lesson/2/', 750],
  ];
  for (const [url, sec] of cases) {
    const built = buildVideoTimestampUrl(url, sec);
    assert.equal(stripVideoTimeParam(built, url), normUrl(url));
  }
  assert.equal(
    stripVideoTimeParam(buildVideoTimestampUrl('https://www.youtube.com/watch?v=abc&t=5s&wn-t=9', 750)),
    'https://www.youtube.com/watch?v=abc',
  );
});

test('isRestrictedPdfDocumentMeta detects PDF documents by MIME or single PDF embed', () => {
  assert.equal(isRestrictedPdfDocumentMeta({ contentType: 'application/pdf' }), true);
  assert.equal(isRestrictedPdfDocumentMeta({ contentType: 'application/pdf; charset=utf-8' }), true);
  assert.equal(isRestrictedPdfDocumentMeta({
    contentType: 'text/html',
    bodyChildCount: 1,
    firstChildTag: 'embed',
    firstChildType: 'application/pdf; name=doc.pdf',
  }), true);
  assert.equal(isRestrictedPdfDocumentMeta({
    contentType: 'text/html',
    bodyChildCount: 1,
    firstChildTag: 'EMBED',
    firstChildType: 'application/pdf',
  }), true);
  assert.equal(isRestrictedPdfDocumentMeta({ contentType: 'text/html; charset=utf-8' }), false);
  assert.equal(isRestrictedPdfDocumentMeta({
    contentType: 'text/html',
    bodyChildCount: 2,
    firstChildTag: 'EMBED',
    firstChildType: 'application/pdf',
  }), false);
  assert.equal(isRestrictedPdfDocumentMeta({
    contentType: 'text/html',
    bodyChildCount: 1,
    firstChildTag: 'DIV',
    firstChildType: 'application/pdf',
  }), false);
});

test('analyzeBoundCommands flags unbound and duplicate shortcuts across casing/spacing', () => {
  const allBound = analyzeBoundCommands([
    { name: 'clip-to-note', shortcut: 'Alt+Shift+E', description: 'Clip' },
    { name: 'new-focus-note', shortcut: 'Alt+Shift+Q', description: 'Focus' },
    { name: 'video-screenshot', shortcut: 'Alt+Shift+S', description: 'Video' },
  ]);
  assert.equal(allBound.hasIssues, false);
  assert.deepEqual(allBound.entries.map((e) => e.name), ['new-focus-note', 'clip-to-note', 'video-screenshot']);
  assert.deepEqual(allBound.unboundNames, []);
  assert.deepEqual(allBound.duplicateShortcuts, []);

  const partialUnbound = analyzeBoundCommands([
    { name: 'clip-to-note', shortcut: '   ' },
    { name: 'new-focus-note', shortcut: 'Alt+Shift+Q' },
    { name: 'video-screenshot', shortcut: '' },
  ]);
  assert.equal(partialUnbound.hasIssues, true);
  assert.deepEqual(partialUnbound.unboundNames, ['clip-to-note', 'video-screenshot']);
  assert.deepEqual(partialUnbound.duplicateShortcuts, []);
  assert.equal(partialUnbound.entries[0].isUnbound, false);
  assert.equal(partialUnbound.entries[1].isUnbound, true);

  const dup = analyzeBoundCommands([
    { name: 'clip-to-note', shortcut: 'alt + shift + e' },
    { name: 'new-focus-note', shortcut: 'Alt+Shift+E' },
    { name: 'video-screenshot', shortcut: 'Alt+Shift+S' },
  ]);
  assert.equal(dup.hasIssues, true);
  assert.deepEqual(dup.duplicateShortcuts, ['Alt+Shift+E']);
  assert.equal(dup.entries[0].isDuplicate, true);
  assert.equal(dup.entries[1].isDuplicate, true);
  assert.equal(dup.entries[2].isDuplicate, false);

  const empty = analyzeBoundCommands([]);
  assert.equal(empty.hasIssues, false);
  assert.deepEqual(empty.entries, []);
});
