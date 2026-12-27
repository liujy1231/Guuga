import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WN_TABLE_MAX_ROWS,
  WN_TABLE_MAX_COLS,
  isTableOversized,
  decodeHtmlEntitiesSafe,
  escapeCellPipesOutsideMath,
  escapeTableCellMd,
  isTableSeparatorLine,
  splitTableRow,
  parseTableAlign,
  alignToSep,
  parseTsvMatrix,
  convertTsvToGfmTable,
} from '../../src/shared/table-core.mjs';

test('decodeHtmlEntitiesSafe decodes named, decimal, and hex entities safely', () => {
  assert.equal(decodeHtmlEntitiesSafe('A &amp; B &lt; C &gt; D &quot;E&quot;'), 'A & B < C > D "E"');
  assert.equal(decodeHtmlEntitiesSafe('&#65;&#x42;&nbsp;&times;'), 'AB ×');
  assert.equal(decodeHtmlEntitiesSafe('plain text'), 'plain text');
  assert.equal(decodeHtmlEntitiesSafe('&#999999999;'), '&#999999999;');
});

test('escapeCellPipesOutsideMath escapes prose pipes but preserves math and code pipes', () => {
  assert.equal(
    escapeCellPipesOutsideMath('A | B and $|x|$ and $$\\|v\\|$$ and `a|b`'),
    'A \\| B and $|x|$ and $$\\|v\\|$$ and `a|b`',
  );
  assert.equal(escapeCellPipesOutsideMath('already \\| escaped'), 'already \\| escaped');
});

test('escapeTableCellMd cleans ZWSP, NBSP, CRLF, and preserves inner line breaks', () => {
  assert.equal(escapeTableCellMd('\u200Bline1\r\nline2<br/>a|b\u00A0'), 'line1<br>line2<br>a\\|b');
});

test('isTableSeparatorLine recognizes standard and fullwidth pipe separators', () => {
  assert.equal(isTableSeparatorLine('| :--- | :---: | ---: |'), true);
  assert.equal(isTableSeparatorLine('｜---｜---｜'), true);
  assert.equal(isTableSeparatorLine('| foo | bar |'), false);
  assert.equal(isTableSeparatorLine(''), false);
});

test('splitTableRow keeps math, code, and escaped pipes inside their cells', () => {
  const row = '| $|x| + 1$ | `a|b` | foo \\| bar |';
  assert.deepEqual(splitTableRow(row), ['$|x| + 1$', '`a|b`', 'foo | bar']);
});

test('round-trip invariant: parseTableAlign(alignToSep(a)) === a', () => {
  for (const align of ['left', 'center', 'right']) {
    assert.equal(parseTableAlign(alignToSep(align)), align);
  }
});

test('parseTsvMatrix and convertTsvToGfmTable handle quoted multi-line cells', () => {
  const tsv = 'Name\tDesc\r\nAlice\t"Line 1\r\nLine ""2"""\r\nBob\tA | B';
  const matrix = parseTsvMatrix(tsv);
  assert.equal(matrix.length, 3);
  assert.equal(matrix[1][1], 'Line 1\nLine "2"');
  const gfm = convertTsvToGfmTable(tsv);
  assert.equal(
    gfm,
    '| Name | Desc |\n| :--- | :--- |\n| Alice | Line 1<br>Line "2" |\n| Bob | A \\| B |',
  );
});

test('convertTsvToGfmTable rejects code fences, single-row text, and oversized tables', () => {
  assert.equal(convertTsvToGfmTable('```\na\tb\n1\t2\n```'), null);
  assert.equal(convertTsvToGfmTable('only one\trow'), null);

  const tooManyRows = Array.from({ length: WN_TABLE_MAX_ROWS + 1 }, (_, i) => `r${i}\tv${i}`).join('\n');
  assert.deepEqual(convertTsvToGfmTable(tooManyRows), {
    oversized: true,
    rows: WN_TABLE_MAX_ROWS + 1,
    cols: 2,
  });

  const tooManyColsRow = Array.from({ length: WN_TABLE_MAX_COLS + 1 }, (_, i) => `c${i}`).join('\t');
  assert.deepEqual(convertTsvToGfmTable(`${tooManyColsRow}\n${tooManyColsRow}`), {
    oversized: true,
    rows: 2,
    cols: WN_TABLE_MAX_COLS + 1,
  });
  assert.equal(isTableOversized(WN_TABLE_MAX_ROWS, WN_TABLE_MAX_COLS), false);
});
