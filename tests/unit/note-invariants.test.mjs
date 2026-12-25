import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeCascadeCoords,
  mergeExternalNoteInPlace,
  mergePageNotesForStorage,
} from '../../src/shared/note-invariants.mjs';

test('INV-04: computeCascadeCoords separates overlapping notes by >= 22px and clamps to viewport', () => {
  const first = computeCascadeCoords(60, 120, 320, 250, [], { width: 1280, height: 860 });
  assert.deepEqual(first, { x: 60, y: 120 });

  const second = computeCascadeCoords(60, 120, 320, 250, [first], { width: 1280, height: 860 });
  assert.ok(Math.abs(second.x - first.x) >= 22 || Math.abs(second.y - first.y) >= 22);

  const clamped = computeCascadeCoords(9999, 9999, 320, 250, [], { width: 500, height: 400 });
  assert.equal(clamped.x, 500 - 320 - 16);
  assert.equal(clamped.y, 400 - 250 - 16);
});

test('INV-01: mergeExternalNoteInPlace preserves strict note object reference identity', () => {
  const liveNote = { id: 'n1', content: 'old', title: 'Old', tags: ['a'] };
  const aliasHeldByEditor = liveNote;

  const returned = mergeExternalNoteInPlace(liveNote, { content: 'synced', color: '#fef08a' });
  assert.equal(returned, aliasHeldByEditor, 'Must return exact same object reference');
  assert.equal(aliasHeldByEditor.content, 'synced');
  assert.equal(aliasHeldByEditor.color, '#fef08a');
  assert.equal(aliasHeldByEditor.title, 'Old');
});

test('INV-02: mergePageNotesForStorage replaces only current normalized URL slice', () => {
  const stored = [
    { id: 'a1', url: 'https://a.com/page/', content: 'keep-a' },
    { id: 'b1', url: 'https://b.com/doc#top', content: 'old-b' },
    { id: 'c1', url: 'https://c.com/', content: 'keep-c' },
  ];
  const updatedCurrent = [{ id: 'b1', url: 'https://b.com/doc', content: 'new-b' }];
  const merged = mergePageNotesForStorage(stored, updatedCurrent, 'https://b.com/doc/#bottom');

  assert.deepEqual(
    merged.map((n) => n.content),
    ['keep-a', 'keep-c', 'new-b'],
  );
});
