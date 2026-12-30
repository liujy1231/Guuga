// Pure text normalization helpers for clipboard paste inside the Markdown editor.
import {
  parseImageRowLine,
  convertTsvToGfmTable,
  normalizeAiMarkdown,
} from '../parsers.js';
import {
  convertEmbeddedTsvToGfmTables,
  hasGfmTableBlock,
  matchFenceOpen,
  isFenceClose,
} from '../../shared/table-core.mjs';

export function normalizeStandaloneImages(rawMd) {
  const lines = String(rawMd || '').split('\n');
  const out = [];
  let activeFence = null;
  let prevWasBlank = false;
  for (const line of lines) {
    if (activeFence) {
      out.push(line);
      if (isFenceClose(line, activeFence.char, activeFence.len)) {
        activeFence = null;
        prevWasBlank = false;
      }
      continue;
    }
    const open = matchFenceOpen(line);
    if (open) {
      activeFence = open;
      out.push(line);
      prevWasBlank = false;
      continue;
    }
    const trimmed = line.trim();
    if (!trimmed) {
      if (!prevWasBlank) out.push('');
      prevWasBlank = true;
      continue;
    }
    prevWasBlank = false;
    if (parseImageRowLine(trimmed) || !trimmed.includes('![')) {
      out.push(line);
      continue;
    }
    const splitLines = trimmed
      .replace(/(!\[[^\]]*\]\((?:https?:\/\/|data:image\/|blob:|wn-asset:\/\/)[^)\s]+\))/g, '\n$1\n')
      .split('\n');
    for (const s of splitLines) {
      if (!s) {
        if (!prevWasBlank) out.push('');
        prevWasBlank = true;
      } else {
        out.push(s);
        prevWasBlank = false;
      }
    }
  }
  while (out.length > 0 && out[0] === '') out.shift();
  while (out.length > 0 && out[out.length - 1] === '') out.pop();
  return out.join('\n');
}

export function normalizeClipboardMarkdownPayload({ rawText, extractedMd, plainOnly }) {
  let normalized = plainOnly ? rawText.replace(/\r\n?/g, '\n') : normalizeAiMarkdown(rawText);
  if (!plainOnly) {
    let convertedPureTsv = false;
    if (!extractedMd && !hasGfmTableBlock(normalized)) {
      const tsvTable = convertTsvToGfmTable(rawText);
      if (tsvTable?.oversized) {
        return { oversized: true, rows: tsvTable.rows, cols: tsvTable.cols };
      }
      if (typeof tsvTable === 'string') {
        normalized = tsvTable;
        convertedPureTsv = true;
      }
    }
    if (!convertedPureTsv && normalized.includes('\t')) {
      const embeddedTsv = convertEmbeddedTsvToGfmTables(normalized);
      if (embeddedTsv?.oversized) {
        return { oversized: true, rows: embeddedTsv.rows, cols: embeddedTsv.cols };
      }
      if (typeof embeddedTsv === 'string') normalized = embeddedTsv;
    }
  }
  if (!plainOnly && normalized.includes('![')) {
    normalized = normalizeStandaloneImages(normalized);
  }
  return { normalized };
}
