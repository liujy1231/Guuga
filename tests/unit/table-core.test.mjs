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
  hasGfmTableBlock,
  cleanGfmTableLines,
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

test('BUG-032: isTableSeparatorLine, hasGfmTableBlock, cleanGfmTableLines, BOM stripping, and 5x4 TSV', () => {
  assert.equal(isTableSeparatorLine('| - | - |'), true);
  assert.equal(isTableSeparatorLine('- | -'), true);
  assert.equal(isTableSeparatorLine('| :- | :-: | -: |'), true);
  assert.equal(isTableSeparatorLine('| — | – |'), true);
  assert.equal(isTableSeparatorLine('--- ｜ ---'), true);
  assert.equal(isTableSeparatorLine('| - |'), false);
  assert.equal(isTableSeparatorLine('| --- |'), true);

  assert.equal(escapeTableCellMd('\uFEFFSteam 预购'), 'Steam 预购');

  assert.equal(hasGfmTableBlock('方式 | 风险\n- | -\n预购 | 延期'), true);
  assert.equal(hasGfmTableBlock('方式 ｜ 风险\n--- ｜ ---\n预购 ｜ 延期'), true);
  assert.equal(hasGfmTableBlock('```md\n方式 | 风险\n- | -\n```'), false);
  assert.equal(hasGfmTableBlock('a | b\nplain text'), false);

  assert.deepEqual(
    cleanGfmTableLines(['方式 ｜ 风险', '', '— ｜ –', '', '预购 ｜ A &amp; B']),
    ['方式 | 风险', '-- | --', '预购 | A & B'],
  );

  const userTsv = [
    '方式\t玩家付款时得到什么\t你们得到什么\t主要风险',
    'Steam 预购\t未来才能玩的完整游戏\t提前获得销售收入\t游戏延期、承诺无法兑现、信任受损',
    'Steam Early Access\t当下就能玩的未完成游戏\t销售收入、持续反馈\t玩家对不完整产品不满意、差评影响后续销售',
    '众筹\t对项目的支持，通常承诺未来交付奖励\t达到目标后获得开发资金\t融资失败、交付压力、奖励履约',
    'Steam Coming Soon + Demo\t免费试玩，不需要购买\t愿望单、曝光、玩家反馈\t无法直接获得开发资金',
  ].join('\n');
  assert.equal(
    convertTsvToGfmTable(userTsv),
    [
      '| 方式 | 玩家付款时得到什么 | 你们得到什么 | 主要风险 |',
      '| :--- | :--- | :--- | :--- |',
      '| Steam 预购 | 未来才能玩的完整游戏 | 提前获得销售收入 | 游戏延期、承诺无法兑现、信任受损 |',
      '| Steam Early Access | 当下就能玩的未完成游戏 | 销售收入、持续反馈 | 玩家对不完整产品不满意、差评影响后续销售 |',
      '| 众筹 | 对项目的支持，通常承诺未来交付奖励 | 达到目标后获得开发资金 | 融资失败、交付压力、奖励履约 |',
      '| Steam Coming Soon + Demo | 免费试玩，不需要购买 | 愿望单、曝光、玩家反馈 | 无法直接获得开发资金 |',
    ].join('\n'),
  );
});
