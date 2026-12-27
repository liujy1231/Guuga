import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  WN_TABLE_MAX_ROWS,
  WN_TABLE_MAX_COLS,
  splitTableRow,
  convertTsvToGfmTable,
  convertEmbeddedTsvToGfmTables,
} from '../../src/shared/table-core.mjs';
import { normalizeAiMarkdown } from '../../src/shared/formula-markdown.mjs';

// BUG-001 Triangulation: >= 3 distinct surface variants sharing the same delimiter/state-machine root cause.
test('BUG-001 triangulation: math pipes, code pipes, escaped pipes, and multiline quoted TSV', () => {
  // Variant 1: Inline and display math containing vertical bars
  assert.deepEqual(
    splitTableRow('| Norm | $|x| + |y|$ | $$\\|w\\|_2$$ |'),
    ['Norm', '$|x| + |y|$', '$$\\|w\\|_2$$'],
  );

  // Variant 2: Inline code containing pipe
  assert.deepEqual(
    splitTableRow('| Op | `foo | bar` | bitwise OR |'),
    ['Op', '`foo | bar`', 'bitwise OR'],
  );

  // Variant 3: Escaped literal pipe outside math/code
  assert.deepEqual(
    splitTableRow('| Choice | yes \\| no | ok |'),
    ['Choice', 'yes | no', 'ok'],
  );

  // Variant 4: Fixture TSV with quoted multi-line cell, doubled quotes, and prose/math pipes
  const fixture = fs.readFileSync('tests/fixtures/bugs/bug-001-table-tsv.txt', 'utf8');
  const gfm = convertTsvToGfmTable(fixture);
  assert.equal(
    gfm,
    [
      '| Metric | Expression | Notes |',
      '| :--- | :--- | :--- |',
      '| Norm | $|x| + |y|$ | Line 1<br>Line "2" |',
      '| Fallback | a \\| b | contains\ttab? no, pipe |',
    ].join('\n'),
  );
});

// BUG-001 Variant group 2 (S-10): Embedded TSV tables inside long mixed prose.
test('BUG-001 triangulation: embedded TSV tables inside mixed prose (S-10 shape), fenced tabs, and oversized rejection', () => {
  // Variant A: S-10-like multi-section document with 2 embedded 4-col TSV tables and special prose chars
  const mixed = [
    '第一阶段已完成：academic-review-editing 已升级并保存为 V2.1。',
    '',
    '1. 触发描述重叠处',
    '维度\tacademic-review-editing（V2.1）\tacademic-paper-writing（当前）\t重叠点',
    '核心动作\tedit, revise, polish\tWrite, review, polish\trevise / polish',
    '适用文体\texisting papers\tChinese or bilingual papers\t均覆盖中英文论文',
    '',
    '当提问包含“润色这篇论文”时，两者极易同时触发。',
    '',
    '2. 相互矛盾的硬性规则',
    '规则维度\tacademic-review-editing（V2.1）\tacademic-paper-writing（当前）\t冲突性质',
    '长句处理\t保留适合学术论证的长句\t拆分 >75 字长句与 >200 字段落\t直接冲突',
    '去 AI 味策略\t不以机械去 AI 化为目的\t偏机械禁用词清单\t理念冲突',
    '括号规则\t不机械禁止\t硬性阈值\t尺度冲突',
    '3. academic-paper-writing 中的过时机械规则 vs. 高价值独有资产',
    '双栏排版：indentfirst/\\raggedbottom 末页平衡、table* 浮动引用顺序。',
    '\t- 嵌套列表不应被误判为表格',
    '\t- 第二项缩进列表',
  ].join('\r\n');

  const normalized = normalizeAiMarkdown(mixed);
  const converted = convertEmbeddedTsvToGfmTables(normalized);
  assert.equal(typeof converted, 'string');
  assert.equal(converted.includes('\r'), false);
  assert.ok(converted.includes([
    '| 维度 | academic-review-editing（V2.1） | academic-paper-writing（当前） | 重叠点 |',
    '| :--- | :--- | :--- | :--- |',
    '| 核心动作 | edit, revise, polish | Write, review, polish | revise / polish |',
    '| 适用文体 | existing papers | Chinese or bilingual papers | 均覆盖中英文论文 |',
  ].join('\n')), 'First embedded TSV table must convert to 4-col GFM table');
  assert.ok(converted.includes([
    '| 规则维度 | academic-review-editing（V2.1） | academic-paper-writing（当前） | 冲突性质 |',
    '| :--- | :--- | :--- | :--- |',
    '| 长句处理 | 保留适合学术论证的长句 | 拆分 >75 字长句与 >200 字段落 | 直接冲突 |',
    '| 去 AI 味策略 | 不以机械去 AI 化为目的 | 偏机械禁用词清单 | 理念冲突 |',
    '| 括号规则 | 不机械禁止 | 硬性阈值 | 尺度冲突 |',
  ].join('\n')), 'Second embedded TSV table must convert to 4-col GFM table');
  assert.ok(converted.includes('3. academic-paper-writing 中的过时机械规则 vs. 高价值独有资产'), 'Surrounding prose must remain intact');
  assert.ok(converted.includes('indentfirst/\\raggedbottom'), 'Inline backslash command must survive');
  assert.ok(converted.includes('table*'), 'Inline asterisk must survive');
  assert.ok(converted.includes('  - 嵌套列表不应被误判为表格'), 'Leading-tab list item must remain a list, not a table');
  assert.equal(convertEmbeddedTsvToGfmTables(converted), converted, 'Conversion must be idempotent');

  // Variant B: Fenced code block containing tab-separated lines MUST NOT be converted to a table
  const withFencedTabs = [
    'Makefile example:',
    '```makefile',
    'build:\tstep1\tstep2',
    'test:\trun\tverify',
    '```',
    '',
    'Key\tValue',
    'env\tprod',
  ].join('\n');
  const outB = convertEmbeddedTsvToGfmTables(withFencedTabs);
  assert.ok(outB.includes('```makefile\nbuild:\tstep1\tstep2\ntest:\trun\tverify\n```'), 'Tabs inside fenced code block must stay untouched');
  assert.ok(outB.includes('| Key | Value |\n| :--- | :--- |\n| env | prod |'), 'Embedded TSV outside fence must convert');
  assert.equal(convertEmbeddedTsvToGfmTables(outB), outB);

  // Variant C: Quoted multi-line cell inside an embedded TSV block
  const withQuotedCell = [
    'Summary before table.',
    'ColA\tColB',
    'r1\t"line1\nline ""2"""',
    'r2\ta | b',
    'Summary after table.',
  ].join('\n');
  const outC = convertEmbeddedTsvToGfmTables(withQuotedCell);
  assert.equal(outC, [
    'Summary before table.',
    '| ColA | ColB |',
    '| :--- | :--- |',
    '| r1 | line1<br>line "2" |',
    '| r2 | a \\| b |',
    'Summary after table.',
  ].join('\n'));

  // Variant D: Oversized embedded TSV table rejection (rows > max or cols > max)
  const hugeRows = [
    'Header text above.',
    ...Array.from({ length: WN_TABLE_MAX_ROWS + 1 }, (_, i) => `k${i}\tv${i}`),
    'Footer text below.',
  ].join('\n');
  assert.deepEqual(convertEmbeddedTsvToGfmTables(hugeRows), {
    oversized: true,
    rows: WN_TABLE_MAX_ROWS + 1,
    cols: 2,
  });

  const wideRow = Array.from({ length: WN_TABLE_MAX_COLS + 1 }, (_, i) => `c${i}`).join('\t');
  assert.deepEqual(convertEmbeddedTsvToGfmTables(`Intro\n${wideRow}\n${wideRow}\nOutro`), {
    oversized: true,
    rows: 2,
    cols: WN_TABLE_MAX_COLS + 1,
  });

  // Variant E: Existing GFM table lines containing literal tabs inside cells must NOT be hijacked
  const existingGfm = '| A | B |\n| :--- | :--- |\n| x\ty | z\tw |\n| m\tn | p\tq |';
  assert.equal(convertEmbeddedTsvToGfmTables(existingGfm), existingGfm);
});
