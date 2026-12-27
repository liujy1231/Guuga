import test from 'node:test';
import assert from 'node:assert/strict';
import {
  sanitizeFileName,
  allocateUniqueFileBaseName,
  buildConflictFileName,
  hashCanonicalText,
  parseObsidianMarkdownDocument,
  buildNoteMarkdownDocument,
  normalizeComparableNote,
  normalizeComparableDiskDoc,
  planObsidianSync,
} from '../../src/shared/obsidian-sync.mjs';
import {
  extractObsidianImageRefs,
  replaceObsidianImagesWithAssets,
} from '../../src/shared/asset-protocol.mjs';

test('sanitizeFileName, allocateUniqueFileBaseName, and buildConflictFileName enforce Windows-safe names', () => {
  assert.equal(sanitizeFileName('a\\b/c:d*e?f"g<h>i|j'), 'a_b_c_d_e_f_g_h_i_j');
  assert.equal(sanitizeFileName('CON'), '_CON');
  assert.equal(sanitizeFileName('v1.0...   '), 'v1.0');
  assert.equal(sanitizeFileName(''), 'Untitled');

  const used = new Set();
  assert.equal(allocateUniqueFileBaseName('Note', used), 'Note');
  assert.equal(allocateUniqueFileBaseName('note', used), 'note (2)');

  const ts = Date.UTC(2026, 11, 27, 8, 5, 9);
  const conflictName = buildConflictFileName('A'.repeat(90), ts);
  assert.equal(conflictName.endsWith('.conflict-20261227-080509.md'), true);
  assert.ok(conflictName.replace(/\.md$/, '').length <= 80);
});

test('hashCanonicalText is deterministic, CRLF-invariant, and matches standard SHA-256 empty vector', () => {
  assert.equal(
    hashCanonicalText(''),
    'sha256:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
  );
  assert.equal(hashCanonicalText('line1\r\nline2'), hashCanonicalText('line1\nline2'));
  assert.equal(hashCanonicalText('line1\rline2'), hashCanonicalText('line1\nline2'));
  assert.notEqual(hashCanonicalText('hello 中文'), hashCanonicalText('hello 英文'));
});

test('buildNoteMarkdownDocument and parseObsidianMarkdownDocument round-trip managed & unknown YAML fields', () => {
  const note = {
    id: Date.UTC(2026, 0, 15),
    scope: 'global',
    title: 'Note "A"\\B',
    url: 'global://',
    tags: ['math', 'tag "quoted"'],
    content: 'Angle $theta$\n\nBody end.',
  };
  const extra = [
    'aliases:',
    '  - "My Alias"',
    'status: reading',
    'cssclasses: [wide]',
  ];
  const md = buildNoteMarkdownDocument(note, undefined, { extraFrontmatterLines: extra });
  assert.equal(md.includes('\r'), false);
  assert.match(md, /^---\nguuga_id: "1768435200000"\nguuga_scope: "global"\n/);
  assert.match(md, /aliases:\n  - "My Alias"\nstatus: reading\ncssclasses: \[wide\]/);

  const parsed = parseObsidianMarkdownDocument(md);
  assert.equal(parsed.hasFrontmatter, true);
  assert.equal(parsed.guugaId, '1768435200000');
  assert.equal(parsed.guugaScope, 'global');
  assert.equal(parsed.title, 'Note "A"\\B');
  assert.equal(parsed.source, 'global://');
  assert.deepEqual(parsed.tags, ['math', 'tag "quoted"']);
  assert.equal(parsed.created, '2026-01-15');
  assert.deepEqual(parsed.extraFrontmatterLines, extra);
  assert.equal(parsed.body, 'Angle $\\theta$\n\nBody end.');

  // Multi-line YAML tags parsing
  const multiTagDoc = [
    '---',
    'title: "Multi"',
    'tags:',
    '  - one',
    '  - "two words"',
    'rating: 5',
    '---',
    '',
    'Hello',
  ].join('\n');
  const p2 = parseObsidianMarkdownDocument(multiTagDoc);
  assert.deepEqual(p2.tags, ['one', 'two words']);
  assert.deepEqual(p2.extraFrontmatterLines, ['rating: 5']);
  assert.equal(p2.body, 'Hello');

  // Filtering colliding managed keys in extraFrontmatterLines
  const mdFiltered = buildNoteMarkdownDocument(note, 'body', {
    extraFrontmatterLines: ['title: "ShouldIgnore"', 'status: done'],
  });
  assert.equal(mdFiltered.match(/^title:/gm).length, 1);
  assert.match(mdFiltered, /^status: done$/m);
});

test('planObsidianSync covers all 6 states, rename tracking, legacy claim, conflict file ignore, and D1 missing', () => {
  const noteA = { id: '100', scope: 'global', title: 'Alpha', url: 'global://', tags: [], content: 'alpha v1' };
  const noteB = { id: '200', scope: 'global', title: 'Beta', url: 'global://', tags: [], content: 'beta v1' };

  const mdA = buildNoteMarkdownDocument(noteA);
  const mdB = buildNoteMarkdownDocument(noteB);
  const compA = normalizeComparableNote(noteA);
  const compB = normalizeComparableNote(noteB);

  const baseMeta = new Map([
    ['100', { noteId: '100', fileName: 'Alpha.md', basePluginHash: compA.hash, baseDiskHash: hashCanonicalText(mdA), status: 'synced' }],
    ['200', { noteId: '200', fileName: 'Beta.md', basePluginHash: compB.hash, baseDiskHash: hashCanonicalText(mdB), status: 'synced' }],
  ]);

  // S1: both unchanged
  let plan = planObsidianSync({
    notes: [noteA, noteB],
    diskFiles: [
      { fileName: 'Alpha.md', rawText: mdA },
      { fileName: 'Beta.md', rawText: mdB },
      { fileName: 'Alpha.conflict-20261227-010203.md', rawText: 'ignored' },
    ],
    syncMetaMap: baseMeta,
  });
  assert.equal(plan.actions.find((a) => a.noteId === '100').type, 'skip');
  assert.equal(plan.actions.find((a) => a.noteId === '200').type, 'skip');
  assert.equal(plan.unmatchedDiskFiles.length, 0);

  // S2: only plugin changed A -> push A, skip B
  const noteA2 = { ...noteA, content: 'alpha v2' };
  plan = planObsidianSync({
    notes: [noteA2, noteB],
    diskFiles: [
      { fileName: 'Alpha.md', rawText: mdA },
      { fileName: 'Beta.md', rawText: mdB },
    ],
    syncMetaMap: baseMeta,
  });
  assert.equal(plan.actions.find((a) => a.noteId === '100').type, 'push');
  assert.equal(plan.actions.find((a) => a.noteId === '200').type, 'skip');

  // S3: only Obsidian changed B + renamed Alpha.md -> AlphaRenamed.md
  const mdBEdited = buildNoteMarkdownDocument({ ...noteB, content: 'beta from obsidian' });
  plan = planObsidianSync({
    notes: [noteA, noteB],
    diskFiles: [
      { fileName: 'AlphaRenamed.md', rawText: mdA },
      { fileName: 'Beta.md', rawText: mdBEdited },
    ],
    syncMetaMap: baseMeta,
  });
  const aAct = plan.actions.find((a) => a.noteId === '100');
  const bAct = plan.actions.find((a) => a.noteId === '200');
  assert.equal(aAct.type, 'skip');
  assert.equal(aAct.renamed, true);
  assert.equal(aAct.fileName, 'AlphaRenamed.md');
  assert.equal(bAct.type, 'pull');

  // S3 YAML-only edit (unknown field added) -> rebase without pull
  const mdAYamlOnly = buildNoteMarkdownDocument(noteA, undefined, { extraFrontmatterLines: ['status: evergreen'] });
  plan = planObsidianSync({
    notes: [noteA],
    diskFiles: [{ fileName: 'Alpha.md', rawText: mdAYamlOnly }],
    syncMetaMap: baseMeta,
  });
  assert.equal(plan.actions[0].type, 'rebase');
  assert.deepEqual(plan.actions[0].extraFrontmatterLines, ['status: evergreen']);

  // S4: both changed to equivalent content -> rebase
  const noteAEquiv = { ...noteA, content: 'same text' };
  const mdAEquiv = buildNoteMarkdownDocument(noteAEquiv);
  plan = planObsidianSync({
    notes: [noteAEquiv],
    diskFiles: [{ fileName: 'Alpha.md', rawText: mdAEquiv }],
    syncMetaMap: baseMeta,
  });
  assert.equal(plan.actions[0].type, 'rebase');

  // S5: divergent edits -> conflict
  const noteADiv = { ...noteA, content: 'plugin diverged' };
  const mdADiv = buildNoteMarkdownDocument({ ...noteA, content: 'obsidian diverged' });
  plan = planObsidianSync({
    notes: [noteADiv],
    diskFiles: [{ fileName: 'Alpha.md', rawText: mdADiv }],
    syncMetaMap: baseMeta,
  });
  assert.equal(plan.actions[0].type, 'conflict');

  // S6: legacy file claim (no guuga_id, no sync_meta)
  const legacyMd = '---\ntitle: "Alpha"\nsource: "global://"\ntags: []\ncreated: 2026-01-01\n---\n\nalpha v1\n';
  plan = planObsidianSync({
    notes: [noteA],
    diskFiles: [{ fileName: 'Alpha.md', rawText: legacyMd }],
    syncMetaMap: new Map(),
  });
  assert.equal(plan.actions[0].type, 'claim-legacy');
  assert.equal(normalizeComparableDiskDoc(parseObsidianMarkdownDocument(legacyMd)).hash, compA.hash);

  // D1 missing file vs ignored-missing
  plan = planObsidianSync({ notes: [noteA], diskFiles: [], syncMetaMap: baseMeta });
  assert.equal(plan.actions[0].type, 'disk-missing');

  const ignoredMeta = new Map([['100', { ...baseMeta.get('100'), status: 'ignored-missing' }]]);
  plan = planObsidianSync({ notes: [noteA], diskFiles: [], syncMetaMap: ignoredMeta });
  assert.equal(plan.actions[0].type, 'skip');
});

test('extractObsidianImageRefs and replaceObsidianImagesWithAssets skip code and rewrite matched links', () => {
  const md = [
    '![[attachments/wn_1122334455667788.png|320]]',
    '![diagram](attachments/my%20pic.png)',
    '![outside](../VaultOther/pic.png)',
    '![web](https://example.com/a.png)',
    '```md',
    '![[attachments/in_code.png]]',
    '```',
    'Inline `![[attachments/inline.png]]` stays intact.',
  ].join('\n');

  const refs = extractObsidianImageRefs(md);
  assert.deepEqual(
    refs.map((r) => ({ relPath: r.relPath, width: r.width, style: r.style })),
    [
      { relPath: 'attachments/wn_1122334455667788.png', width: '320', style: 'wikilink' },
      { relPath: 'attachments/my pic.png', width: '', style: 'markdown' },
      { relPath: '../VaultOther/pic.png', width: '', style: 'markdown' },
    ],
  );

  const rewritten = replaceObsidianImagesWithAssets(md, new Map([
    ['attachments/wn_1122334455667788.png', 'wn-asset://wn_1122334455667788.png'],
    ['attachments/my pic.png', 'wn-asset://wn_aabbccddeeff0011.png'],
  ]));
  assert.match(rewritten, /!\[image\|320\]\(wn-asset:\/\/wn_1122334455667788\.png\)/);
  assert.match(rewritten, /!\[diagram\]\(wn-asset:\/\/wn_aabbccddeeff0011\.png\)/);
  assert.match(rewritten, /!\[outside\]\(\.\.\/VaultOther\/pic\.png\)/);
  assert.match(rewritten, /!\[\[attachments\/in_code\.png\]\]/);
  assert.match(rewritten, /`!\[\[attachments\/inline\.png\]\]`/);
});
