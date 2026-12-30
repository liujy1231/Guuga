// assets/wn-core.js - Built from src/shared/ via `npm run build`. Do not edit directly.
(() => {
  var __defProp = Object.defineProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // src/shared/url-rules.mjs
  var url_rules_exports = {};
  __export(url_rules_exports, {
    analyzeBoundCommands: () => analyzeBoundCommands,
    buildVideoTimestampUrl: () => buildVideoTimestampUrl,
    extractVideoTimestampFromUrl: () => extractVideoTimestampFromUrl,
    formatVideoTimestamp: () => formatVideoTimestamp,
    getBrowserShortcutsUrl: () => getBrowserShortcutsUrl,
    isRestrictedPdfDocumentMeta: () => isRestrictedPdfDocumentMeta,
    isRestrictedUrl: () => isRestrictedUrl,
    isSpaHashRoute: () => isSpaHashRoute,
    normUrl: () => normUrl,
    stripVideoTimeParam: () => stripVideoTimeParam
  });
  function isSpaHashRoute(hash) {
    const h = String(hash || "");
    return h.length > 1 && h.includes("/") && !/^#(?:wn-t|t)=/i.test(h);
  }
  function normUrl(u) {
    try {
      const x = new URL(u);
      if (x.searchParams.has("wn-t")) x.searchParams.delete("wn-t");
      if (isSpaHashRoute(x.hash)) {
        x.hash = x.hash.replace(/\/+$/, "");
        return x.toString();
      }
      x.hash = "";
      return x.toString().replace(/\/$/, "");
    } catch (_) {
      return u || "";
    }
  }
  function isRestrictedUrl(url) {
    if (!url) return true;
    if (/^(chrome|edge|extension|about|chrome-extension|ms-browser-extension|edge-extension|devtools|view-source|chrome-search|edge-search|read):/i.test(url)) {
      return true;
    }
    if (/^https?:\/\/(chromewebstore\.google\.com|chrome\.google\.com\/webstore|microsoftedge\.microsoft\.com\/addons|addons\.mozilla\.org|ntp\.msn\.com)/i.test(url)) {
      return true;
    }
    if (/\.pdf($|[?#])/i.test(url)) return true;
    return !/^(https?|file):/i.test(url);
  }
  function formatVideoTimestamp(seconds) {
    const s = Math.max(0, Math.floor(Number(seconds) || 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor(s % 3600 / 60);
    const sec = s % 60;
    const pad = (n) => String(n).padStart(2, "0");
    return h > 0 ? `${pad(h)}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`;
  }
  function buildVideoTimestampUrl(pageUrl, seconds) {
    const sec = Math.max(0, Math.floor(Number(seconds) || 0));
    try {
      const u = new URL(pageUrl);
      const host = u.hostname.toLowerCase();
      if (host.includes("youtube.com") || host.includes("youtu.be")) {
        if (u.searchParams.has("wn-t")) u.searchParams.delete("wn-t");
        if (/^#wn-t=/i.test(u.hash || "")) u.hash = "";
        u.searchParams.set("t", `${sec}s`);
        return u.toString();
      }
      if (host.includes("bilibili.com")) {
        if (u.searchParams.has("wn-t")) u.searchParams.delete("wn-t");
        if (/^#wn-t=/i.test(u.hash || "")) u.hash = "";
        u.searchParams.set("t", String(sec));
        return u.toString();
      }
      if (isSpaHashRoute(u.hash)) {
        u.searchParams.set("wn-t", String(sec));
        return u.toString();
      }
      if (u.searchParams.has("wn-t")) u.searchParams.delete("wn-t");
      u.hash = `wn-t=${sec}`;
      return u.toString();
    } catch (_) {
      return pageUrl || "";
    }
  }
  function extractVideoTimestampFromUrl(rawUrl) {
    try {
      const u = new URL(rawUrl);
      const hm = (u.hash || "").match(/^#wn-t=(\d+(?:\.\d+)?)$/i);
      if (hm) {
        const n = Number(hm[1]);
        if (Number.isFinite(n) && n >= 0) return Math.floor(n);
      }
      const qv = u.searchParams.get("wn-t");
      if (qv !== null && /^\d+(?:\.\d+)?$/.test(qv.trim())) {
        const n = Number(qv.trim());
        if (Number.isFinite(n) && n >= 0) return Math.floor(n);
      }
      return null;
    } catch (_) {
      return null;
    }
  }
  function stripVideoTimeParam(rawUrl, baseUrl) {
    try {
      const u = baseUrl ? new URL(rawUrl, baseUrl) : new URL(rawUrl);
      for (const k of ["t", "start", "wn-t"]) {
        if (u.searchParams.has(k)) u.searchParams.delete(k);
      }
      if (isSpaHashRoute(u.hash)) {
        u.hash = u.hash.replace(/\/+$/, "");
        return u.toString();
      }
      u.hash = "";
      return u.toString().replace(/\/$/, "");
    } catch (_) {
      return normUrl(rawUrl || "");
    }
  }
  function getBrowserShortcutsUrl(userAgent = "") {
    return /\bEdg\//i.test(String(userAgent || "")) ? "edge://extensions/shortcuts" : "chrome://extensions/shortcuts";
  }
  function isRestrictedPdfDocumentMeta({
    contentType = "",
    bodyChildCount = 0,
    firstChildTag = "",
    firstChildType = ""
  } = {}) {
    const ct = String(contentType || "").split(";")[0].trim().toLowerCase();
    if (ct === "application/pdf") return true;
    const tag = String(firstChildTag || "").toUpperCase();
    const embedType = String(firstChildType || "").split(";")[0].trim().toLowerCase();
    return Number(bodyChildCount) === 1 && tag === "EMBED" && embedType === "application/pdf";
  }
  function analyzeBoundCommands(commands, expectedOrder = ["new-focus-note", "clip-to-note", "video-screenshot"]) {
    const list = Array.isArray(commands) ? commands : [];
    const byName = /* @__PURE__ */ new Map();
    for (const c of list) {
      if (c?.name) byName.set(c.name, c);
    }
    const names = Array.isArray(expectedOrder) && expectedOrder.length ? expectedOrder.filter((name) => byName.has(name)) : Array.from(byName.keys());
    const sigCounts = /* @__PURE__ */ new Map();
    const sigDisplay = /* @__PURE__ */ new Map();
    const rawEntries = names.map((name) => {
      const c = byName.get(name);
      const shortcut = String(c?.shortcut || "").trim();
      const sig = shortcut ? shortcut.toLowerCase().replace(/\s+/g, "") : "";
      if (sig) {
        sigCounts.set(sig, (sigCounts.get(sig) || 0) + 1);
        if (!sigDisplay.has(sig)) sigDisplay.set(sig, shortcut);
      }
      return {
        name,
        description: String(c?.description || ""),
        shortcut,
        sig
      };
    });
    const duplicateShortcuts = [];
    for (const [sig, count] of sigCounts.entries()) {
      if (count > 1) duplicateShortcuts.push(sigDisplay.get(sig));
    }
    const entries = rawEntries.map(({ sig, ...rest }) => ({
      ...rest,
      isUnbound: !rest.shortcut,
      isDuplicate: !!(sig && sigCounts.get(sig) > 1)
    }));
    const unboundNames = entries.filter((e) => e.isUnbound).map((e) => e.name);
    return {
      entries,
      unboundNames,
      duplicateShortcuts,
      hasIssues: unboundNames.length > 0 || duplicateShortcuts.length > 0
    };
  }

  // src/shared/table-core.mjs
  var table_core_exports = {};
  __export(table_core_exports, {
    WN_TABLE_MAX_COLS: () => WN_TABLE_MAX_COLS,
    WN_TABLE_MAX_ROWS: () => WN_TABLE_MAX_ROWS,
    alignToSep: () => alignToSep,
    chooseCodeFence: () => chooseCodeFence,
    cleanGfmTableLines: () => cleanGfmTableLines,
    convertEmbeddedTsvToGfmTables: () => convertEmbeddedTsvToGfmTables,
    convertTsvToGfmTable: () => convertTsvToGfmTable,
    decodeHtmlEntitiesSafe: () => decodeHtmlEntitiesSafe,
    escapeCellPipesOutsideMath: () => escapeCellPipesOutsideMath,
    escapeTableCellMd: () => escapeTableCellMd,
    hasGfmTableBlock: () => hasGfmTableBlock,
    isFenceClose: () => isFenceClose,
    isTableOversized: () => isTableOversized,
    isTableSeparatorLine: () => isTableSeparatorLine,
    matchFenceOpen: () => matchFenceOpen,
    parseTableAlign: () => parseTableAlign,
    parseTsvMatrix: () => parseTsvMatrix,
    splitTableRow: () => splitTableRow
  });
  var WN_TABLE_MAX_ROWS = 200;
  var WN_TABLE_MAX_COLS = 30;
  function isTableOversized(rowCount, colCount) {
    return rowCount > WN_TABLE_MAX_ROWS || colCount > WN_TABLE_MAX_COLS;
  }
  function decodeHtmlEntitiesSafe(str) {
    if (!str || !str.includes("&")) return String(str ?? "");
    const named = {
      nbsp: " ",
      lt: "<",
      gt: ">",
      amp: "&",
      quot: '"',
      apos: "'",
      ldquo: "“",
      rdquo: "”",
      lsquo: "‘",
      rsquo: "’",
      mdash: "—",
      ndash: "–",
      hellip: "…",
      times: "×",
      divide: "÷",
      plusmn: "±"
    };
    return String(str).replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (full, code) => {
      const low = code.toLowerCase();
      if (low.startsWith("#x")) {
        const cp = parseInt(low.slice(2), 16);
        return Number.isFinite(cp) && cp > 0 && cp <= 1114111 ? String.fromCodePoint(cp) : full;
      }
      if (low.startsWith("#")) {
        const cp = parseInt(low.slice(1), 10);
        return Number.isFinite(cp) && cp > 0 && cp <= 1114111 ? String.fromCodePoint(cp) : full;
      }
      return named[low] !== void 0 ? named[low] : full;
    });
  }
  function escapeCellPipesOutsideMath(line) {
    let out = "";
    let inCode = false;
    let mathDelimLen = 0;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === "\\" && i + 1 < line.length) {
        out += ch + line[i + 1];
        i++;
        continue;
      }
      if (ch === "`" && !mathDelimLen) {
        inCode = !inCode;
        out += ch;
        continue;
      }
      if (ch === "$" && !inCode) {
        const isDouble = line[i + 1] === "$";
        if (mathDelimLen === 0) {
          mathDelimLen = isDouble ? 2 : 1;
          out += isDouble ? "$$" : "$";
          if (isDouble) i++;
          continue;
        }
        if (mathDelimLen === 2 && isDouble) {
          mathDelimLen = 0;
          out += "$$";
          i++;
          continue;
        }
        if (mathDelimLen === 1 && !isDouble) {
          mathDelimLen = 0;
          out += "$";
          continue;
        }
      }
      if (ch === "|" && !inCode && !mathDelimLen) {
        out += "\\|";
      } else {
        out += ch;
      }
    }
    return out;
  }
  function escapeTableCellMd(text) {
    return String(text ?? "").replace(/[\u200B\uFEFF]/g, "").replace(/\u00A0/g, " ").replace(/\r\n/g, "\n").replace(/\r/g, "\n").replace(/<br\s*\/?>/gi, "\n").split("\n").map((part) => escapeCellPipesOutsideMath(part).trim()).filter((part, idx, arr) => part.length > 0 || arr.length > 1 && idx > 0 && idx < arr.length - 1).join("<br>").trim();
  }
  function isTableSeparatorLine(line) {
    const t2 = (line || "").trim().replace(/｜/g, "|").replace(/[–—]/g, "--");
    if (!t2 || !t2.includes("-")) return false;
    if (/^\|\s*:?-{2,}:?\s*\|$/.test(t2)) return true;
    return /^\|?(?:\s*:?-+:?\s*\|)+\s*:?-+:?\s*\|?$/.test(t2);
  }
  function hasGfmTableBlock(rawText) {
    if (!rawText || typeof rawText !== "string" || !/[|｜]/.test(rawText)) return false;
    const lines = rawText.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
    let activeFence = null;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (activeFence) {
        if (isFenceClose(line, activeFence.char, activeFence.len)) activeFence = null;
        continue;
      }
      const open = matchFenceOpen(line);
      if (open) {
        activeFence = open;
        continue;
      }
      if (/[|｜]/.test(line) && i + 1 < lines.length && isTableSeparatorLine(lines[i + 1])) {
        return true;
      }
    }
    return false;
  }
  function cleanGfmTableLines(rawLines) {
    const lines = Array.isArray(rawLines) ? rawLines : String(rawLines ?? "").split("\n");
    const hasPipe = (s) => /[|｜]/.test(s || "");
    const normSep = (s) => s.replace(/｜/g, "|").replace(/[–—]/g, "--");
    const compacted = [];
    for (let i = 0; i < lines.length; i++) {
      const cur = lines[i];
      if (cur.trim() === "" && compacted.length > 0 && i + 1 < lines.length) {
        const prev = compacted[compacted.length - 1];
        const next = lines[i + 1];
        if (hasPipe(prev) && isTableSeparatorLine(next)) continue;
        if (isTableSeparatorLine(prev) && hasPipe(next) && !isTableSeparatorLine(next) && !matchFenceOpen(next) && !/^\s*#{1,6}\s/.test(next)) continue;
      }
      compacted.push(cur);
    }
    const out = [];
    let inTable = false;
    for (let i = 0; i < compacted.length; i++) {
      const cur = compacted[i];
      if (i + 1 < compacted.length && hasPipe(cur) && isTableSeparatorLine(compacted[i + 1])) {
        out.push(decodeHtmlEntitiesSafe(cur.replace(/｜/g, "|")));
        out.push(normSep(compacted[i + 1]));
        inTable = true;
        i++;
        continue;
      }
      if (inTable && hasPipe(cur) && !isTableSeparatorLine(cur) && !matchFenceOpen(cur) && !/^\s*#{1,6}\s/.test(cur)) {
        out.push(decodeHtmlEntitiesSafe(cur.replace(/｜/g, "|")));
        continue;
      }
      inTable = false;
      if (/^\s*[|｜].*[|｜]\s*$/.test(cur)) {
        const norm = cur.replace(/｜/g, "|");
        out.push(isTableSeparatorLine(norm) ? normSep(norm) : decodeHtmlEntitiesSafe(norm));
      } else {
        out.push(cur);
      }
    }
    return out;
  }
  function splitTableRow(line) {
    let s = (line || "").trim();
    if (s.startsWith("|")) s = s.slice(1);
    if (s.endsWith("|") && !s.endsWith("\\|")) s = s.slice(0, -1);
    const cells = [];
    let cur = "";
    let inCode = false;
    let mathDelimLen = 0;
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (ch === "\\" && i + 1 < s.length) {
        if (s[i + 1] === "|" && !inCode && !mathDelimLen) {
          cur += "|";
          i++;
          continue;
        }
        cur += ch + s[i + 1];
        i++;
        continue;
      }
      if (ch === "`" && !mathDelimLen) {
        inCode = !inCode;
        cur += ch;
        continue;
      }
      if (ch === "$" && !inCode) {
        const isDouble = s[i + 1] === "$";
        if (mathDelimLen === 0) {
          mathDelimLen = isDouble ? 2 : 1;
          cur += isDouble ? "$$" : "$";
          if (isDouble) i++;
          continue;
        }
        if (mathDelimLen === 2 && isDouble) {
          mathDelimLen = 0;
          cur += "$$";
          i++;
          continue;
        }
        if (mathDelimLen === 1 && !isDouble) {
          mathDelimLen = 0;
          cur += "$";
          continue;
        }
      }
      if (ch === "|" && !inCode && !mathDelimLen) {
        cells.push(cur.trim());
        cur = "";
      } else {
        cur += ch;
      }
    }
    cells.push(cur.trim());
    return cells;
  }
  function parseTableAlign(sepCell) {
    const s = (sepCell || "").trim();
    const left = s.startsWith(":");
    const right = s.endsWith(":");
    if (left && right) return "center";
    if (right) return "right";
    return "left";
  }
  function alignToSep(align) {
    if (align === "center") return ":---:";
    if (align === "right") return "---:";
    return ":---";
  }
  function parseTsvMatrix(rawText) {
    const text = String(rawText ?? "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    const rows = [];
    let row = [];
    let cell = "";
    let inQuotes = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (inQuotes) {
        if (ch === '"') {
          if (text[i + 1] === '"') {
            cell += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          cell += ch;
        }
      } else {
        if (ch === '"' && cell.length === 0) {
          inQuotes = true;
        } else if (ch === "	") {
          row.push(cell);
          cell = "";
        } else if (ch === "\n") {
          row.push(cell);
          if (row.some((c) => c.trim().length > 0)) rows.push(row);
          row = [];
          cell = "";
        } else {
          cell += ch;
        }
      }
    }
    row.push(cell);
    if (row.some((c) => c.trim().length > 0)) rows.push(row);
    return rows;
  }
  function matchFenceOpen(line) {
    const m = String(line ?? "").match(/^[ \t]*(`{3,}|~{3,})([^\n]*)$/);
    if (!m) return null;
    const fence = m[1];
    const char = fence[0];
    const info = (m[2] || "").trim();
    if (char === "`" && info.includes("`")) return null;
    const langM = info.match(/^([a-zA-Z0-9_+#.-]+)/);
    return { char, len: fence.length, lang: langM ? langM[1].toLowerCase() : "" };
  }
  function isFenceClose(line, fenceChar, fenceLen) {
    const s = String(line ?? "");
    const trimmed = s.trim();
    if (!trimmed || trimmed.length < fenceLen) return false;
    for (let i = 0; i < trimmed.length; i++) {
      if (trimmed[i] !== fenceChar) return false;
    }
    return true;
  }
  function chooseCodeFence(code) {
    const text = String(code ?? "");
    let maxRun = 2;
    const re = /`{3,}/g;
    let m;
    while ((m = re.exec(text)) !== null) {
      if (m[0].length > maxRun) maxRun = m[0].length;
    }
    return "`".repeat(maxRun + 1);
  }
  function formatRowsAsGfmTable(rows) {
    const colCount = Math.max(...rows.map((r) => r.length));
    if (colCount < 2) return null;
    if (isTableOversized(rows.length, colCount)) {
      return { oversized: true, rows: rows.length, cols: colCount };
    }
    const normRows = rows.map(
      (r) => Array.from({ length: colCount }, (_, i) => escapeTableCellMd(r[i] ?? ""))
    );
    const header = `| ${normRows[0].join(" | ")} |`;
    const sep = `| ${Array(colCount).fill(":---").join(" | ")} |`;
    const body = normRows.slice(1).map((r) => `| ${r.join(" | ")} |`);
    return [header, sep, ...body].join("\n");
  }
  function isCandidateEmbeddedTsvLine(line) {
    if (!line || !line.includes("	")) return false;
    const trimmed = line.trim();
    if (!trimmed) return false;
    if (isTableSeparatorLine(trimmed)) return false;
    if (/^[|｜].*[|｜]$/.test(trimmed)) return false;
    const afterLeadTabs = line.replace(/^\t+/, "");
    if (!afterLeadTabs.includes("	") && /^(?:[-*•] |\d+\. )/.test(afterLeadTabs)) return false;
    if (/\S[^\n]*\t/.test(line)) return true;
    const tabCount = (line.match(/\t/g) || []).length;
    return tabCount >= 2;
  }
  function hasUnclosedTsvQuote(text) {
    let inQuotes = false;
    let cellStart = true;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (inQuotes) {
        if (ch === '"') {
          if (text[i + 1] === '"') i++;
          else inQuotes = false;
        }
      } else if (ch === '"' && cellStart) {
        inQuotes = true;
        cellStart = false;
      } else if (ch === "	" || ch === "\n") {
        cellStart = true;
      } else {
        cellStart = false;
      }
    }
    return inQuotes;
  }
  function convertTsvToGfmTable(rawText) {
    if (!rawText || typeof rawText !== "string") return null;
    if (/```|~~~/.test(rawText)) return null;
    if (!rawText.includes("	")) return null;
    const parsed = parseTsvMatrix(rawText);
    if (parsed.length < 2 || parsed[0].length < 2) return null;
    const tabRows = parsed.filter((r) => r.length >= 2).length;
    if (tabRows < Math.max(2, Math.floor(parsed.length * 0.7))) return null;
    return formatRowsAsGfmTable(parsed);
  }
  function convertEmbeddedTsvToGfmTables(rawText) {
    if (!rawText || typeof rawText !== "string") return String(rawText ?? "");
    const text = rawText.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    if (!text.includes("	")) return text;
    const lines = text.split("\n");
    const out = [];
    let activeFence = null;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (activeFence) {
        out.push(line);
        if (isFenceClose(line, activeFence.char, activeFence.len)) activeFence = null;
        continue;
      }
      const fenceOpen = matchFenceOpen(line);
      if (fenceOpen) {
        activeFence = fenceOpen;
        out.push(line);
        continue;
      }
      if (!isCandidateEmbeddedTsvLine(line)) {
        out.push(line);
        continue;
      }
      const runLines = [line];
      let j = i + 1;
      while (j < lines.length) {
        const next = lines[j];
        if (hasUnclosedTsvQuote(runLines.join("\n"))) {
          runLines.push(next);
          j++;
          continue;
        }
        if (!matchFenceOpen(next) && isCandidateEmbeddedTsvLine(next)) {
          runLines.push(next);
          j++;
          continue;
        }
        break;
      }
      if (runLines.length >= 2) {
        const parsed = parseTsvMatrix(runLines.join("\n"));
        const tabRows = parsed.filter((r) => r.length >= 2).length;
        if (parsed.length >= 2 && tabRows >= Math.max(2, Math.floor(parsed.length * 0.7))) {
          const gfm = formatRowsAsGfmTable(parsed);
          if (gfm?.oversized) return gfm;
          if (typeof gfm === "string") {
            out.push(gfm);
            i = j - 1;
            continue;
          }
        }
      }
      for (const rl of runLines) out.push(rl);
      i = j - 1;
    }
    return out.join("\n");
  }

  // src/shared/formula-markdown.mjs
  var formula_markdown_exports = {};
  __export(formula_markdown_exports, {
    BARE_MATH_ENVS: () => BARE_MATH_ENVS,
    cleanDomMarkdownOutput: () => cleanDomMarkdownOutput,
    cleanExtractedTex: () => cleanExtractedTex,
    isPlausibleEmbeddedTex: () => isPlausibleEmbeddedTex,
    looksLikeRawMarkdownSource: () => looksLikeRawMarkdownSource,
    normalizeAiMarkdown: () => normalizeAiMarkdown,
    stripTexDelimiters: () => stripTexDelimiters,
    wrapBareLatexEnvs: () => wrapBareLatexEnvs,
    wrapInlineMarker: () => wrapInlineMarker
  });
  var BARE_MATH_ENVS = /* @__PURE__ */ new Set([
    "aligned",
    "align",
    "align*",
    "equation",
    "equation*",
    "gather",
    "gather*",
    "eqnarray",
    "eqnarray*",
    "multline",
    "multline*",
    "split",
    "cases",
    "bmatrix",
    "pmatrix",
    "vmatrix",
    "Vmatrix",
    "Bmatrix",
    "matrix",
    "smallmatrix",
    "array"
  ]);
  function stripTexDelimiters(raw) {
    let s = String(raw ?? "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();
    if (!s) return { tex: "", explicitBlock: null, hadDelimiters: false };
    let explicitBlock = null;
    let hadDelimiters = false;
    if (s.startsWith("$$") && s.endsWith("$$") && s.length >= 4) {
      s = s.slice(2, -2).trim();
      explicitBlock = true;
      hadDelimiters = true;
    } else if (s.startsWith("\\[") && s.endsWith("\\]") && s.length >= 4) {
      s = s.slice(2, -2).trim();
      explicitBlock = true;
      hadDelimiters = true;
    } else if (s.startsWith("\\(") && s.endsWith("\\)") && s.length >= 4) {
      s = s.slice(2, -2).trim();
      explicitBlock = false;
      hadDelimiters = true;
    } else if (s.startsWith("$") && s.endsWith("$") && !s.startsWith("$$") && s.length >= 2) {
      s = s.slice(1, -1).trim();
      explicitBlock = false;
      hadDelimiters = true;
    }
    s = s.replace(/^\{\\displaystyle\s*([\s\S]*)\}$/, "$1").replace(/^\\(?:display|text|script|scriptscript)style\s*/, "").trim();
    return { tex: s, explicitBlock, hadDelimiters };
  }
  function stripTexLineComment(line) {
    let inTextDepth = 0;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === "\\") {
        if (inTextDepth === 0) {
          const tm = line.slice(i).match(/^\\(?:text|textrm|textbf|textit|textsf|texttt|textnormal|mbox|hbox)(?![a-zA-Z])\s*\{/);
          if (tm) {
            inTextDepth = 1;
            i += tm[0].length - 1;
            continue;
          }
        }
        i++;
      } else if (inTextDepth > 0) {
        if (ch === "{") inTextDepth++;
        else if (ch === "}") inTextDepth--;
      } else if (ch === "%") {
        return line.slice(0, i);
      }
    }
    return line;
  }
  var hasStrippableTexComment = (text) => String(text ?? "").split("\n").some((l) => stripTexLineComment(l).length < l.length);
  function stripBlockquotePrefix(line, maxDepth) {
    let out = line;
    for (let d = 0; d < maxDepth; d++) {
      const next = out.replace(/^[ \t]*>[ \t]?/, "");
      if (next === out) break;
      out = next;
    }
    return out;
  }
  var stripInteriorBlockquote = (inner, depth) => depth ? inner.split("\n").map((l) => stripBlockquotePrefix(l, depth)).join("\n") : inner;
  function cleanExtractedTex(raw) {
    if (!raw) return "";
    return String(raw).replace(/\r\n/g, "\n").replace(/\r/g, "\n").replace(/[\u2010\u2011\u2012\u2013\u2212\uFE63\uFF0D]/g, "-").replace(/[\u2032\u02B9]/g, "'").replace(/\u2033/g, "''").replace(/\u2034/g, "'''").replace(/\u2057/g, "''''").split("\n").map((line) => stripTexLineComment(line).trim()).filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
  }
  function wrapBareLatexEnvs(text) {
    if (!text || !text.includes("\\begin{")) return text;
    let out = "";
    let i = 0;
    while (i < text.length) {
      const beginIdx = text.indexOf("\\begin{", i);
      if (beginIdx === -1) {
        out += text.slice(i);
        break;
      }
      out += text.slice(i, beginIdx);
      const openM = text.slice(beginIdx).match(/^\\begin\{([a-zA-Z*]+)\}/);
      if (!openM || !BARE_MATH_ENVS.has(openM[1])) {
        out += "\\begin{";
        i = beginIdx + 7;
        continue;
      }
      let depth = 1;
      let scan = beginIdx + openM[0].length;
      let endPos = -1;
      while (scan < text.length && depth > 0) {
        const nextB = text.indexOf("\\begin{", scan);
        const nextE = text.indexOf("\\end{", scan);
        if (nextE === -1) break;
        if (nextB !== -1 && nextB < nextE) {
          const bm = text.slice(nextB).match(/^\\begin\{[a-zA-Z*]+\}/);
          if (bm) {
            depth++;
            scan = nextB + bm[0].length;
            continue;
          }
          scan = nextB + 7;
        } else {
          const em = text.slice(nextE).match(/^\\end\{[a-zA-Z*]+\}/);
          if (em) {
            depth--;
            scan = nextE + em[0].length;
            if (depth === 0) {
              endPos = scan;
              break;
            }
            continue;
          }
          scan = nextE + 5;
        }
      }
      if (endPos !== -1) {
        const fullEnv = text.slice(beginIdx, endPos);
        const cleaned = cleanExtractedTex(fullEnv);
        out += cleaned ? `
$$${cleaned}$$
` : "";
        i = endPos;
      } else {
        out += openM[0];
        i = beginIdx + openM[0].length;
      }
    }
    return out;
  }
  function isPlausibleEmbeddedTex(raw, hasMathContext) {
    const trimmed = String(raw ?? "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();
    if (!trimmed || trimmed.length > 8e3) return false;
    if (/^(?:https?:|data:|blob:|javascript:|mailto:)/i.test(trimmed)) return false;
    if (/<[a-z][\s\S]*>/i.test(trimmed)) return false;
    if (/^\{\s*"[^"]+"\s*:/.test(trimmed)) return false;
    if (/^\[\s*\{\s*"[^"]+"\s*:/.test(trimmed)) return false;
    const parsed = stripTexDelimiters(trimmed);
    if (!parsed.tex) return false;
    if (parsed.hadDelimiters) {
      if (/^\d[\d,.\s]*(?:to|-|~|–|—|到|至)\s*\$?\d/i.test(parsed.tex)) return false;
      if (trimmed.startsWith("$") && !trimmed.startsWith("$$") && /(^|[^\\])\$/.test(parsed.tex)) return false;
      return true;
    }
    if (!hasMathContext) return false;
    const inner = parsed.tex;
    if (!inner.includes("\\") && /(?:^|[^\\])(?:US|CA|AU|HK|NT|SG)?\$\d[\d,]*(?:\.\d+)?/i.test(inner)) return false;
    if (/(?:^|[^\\])\$[A-Z_][A-Z0-9_]+(?:\/|$|\s|:|=)/.test(inner)) return false;
    if (/^(?:true|false|null|undefined|none|auto|inline|block|display|ltr|rtl|math|katex|latex|formula|equation|rendered|loaded|ready)$/i.test(inner)) {
      return false;
    }
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(inner)) return false;
    if (/^#[0-9a-f]{3,8}$/i.test(inner)) return false;
    if (/^[a-z0-9]+(?:[-_][a-z0-9]+)+$/i.test(inner) && !/[\\^=+*/<>|]/.test(inner)) return false;
    if (/[\\^_{}=+\-*/<>|∈∑∫∏√α-ωΑ-Ω⋆]/.test(inner)) return true;
    return /^[a-zA-Z0-9\s.,'′!()\[\]]{1,80}$/.test(inner);
  }
  function splitByCodeFences(text) {
    const lines = text.split("\n");
    const segments = [];
    let textLines = [];
    let fenceLines = [];
    let activeFence = null;
    const flushText = () => {
      if (textLines.length) {
        segments.push({ type: "text", content: textLines.join("\n") });
        textLines = [];
      }
    };
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (activeFence) {
        fenceLines.push(line);
        if (isFenceClose(line, activeFence.char, activeFence.len)) {
          segments.push({
            type: "fence",
            char: activeFence.char,
            len: activeFence.len,
            lang: activeFence.lang,
            content: fenceLines.join("\n"),
            inner: fenceLines.slice(1, -1).join("\n"),
            closed: true
          });
          fenceLines = [];
          activeFence = null;
        }
        continue;
      }
      const open = matchFenceOpen(line);
      if (open) {
        flushText();
        activeFence = open;
        fenceLines = [line];
        continue;
      }
      textLines.push(line);
    }
    if (activeFence && fenceLines.length) {
      segments.push({
        type: "fence",
        char: activeFence.char,
        len: activeFence.len,
        lang: activeFence.lang,
        content: fenceLines.join("\n"),
        inner: fenceLines.slice(1).join("\n"),
        closed: false
      });
    }
    flushText();
    return segments;
  }
  function protectInlineCode(text, protect) {
    let out = "";
    for (let i = 0; i < text.length; ) {
      if (text[i] !== "`") {
        out += text[i++];
        continue;
      }
      let tickEnd = i;
      while (tickEnd < text.length && text[tickEnd] === "`") tickEnd++;
      const tickLen = tickEnd - i;
      let scan = tickEnd, nlCount = 0, closeStart = -1;
      while (scan < text.length) {
        if (text[scan] === "\n") {
          if (++nlCount > 2 || /^\n[ \t]*\n/.test(text.slice(scan))) break;
          scan++;
        } else if (text[scan] === "`") {
          let endRun = scan;
          while (endRun < text.length && text[endRun] === "`") endRun++;
          if (endRun - scan === tickLen) {
            closeStart = scan;
            break;
          }
          scan = endRun;
        } else scan++;
      }
      if (closeStart !== -1) {
        out += protect(text.slice(i, closeStart + tickLen));
        i = closeStart + tickLen;
      } else {
        out += text.slice(i, tickEnd);
        i = tickEnd;
      }
    }
    return out;
  }
  function normalizeProseSegment(rawText, parseHtmlTable) {
    let text = rawText;
    if (/<table\b[\s\S]*?<\/table>/i.test(text) && parseHtmlTable) {
      text = text.replace(/<table\b[\s\S]*?<\/table>/gi, (tblHtml) => {
        const parsed = parseHtmlTable(tblHtml);
        return parsed?.gfm ? `
${parsed.gfm}
` : tblHtml;
      });
    }
    const placeholders = [];
    const protect = (match) => {
      const idx = placeholders.length;
      placeholders.push(match);
      return `WN_CODE_${idx}`;
    };
    text = protectInlineCode(text, protect);
    text = text.replace(/(^[ \t]*(?:>[ \t]?)+[ \t]*|^[ \t]+)?\\\[([\s\S]*?)\\\]/gm, (_, prefix, inner) => {
      const pfx = prefix || "";
      const bqDepth = pfx ? (pfx.match(/>/g) || []).length : 0;
      const cleaned = cleanExtractedTex(stripInteriorBlockquote(inner, bqDepth));
      if (!cleaned) return "";
      return pfx ? `${pfx}$$${cleaned}$$` : `
$$${cleaned}$$
`;
    });
    text = text.replace(/(^[ \t]*(?:>[ \t]?)+[ \t]*|^[ \t]+)?\$\$([\s\S]*?)\$\$/gm, (full, prefix, inner) => {
      if (!inner.includes("\n") && !hasStrippableTexComment(inner)) return full;
      const pfx = prefix || "";
      const bqDepth = pfx ? (pfx.match(/>/g) || []).length : 0;
      const cleaned = cleanExtractedTex(stripInteriorBlockquote(inner, bqDepth));
      if (!cleaned) return "";
      return pfx ? `${pfx}$$${cleaned}$$` : `
$$${cleaned}$$
`;
    });
    text = text.replace(/\\\(((?:(?!\\\()[\s\S])*?)\\\)/g, (full, inner, offset) => {
      if (/\n[ \t]*\n/.test(inner)) return full;
      const nlCount = (inner.match(/\n/g) || []).length;
      if (nlCount > 2) return full;
      let body = inner;
      if (nlCount > 0) {
        const lineStart = text.lastIndexOf("\n", offset - 1) + 1;
        const lead = text.slice(lineStart, offset);
        const bqM = lead.match(/^((?:[ \t]*>[ \t]?)+)/);
        const bqDepth = bqM ? (bqM[1].match(/>/g) || []).length : 0;
        if (bqDepth > 0) {
          const parts = body.split("\n");
          body = [parts[0], ...parts.slice(1).map((l) => stripBlockquotePrefix(l, bqDepth))].join("\n");
        }
      }
      const cleaned = cleanExtractedTex(body);
      return cleaned ? `$${cleaned}$` : "";
    });
    text = text.replace(/\$\$[^$\n]*\$\$|\$[^$\n]+\$/g, protect);
    text = wrapBareLatexEnvs(text);
    text = text.replace(/^([ \t]*)[*•] (?=\S)/gm, "$1- ");
    text = text.replace(/^(\t+)(?=(?:- |\d+\. ))/gm, (_, tabs) => "  ".repeat(tabs.length));
    text = text.replace(/\uE000WN_CODE_(\d+)\uE001/g, (_, i) => placeholders[Number(i)] || "");
    const cleanedLines = cleanGfmTableLines(text.split("\n"));
    return cleanedLines.join("\n").replace(/\n{3,}/g, "\n\n");
  }
  function normalizeAiMarkdown(raw, options = {}) {
    if (!raw) return "";
    const parseHtmlTable = typeof options.parseHtmlTable === "function" ? options.parseHtmlTable : null;
    const normalizedInput = String(raw).replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    const segments = splitByCodeFences(normalizedInput);
    const tableFenceLangs = /* @__PURE__ */ new Set(["", "markdown", "md", "table", "text", "html"]);
    const outParts = [];
    for (const seg of segments) {
      if (seg.type === "fence") {
        if (seg.closed && seg.char === "`" && seg.len === 3 && tableFenceLangs.has(seg.lang)) {
          const trimmed = seg.inner.trim();
          if (/<table\b/i.test(trimmed) && parseHtmlTable) {
            const parsed = parseHtmlTable(trimmed);
            if (parsed?.gfm) {
              outParts.push({ type: "text", content: parsed.gfm });
              continue;
            }
          }
          const lines = trimmed.split("\n").map((l) => l.trim()).filter(Boolean);
          if (lines.length >= 2 && /[|｜]/.test(lines[0]) && isTableSeparatorLine(lines[1]) && lines.every((l) => /[|｜]/.test(l) || isTableSeparatorLine(l))) {
            outParts.push({ type: "text", content: cleanGfmTableLines(lines).join("\n") });
            continue;
          }
        }
        outParts.push({ type: "fence", content: seg.content });
        continue;
      }
      outParts.push({ type: "text", content: normalizeProseSegment(seg.content, parseHtmlTable) });
    }
    let result = "";
    for (let i = 0; i < outParts.length; i++) {
      const part = outParts[i];
      if (i === 0) {
        result = part.content;
        continue;
      }
      const prev = outParts[i - 1];
      if (prev.type === "text" && part.type === "text") {
        result = `${result}
${part.content}`.replace(/\n{3,}/g, "\n\n");
      } else if (prev.type === "text" && part.type === "fence") {
        const trimmedPrev = result.replace(/\n{2,}$/, "\n");
        result = `${trimmedPrev}
${part.content}`;
      } else if (prev.type === "fence" && part.type === "text") {
        const trimmedNext = part.content.replace(/^\n{2,}/, "\n");
        result = `${result}
${trimmedNext}`;
      } else {
        result = `${result}
${part.content}`;
      }
    }
    if (!normalizedInput.startsWith("\n") && result.startsWith("\n")) result = result.replace(/^\n+/, "");
    if (!normalizedInput.endsWith("\n") && result.endsWith("\n")) result = result.replace(/\n+$/, "");
    return result;
  }
  function looksLikeRawMarkdownSource(rawText) {
    if (!rawText || typeof rawText !== "string") return false;
    if (/\\\[[\s\S]+?\\\]|\\\([^\n]+?\\\)|\$\$[\s\S]+?\$\$/.test(rawText)) return true;
    if (/\$[^$\n]*(?:\\[a-zA-Z]+|[\^_])[^$\n]*\$/.test(rawText)) return true;
    if (/(?:^|\n)#{1,6} \S/.test(rawText)) return true;
    if (/(?:^|\n)```/.test(rawText)) return true;
    if (/\*\*[^*\n]+\*\*/.test(rawText)) return true;
    if (hasGfmTableBlock(rawText)) return true;
    return false;
  }
  function wrapInlineMarker(raw, open, close) {
    if (!raw) return "";
    const leadM = raw.match(/^\s*/);
    const trailM = raw.match(/\s*$/);
    const lead = leadM ? leadM[0] : "";
    const trail = trailM ? trailM[0] : "";
    const core = raw.trim().replace(/\s*\n+\s*/g, " ");
    if (!core) return "";
    if (core.startsWith(open) && core.endsWith(close) && core.length >= open.length + close.length) {
      return `${lead}${core}${trail}`;
    }
    return `${lead}${open}${core}${close}${trail}`;
  }
  function cleanDomMarkdownOutput(rawMd) {
    if (!rawMd) return "";
    const lines = String(rawMd).replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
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
        out.push(line.replace(/^[ \t]+/, "").replace(/[ \t]+$/, ""));
        prevWasBlank = false;
        continue;
      }
      const rTrimmed = line.replace(/[ \t]+$/, "");
      if (!rTrimmed.trim()) {
        const prevLine = out.length > 0 ? out[out.length - 1] : "";
        if (!prevWasBlank && !/^#{1,6}\s+\S/.test(prevLine)) out.push("");
        prevWasBlank = true;
        continue;
      }
      prevWasBlank = false;
      if (/^[ \t]+(?:- |\d+\. )/.test(rTrimmed)) {
        out.push(rTrimmed);
      } else {
        out.push(rTrimmed.replace(/^[ \t]+/, ""));
      }
    }
    while (out.length > 0 && out[0] === "") out.shift();
    while (out.length > 0 && out[out.length - 1] === "") out.pop();
    return out.join("\n");
  }

  // src/shared/note-invariants.mjs
  var note_invariants_exports = {};
  __export(note_invariants_exports, {
    computeCascadeCoords: () => computeCascadeCoords,
    mergeExternalNoteInPlace: () => mergeExternalNoteInPlace,
    mergePageNotesForStorage: () => mergePageNotesForStorage
  });
  function computeCascadeCoords(baseX, baseY, width, height, occupiedCoords = [], viewport = { width: 800, height: 600 }) {
    const vw = viewport?.width || 800;
    const vh = viewport?.height || 600;
    const maxX = Math.max(20, vw - width - 16);
    const maxY = Math.max(60, vh - height - 16);
    let x = Math.max(20, Math.min(baseX, maxX));
    let y = Math.max(60, Math.min(baseY, maxY));
    const step = 28;
    for (let i = 0; i < 14; i++) {
      const collides = occupiedCoords.some(
        (c) => Math.abs((c?.x ?? 60) - x) < 22 && Math.abs((c?.y ?? 120) - y) < 22
      );
      if (!collides) break;
      x += step;
      y += step;
      if (x > maxX || y > maxY) {
        x = Math.max(20, Math.min(baseX + (i + 1) * 18 % 160, maxX));
        y = Math.max(60, Math.min(baseY + (i + 1) * 14 % 120, maxY));
      }
    }
    return { x, y };
  }
  function mergeExternalNoteInPlace(localNote, extNote) {
    if (!localNote || typeof localNote !== "object") {
      throw new TypeError("localNote must be an object");
    }
    if (!extNote || typeof extNote !== "object") return localNote;
    Object.assign(localNote, extNote);
    return localNote;
  }
  function mergePageNotesForStorage(allStoredNotes, currentPageNotes, currentPageUrl) {
    const targetUrl = normUrl(currentPageUrl);
    const others = Array.isArray(allStoredNotes) ? allStoredNotes.filter((n) => normUrl(n?.url) !== targetUrl) : [];
    const current = Array.isArray(currentPageNotes) ? currentPageNotes : [];
    return [...others, ...current];
  }

  // src/shared/obsidian-math.mjs
  var obsidian_math_exports = {};
  __export(obsidian_math_exports, {
    OB_BARE_LATEX_WORDS: () => OB_BARE_LATEX_WORDS,
    normalizeBareLatexInTex: () => normalizeBareLatexInTex,
    normalizeMarkdownMathForObsidian: () => normalizeMarkdownMathForObsidian
  });
  var OB_BARE_LATEX_WORDS = /* @__PURE__ */ new Set([
    "alpha",
    "beta",
    "gamma",
    "delta",
    "epsilon",
    "varepsilon",
    "zeta",
    "eta",
    "theta",
    "vartheta",
    "iota",
    "kappa",
    "lambda",
    "mu",
    "nu",
    "xi",
    "pi",
    "rho",
    "sigma",
    "tau",
    "upsilon",
    "phi",
    "varphi",
    "chi",
    "psi",
    "omega",
    "Gamma",
    "Delta",
    "Theta",
    "Lambda",
    "Xi",
    "Pi",
    "Sigma",
    "Phi",
    "Psi",
    "Omega",
    "infty",
    "nabla",
    "partial",
    "forall",
    "exists",
    "approx",
    "equiv",
    "propto",
    "neq",
    "leq",
    "geq",
    "pm",
    "mp",
    "times",
    "cdot",
    "implies",
    "iff",
    "triangleq",
    "ldots",
    "cdots",
    "vdots",
    "ddots"
  ]);
  var OB_VERBATIM_TEX_CMDS = /* @__PURE__ */ new Set(["text", "mathrm", "texttt", "operatorname", "begin", "end"]);
  function normalizeBareLatexInTex(tex) {
    if (!tex || typeof tex !== "string") return tex || "";
    let out = "";
    let i = 0;
    while (i < tex.length) {
      const ch = tex[i];
      if (ch === "\\") {
        const m = tex.slice(i).match(/^\\([a-zA-Z]+|[^a-zA-Z])/);
        if (m) {
          const cmd = m[1];
          out += m[0];
          i += m[0].length;
          if (OB_VERBATIM_TEX_CMDS.has(cmd)) {
            let j = i;
            while (j < tex.length && tex[j] === " ") j++;
            if (tex[j] === "{") {
              out += tex.slice(i, j);
              let depth = 0;
              let k = j;
              while (k < tex.length) {
                if (tex[k] === "{" && tex[k - 1] !== "\\") depth++;
                else if (tex[k] === "}" && tex[k - 1] !== "\\") {
                  depth--;
                  if (depth === 0) {
                    k++;
                    break;
                  }
                }
                k++;
              }
              out += tex.slice(j, k);
              i = k;
            }
          }
          continue;
        }
        out += ch;
        i++;
      } else if (/[a-zA-Z]/.test(ch)) {
        const m = tex.slice(i).match(/^[a-zA-Z]+/);
        const word = m[0];
        out += OB_BARE_LATEX_WORDS.has(word) ? `\\${word}` : word;
        i += word.length;
      } else {
        out += ch;
        i++;
      }
    }
    return out;
  }
  function normalizeMarkdownMathForObsidian(md) {
    if (!md || typeof md !== "string") return md || "";
    const lines = md.replace(/\r\n?/g, "\n").split("\n");
    const out = [];
    let fenceChar = "";
    let fenceLen = 0;
    let proseBuf = [];
    const normalizeProseMath = (chunk) => {
      const placeholders = [];
      const protect = (m) => {
        placeholders.push(m);
        return `OB_CODE_${placeholders.length - 1}`;
      };
      return chunk.replace(/(?<!`)(`+)(?!`)([^\n]*?)(?<!`)\1(?!`)/g, protect).replace(/\$\$([\s\S]*?)\$\$/g, (_, inner) => `$$${normalizeBareLatexInTex(inner)}$$`).replace(/\$([^$\n]+)\$/g, (_, inner) => `$${normalizeBareLatexInTex(inner)}$`).replace(/\uE000OB_CODE_(\d+)\uE001/g, (_, idx) => placeholders[Number(idx)] || "");
    };
    const flushProse = () => {
      if (!proseBuf.length) return;
      out.push(normalizeProseMath(proseBuf.join("\n")));
      proseBuf = [];
    };
    for (const line of lines) {
      if (fenceChar) {
        out.push(line);
        const closeM = line.match(/^ {0,3}(`+|~+)[ \t]*$/);
        if (closeM && closeM[1][0] === fenceChar && closeM[1].length >= fenceLen) {
          fenceChar = "";
          fenceLen = 0;
        }
        continue;
      }
      const openM = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
      if (openM && (openM[1][0] === "~" || !openM[2].includes("`"))) {
        flushProse();
        fenceChar = openM[1][0];
        fenceLen = openM[1].length;
        out.push(line);
      } else {
        proseBuf.push(line);
      }
    }
    flushProse();
    return out.join("\n");
  }

  // src/shared/asset-protocol.mjs
  var asset_protocol_exports = {};
  __export(asset_protocol_exports, {
    WN_ASSET_ID_RE: () => WN_ASSET_ID_RE,
    WN_ASSET_SCHEME: () => WN_ASSET_SCHEME,
    WN_ASSET_URI_RE: () => WN_ASSET_URI_RE,
    buildAssetUri: () => buildAssetUri,
    collectReferencedAssetIds: () => collectReferencedAssetIds,
    extToMime: () => extToMime,
    extractAssetIdsFromMarkdown: () => extractAssetIdsFromMarkdown,
    extractDataImagesFromMarkdown: () => extractDataImagesFromMarkdown,
    extractObsidianImageRefs: () => extractObsidianImageRefs,
    isAssetUri: () => isAssetUri,
    mimeToExt: () => mimeToExt,
    parseAssetId: () => parseAssetId,
    replaceAssetUrisForObsidian: () => replaceAssetUrisForObsidian,
    replaceObsidianImagesWithAssets: () => replaceObsidianImagesWithAssets,
    rewriteAssetUrisForCopy: () => rewriteAssetUrisForCopy
  });
  var WN_ASSET_SCHEME = "wn-asset://";
  var WN_ASSET_ID_RE = /^[a-zA-Z0-9_-]+\.[a-zA-Z0-9]{2,5}$/;
  var WN_ASSET_URI_RE = /^wn-asset:\/\/([a-zA-Z0-9_-]+\.[a-zA-Z0-9]{2,5})$/i;
  var MIME_TO_EXT = {
    "image/webp": "webp",
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/jpg": "jpg",
    "image/gif": "gif",
    "image/avif": "avif",
    "image/bmp": "bmp",
    "image/svg+xml": "svg"
  };
  var EXT_TO_MIME = {
    webp: "image/webp",
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    gif: "image/gif",
    avif: "image/avif",
    bmp: "image/bmp",
    svg: "image/svg+xml"
  };
  function mimeToExt(mime) {
    const key = String(mime || "").trim().toLowerCase().split(";")[0];
    return MIME_TO_EXT[key] || "webp";
  }
  function extToMime(ext) {
    const key = String(ext || "").trim().toLowerCase().replace(/^\./, "");
    return EXT_TO_MIME[key] || "image/webp";
  }
  function isAssetUri(src) {
    if (typeof src !== "string") return false;
    return WN_ASSET_URI_RE.test(src.trim());
  }
  function parseAssetId(src) {
    if (typeof src !== "string") return null;
    const m = src.trim().match(WN_ASSET_URI_RE);
    return m ? m[1] : null;
  }
  function buildAssetUri(id) {
    const clean = String(id || "").trim();
    if (!WN_ASSET_ID_RE.test(clean)) return "";
    return `${WN_ASSET_SCHEME}${clean}`;
  }
  function extractAssetIdsFromMarkdown(md) {
    const ids = /* @__PURE__ */ new Set();
    if (typeof md !== "string" || !md.includes(WN_ASSET_SCHEME)) return ids;
    const re = /!\[[^\]]*\]\((wn-asset:\/\/([a-zA-Z0-9_-]+\.[a-zA-Z0-9]{2,5}))\)/gi;
    let m;
    while ((m = re.exec(md)) !== null) {
      ids.add(m[2]);
    }
    return ids;
  }
  function collectReferencedAssetIds(notesList) {
    const ids = /* @__PURE__ */ new Set();
    if (!Array.isArray(notesList)) return ids;
    for (const note of notesList) {
      if (!note || typeof note.content !== "string") continue;
      for (const id of extractAssetIdsFromMarkdown(note.content)) {
        ids.add(id);
      }
    }
    return ids;
  }
  function extractDataImagesFromMarkdown(md) {
    const results = [];
    if (typeof md !== "string" || !md.includes("data:image/")) return results;
    const re = /!\[([^\]]*)\]\((data:image\/[^)\s]+)\)/g;
    let m;
    while ((m = re.exec(md)) !== null) {
      results.push({
        fullMatch: m[0],
        alt: m[1] || "image",
        dataUrl: m[2]
      });
    }
    return results;
  }
  function replaceAssetUrisForObsidian(md, options = {}) {
    if (typeof md !== "string" || !md.includes(WN_ASSET_SCHEME)) return String(md ?? "");
    const style = options.style === "markdown" ? "markdown" : "wikilink";
    const attachDir = String(options.attachDir || "attachments").replace(/^\/+|\/+$/g, "");
    const re = /!\[([^\]]*)\]\((wn-asset:\/\/([a-zA-Z0-9_-]+\.[a-zA-Z0-9]{2,5}))\)/gi;
    return md.replace(re, (_, rawAlt, _uri, id) => {
      const relPath = attachDir ? `${attachDir}/${id}` : id;
      const altStr = String(rawAlt || "");
      const wm = altStr.match(/^(.*)\|(\d+)$/);
      const widthSuffix = wm ? `|${wm[2]}` : "";
      if (style === "markdown") {
        const cleanAlt = wm ? wm[1] || "image" : altStr || "image";
        return `![${cleanAlt}](${relPath})`;
      }
      return `![[${relPath}${widthSuffix}]]`;
    });
  }
  function rewriteAssetUrisForCopy(md, options = {}) {
    return replaceAssetUrisForObsidian(md, { style: "wikilink", attachDir: "attachments", ...options });
  }
  function safeDecodeUriPath(raw) {
    const clean = String(raw || "").trim().replace(/\\/g, "/").replace(/^\.\//, "");
    try {
      return decodeURIComponent(clean);
    } catch (_) {
      return clean;
    }
  }
  function isRemoteOrInternalSrc(src) {
    return /^(?:https?:|data:|blob:|wn-asset:|mailto:)/i.test(String(src || "").trim());
  }
  function splitMarkdownCodeSegments(md) {
    const lines = String(md ?? "").replace(/\r\n?/g, "\n").split("\n");
    const segments = [];
    let fenceChar = "";
    let fenceLen = 0;
    let buf = [];
    const flush = (isCode) => {
      if (!buf.length) return;
      segments.push({ isCode, text: buf.join("\n") });
      buf = [];
    };
    for (const line of lines) {
      if (fenceChar) {
        buf.push(line);
        const closeM = line.match(/^ {0,3}(`+|~+)[ \t]*$/);
        if (closeM && closeM[1][0] === fenceChar && closeM[1].length >= fenceLen) {
          flush(true);
          fenceChar = "";
          fenceLen = 0;
        }
        continue;
      }
      const openM = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
      if (openM && (openM[1][0] === "~" || !openM[2].includes("`"))) {
        flush(false);
        fenceChar = openM[1][0];
        fenceLen = openM[1].length;
        buf.push(line);
      } else {
        buf.push(line);
      }
    }
    flush(!!fenceChar);
    return segments;
  }
  function transformProseSkippingInlineCode(chunk, fn) {
    const holders = [];
    const shielded = chunk.replace(/(?<!`)(`+)(?!`)([^\n]*?)(?<!`)\1(?!`)/g, (m) => {
      holders.push(m);
      return `IMG_CODE_${holders.length - 1}`;
    });
    return fn(shielded).replace(/\uE000IMG_CODE_(\d+)\uE001/g, (_, idx) => holders[Number(idx)] || "");
  }
  var OBSIDIAN_IMG_RE = /!\[\[([^\]|]+)(?:\|([^\]\n]*))?\]\]|!\[([^\]]*)\]\(([^)\s]+)\)/g;
  var IMAGE_EXT_RE = /\.(?:webp|png|jpe?g|gif|avif|bmp|svg)$/i;
  function extractObsidianImageRefs(md) {
    const refs = [];
    if (typeof md !== "string" || !md.includes("!")) return refs;
    for (const seg of splitMarkdownCodeSegments(md)) {
      if (seg.isCode) continue;
      transformProseSkippingInlineCode(seg.text, (prose) => {
        OBSIDIAN_IMG_RE.lastIndex = 0;
        let m;
        while ((m = OBSIDIAN_IMG_RE.exec(prose)) !== null) {
          if (m[1] !== void 0) {
            const relPath = safeDecodeUriPath(m[1]);
            if (!relPath || isRemoteOrInternalSrc(relPath) || !IMAGE_EXT_RE.test(relPath)) continue;
            const tail = String(m[2] || "").trim();
            const width = /^\d+$/.test(tail) ? tail : "";
            const fileName = relPath.split("/").pop();
            refs.push({ fullMatch: m[0], relPath, fileName, alt: width ? "" : tail, width, style: "wikilink" });
          } else {
            const rawTarget = String(m[4] || "").trim();
            if (!rawTarget || isRemoteOrInternalSrc(rawTarget)) continue;
            const relPath = safeDecodeUriPath(rawTarget);
            if (!IMAGE_EXT_RE.test(relPath)) continue;
            const rawAlt = String(m[3] || "");
            const wm = rawAlt.match(/^(.*)\|(\d+)$/);
            const fileName = relPath.split("/").pop();
            refs.push({
              fullMatch: m[0],
              relPath,
              fileName,
              alt: wm ? wm[1] : rawAlt,
              width: wm ? wm[2] : "",
              style: "markdown"
            });
          }
        }
        return prose;
      });
    }
    return refs;
  }
  function replaceObsidianImagesWithAssets(md, resolvedMap) {
    if (typeof md !== "string" || !md.includes("!")) return String(md ?? "");
    const lookup = (key) => {
      if (!resolvedMap) return "";
      if (resolvedMap instanceof Map) return resolvedMap.get(key) || "";
      return resolvedMap[key] || "";
    };
    return splitMarkdownCodeSegments(md).map((seg) => {
      if (seg.isCode) return seg.text;
      return transformProseSkippingInlineCode(
        seg.text,
        (prose) => prose.replace(OBSIDIAN_IMG_RE, (full, wikiPath, wikiTail, mdAlt, mdTarget) => {
          const relPath = safeDecodeUriPath(wikiPath !== void 0 ? wikiPath : mdTarget);
          if (!relPath || isRemoteOrInternalSrc(relPath) || !IMAGE_EXT_RE.test(relPath)) return full;
          const fileName = relPath.split("/").pop();
          const rawUri = lookup(relPath) || lookup(fileName);
          if (!rawUri || !isAssetUri(rawUri)) return full;
          if (wikiPath !== void 0) {
            const tail = String(wikiTail || "").trim();
            const width = /^\d+$/.test(tail) ? tail : "";
            const alt2 = width ? "image" : tail || "image";
            return `![${width ? `${alt2}|${width}` : alt2}](${rawUri})`;
          }
          const alt = String(mdAlt || "image");
          return `![${alt}](${rawUri})`;
        })
      );
    }).join("\n");
  }

  // src/shared/zip-store.mjs
  var zip_store_exports = {};
  __export(zip_store_exports, {
    crc32: () => crc32,
    createZipBytes: () => createZipBytes,
    parseZipBytes: () => parseZipBytes
  });
  var CRC32_TABLE = (() => {
    const tbl = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) {
        c = c & 1 ? 3988292384 ^ c >>> 1 : c >>> 1;
      }
      tbl[i] = c >>> 0;
    }
    return tbl;
  })();
  function crc32(bytes) {
    let c = 4294967295;
    for (let i = 0; i < bytes.length; i++) {
      c = CRC32_TABLE[(c ^ bytes[i]) & 255] ^ c >>> 8;
    }
    return (c ^ 4294967295) >>> 0;
  }
  var _textEncoder = null;
  var _textDecoder = null;
  function getEncoder() {
    if (!_textEncoder) _textEncoder = new TextEncoder();
    return _textEncoder;
  }
  function getDecoder() {
    if (!_textDecoder) _textDecoder = new TextDecoder("utf-8");
    return _textDecoder;
  }
  function toUint8Array(data) {
    if (data instanceof Uint8Array) return data;
    if (data instanceof ArrayBuffer) return new Uint8Array(data);
    if (typeof data === "string") return getEncoder().encode(data);
    return new Uint8Array(0);
  }
  function createZipBytes(entries) {
    const prepared = [];
    let offset = 0;
    let centralSize = 0;
    for (const entry of entries || []) {
      const cleanName = String(entry?.name || "").replace(/\\/g, "/").replace(/^\/+/, "");
      if (!cleanName) continue;
      const nameBytes = getEncoder().encode(cleanName);
      const dataBytes = toUint8Array(entry.data);
      const crc = crc32(dataBytes);
      const localHeaderLen = 30 + nameBytes.length;
      const centralHeaderLen = 46 + nameBytes.length;
      prepared.push({ nameBytes, dataBytes, crc, offset });
      offset += localHeaderLen + dataBytes.length;
      centralSize += centralHeaderLen;
    }
    const centralOffset = offset;
    const totalSize = centralOffset + centralSize + 22;
    const out = new Uint8Array(totalSize);
    const view = new DataView(out.buffer);
    let pos = 0;
    for (const item of prepared) {
      view.setUint32(pos, 67324752, true);
      view.setUint16(pos + 4, 20, true);
      view.setUint16(pos + 6, 2048, true);
      view.setUint16(pos + 8, 0, true);
      view.setUint16(pos + 10, 0, true);
      view.setUint16(pos + 12, 21537, true);
      view.setUint32(pos + 14, item.crc, true);
      view.setUint32(pos + 18, item.dataBytes.length, true);
      view.setUint32(pos + 22, item.dataBytes.length, true);
      view.setUint16(pos + 26, item.nameBytes.length, true);
      view.setUint16(pos + 28, 0, true);
      out.set(item.nameBytes, pos + 30);
      pos += 30 + item.nameBytes.length;
      out.set(item.dataBytes, pos);
      pos += item.dataBytes.length;
    }
    for (const item of prepared) {
      view.setUint32(pos, 33639248, true);
      view.setUint16(pos + 4, 20, true);
      view.setUint16(pos + 6, 20, true);
      view.setUint16(pos + 8, 2048, true);
      view.setUint16(pos + 10, 0, true);
      view.setUint16(pos + 12, 0, true);
      view.setUint16(pos + 14, 21537, true);
      view.setUint32(pos + 16, item.crc, true);
      view.setUint32(pos + 20, item.dataBytes.length, true);
      view.setUint32(pos + 24, item.dataBytes.length, true);
      view.setUint16(pos + 28, item.nameBytes.length, true);
      view.setUint16(pos + 30, 0, true);
      view.setUint16(pos + 32, 0, true);
      view.setUint16(pos + 34, 0, true);
      view.setUint16(pos + 36, 0, true);
      view.setUint32(pos + 38, 0, true);
      view.setUint32(pos + 42, item.offset, true);
      out.set(item.nameBytes, pos + 46);
      pos += 46 + item.nameBytes.length;
    }
    view.setUint32(pos, 101010256, true);
    view.setUint16(pos + 4, 0, true);
    view.setUint16(pos + 6, 0, true);
    view.setUint16(pos + 8, prepared.length, true);
    view.setUint16(pos + 10, prepared.length, true);
    view.setUint32(pos + 12, centralSize, true);
    view.setUint32(pos + 16, centralOffset, true);
    view.setUint16(pos + 20, 0, true);
    return out;
  }
  function parseZipBytes(input) {
    const bytes = toUint8Array(input);
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const files = /* @__PURE__ */ new Map();
    if (bytes.length < 22) throw new Error("Invalid ZIP: file too short");
    let eocdPos = -1;
    const minPos = Math.max(0, bytes.length - 65557);
    for (let i = bytes.length - 22; i >= minPos; i--) {
      if (view.getUint32(i, true) === 101010256) {
        eocdPos = i;
        break;
      }
    }
    if (eocdPos < 0) throw new Error("Invalid ZIP: EOCD not found");
    const entryCount = view.getUint16(eocdPos + 10, true);
    const centralOffset = view.getUint32(eocdPos + 16, true);
    let pos = centralOffset;
    for (let i = 0; i < entryCount; i++) {
      if (pos + 46 > bytes.length || view.getUint32(pos, true) !== 33639248) {
        throw new Error("Invalid ZIP: corrupt central directory");
      }
      const method = view.getUint16(pos + 10, true);
      const compSize = view.getUint32(pos + 20, true);
      const nameLen = view.getUint16(pos + 28, true);
      const extraLen = view.getUint16(pos + 30, true);
      const commentLen = view.getUint16(pos + 32, true);
      const localOffset = view.getUint32(pos + 42, true);
      const name = getDecoder().decode(bytes.subarray(pos + 46, pos + 46 + nameLen));
      pos += 46 + nameLen + extraLen + commentLen;
      if (name.endsWith("/")) continue;
      if (method !== 0) {
        throw new Error(`Unsupported ZIP compression method (${method}) for ${name}`);
      }
      if (localOffset + 30 > bytes.length || view.getUint32(localOffset, true) !== 67324752) {
        throw new Error(`Invalid ZIP: corrupt local header for ${name}`);
      }
      const localNameLen = view.getUint16(localOffset + 26, true);
      const localExtraLen = view.getUint16(localOffset + 28, true);
      const dataStart = localOffset + 30 + localNameLen + localExtraLen;
      if (dataStart + compSize > bytes.length) {
        throw new Error(`Invalid ZIP: truncated entry ${name}`);
      }
      files.set(name, bytes.slice(dataStart, dataStart + compSize));
    }
    return files;
  }

  // src/shared/obsidian-sync.mjs
  var obsidian_sync_exports = {};
  __export(obsidian_sync_exports, {
    CONFLICT_FILE_RE: () => CONFLICT_FILE_RE,
    MANAGED_FRONTMATTER_KEYS: () => MANAGED_FRONTMATTER_KEYS,
    allocateUniqueFileBaseName: () => allocateUniqueFileBaseName,
    buildConflictFileName: () => buildConflictFileName,
    buildNoteMarkdownDocument: () => buildNoteMarkdownDocument,
    escapeYamlDoubleQuoted: () => escapeYamlDoubleQuoted,
    hashCanonicalText: () => hashCanonicalText,
    normalizeComparableDiskDoc: () => normalizeComparableDiskDoc,
    normalizeComparableNote: () => normalizeComparableNote,
    parseObsidianMarkdownDocument: () => parseObsidianMarkdownDocument,
    planObsidianSync: () => planObsidianSync,
    sanitizeFileName: () => sanitizeFileName
  });
  var WINDOWS_RESERVED_NAME_RE = /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;
  var CONFLICT_FILE_RE = /\.conflict-\d{8}-\d{6}(?:-\d+)?\.md$/i;
  var MANAGED_FRONTMATTER_KEYS = /* @__PURE__ */ new Set([
    "guuga_id",
    "guuga_scope",
    "title",
    "source",
    "tags",
    "created"
  ]);
  function sanitizeFileName(name, maxLen = 60) {
    const safeMax = Math.max(1, Number(maxLen) || 60);
    let cleaned = String(name || "Untitled").replace(/[\x00-\x1f\x7f]/g, "").replace(/[\\/:*?"<>|]/g, "_").replace(/\s+/g, " ").trim().replace(/[. ]+$/g, "").slice(0, safeMax).replace(/[. ]+$/g, "").trim();
    if (!cleaned) cleaned = "Untitled";
    if (WINDOWS_RESERVED_NAME_RE.test(cleaned)) {
      cleaned = `_${cleaned}`.slice(0, safeMax);
    }
    return cleaned || "Untitled";
  }
  function allocateUniqueFileBaseName(rawTitle, usedLowerNames, maxLen = 60) {
    const safeMax = Math.max(1, Number(maxLen) || 60);
    const used = usedLowerNames instanceof Set ? usedLowerNames : /* @__PURE__ */ new Set();
    const base = sanitizeFileName(rawTitle, safeMax);
    if (!used.has(base.toLowerCase())) {
      used.add(base.toLowerCase());
      return base;
    }
    let idx = 2;
    while (true) {
      const suffix = ` (${idx})`;
      const prefixMax = Math.max(1, safeMax - suffix.length);
      const candidate = `${sanitizeFileName(base, prefixMax)}${suffix}`;
      const lower = candidate.toLowerCase();
      if (!used.has(lower)) {
        used.add(lower);
        return candidate;
      }
      idx++;
    }
  }
  function escapeYamlDoubleQuoted(value) {
    return String(value ?? "").replace(/\r\n|\r|\n/g, " ").replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  }
  function unescapeYamlScalar(raw) {
    const s = String(raw ?? "").trim();
    if (s.length >= 2 && s.startsWith('"') && s.endsWith('"')) {
      return s.slice(1, -1).replace(/\\(["\\])/g, "$1");
    }
    if (s.length >= 2 && s.startsWith("'") && s.endsWith("'")) {
      return s.slice(1, -1).replace(/''/g, "'");
    }
    return s;
  }
  function buildConflictFileName(fileBaseName, ts = Date.now()) {
    const d = new Date(Number.isFinite(Number(ts)) ? Number(ts) : Date.now());
    const pad = (n) => String(n).padStart(2, "0");
    const stamp = `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}-${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}`;
    const cleanBase = sanitizeFileName(String(fileBaseName || "Untitled").replace(/\.md$/i, ""), 60);
    const suffix = `.conflict-${stamp}`;
    const prefixMax = Math.max(1, 80 - suffix.length);
    const prefix = sanitizeFileName(cleanBase, prefixMax);
    return `${prefix}${suffix}.md`;
  }
  function utf8Bytes(str) {
    const out = [];
    for (let i = 0; i < str.length; i++) {
      let code = str.charCodeAt(i);
      if (code >= 55296 && code <= 56319 && i + 1 < str.length) {
        const next = str.charCodeAt(i + 1);
        if (next >= 56320 && next <= 57343) {
          code = 65536 + (code - 55296 << 10) + (next - 56320);
          i++;
        }
      }
      if (code < 128) out.push(code);
      else if (code < 2048) out.push(192 | code >> 6, 128 | code & 63);
      else if (code < 65536) out.push(224 | code >> 12, 128 | code >> 6 & 63, 128 | code & 63);
      else out.push(240 | code >> 18, 128 | code >> 12 & 63, 128 | code >> 6 & 63, 128 | code & 63);
    }
    return out;
  }
  var SHA256_K = [
    1116352408,
    1899447441,
    3049323471,
    3921009573,
    961987163,
    1508970993,
    2453635748,
    2870763221,
    3624381080,
    310598401,
    607225278,
    1426881987,
    1925078388,
    2162078206,
    2614888103,
    3248222580,
    3835390401,
    4022224774,
    264347078,
    604807628,
    770255983,
    1249150122,
    1555081692,
    1996064986,
    2554220882,
    2821834349,
    2952996808,
    3210313671,
    3336571891,
    3584528711,
    113926993,
    338241895,
    666307205,
    773529912,
    1294757372,
    1396182291,
    1695183700,
    1986661051,
    2177026350,
    2456956037,
    2730485921,
    2820302411,
    3259730800,
    3345764771,
    3516065817,
    3600352804,
    4094571909,
    275423344,
    430227734,
    506948616,
    659060556,
    883997877,
    958139571,
    1322822218,
    1537002063,
    1747873779,
    1955562222,
    2024104815,
    2227730452,
    2361852424,
    2428436474,
    2756734187,
    3204031479,
    3329325298
  ];
  function rotr(x, n) {
    return x >>> n | x << 32 - n;
  }
  function hashCanonicalText(text) {
    const normalized = String(text ?? "").replace(/\r\n?/g, "\n");
    const bytes = utf8Bytes(normalized);
    const bitLen = bytes.length * 8;
    bytes.push(128);
    while (bytes.length % 64 !== 56) bytes.push(0);
    const hi = Math.floor(bitLen / 4294967296);
    const lo = bitLen >>> 0;
    bytes.push(hi >>> 24 & 255, hi >>> 16 & 255, hi >>> 8 & 255, hi & 255);
    bytes.push(lo >>> 24 & 255, lo >>> 16 & 255, lo >>> 8 & 255, lo & 255);
    let h0 = 1779033703, h1 = 3144134277, h2 = 1013904242, h3 = 2773480762;
    let h4 = 1359893119, h5 = 2600822924, h6 = 528734635, h7 = 1541459225;
    const w = new Array(64);
    for (let i = 0; i < bytes.length; i += 64) {
      for (let j = 0; j < 16; j++) {
        w[j] = bytes[i + j * 4] << 24 | bytes[i + j * 4 + 1] << 16 | bytes[i + j * 4 + 2] << 8 | bytes[i + j * 4 + 3];
      }
      for (let j = 16; j < 64; j++) {
        const s0 = rotr(w[j - 15], 7) ^ rotr(w[j - 15], 18) ^ w[j - 15] >>> 3;
        const s1 = rotr(w[j - 2], 17) ^ rotr(w[j - 2], 19) ^ w[j - 2] >>> 10;
        w[j] = w[j - 16] + s0 + w[j - 7] + s1 | 0;
      }
      let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
      for (let j = 0; j < 64; j++) {
        const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        const ch = e & f ^ ~e & g;
        const t1 = h + S1 + ch + SHA256_K[j] + w[j] | 0;
        const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        const maj = a & b ^ a & c ^ b & c;
        const t2 = S0 + maj | 0;
        h = g;
        g = f;
        f = e;
        e = d + t1 | 0;
        d = c;
        c = b;
        b = a;
        a = t1 + t2 | 0;
      }
      h0 = h0 + a | 0;
      h1 = h1 + b | 0;
      h2 = h2 + c | 0;
      h3 = h3 + d | 0;
      h4 = h4 + e | 0;
      h5 = h5 + f | 0;
      h6 = h6 + g | 0;
      h7 = h7 + h | 0;
    }
    const hex = [h0, h1, h2, h3, h4, h5, h6, h7].map((n) => (n >>> 0).toString(16).padStart(8, "0")).join("");
    return `sha256:${hex}`;
  }
  function parseInlineYamlArray(raw) {
    const inner = String(raw || "").trim().slice(1, -1).trim();
    if (!inner) return [];
    const items = [];
    let cur = "";
    let quote = "";
    for (let i = 0; i < inner.length; i++) {
      const ch = inner[i];
      if (quote) {
        if (ch === "\\" && quote === '"' && i + 1 < inner.length) {
          cur += ch + inner[++i];
        } else if (ch === quote) {
          cur += ch;
          quote = "";
        } else {
          cur += ch;
        }
      } else if (ch === '"' || ch === "'") {
        quote = ch;
        cur += ch;
      } else if (ch === ",") {
        const val = unescapeYamlScalar(cur);
        if (val) items.push(val);
        cur = "";
      } else {
        cur += ch;
      }
    }
    const last = unescapeYamlScalar(cur);
    if (last) items.push(last);
    return items;
  }
  function filterExtraFrontmatterLines(lines) {
    if (!Array.isArray(lines) || !lines.length) return [];
    const out = [];
    let skipBlock = false;
    for (const rawLine of lines) {
      const line = String(rawLine ?? "").replace(/\r\n?/g, "");
      const keyM = line.match(/^([A-Za-z0-9_-]+)\s*:/);
      if (keyM) {
        skipBlock = MANAGED_FRONTMATTER_KEYS.has(keyM[1].toLowerCase());
        if (!skipBlock) out.push(line);
      } else if (!skipBlock && line.length > 0) {
        out.push(line);
      }
    }
    return out;
  }
  function parseObsidianMarkdownDocument(rawText) {
    const norm = String(rawText ?? "").replace(/\r\n?/g, "\n");
    const empty = {
      hasFrontmatter: false,
      guugaId: "",
      guugaScope: "",
      title: "",
      source: "",
      tags: [],
      created: "",
      extraFrontmatterLines: [],
      body: norm.replace(/\n+$/, "")
    };
    if (!norm.startsWith("---\n")) return empty;
    const endIdx = norm.indexOf("\n---", 4);
    if (endIdx === -1) return empty;
    const afterClose = endIdx + 4;
    if (afterClose < norm.length && norm[afterClose] !== "\n") return empty;
    const fmLines = norm.slice(4, endIdx).split("\n");
    const body = (norm.slice(afterClose + (norm[afterClose] === "\n" ? 1 : 0)) || "").replace(/^\n/, "").replace(/\n+$/, "");
    const parsed = { ...empty, hasFrontmatter: true, body, tags: [], extraFrontmatterLines: [] };
    let activeKey = "";
    let inExtraBlock = false;
    for (const line of fmLines) {
      const topM = line.match(/^([A-Za-z0-9_-]+)\s*:\s*(.*)$/);
      if (topM) {
        const key = topM[1];
        const lowerKey = key.toLowerCase();
        const val = topM[2];
        activeKey = lowerKey;
        if (MANAGED_FRONTMATTER_KEYS.has(lowerKey)) {
          inExtraBlock = false;
          if (lowerKey === "guuga_id") parsed.guugaId = unescapeYamlScalar(val);
          else if (lowerKey === "guuga_scope") parsed.guugaScope = unescapeYamlScalar(val);
          else if (lowerKey === "title") parsed.title = unescapeYamlScalar(val);
          else if (lowerKey === "source") parsed.source = unescapeYamlScalar(val);
          else if (lowerKey === "created") parsed.created = unescapeYamlScalar(val);
          else if (lowerKey === "tags") {
            const trimmed = val.trim();
            if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
              parsed.tags = parseInlineYamlArray(trimmed);
            } else if (trimmed) {
              parsed.tags = [unescapeYamlScalar(trimmed)].filter(Boolean);
            }
          }
        } else {
          inExtraBlock = true;
          parsed.extraFrontmatterLines.push(line);
        }
        continue;
      }
      if (activeKey === "tags") {
        const itemM = line.match(/^\s*-\s+(.*)$/);
        if (itemM) {
          const tag = unescapeYamlScalar(itemM[1]);
          if (tag) parsed.tags.push(tag);
          continue;
        }
      }
      if (inExtraBlock && (line.startsWith(" ") || line.startsWith("	") || line.trim().startsWith("-"))) {
        parsed.extraFrontmatterLines.push(line);
      }
    }
    return parsed;
  }
  function buildNoteMarkdownDocument(note, bodyMdOverride, options = {}) {
    const safeNote = note && typeof note === "object" ? note : {};
    const bodyMd = bodyMdOverride !== void 0 ? String(bodyMdOverride).replace(/\r\n?/g, "\n").replace(/\n+$/, "") : normalizeMarkdownMathForObsidian(safeNote.content || "").replace(/\n+$/, "");
    const isGlobal = safeNote.scope === "global" || safeNote.url === "global://";
    const guugaScope = isGlobal ? "global" : "page";
    const tagsYaml = Array.isArray(safeNote.tags) && safeNote.tags.length ? `[${safeNote.tags.map((t2) => `"${escapeYamlDoubleQuoted(t2)}"`).join(", ")}]` : "[]";
    const rawId = safeNote.id;
    const parsedTs = rawId !== void 0 && rawId !== null && rawId !== "" ? Number(rawId) : NaN;
    const parsedDate = Number.isFinite(parsedTs) ? new Date(parsedTs) : null;
    const created = parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate.toISOString().slice(0, 10) : (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    const extraLines = filterExtraFrontmatterLines(options.extraFrontmatterLines);
    return [
      "---",
      `guuga_id: "${escapeYamlDoubleQuoted(rawId ?? "")}"`,
      `guuga_scope: "${guugaScope}"`,
      `title: "${escapeYamlDoubleQuoted(safeNote.title || "Untitled")}"`,
      `source: "${escapeYamlDoubleQuoted(safeNote.url || "")}"`,
      `tags: ${tagsYaml}`,
      `created: ${created}`,
      ...extraLines,
      "---",
      "",
      bodyMd,
      ""
    ].join("\n");
  }
  function normalizeTagsList(tags) {
    if (!Array.isArray(tags)) return [];
    return tags.map((t2) => String(t2 ?? "").trim()).filter(Boolean);
  }
  function normalizeComparableNote(note, bodyMdOverride) {
    const safeNote = note && typeof note === "object" ? note : {};
    const isGlobal = safeNote.scope === "global" || safeNote.url === "global://";
    const scope = isGlobal ? "global" : "page";
    const title = String(safeNote.title || "Untitled").replace(/\r\n?/g, " ").trim();
    const source = String(safeNote.url || "").trim();
    const tags = normalizeTagsList(safeNote.tags);
    const body = (bodyMdOverride !== void 0 ? String(bodyMdOverride).replace(/\r\n?/g, "\n") : normalizeMarkdownMathForObsidian(safeNote.content || "")).replace(/\n+$/, "");
    const hash = hashCanonicalText(JSON.stringify({ title, source, tags, body }));
    return { scope, title, source, tags, body, hash };
  }
  function normalizeComparableDiskDoc(parsedDoc) {
    const doc = parsedDoc && typeof parsedDoc === "object" ? parsedDoc : {};
    const title = String(doc.title || "Untitled").replace(/\r\n?/g, " ").trim();
    const source = String(doc.source || "").trim();
    const tags = normalizeTagsList(doc.tags);
    const body = String(doc.body || "").replace(/\r\n?/g, "\n").replace(/\n+$/, "");
    const hash = hashCanonicalText(JSON.stringify({ title, source, tags, body }));
    return { title, source, tags, body, extraFrontmatterLines: doc.extraFrontmatterLines || [], hash };
  }
  function toMetaLookup(syncMetaMap) {
    if (syncMetaMap instanceof Map) return syncMetaMap;
    const map = /* @__PURE__ */ new Map();
    if (Array.isArray(syncMetaMap)) {
      for (const rec of syncMetaMap) {
        if (rec && rec.noteId !== void 0) map.set(String(rec.noteId), rec);
      }
    } else if (syncMetaMap && typeof syncMetaMap === "object") {
      for (const [k, v] of Object.entries(syncMetaMap)) {
        if (v) map.set(String(k), v);
      }
    }
    return map;
  }
  function planObsidianSync({
    notes = [],
    diskFiles = [],
    syncMetaMap = /* @__PURE__ */ new Map(),
    noteBodies = /* @__PURE__ */ new Map(),
    autoClaimLegacy = true
  } = {}) {
    const metaById = toMetaLookup(syncMetaMap);
    const bodyById = noteBodies instanceof Map ? noteBodies : new Map(Object.entries(noteBodies || {}));
    const managedDisk = [];
    const diskByGuugaId = /* @__PURE__ */ new Map();
    const diskByNameLower = /* @__PURE__ */ new Map();
    for (const raw of diskFiles) {
      if (!raw || !raw.fileName || CONFLICT_FILE_RE.test(raw.fileName)) continue;
      const parsed = raw.parsed || parseObsidianMarkdownDocument(raw.rawText || "");
      const rawHash = raw.rawHash || hashCanonicalText(raw.rawText || "");
      const entry = {
        fileName: raw.fileName,
        rawText: raw.rawText || "",
        rawHash,
        parsed,
        mtime: raw.mtime ?? 0,
        size: raw.size ?? (raw.rawText ? raw.rawText.length : 0)
      };
      managedDisk.push(entry);
      diskByNameLower.set(entry.fileName.toLowerCase(), entry);
      if (parsed.guugaId && !diskByGuugaId.has(parsed.guugaId)) {
        diskByGuugaId.set(parsed.guugaId, entry);
      }
    }
    const usedDiskNames = new Set(managedDisk.map((d) => d.fileName.toLowerCase()));
    const allocatedBaseNames = new Set(managedDisk.map((d) => d.fileName.replace(/\.md$/i, "").toLowerCase()));
    const claimedDiskFiles = /* @__PURE__ */ new Set();
    const actions = [];
    for (const note of notes) {
      const noteId = String(note.id);
      const meta = metaById.get(noteId) || null;
      const overrideBody = bodyById.has(noteId) ? bodyById.get(noteId) : void 0;
      const pluginComp = normalizeComparableNote(note, overrideBody);
      let disk = null;
      let claimLegacy = false;
      const byId = diskByGuugaId.get(noteId);
      if (byId && !claimedDiskFiles.has(byId.fileName)) {
        disk = byId;
      } else if (meta?.fileName) {
        const byMetaName = diskByNameLower.get(meta.fileName.toLowerCase());
        if (byMetaName && !claimedDiskFiles.has(byMetaName.fileName) && (!byMetaName.parsed.guugaId || byMetaName.parsed.guugaId === noteId)) {
          disk = byMetaName;
        }
      }
      if (!disk && !meta && autoClaimLegacy) {
        const expectedLower = `${sanitizeFileName(note.title || "Untitled").toLowerCase()}.md`;
        const candidates = managedDisk.filter((d) => {
          if (claimedDiskFiles.has(d.fileName) || d.parsed.guugaId) return false;
          if (d.fileName.toLowerCase() === expectedLower) return true;
          if (pluginComp.source && d.parsed.source === pluginComp.source && d.parsed.title === pluginComp.title) return true;
          return false;
        });
        if (candidates.length === 1) {
          disk = candidates[0];
          claimLegacy = true;
        }
      }
      if (!disk) {
        if (!meta) {
          const baseName = allocateUniqueFileBaseName(note.title || "Untitled", allocatedBaseNames);
          const fileName = `${baseName}.md`;
          usedDiskNames.add(fileName.toLowerCase());
          actions.push({ type: "push", noteId, note, fileName, pluginComp, meta: null, disk: null, extraFrontmatterLines: [] });
        } else if (meta.status === "ignored-missing") {
          actions.push({ type: "skip", noteId, note, fileName: meta.fileName, pluginComp, meta, disk: null });
        } else {
          actions.push({ type: "disk-missing", noteId, note, fileName: meta.fileName, pluginComp, meta, disk: null });
        }
        continue;
      }
      claimedDiskFiles.add(disk.fileName);
      const diskComp = normalizeComparableDiskDoc(disk.parsed);
      const renamed = !!(meta?.fileName && meta.fileName !== disk.fileName);
      const extraFrontmatterLines = disk.parsed.extraFrontmatterLines || [];
      if (!meta) {
        if (pluginComp.hash === diskComp.hash) {
          actions.push({
            type: claimLegacy || !disk.parsed.guugaId ? "claim-legacy" : "rebase",
            noteId,
            note,
            fileName: disk.fileName,
            pluginComp,
            diskComp,
            meta: null,
            disk,
            extraFrontmatterLines,
            renamed
          });
        } else {
          actions.push({
            type: "conflict",
            noteId,
            note,
            fileName: disk.fileName,
            pluginComp,
            diskComp,
            meta: null,
            disk,
            extraFrontmatterLines,
            renamed
          });
        }
        continue;
      }
      const pluginChanged = pluginComp.hash !== meta.basePluginHash;
      const diskChanged = disk.rawHash !== meta.baseDiskHash;
      if (!pluginChanged && !diskChanged) {
        actions.push({ type: "skip", noteId, note, fileName: disk.fileName, pluginComp, diskComp, meta, disk, extraFrontmatterLines, renamed });
      } else if (pluginChanged && !diskChanged) {
        actions.push({ type: "push", noteId, note, fileName: disk.fileName, pluginComp, diskComp, meta, disk, extraFrontmatterLines, renamed });
      } else if (!pluginChanged && diskChanged) {
        if (diskComp.hash === pluginComp.hash) {
          actions.push({ type: "rebase", noteId, note, fileName: disk.fileName, pluginComp, diskComp, meta, disk, extraFrontmatterLines, renamed });
        } else {
          actions.push({ type: "pull", noteId, note, fileName: disk.fileName, pluginComp, diskComp, meta, disk, extraFrontmatterLines, renamed });
        }
      } else if (pluginComp.hash === diskComp.hash) {
        actions.push({ type: "rebase", noteId, note, fileName: disk.fileName, pluginComp, diskComp, meta, disk, extraFrontmatterLines, renamed });
      } else {
        actions.push({ type: "conflict", noteId, note, fileName: disk.fileName, pluginComp, diskComp, meta, disk, extraFrontmatterLines, renamed });
      }
    }
    const unmatchedDiskFiles = managedDisk.filter((d) => !claimedDiskFiles.has(d.fileName));
    return { actions, unmatchedDiskFiles };
  }

  // src/shared/i18n.mjs
  var i18n_exports = {};
  __export(i18n_exports, {
    DICTS: () => DICTS,
    SUPPORTED_LOCALES: () => SUPPORTED_LOCALES,
    getContextMenuSpecs: () => getContextMenuSpecs,
    getDictionaryKeys: () => getDictionaryKeys,
    normalizeLanguagePref: () => normalizeLanguagePref,
    resolveLocale: () => resolveLocale,
    t: () => t
  });

  // src/shared/i18n-dict-shell.mjs
  var SHELL_MESSAGES = {
    "zh-CN": {
      "menu.addNote": "Guuga: 新建便签",
      "menu.clipToNote": "Guuga: 摘录到当前笔记",
      "menu.addHighlight": "Guuga: 高亮选中文本",
      "menu.videoScreenshot": "Guuga: 视频截图到当前笔记",
      "menu.videoReselect": "Guuga: 重选当前页视频源",
      "popup.title": "Guuga",
      "popup.addNote": "新建便签",
      "popup.toggleHide": "隐藏页面笔记与标注",
      "popup.toggleShow": "显示页面笔记与标注",
      "popup.toggleAria": "显示或隐藏页面笔记与标注",
      "popup.settings": "设置与笔记管理",
      "popup.restrictedReason": "浏览器系统页或受限页面不支持页内便签",
      "dash.title": "Guuga 设置与笔记",
      "dash.brand": "Guuga",
      "dash.searchPlaceholder": "搜索笔记标题、正文或网址",
      "dash.searchAria": "搜索笔记",
      "dash.searchClearAria": "清空搜索",
      "dash.exportTitle": "导出备份（ZIP / JSON）",
      "dash.exportAria": "导出备份",
      "dash.importTitle": "导入备份（ZIP / JSON）",
      "dash.importAria": "导入备份",
      "dash.langSwitchTitle": "切换界面语言",
      "dash.langSwitchAria": "切换界面语言",
      "dash.langShortZh": "中",
      "dash.langShortEn": "EN",
      "dash.navAria": "设置导航",
      "dash.navAllNotes": "全部笔记",
      "dash.navObsidian": "Obsidian 笔记库",
      "dash.navUrlRules": "URL 排除规则",
      "dash.navSettings": "快捷键与设置",
      "dash.allNotesTitle": "全部笔记",
      "dash.countAllOne": "共 {count} 篇",
      "dash.countAll": "共 {count} 篇",
      "dash.countFiltered": "{filtered} / {total} 篇",
      "dash.emptySearchTitle": "没找到匹配的笔记",
      "dash.emptySearchDesc": "换个关键词，或者清空当前搜索条件。",
      "dash.emptySearchClear": "清空搜索",
      "dash.emptyTitle": "还没有笔记",
      "dash.emptyDesc": "在任意网页点击扩展图标，或按 Alt+Shift+Q 在鼠标处快速新建临时便签。",
      "dash.codePlaceholder": "[代码]",
      "dash.imagePlaceholder": "[图片]",
      "dash.emptyNote": "空白笔记",
      "dash.globalBadge": "全局",
      "dash.globalNoteTitle": "全局笔记",
      "dash.untitled": "未命名笔记",
      "dash.openUrlTitle": "打开原网页",
      "dash.exportMdTitle": "导出 .md",
      "dash.deleteTitle": "删除",
      "dash.deleteAria": "删除笔记",
      "dash.copiedMd": "已复制 Markdown",
      "dash.copyFail": "复制失败",
      "dash.exportedZipOne": "已导出 ZIP（含 {count} 张附件图）",
      "dash.exportedZip": "已导出 ZIP（含 {count} 张附件图）",
      "dash.exportFail": "导出失败",
      "dash.savedNote": "已保存笔记",
      "dash.modalTitlePlaceholder": "笔记标题",
      "dash.modalTitleAria": "笔记标题",
      "dash.modalCloseTitle": "关闭",
      "dash.modalCloseAria": "关闭笔记查看弹窗",
      "dash.modalOpenUrlWithHref": "打开原网页：{url}",
      "dash.modalScopeGlobal": "全局笔记 · 跨网页同步",
      "dash.modalScopePage": "网页笔记",
      "dash.modalTextareaPlaceholder": "输入 Markdown / LaTeX 笔记内容...",
      "dash.modalCopyMdTitle": "复制 Markdown",
      "dash.modalCopyMdAria": "复制 Markdown",
      "dash.modalExportMdAria": "导出 .md",
      "dash.modalEdit": "编辑",
      "dash.modalSave": "保存",
      "dash.modalCancel": "取消",
      "dash.obsidianTitle": "Obsidian 文件夹存储",
      "dash.obDirTitle": "本地笔记库目录",
      "dash.obFolderNone": "尚未选择文件夹",
      "dash.obFolderBound": "已绑定：{name}",
      "dash.obDirDesc": "双向同步 <code>.md</code> 与 <code>attachments/</code> 图片，不写入任何脚本；在 Obsidian 删除或移走文件不会误删插件笔记。",
      "dash.obPickDir": "选择文件夹",
      "dash.obReauthBtn": "重新授权",
      "dash.obSyncNow": "立即双向同步",
      "dash.obAutoSyncTitle": "实时自动同步",
      "dash.obAutoSyncDesc": "开启后自动与 Obsidian 双向同步，绝不静默覆盖外部修改；冲突自动保留副本，重启浏览器后需重新确认目录权限。",
      "dash.obAutoSyncAria": "实时自动同步",
      "dash.obScopeTitle": "自动同步范围",
      "dash.obScopeDesc": "默认仅同步全局笔记；单页笔记也可随时点击「立即双向同步」。",
      "dash.obScopeAria": "自动同步范围",
      "dash.obScopeGlobal": "仅全局笔记",
      "dash.obScopeAll": "全部笔记",
      "dash.obLogHint": "建议在 Obsidian 仓库内新建 <code>WebNotes/</code> 子目录再选中。",
      "dash.obLogPickFirst": "请先选择文件夹。",
      "dash.obLogNoPerm": "未获得文件夹写入权限，请重新点击授权。",
      "dash.obLogNeedReauth": "浏览器重启后需重新授权目录读写权限，请点击「重新授权」。",
      "dash.obLogPickFail": "选择文件夹失败：{msg}",
      "dash.obLogExportFail": "导出失败：{msg}",
      "dash.obLogExportStaleHandle": "导出失败：目标文件夹或文件状态已变化（可能被 Obsidian/网盘占用，或目录句柄已过期）。请点击「选择文件夹」重新绑定后再试。（{msg}）",
      "dash.obLogAutoSynced": "[{time}] 已增量同步：推送 {pushed}，跳过 {skipped}，冲突 {conflicts}。",
      "dash.obLogExported": "[{time}] 双向同步完成：推送 {pushed}，拉回 {pulled}，跳过 {skipped}，冲突 {conflicts}，缺失 {missing}。",
      "dash.obLogDeferredEditing": "（{count} 篇正在编辑，已延后拉回）",
      "dash.obLogExternalImgWarn": "（{count} 处目录外图片未导入，已保留原链接）",
      "dash.obIssuesTitle": "待处理同步项",
      "dash.obIssueConflictBadge": "冲突",
      "dash.obIssueMissingBadge": "文件已移走或删除",
      "dash.obIssueConflictDetail": "原文件：{file}（已另存副本 {conflict}）",
      "dash.obIssueMissingDetail": "原文件：{file}（不会自动删除插件笔记）",
      "dash.obActionUsePlugin": "使用插件版本",
      "dash.obActionUseDisk": "使用 Obsidian 版本",
      "dash.obActionKeepBoth": "保留双方并忽略",
      "dash.obActionReexport": "重新导出",
      "dash.obActionDeleteNote": "从 Guuga 删除",
      "dash.obActionIgnore": "忽略",
      "dash.rulesTitle": "URL 排除规则",
      "dash.rulesBlockTitle": "屏蔽网页域名或路径",
      "dash.rulesBlockDesc": "匹配这些关键词的页面会自动隐藏工具条和便签。",
      "dash.rulesPlaceholder": "如 google.com 或 /search",
      "dash.rulesAria": "新增排除规则",
      "dash.rulesAdd": "添加",
      "dash.rulesEmpty": "暂无排除规则",
      "dash.rulesRemoveTitle": "移除规则",
      "dash.rulesRemoveAria": "移除规则",
      "dash.settingsGeneralTitle": "常规与悬浮球",
      "dash.langTitle": "界面语言",
      "dash.langDesc": "控制菜单、管理中心、编辑器提示与引导的显示语言。",
      "dash.langAria": "界面语言",
      "dash.langAuto": "跟随浏览器",
      "dash.langZhCN": "简体中文",
      "dash.langEn": "English",
      "dash.showFabTitle": "显示全局悬浮球",
      "dash.showFabDesc": "关闭后在所有网页隐藏悬浮球。",
      "dash.showFabAria": "显示全局悬浮球",
      "dash.resetFabTitle": "重置悬浮球位置",
      "dash.resetFabDesc": "恢复悬浮球到默认停靠位置并设为显示。",
      "dash.resetFabBtn": "恢复默认位置",
      "dash.resetFabDone": "已重置",
      "dash.replayTourTitle": "重播首次互动引导",
      "dash.replayTourDesc": "在已打开的网页中重新体验 10 步聚光灯引导。",
      "dash.replayTourBtn": "开始引导",
      "dash.tourLaunched": "已在网页中启动互动引导",
      "dash.tourQueued": "已开启引导：打开任意网页后点击 Guuga 图标即可开始",
      "dash.shortcutsTitle": "快捷键",
      "dash.chromeCmdTitle": "浏览器全局快捷键",
      "dash.chromeCmdLoading": "正在读取快捷键绑定…",
      "dash.chromeCmdDesc": "智能摘录、鼠标处新建无上栏便签、视频截帧均在浏览器扩展快捷键页统一修改或清空；若设置与其他命令/扩展重复，浏览器通常会静默覆盖原绑定或使冲突项留空，返回本页会自动刷新状态。",
      "dash.chromeCmdUnboundWarn": "部分快捷键当前未绑定（可能与其他扩展冲突被跳过，或在浏览器快捷键页被覆盖清空），请点右侧重新设置。",
      "dash.chromeCmdDuplicateWarn": "检测到重复快捷键：{keys}，请前往浏览器快捷键页分别设置。",
      "dash.chromeCmdOpenBtn": "去修改快捷键",
      "dash.chromeCmdEmpty": "已注册命令，点击右侧去修改。",
      "dash.chromeCmdFallback": "请在 {url} 中修改快捷键。",
      "dash.cmdUnbound": "未绑定",
      "dash.cmdNewFocusNote": "鼠标处新建无上栏便签",
      "dash.cmdClipToNote": "智能摘录（选区 / 公式 / 剪贴板）",
      "dash.cmdVideoScreenshot": "视频学习快捷键截图",
      "dash.backupExportedZipOne": "已导出 ZIP 备份（含 {count} 张图片）",
      "dash.backupExportedZip": "已导出 ZIP 备份（含 {count} 张图片）",
      "dash.backupExportedJson": "已导出 JSON 备份",
      "dash.backupExportFail": "导出备份失败",
      "dash.backupImported": "导入成功",
      "dash.backupImportFail": "导入失败：文件格式无效",
      "export.zipMissingDataJson": "ZIP 中缺少 data.json",
      "export.zipParserUnavailable": "ZIP 解析器不可用",
      "render.commentTooltip": "注释",
      "render.emptyNote": "空白笔记"
    },
    en: {
      "menu.addNote": "Guuga: New Note",
      "menu.clipToNote": "Guuga: Clip to Active Note",
      "menu.addHighlight": "Guuga: Highlight Selection",
      "menu.videoScreenshot": "Guuga: Video Screenshot to Note",
      "menu.videoReselect": "Guuga: Reselect Video Source",
      "popup.title": "Guuga",
      "popup.addNote": "New note",
      "popup.toggleHide": "Hide page notes & annotations",
      "popup.toggleShow": "Show page notes & annotations",
      "popup.toggleAria": "Show or hide page notes & annotations",
      "popup.settings": "Settings & notes",
      "popup.restrictedReason": "In-page notes are not supported on browser system or restricted pages",
      "dash.title": "Guuga Settings & Notes",
      "dash.brand": "Guuga",
      "dash.searchPlaceholder": "Search note titles, content, or URLs",
      "dash.searchAria": "Search notes",
      "dash.searchClearAria": "Clear search",
      "dash.exportTitle": "Export backup (ZIP / JSON)",
      "dash.exportAria": "Export backup",
      "dash.importTitle": "Import backup (ZIP / JSON)",
      "dash.importAria": "Import backup",
      "dash.langSwitchTitle": "Switch display language",
      "dash.langSwitchAria": "Switch display language",
      "dash.langShortZh": "中",
      "dash.langShortEn": "EN",
      "dash.navAria": "Settings navigation",
      "dash.navAllNotes": "All Notes",
      "dash.navObsidian": "Obsidian Vault",
      "dash.navUrlRules": "URL Exclusion Rules",
      "dash.navSettings": "Shortcuts & Settings",
      "dash.allNotesTitle": "All Notes",
      "dash.countAllOne": "{count} note",
      "dash.countAll": "{count} notes",
      "dash.countFiltered": "{filtered} / {total} notes",
      "dash.emptySearchTitle": "No matching notes found",
      "dash.emptySearchDesc": "Try a different keyword or clear the current search.",
      "dash.emptySearchClear": "Clear search",
      "dash.emptyTitle": "No notes yet",
      "dash.emptyDesc": "Click the extension icon on any webpage, or press Alt+Shift+Q to create a quick note at the cursor.",
      "dash.codePlaceholder": "[Code]",
      "dash.imagePlaceholder": "[Image]",
      "dash.emptyNote": "Empty note",
      "dash.globalBadge": "Global",
      "dash.globalNoteTitle": "Global Note",
      "dash.untitled": "Untitled",
      "dash.openUrlTitle": "Open original page",
      "dash.exportMdTitle": "Export .md",
      "dash.deleteTitle": "Delete",
      "dash.deleteAria": "Delete note",
      "dash.copiedMd": "Markdown copied",
      "dash.copyFail": "Copy failed",
      "dash.exportedZipOne": "Exported ZIP ({count} attachment)",
      "dash.exportedZip": "Exported ZIP ({count} attachments)",
      "dash.exportFail": "Export failed",
      "dash.savedNote": "Note saved",
      "dash.modalTitlePlaceholder": "Note title",
      "dash.modalTitleAria": "Note title",
      "dash.modalCloseTitle": "Close",
      "dash.modalCloseAria": "Close note modal",
      "dash.modalOpenUrlWithHref": "Open original page: {url}",
      "dash.modalScopeGlobal": "Global note · synced across tabs",
      "dash.modalScopePage": "Page note",
      "dash.modalTextareaPlaceholder": "Write Markdown / LaTeX notes...",
      "dash.modalCopyMdTitle": "Copy Markdown",
      "dash.modalCopyMdAria": "Copy Markdown",
      "dash.modalExportMdAria": "Export .md",
      "dash.modalEdit": "Edit",
      "dash.modalSave": "Save",
      "dash.modalCancel": "Cancel",
      "dash.obsidianTitle": "Obsidian Folder Sync",
      "dash.obDirTitle": "Local Vault Folder",
      "dash.obFolderNone": "No folder selected",
      "dash.obFolderBound": "Linked: {name}",
      "dash.obDirDesc": "Two-way syncs <code>.md</code> notes and <code>attachments/</code> images without scripts. Moving or deleting files in Obsidian never deletes plugin notes.",
      "dash.obPickDir": "Choose Folder",
      "dash.obReauthBtn": "Re-authorize",
      "dash.obSyncNow": "Sync Now",
      "dash.obAutoSyncTitle": "Live Auto-Sync",
      "dash.obAutoSyncDesc": "Automatically syncs both ways with Obsidian without silently overwriting external edits. Conflicts keep a copy, and folder access re-prompts after browser restart.",
      "dash.obAutoSyncAria": "Live auto-sync",
      "dash.obScopeTitle": "Auto-Sync Scope",
      "dash.obScopeDesc": 'Syncs global notes by default; click "Sync Now" anytime to sync everything.',
      "dash.obScopeAria": "Auto-sync scope",
      "dash.obScopeGlobal": "Global notes only",
      "dash.obScopeAll": "All notes",
      "dash.obLogHint": "Tip: create a <code>WebNotes/</code> subfolder inside your Obsidian vault before selecting it.",
      "dash.obLogPickFirst": "Please select a folder first.",
      "dash.obLogNoPerm": "Write permission was not granted. Click again to authorize.",
      "dash.obLogNeedReauth": 'Folder permission needs re-authorization after browser restart. Click "Re-authorize".',
      "dash.obLogPickFail": "Failed to select folder: {msg}",
      "dash.obLogExportFail": "Export failed: {msg}",
      "dash.obLogExportStaleHandle": 'Export failed: folder or file state changed on disk (it may be locked by Obsidian/cloud sync, or the folder handle is stale). Click "Choose Folder" to re-link and try again. ({msg})',
      "dash.obLogAutoSynced": "[{time}] Incremental sync: pushed {pushed}, skipped {skipped}, conflicts {conflicts}.",
      "dash.obLogExported": "[{time}] Sync complete: pushed {pushed}, pulled {pulled}, skipped {skipped}, conflicts {conflicts}, missing {missing}.",
      "dash.obLogDeferredEditing": " ({count} deferred while editing)",
      "dash.obLogExternalImgWarn": " ({count} external image link(s) kept as-is)",
      "dash.obIssuesTitle": "Pending Sync Issues",
      "dash.obIssueConflictBadge": "Conflict",
      "dash.obIssueMissingBadge": "Missing on Disk",
      "dash.obIssueConflictDetail": "Original: {file} (copy saved as {conflict})",
      "dash.obIssueMissingDetail": "File: {file} (plugin note kept safely)",
      "dash.obActionUsePlugin": "Use Guuga Version",
      "dash.obActionUseDisk": "Use Obsidian Version",
      "dash.obActionKeepBoth": "Keep Both & Dismiss",
      "dash.obActionReexport": "Re-export",
      "dash.obActionDeleteNote": "Delete in Guuga",
      "dash.obActionIgnore": "Ignore",
      "dash.rulesTitle": "URL Exclusion Rules",
      "dash.rulesBlockTitle": "Hide on Domains or Paths",
      "dash.rulesBlockDesc": "Pages matching these keywords automatically hide the toolbar and notes.",
      "dash.rulesPlaceholder": "e.g. google.com or /search",
      "dash.rulesAria": "Add exclusion rule",
      "dash.rulesAdd": "Add",
      "dash.rulesEmpty": "No exclusion rules yet",
      "dash.rulesRemoveTitle": "Remove rule",
      "dash.rulesRemoveAria": "Remove rule",
      "dash.settingsGeneralTitle": "General & Floating Orb",
      "dash.langTitle": "Display Language",
      "dash.langDesc": "Controls the language for menus, settings, editor tooltips, and the onboarding tour.",
      "dash.langAria": "Display language",
      "dash.langAuto": "Follow Browser",
      "dash.langZhCN": "简体中文",
      "dash.langEn": "English",
      "dash.showFabTitle": "Show Global Floating Orb",
      "dash.showFabDesc": "Turn off to hide the floating orb on all webpages.",
      "dash.showFabAria": "Show global floating orb",
      "dash.resetFabTitle": "Reset Orb Position",
      "dash.resetFabDesc": "Move the floating orb back to its default position and make it visible.",
      "dash.resetFabBtn": "Reset Position",
      "dash.resetFabDone": "Reset",
      "dash.replayTourTitle": "Replay Onboarding Tour",
      "dash.replayTourDesc": "Re-experience the 10-step spotlight guide on an open webpage.",
      "dash.replayTourBtn": "Start Tour",
      "dash.tourLaunched": "Interactive tour launched in webpage",
      "dash.tourQueued": "Tour enabled: open any webpage and click the Guuga icon to begin",
      "dash.shortcutsTitle": "Shortcuts",
      "dash.chromeCmdTitle": "Browser Global Shortcuts",
      "dash.chromeCmdLoading": "Reading shortcut bindings…",
      "dash.chromeCmdDesc": "Edit or clear smart clip, quick note at cursor, and video screenshot shortcuts on the browser extensions shortcuts page. Duplicate bindings silently overwrite the previous command or leave conflicting defaults unbound; returning here refreshes status automatically.",
      "dash.chromeCmdUnboundWarn": "Some shortcuts are currently unbound (skipped due to an extension conflict or cleared on the shortcuts page). Click Edit Shortcuts to set them.",
      "dash.chromeCmdDuplicateWarn": "Duplicate shortcut detected: {keys}. Please assign distinct keys on the browser shortcuts page.",
      "dash.chromeCmdOpenBtn": "Edit Shortcuts",
      "dash.chromeCmdEmpty": "Commands registered. Click right to customize.",
      "dash.chromeCmdFallback": "Change shortcuts at {url}.",
      "dash.cmdUnbound": "Unbound",
      "dash.cmdNewFocusNote": "New focus note at cursor",
      "dash.cmdClipToNote": "Smart clip (selection / formula / clipboard)",
      "dash.cmdVideoScreenshot": "Video frame screenshot",
      "dash.backupExportedZipOne": "Exported ZIP backup ({count} image)",
      "dash.backupExportedZip": "Exported ZIP backup ({count} images)",
      "dash.backupExportedJson": "Exported JSON backup",
      "dash.backupExportFail": "Backup export failed",
      "dash.backupImported": "Import successful",
      "dash.backupImportFail": "Import failed: invalid file format",
      "export.zipMissingDataJson": "data.json is missing from ZIP archive",
      "export.zipParserUnavailable": "ZIP parser unavailable",
      "render.commentTooltip": "Comment",
      "render.emptyNote": "Empty note"
    }
  };

  // src/shared/i18n-dict-editor.mjs
  var EDITOR_MESSAGES = {
    "zh-CN": {
      "block.markerTooltip": "编辑或删除块格式标记",
      "table.oversized": "表格过大（{rows} 行 × {cols} 列，上限 {maxRows} 行 / {maxCols} 列），已取消插入",
      "table.addColRight": "在右侧新增列",
      "table.addRowBelow": "在下方新增行",
      "table.blockHandleAria": "选中或拖拽移动整张表格",
      "table.blockHandleTitle": "单击选中整表（再点打开菜单）· 拖拽上下移位",
      "table.colHandleAria": "第 {index} 列选项或拖拽排序",
      "table.rowHandleHeadAria": "表头行选项",
      "table.rowHandleAria": "第 {index} 行选项或拖拽排序",
      "ctx.tblCopyFull": "复制整张表格",
      "ctx.tblCutFull": "剪切整张表格",
      "ctx.tblCopy": "复制表格",
      "ctx.tblCut": "剪切表格",
      "ctx.tblBlockUp": "向上移动表格",
      "ctx.tblBlockDown": "向下移动表格",
      "ctx.tblSelect": "选中整张表格",
      "ctx.tblDel": "删除表格",
      "ctx.tblSortAsc": "按列升序 (A-Z)",
      "ctx.tblSortDesc": "按列降序 (Z-A)",
      "ctx.tblColLeft": "在左侧新增列",
      "ctx.tblColRight": "在右侧新增列",
      "ctx.tblColMoveLeft": "向左移动列",
      "ctx.tblColMoveRight": "向右移动列",
      "ctx.tblAlignLeft": "左对齐",
      "ctx.tblAlignCenter": "居中对齐",
      "ctx.tblAlignRight": "右对齐",
      "ctx.tblColDup": "复制列",
      "ctx.tblColDel": "删除列",
      "ctx.tblRowAbove": "在上方新增行",
      "ctx.tblRowBelow": "在下方新增行",
      "ctx.tblRowUp": "向上移动行",
      "ctx.tblRowDown": "向下移动行",
      "ctx.tblRowDup": "复制行",
      "ctx.tblRowDel": "删除行",
      "ctx.rowSub": "行",
      "ctx.colSub": "列",
      "ctx.bold": "加粗",
      "ctx.italic": "倾斜",
      "ctx.strike": "删除线",
      "ctx.highlight": "高亮",
      "ctx.code": "代码",
      "ctx.math": "数学",
      "ctx.comment": "注释",
      "ctx.clear": "清除格式",
      "ctx.ul": "无序列表",
      "ctx.ol": "有序列表",
      "ctx.todo": "任务列表",
      "ctx.h1": "1级标题",
      "ctx.h2": "2级标题",
      "ctx.h3": "3级标题",
      "ctx.h4": "4级标题",
      "ctx.h5": "5级标题",
      "ctx.h6": "6级标题",
      "ctx.body": "正文",
      "ctx.quote": "引用",
      "ctx.footnote": "脚注",
      "ctx.table": "表格",
      "ctx.callout": "标注",
      "ctx.hr": "分隔线",
      "ctx.codeblk": "代码块",
      "ctx.mathblk": "数学块",
      "ctx.pasteImg": "粘贴图片",
      "ctx.pasteClip": "粘贴剪贴板内容",
      "ctx.linkInternal": "新增链接",
      "ctx.linkExternal": "新增外部链接",
      "ctx.subFormat": "文本格式",
      "ctx.subParagraph": "段落设置",
      "ctx.subInsert": "插入",
      "ctx.cut": "剪切",
      "ctx.copy": "复制",
      "ctx.paste": "粘贴",
      "ctx.pastePlain": "以纯文本形式粘贴",
      "ctx.selectAll": "全选",
      "ctx.promptLinkUrl": "输入外部链接 URL：",
      "ctx.promptLinkUrlDefault": "https://",
      "ctx.invalidLinkScheme": "仅支持 http:// 或 https:// 链接",
      "ctx.promptLinkText": "输入链接显示文本：",
      "ctx.promptLinkTextDefault": "链接",
      "ctx.currentPageLink": "当前页链接",
      "ctx.noClipboardImage": "剪贴板中没有图片",
      "ctx.pasteImageHint": "请直接按 Ctrl+V / Cmd+V 粘贴图片",
      "editor.cutTable": "已剪切表格",
      "editor.copyTable": "已复制表格",
      "editor.copyTableMd": "已复制表格 (Markdown)",
      "editor.copyTableFail": "复制表格失败",
      "editor.copyImg": "已复制图片",
      "editor.copyImgLink": "已复制图片链接",
      "editor.copyImgFail": "复制图片失败",
      "editor.cutImg": "已剪切图片",
      "editor.imgProcessFail": "图片处理失败",
      "editor.clipboardEmpty": "剪贴板为空",
      "editor.findSelectedCount": "选中 {selected}/{total}",
      "editor.findReplaceSelected": "替换选中({count})",
      "editor.findReplaceOne": "替换",
      "editor.findSelectAllToast": "已全部选中 {count} 处匹配",
      "editor.findReplacedCount": "已替换 {count} 处",
      "editor.findReplacedAllCount": "已全部替换 {count} 处",
      "code.langPlaceholder": "code",
      "code.copy": "复制代码",
      "code.copied": "已复制代码",
      "code.copyFail": "复制代码失败",
      "image.copy": "复制图片",
      "image.reset": "还原默认宽度",
      "image.delete": "删除整张图片",
      "image.resize": "左右拖动调节图片尺寸",
      "image.alt": "image",
      "token.commentTooltip": "注释",
      "token.delimTooltip": "编辑或删除格式标记",
      "parser.codePreview": "[代码]",
      "parser.imagePreview": "[图片]",
      "parser.globalNoteTitle": "全局笔记",
      "parser.untitledNote": "未命名便签",
      "color.default": "默认",
      "color.yellow": "淡黄",
      "color.green": "淡绿",
      "color.blue": "淡蓝",
      "color.pink": "淡粉",
      "color.purple": "淡紫",
      "color.orange": "淡橙",
      "color.gray": "淡灰",
      "video.srcShadow": "Shadow DOM 视频",
      "video.srcPage": "页面视频",
      "video.srcIframe": "嵌入式播放器 (iframe)",
      "video.pickerBar": "检测到 <strong>{count} 个视频源</strong> · 点击画框或按数字键 1-{max} 锁定目标（后续切集免重选）",
      "video.pickerCancel": "取消 (Esc)",
      "video.statePaused": "已暂停",
      "video.statePlaying": "播放中",
      "video.frameBadge": "#{num} · {dims} · {label} · {state} {time}",
      "video.frameCta": "点击锁定 · 按 {num}",
      "video.toastNoSource": "当前网页未检测到可见视频源",
      "video.toastCaptureFail": "视频帧截取失败，请确保视频已加载画面",
      "video.toast.captured": "已截取视频 [{ts}] 并插入「{title}」",
      "video.toast.capturedPaused": "已截取视频 [{ts}]（已自动暂停） 并插入「{title}」",
      "video.toastJumped": "已跳转至 {ts}",
      "screenshot.crop": "区域截图",
      "screenshot.target": "元素截图",
      "screenshot.screen": "全屏截图",
      "screenshot.video": "视频帧截图（自动暂停并附时间戳到便签）",
      "screenshot.videoPick": "画框选择视频源",
      "screenshot.clipboard": "复制到剪贴板",
      "screenshot.download": "保存为图片",
      "screenshot.cancel": "取消",
      "screenshot.hintCrop": "拖动鼠标选择截图区域",
      "screenshot.hintTarget": "点击选择页面元素",
      "screenshot.hintScreen": "点击截取当前屏幕",
      "screenshot.copiedToast": "已复制到剪贴板！",
      "highlight.tooltip": "Guuga 高亮 – 使用橡皮擦工具移除"
    },
    en: {
      "block.markerTooltip": "Edit or delete block format marker",
      "table.oversized": "Table too large ({rows} rows × {cols} cols; limit {maxRows} / {maxCols}). Insert cancelled.",
      "table.addColRight": "Add column right",
      "table.addRowBelow": "Add row below",
      "table.blockHandleAria": "Select or drag to move entire table",
      "table.blockHandleTitle": "Click to select table (click again for menu) · Drag to reorder",
      "table.colHandleAria": "Column {index} options or drag to reorder",
      "table.rowHandleHeadAria": "Header row options",
      "table.rowHandleAria": "Row {index} options or drag to reorder",
      "ctx.tblCopyFull": "Copy entire table",
      "ctx.tblCutFull": "Cut entire table",
      "ctx.tblCopy": "Copy table",
      "ctx.tblCut": "Cut table",
      "ctx.tblBlockUp": "Move table up",
      "ctx.tblBlockDown": "Move table down",
      "ctx.tblSelect": "Select entire table",
      "ctx.tblDel": "Delete table",
      "ctx.tblSortAsc": "Sort ascending (A-Z)",
      "ctx.tblSortDesc": "Sort descending (Z-A)",
      "ctx.tblColLeft": "Insert column left",
      "ctx.tblColRight": "Insert column right",
      "ctx.tblColMoveLeft": "Move column left",
      "ctx.tblColMoveRight": "Move column right",
      "ctx.tblAlignLeft": "Align left",
      "ctx.tblAlignCenter": "Align center",
      "ctx.tblAlignRight": "Align right",
      "ctx.tblColDup": "Duplicate column",
      "ctx.tblColDel": "Delete column",
      "ctx.tblRowAbove": "Insert row above",
      "ctx.tblRowBelow": "Insert row below",
      "ctx.tblRowUp": "Move row up",
      "ctx.tblRowDown": "Move row down",
      "ctx.tblRowDup": "Duplicate row",
      "ctx.tblRowDel": "Delete row",
      "ctx.rowSub": "Row",
      "ctx.colSub": "Column",
      "ctx.bold": "Bold",
      "ctx.italic": "Italic",
      "ctx.strike": "Strikethrough",
      "ctx.highlight": "Highlight",
      "ctx.code": "Code",
      "ctx.math": "Math",
      "ctx.comment": "Comment",
      "ctx.clear": "Clear formatting",
      "ctx.ul": "Bullet list",
      "ctx.ol": "Numbered list",
      "ctx.todo": "Task list",
      "ctx.h1": "Heading 1",
      "ctx.h2": "Heading 2",
      "ctx.h3": "Heading 3",
      "ctx.h4": "Heading 4",
      "ctx.h5": "Heading 5",
      "ctx.h6": "Heading 6",
      "ctx.body": "Paragraph",
      "ctx.quote": "Quote",
      "ctx.footnote": "Footnote",
      "ctx.table": "Table",
      "ctx.callout": "Callout",
      "ctx.hr": "Divider",
      "ctx.codeblk": "Code block",
      "ctx.mathblk": "Math block",
      "ctx.pasteImg": "Paste image",
      "ctx.pasteClip": "Paste clipboard content",
      "ctx.linkInternal": "Add page link",
      "ctx.linkExternal": "Add external link",
      "ctx.subFormat": "Format",
      "ctx.subParagraph": "Paragraph",
      "ctx.subInsert": "Insert",
      "ctx.cut": "Cut",
      "ctx.copy": "Copy",
      "ctx.paste": "Paste",
      "ctx.pastePlain": "Paste as plain text",
      "ctx.selectAll": "Select all",
      "ctx.promptLinkUrl": "Enter external link URL:",
      "ctx.promptLinkUrlDefault": "https://",
      "ctx.invalidLinkScheme": "Only http:// and https:// links are supported",
      "ctx.promptLinkText": "Enter link display text:",
      "ctx.promptLinkTextDefault": "Link",
      "ctx.currentPageLink": "Current page link",
      "ctx.noClipboardImage": "No image found in clipboard",
      "ctx.pasteImageHint": "Press Ctrl+V / Cmd+V directly to paste an image",
      "editor.cutTable": "Table cut",
      "editor.copyTable": "Table copied",
      "editor.copyTableMd": "Table copied (Markdown)",
      "editor.copyTableFail": "Failed to copy table",
      "editor.copyImg": "Image copied",
      "editor.copyImgLink": "Image link copied",
      "editor.copyImgFail": "Failed to copy image",
      "editor.cutImg": "Image cut",
      "editor.imgProcessFail": "Failed to process image",
      "editor.clipboardEmpty": "Clipboard is empty",
      "editor.findSelectedCount": "{selected}/{total} selected",
      "editor.findReplaceSelected": "Replace ({count})",
      "editor.findReplaceOne": "Replace",
      "editor.findSelectAllToast": "Selected all {count} matches",
      "editor.findReplacedCount": "Replaced {count}",
      "editor.findReplacedAllCount": "Replaced all {count}",
      "code.langPlaceholder": "code",
      "code.copy": "Copy code",
      "code.copied": "Code copied",
      "code.copyFail": "Failed to copy code",
      "image.copy": "Copy image",
      "image.reset": "Reset width",
      "image.delete": "Delete image",
      "image.resize": "Drag horizontally to resize image",
      "image.alt": "image",
      "token.commentTooltip": "Comment",
      "token.delimTooltip": "Edit or delete format marker",
      "parser.codePreview": "[Code]",
      "parser.imagePreview": "[Image]",
      "parser.globalNoteTitle": "Global Note",
      "parser.untitledNote": "Untitled Note",
      "color.default": "Default",
      "color.yellow": "Soft Yellow",
      "color.green": "Soft Green",
      "color.blue": "Soft Blue",
      "color.pink": "Soft Pink",
      "color.purple": "Soft Purple",
      "color.orange": "Soft Orange",
      "color.gray": "Soft Gray",
      "video.srcShadow": "Shadow DOM video",
      "video.srcPage": "Page video",
      "video.srcIframe": "Embedded player (iframe)",
      "video.pickerBar": "Detected <strong>{count} video sources</strong> · Click a frame or press 1-{max} to lock target",
      "video.pickerCancel": "Cancel (Esc)",
      "video.statePaused": "Paused",
      "video.statePlaying": "Playing",
      "video.frameBadge": "#{num} · {dims} · {label} · {state} {time}",
      "video.frameCta": "Click to lock · Press {num}",
      "video.toastNoSource": "No visible video source detected on this page",
      "video.toastCaptureFail": "Failed to capture video frame. Make sure the video has loaded.",
      "video.toast.captured": 'Captured frame [{ts}] into "{title}"',
      "video.toast.capturedPaused": 'Captured frame [{ts}] (auto-paused) into "{title}"',
      "video.toastJumped": "Jumped to {ts}",
      "screenshot.crop": "Area screenshot",
      "screenshot.target": "Element screenshot",
      "screenshot.screen": "Full screen",
      "screenshot.video": "Video frame (auto-pause with timestamp)",
      "screenshot.videoPick": "Pick video source",
      "screenshot.clipboard": "Copy to clipboard",
      "screenshot.download": "Save as image",
      "screenshot.cancel": "Cancel",
      "screenshot.hintCrop": "Drag to select screenshot area",
      "screenshot.hintTarget": "Click an element to capture",
      "screenshot.hintScreen": "Click to capture current screen",
      "screenshot.copiedToast": "Copied to clipboard!",
      "highlight.tooltip": "Guuga highlight – use the eraser tool to remove"
    }
  };

  // src/shared/i18n-dict-content.mjs
  var CONTENT_MESSAGES = {
    "zh-CN": {
      "drawbar.openTitle": "打开 Guuga",
      "drawbar.cursor": "普通鼠标",
      "drawbar.highlight": "荧光笔高亮",
      "drawbar.draw": "自由画笔",
      "drawbar.shapeMenu": "图形标注",
      "drawbar.rect": "矩形",
      "drawbar.ellipse": "圆形",
      "drawbar.line": "直线",
      "drawbar.arrow": "箭头",
      "drawbar.censorGlass": "毛玻璃遮罩",
      "drawbar.censorSolid": "纯黑遮罩",
      "drawbar.colorMenu": "画笔颜色",
      "drawbar.newNote": "新建便签（长按建全局便签）",
      "drawbar.list": "笔记列表（侧边栏）",
      "drawbar.screenshot": "网页截图",
      "drawbar.more": "更多工具",
      "drawbar.undo": "撤销",
      "drawbar.redo": "重做",
      "drawbar.eraser": "橡皮擦",
      "drawbar.clear": "清除当前页涂鸦与高亮",
      "drawbar.toggleDir": "切换横竖方向",
      "drawbar.hide": "隐藏悬浮工具条",
      "drawbar.min": "收起为悬浮球",
      "drawbar.stickerStar": "星星",
      "drawbar.stickerThumb": "点赞",
      "drawbar.stickerHeart": "爱心",
      "drawbar.stickerCheck": "勾选",
      "drawbar.stickerCross": "叉号",
      "drawbar.stickerWarn": "警告",
      "drawbar.stickerIdea": "灵感",
      "drawbar.stickerRocket": "火箭",
      "capsule.addTitle": "新建便签",
      "capsule.addAria": "新建便签",
      "capsule.eyeHideTitle": "隐藏页面笔记与标注",
      "capsule.eyeShowTitle": "显示页面笔记与标注",
      "capsule.eyeAria": "显示或隐藏页面笔记与标注",
      "capsule.settingsTitle": "设置与笔记管理",
      "capsule.settingsAria": "设置与笔记管理",
      "sidebar.searchPlaceholder": "搜索笔记…",
      "sidebar.refresh": "刷新",
      "sidebar.close": "关闭",
      "sidebar.tabAll": "全部",
      "sidebar.tabTags": "标签",
      "sidebar.tabMonth": "月份",
      "sidebar.sortTitle": "切换排序",
      "sidebar.sortDateDesc": "最新 ↓",
      "sidebar.sortDateAsc": "最早 ↑",
      "sidebar.sortAlpha": "名称 A-Z",
      "sidebar.emptySearch": "未找到匹配笔记",
      "sidebar.emptyPage": "当前页面暂无笔记",
      "sidebar.uncategorized": "未分类",
      "sidebar.allNotes": "全部笔记",
      "sidebar.emptyNote": "空白笔记",
      "sidebar.untitled": "未命名笔记",
      "sidebar.rename": "重命名",
      "sidebar.delete": "删除",
      "note.globalTitle": "全局笔记",
      "note.untitled": "未命名便签",
      "note.defaultTitle": "Guuga",
      "note.pin": "固定到页面位置",
      "note.unpin": "取消固定",
      "note.titlePlaceholder": "双击重命名…",
      "note.titleHint": "拖动移动，双击重命名",
      "note.tags": "标签",
      "note.palette": "背景色与透明度",
      "note.opacity": "透明度",
      "note.compact": "收起为悬浮球",
      "note.focus": "专注模式",
      "note.delete": "删除",
      "note.dragStrip": "拖动便签",
      "note.focusExit": "退出专注模式",
      "note.findPlaceholder": "查找内容...",
      "note.findAria": "查找文本",
      "note.findPrev": "上一个 (Shift+Enter)",
      "note.findNext": "下一个 (Enter)",
      "note.findToggleReplace": "展开/收起替换",
      "note.findClose": "关闭 (Esc)",
      "note.replacePlaceholder": "替换为...",
      "note.replaceAria": "替换文本",
      "note.replaceOneTitle": "替换当前/选中项",
      "note.replaceOne": "替换",
      "note.replaceAllTitle": "全部替换",
      "note.replaceAll": "全部",
      "note.tagsPlaceholder": "#tag + Enter",
      "note.globalPinnedToast": "全局便签始终跟随屏幕视口",
      "note.paletteSwitched": "已切换为「{color}」",
      "note.paperColorDefault": "纸色",
      "formula.clipBtn": "摘录公式",
      "formula.copyBtn": "复制 TeX",
      "formula.clippedToast": "已摘录公式到「{title}」",
      "formula.copiedToast": "已复制公式",
      "clip.sampleInline": "Guuga 摘录示例：支持 **Markdown** 与公式 $E = mc^2$",
      "clip.noSelection": "未检测到选中内容或剪贴板内容：请划选网页内容/公式，或先复制内容后再按快捷键摘录",
      "clip.clipped": "已摘录到「{title}」",
      "clip.clippedFromClipboard": "已从剪贴板摘录到「{title}」",
      "clip.sampleAi": "### AI 摘录示例\n- 自动排版公式：$a^2 + b^2 = c^2$",
      "clip.clipboardEmpty": "剪贴板为空，请先复制内容后再试（或在便签内直接按 Ctrl+V）",
      "common.confirmClearDrawings": "确定要清除当前页面的所有涂鸦与高亮吗？"
    },
    en: {
      "drawbar.openTitle": "Open Guuga",
      "drawbar.cursor": "Select cursor",
      "drawbar.highlight": "Highlighter",
      "drawbar.draw": "Freehand pen",
      "drawbar.shapeMenu": "Shapes",
      "drawbar.rect": "Rectangle",
      "drawbar.ellipse": "Ellipse",
      "drawbar.line": "Line",
      "drawbar.arrow": "Arrow",
      "drawbar.censorGlass": "Blur mask",
      "drawbar.censorSolid": "Solid mask",
      "drawbar.colorMenu": "Pen color",
      "drawbar.newNote": "New note (hold for global note)",
      "drawbar.list": "Notes list (sidebar)",
      "drawbar.screenshot": "Screenshot",
      "drawbar.more": "More tools",
      "drawbar.undo": "Undo",
      "drawbar.redo": "Redo",
      "drawbar.eraser": "Eraser",
      "drawbar.clear": "Clear drawings & highlights on this page",
      "drawbar.toggleDir": "Toggle horizontal/vertical",
      "drawbar.hide": "Hide floating toolbar",
      "drawbar.min": "Collapse to orb",
      "drawbar.stickerStar": "Star",
      "drawbar.stickerThumb": "Thumbs up",
      "drawbar.stickerHeart": "Heart",
      "drawbar.stickerCheck": "Check",
      "drawbar.stickerCross": "Cross",
      "drawbar.stickerWarn": "Warning",
      "drawbar.stickerIdea": "Idea",
      "drawbar.stickerRocket": "Rocket",
      "capsule.addTitle": "New note",
      "capsule.addAria": "New note",
      "capsule.eyeHideTitle": "Hide page notes & annotations",
      "capsule.eyeShowTitle": "Show page notes & annotations",
      "capsule.eyeAria": "Show or hide page notes & annotations",
      "capsule.settingsTitle": "Settings & notes",
      "capsule.settingsAria": "Settings & notes",
      "sidebar.searchPlaceholder": "Search notes…",
      "sidebar.refresh": "Refresh",
      "sidebar.close": "Close",
      "sidebar.tabAll": "All",
      "sidebar.tabTags": "Tags",
      "sidebar.tabMonth": "Month",
      "sidebar.sortTitle": "Change sort order",
      "sidebar.sortDateDesc": "Newest ↓",
      "sidebar.sortDateAsc": "Oldest ↑",
      "sidebar.sortAlpha": "Name A-Z",
      "sidebar.emptySearch": "No matching notes",
      "sidebar.emptyPage": "No notes on this page yet",
      "sidebar.uncategorized": "Uncategorized",
      "sidebar.allNotes": "All Notes",
      "sidebar.emptyNote": "Empty note",
      "sidebar.untitled": "Untitled Note",
      "sidebar.rename": "Rename",
      "sidebar.delete": "Delete",
      "note.globalTitle": "Global Note",
      "note.untitled": "Untitled Note",
      "note.defaultTitle": "Guuga",
      "note.pin": "Pin to page position",
      "note.unpin": "Unpin",
      "note.titlePlaceholder": "Double-click to rename…",
      "note.titleHint": "Drag to move, double-click to rename",
      "note.tags": "Tags",
      "note.palette": "Color & opacity",
      "note.opacity": "Opacity",
      "note.compact": "Collapse to orb",
      "note.focus": "Focus mode",
      "note.delete": "Delete",
      "note.dragStrip": "Drag note",
      "note.focusExit": "Exit focus mode",
      "note.findPlaceholder": "Find...",
      "note.findAria": "Find text",
      "note.findPrev": "Previous (Shift+Enter)",
      "note.findNext": "Next (Enter)",
      "note.findToggleReplace": "Toggle replace",
      "note.findClose": "Close (Esc)",
      "note.replacePlaceholder": "Replace with...",
      "note.replaceAria": "Replace text",
      "note.replaceOneTitle": "Replace current / selected",
      "note.replaceOne": "Replace",
      "note.replaceAllTitle": "Replace all",
      "note.replaceAll": "All",
      "note.tagsPlaceholder": "#tag + Enter",
      "note.globalPinnedToast": "Global notes always stay pinned to the viewport",
      "note.paletteSwitched": 'Switched to "{color}"',
      "note.paperColorDefault": "Paper",
      "formula.clipBtn": "Clip formula",
      "formula.copyBtn": "Copy TeX",
      "formula.clippedToast": 'Clipped formula into "{title}"',
      "formula.copiedToast": "Formula copied",
      "clip.sampleInline": "Guuga clip sample: supports **Markdown** and math $E = mc^2$",
      "clip.noSelection": "No selection or clipboard content detected: select text/formulas on the page or copy content first",
      "clip.clipped": 'Clipped into "{title}"',
      "clip.clippedFromClipboard": 'Clipped from clipboard into "{title}"',
      "clip.sampleAi": "### AI Clip Sample\n- Auto-formatted math: $a^2 + b^2 = c^2$",
      "clip.clipboardEmpty": "Clipboard is empty. Copy some content first (or press Ctrl+V inside a note).",
      "common.confirmClearDrawings": "Clear all drawings and highlights on this page?"
    }
  };

  // src/shared/i18n-dict-tour.mjs
  var TOUR_MESSAGES = {
    "zh-CN": {
      "tour.langBtn": "EN",
      "tour.langBtnTitle": "切换到 English",
      "tour.skip": "跳过引导",
      "tour.skipShort": "先跳过",
      "tour.prev": "上一步",
      "tour.next": "下一步",
      "tour.continue": "继续引导",
      "tour.done": "完成引导",
      "tour.quickSettings": "配置快捷键",
      "tour.quickObsidian": "绑定 Obsidian",
      "tour.demoTitle": "Guuga 示例便签",
      "tour.demoContent": "# 欢迎使用 Guuga\n- 按住顶栏移动，双击标题重命名\n- 支持 **Markdown**、代码块与公式 $E = mc^2$\n- [ ] 把右上角调色板透明度滑到 0% 看看底页文字",
      "tour.hint.opacityZero": "✓ 已设为 0% 全透明，现可直接透视底层网页文字",
      "tour.hint.opacityValue": "✓ 当前透明度 {pct}%（拉到最左 0% 可完全透视底页文字）",
      "tour.hint.palette": "✓ {msg}（可继续拖动上方透明度滑块，或点「下一步」）",
      "tour.hint.createdPage": "✓ 已创建当前页便签，正在进入下一步…",
      "tour.hint.createdGlobal": "✓ 已创建跨页全局便签，正在进入下一步…",
      "tour.step9.unbound": "未绑定",
      "tour.step9.tried": "✓ 已体验",
      "tour.step9.focusTitle": "鼠标处新建无上栏便签",
      "tour.step9.focusDesc": "按下快捷键或点右侧按钮立即呼出无上栏临时便签",
      "tour.step9.clipTitle": "智能摘录（选区 / 公式 / 图片 / 剪贴板）",
      "tour.step9.clipDesc": "划选网页内容、悬停公式/图片（不可选公式可拖选或 Alt+Click），或复制侧边栏回答后按此键摘录",
      "tour.step9.clipSample": "可划选试摘录：Guuga 支持实时公式 $E = mc^2$",
      "tour.step9.videoTitle": "视频学习截图与回跳",
      "tour.step9.videoDesc": "播放中自动暂停截帧、支持多视频编号选源，点击便签中的时间数字即可跳回对应画面",
      "tour.step9.videoNoSourceHint": "当前页面未检测到视频，在任意视频网页按 {shortcut} 即可体验自动暂停截帧与回跳",
      "tour.step9.toastFocus": "无上栏临时便签已创建",
      "tour.step9.toastClip": "公式/内容智能摘录已写入便签",
      "tour.step9.toastVideo": "已完成视频截图体验",
      "tour.step9.toastDefault": "已体验",
      "tour.step9.toastHint": "✓ {msg}！可继续体验其他快捷键，或点「继续引导」",
      "tour.step1.phase": "起步",
      "tour.step1.title": "认识快捷胶囊",
      "tour.step1.body": "点击浏览器右上角扩展图标即可呼出它：<code>+</code> 新建便签、<code>眼睛</code> 一键显隐本页标注、<code>齿轮</code> 打开设置与笔记库。右上角可随时切换 <strong>中 / EN</strong> 语言。",
      "tour.step1.hint": "灰色半透明遮罩外已防误点，点「下一步」开始上手",
      "tour.step2.phase": "起步",
      "tour.step2.title": "轻点 + 新建当前页便签",
      "tour.step2.body": "单击高亮中的 <code>+</code>，会在当前网页创建一张只属于本网址的便签；重开同一网页时它会自动恢复原地。",
      "tour.step2.hint": "可直接点击高亮的 + 创建体验，或点「下一步」继续",
      "tour.step3.phase": "起步",
      "tour.step3.title": "长按 + 0.45 秒新建全局便签",
      "tour.step3.body": "按住 <code>+</code> 约 <strong>0.45 秒</strong>，直到蓄力环转满，即可创建「跨网页常驻」的全局便签，切换任何标签页都能看到它。",
      "tour.step3.hint": "试着长按高亮的 + 触发蓄力环，或点「下一步」",
      "tour.step4.phase": "便签",
      "tour.step4.title": "便签顶栏、查找与窗口控制",
      "tour.step4.body": '<ul class="wn-tour-list"><li><strong>拖动与改名</strong>：按住顶栏拖动；<strong>双击标题</strong>无边框重命名，支持 <code>#tag</code> 标签分类。</li><li><strong>查找与替换</strong>：在便签内按 <code>Ctrl+F</code> / <code>Ctrl+H</code> 快速定位并批量替换。</li><li><strong>图钉与窗口</strong>：图钉固定在网页文档位置（含内部滚动容器）；<code>−</code> 收起为悬浮球，展开箭头进入专注模式。</li></ul>',
      "tour.step4.hint": "可以直接试拖高亮顶栏或双击标题，看清楚后点「下一步」",
      "tour.step5.phase": "便签",
      "tour.step5.title": "背景色与 0% 透明透视底页",
      "tour.step5.body": "已为你展开调色板！可选 8 款淡色背景；把顶部<strong>「透明度」滑块拉到 0%</strong> 时会自动关闭毛玻璃模糊，直接透过便签看清底下网页文字。",
      "tour.step5.hint": "拖一拖滑块或切换纸色看效果，满意后点「下一步」",
      "tour.step6.phase": "便签",
      "tour.step6.title": "Markdown、公式、表格与代码块",
      "tour.step6.body": '<ul class="wn-tour-list"><li><strong>块级语法</strong>：行首输入 <code># </code> / <code>- </code> / <code>[ ] </code> / <code>```lang</code>，长代码块带复制按钮与独立滚动。</li><li><strong>符号 + 空格补全</strong>：输入 <code>** </code>、<code>$ </code>、<code>$$ </code>（或全角 <code>￥ </code>）防误触自动成对，格式标记可直接编辑或按 <code>Tab</code> 跳出。</li><li><strong>表格与图片</strong>：支持 Excel/WPS/AI 表格粘贴清洗与悬停拖拽排序；图片支持缩放、并排拖拽对比及多级右键菜单。</li></ul>',
      "tour.step6.hint": "可以直接点击高亮正文区输入几字试试，然后点「下一步」",
      "tour.step7.phase": "批注",
      "tour.step7.title": "悬浮球批注与侧边栏工具条",
      "tour.step7.body": "已临时展开工具条：依次为<strong>穿透光标（不阻塞划选摘录）、荧光高亮、画笔/图形/遮罩、5 色画笔、新建、侧边栏、区域/元素截图</strong>，<code>···</code> 内含撤销/<strong>重做</strong>、橡皮、清屏、横竖切换与贴纸；页面标注支持全局 <code>Ctrl+Z</code> / <code>Ctrl+Shift+Z</code> / <code>Ctrl+Y</code> 与 <code>Esc</code> 退回光标。",
      "tour.step7.hint": "用画笔或高亮时，随时按 Esc 即可一键切回正常鼠标光标",
      "tour.step8.phase": "批注",
      "tour.step8.title": "双 40px 迷你悬浮球停靠",
      "tour.step8.body": "工具条与收起后的便签统一为 <strong>40×40</strong> 圆形悬浮球，<strong>跨标签页同步位置、展开与横竖方向</strong>，自动贴合小屏边界；也可在 <code>···</code> 中隐藏或配置 URL 排除规则。",
      "tour.step8.hint": "点「下一步」动手体验三大快捷键与智能摘录",
      "tour.step9.phase": "效率",
      "tour.step9.title": "动手试试三大快捷键与摘录",
      "tour.step9.body": "",
      "tour.step9.hint": "按真实快捷键或点击右侧按钮体验任意一项即可继续（也可先跳过）",
      "tour.step10.phase": "收尾",
      "tour.step10.title": "设置、Obsidian 同步与双语备份",
      "tour.step10.body": "点击高亮中的<strong>齿轮</strong>进入设置中心：可前往浏览器快捷键页修改三大快捷键、绑定本地 <code>Obsidian</code> 文件夹进行安全双向同步、使用<strong>含图 ZIP / JSON 备份与单篇 .md 导出</strong>、配置 URL 排除规则及切换<strong>中英文界面语言</strong>。",
      "tour.step10.hint": "你可以直接去设置或绑定 Obsidian，也可点「完成引导」开始使用"
    },
    en: {
      "tour.langBtn": "中",
      "tour.langBtnTitle": "切换到简体中文",
      "tour.skip": "Skip tour",
      "tour.skipShort": "Skip for now",
      "tour.prev": "Back",
      "tour.next": "Next",
      "tour.continue": "Continue",
      "tour.done": "Finish tour",
      "tour.quickSettings": "Shortcuts",
      "tour.quickObsidian": "Link Obsidian",
      "tour.demoTitle": "Guuga Demo Note",
      "tour.demoContent": "# Welcome to Guuga\n- Drag header to move, double-click title to rename\n- Supports **Markdown**, code blocks, and math $E = mc^2$\n- [ ] Slide palette opacity to 0% to see right through",
      "tour.hint.opacityZero": "✓ Set to 0% transparent — you can now see straight through to the webpage",
      "tour.hint.opacityValue": "✓ Opacity {pct}% (slide all the way left to 0% to see through)",
      "tour.hint.palette": "✓ {msg} (keep adjusting opacity above, or click Next)",
      "tour.hint.createdPage": "✓ Page note created, moving to the next step…",
      "tour.hint.createdGlobal": "✓ Global note created, moving to the next step…",
      "tour.step9.unbound": "Unbound",
      "tour.step9.tried": "✓ Tried",
      "tour.step9.focusTitle": "New focus note at cursor",
      "tour.step9.focusDesc": "Press the shortcut or click the button to spawn a borderless note",
      "tour.step9.clipTitle": "Smart clip (selection / math / image / clipboard)",
      "tour.step9.clipDesc": "Select text, hover math/images (drag-select or Alt+Click unselectable formulas), or copy from the side panel",
      "tour.step9.clipSample": "Try selecting this: Guuga renders live math $E = mc^2$",
      "tour.step9.videoTitle": "Video screenshot & jump-back",
      "tour.step9.videoDesc": "Auto-pauses and captures a timestamped frame with multi-video source picking; click the timestamp to seek back",
      "tour.step9.videoNoSourceHint": "No video detected on this page. Press {shortcut} on any video site to try auto-pause capture & timestamp jump-back.",
      "tour.step9.toastFocus": "Borderless focus note created",
      "tour.step9.toastClip": "Smart clip inserted into note",
      "tour.step9.toastVideo": "Video screenshot step completed",
      "tour.step9.toastDefault": "Completed",
      "tour.step9.toastHint": "✓ {msg}! Try the others or click Continue.",
      "tour.step1.phase": "Start",
      "tour.step1.title": "Meet the Quick Capsule",
      "tour.step1.body": "Click the extension icon to open it: <code>+</code> creates a note, the <code>eye</code> toggles page annotations, and the <code>gear</code> opens settings & notes. You can switch <strong>中 / EN</strong> anytime in the top-right corner.",
      "tour.step1.hint": "Clicks outside the spotlight are blocked. Click Next to begin.",
      "tour.step2.phase": "Start",
      "tour.step2.title": "Tap + for a Page Note",
      "tour.step2.body": "Click the highlighted <code>+</code> to create a note scoped to this exact URL. Reopening the page restores it right where you left it.",
      "tour.step2.hint": "Try clicking the highlighted + now, or click Next to continue.",
      "tour.step3.phase": "Start",
      "tour.step3.title": "Hold + (0.45s) for a Global Note",
      "tour.step3.body": "Press and hold <code>+</code> for <strong>0.45s</strong> until the charge ring fills to create a global note that follows you across every tab.",
      "tour.step3.hint": "Try holding the highlighted +, or click Next.",
      "tour.step4.phase": "Notes",
      "tour.step4.title": "Header, Find & Window Controls",
      "tour.step4.body": '<ul class="wn-tour-list"><li><strong>Move & rename</strong>: drag the header to reposition; <strong>double-click the title</strong> to rename and add <code>#tag</code> labels.</li><li><strong>Find & replace</strong>: press <code>Ctrl+F</code> / <code>Ctrl+H</code> inside a note to locate and replace matches.</li><li><strong>Pin & modes</strong>: pin notes to page scroll positions (including nested scroll containers), click <code>−</code> to collapse into an orb, or expand for focus mode.</li></ul>',
      "tour.step4.hint": "Try dragging the header or double-clicking the title, then click Next.",
      "tour.step5.phase": "Notes",
      "tour.step5.title": "Colors & 0% See-Through Opacity",
      "tour.step5.body": "The palette is open! Pick from 8 gentle paper colors. Drag the <strong>Opacity slider to 0%</strong> to disable blur and read the webpage straight through your note.",
      "tour.step5.hint": "Drag the slider or switch colors to preview, then click Next.",
      "tour.step6.phase": "Notes",
      "tour.step6.title": "Markdown, Math, Tables & Code",
      "tour.step6.body": '<ul class="wn-tour-list"><li><strong>Blocks</strong>: type <code># </code>, <code>- </code>, <code>[ ] </code>, or <code>```lang</code> for headings, lists, todos, and scrollable code blocks with copy buttons.</li><li><strong>Symbol + space pairs</strong>: type <code>** </code>, <code>$ </code>, or <code>$$ </code> to auto-pair safely without misfires; edit markers directly or press <code>Tab</code> to exit.</li><li><strong>Tables & images</strong>: paste Excel/WPS/AI tables cleanly and drag handles to reorder; resize images, drag side-by-side, and use the cascading right-click menu.</li></ul>',
      "tour.step6.hint": "Click the highlighted editor area to type a few words, then click Next.",
      "tour.step7.phase": "Annotate",
      "tour.step7.title": "Drawbar & Annotation Tools",
      "tour.step7.body": "The toolbar is expanded: <strong>cursor (never blocks text selection), highlighter, pen/shapes/masks, 5 pen colors, new note, sidebar, and screenshot</strong>. Inside <code>···</code> you will find undo/<strong>redo</strong>, eraser, clear page, orientation toggle, and stickers. Global <code>Ctrl+Z</code> / <code>Ctrl+Shift+Z</code> / <code>Ctrl+Y</code> and <code>Esc</code> work seamlessly.",
      "tour.step7.hint": "Press Esc anytime while drawing or highlighting to return to the normal cursor.",
      "tour.step8.phase": "Annotate",
      "tour.step8.title": "Dual 40px Floating Orbs",
      "tour.step8.body": "Both the drawbar and collapsed notes shrink into <strong>40×40</strong> floating orbs that <strong>sync position, state, and orientation across tabs</strong> and clamp to small screens. Hide them anytime from <code>···</code> or URL rules.",
      "tour.step8.hint": "Click Next to try all 3 shortcuts and smart clipping.",
      "tour.step9.phase": "Speed",
      "tour.step9.title": "Try All 3 Shortcuts & Clipping",
      "tour.step9.body": "",
      "tour.step9.hint": "Press any real shortcut or click a button on the right to continue (or skip for now).",
      "tour.step10.phase": "Wrap-up",
      "tour.step10.title": "Settings, Obsidian & Bilingual Backup",
      "tour.step10.body": "Click the highlighted <strong>gear</strong> to open Settings: customize all 3 shortcuts, link a local <code>Obsidian</code> folder for safe two-way sync, export/import <strong>ZIP / JSON backups with images and single .md files</strong>, manage URL rules, and switch between <strong>English and Chinese</strong>.",
      "tour.step10.hint": "Jump straight to shortcuts or Obsidian, or click Finish tour to start using Guuga."
    }
  };

  // src/shared/i18n.mjs
  var SUPPORTED_LOCALES = Object.freeze(["zh-CN", "en"]);
  var DICTS = Object.freeze({
    "zh-CN": Object.freeze({
      ...SHELL_MESSAGES["zh-CN"],
      ...EDITOR_MESSAGES["zh-CN"],
      ...CONTENT_MESSAGES["zh-CN"],
      ...TOUR_MESSAGES["zh-CN"]
    }),
    en: Object.freeze({
      ...SHELL_MESSAGES.en,
      ...EDITOR_MESSAGES.en,
      ...CONTENT_MESSAGES.en,
      ...TOUR_MESSAGES.en
    })
  });
  function normalizeLanguagePref(pref) {
    if (pref === "zh-CN" || pref === "en" || pref === "auto") return pref;
    return "auto";
  }
  function resolveLocale(pref, browserLang) {
    const norm = normalizeLanguagePref(pref);
    if (norm === "zh-CN" || norm === "en") return norm;
    if (typeof browserLang !== "string") return "zh-CN";
    const cleaned = browserLang.trim().toLowerCase();
    if (!cleaned) return "zh-CN";
    return cleaned.startsWith("zh") ? "zh-CN" : "en";
  }
  function t(locale, key, vars) {
    const resolved = locale === "en" || locale === "zh-CN" ? locale : resolveLocale(locale, "");
    const dict = DICTS[resolved];
    const fallbackDict = DICTS["zh-CN"];
    const template = dict && Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : Object.prototype.hasOwnProperty.call(fallbackDict, key) ? fallbackDict[key] : String(key ?? "");
    if (!vars || typeof vars !== "object") return template;
    return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, token) => {
      if (!Object.prototype.hasOwnProperty.call(vars, token)) return match;
      const val = vars[token];
      return val === void 0 || val === null ? match : String(val);
    });
  }
  function getContextMenuSpecs(locale) {
    const resolved = locale === "en" || locale === "zh-CN" ? locale : resolveLocale(locale, "");
    return [
      { id: "add-note", title: t(resolved, "menu.addNote"), contexts: ["all"] },
      { id: "clip-to-note", title: t(resolved, "menu.clipToNote"), contexts: ["selection", "image", "page"] },
      { id: "add-highlight", title: t(resolved, "menu.addHighlight"), contexts: ["selection"] },
      { id: "video-screenshot", title: t(resolved, "menu.videoScreenshot"), contexts: ["video", "page", "frame"] },
      { id: "video-reselect", title: t(resolved, "menu.videoReselect"), contexts: ["video", "page", "frame"] }
    ];
  }
  function getDictionaryKeys(locale = "zh-CN") {
    const resolved = locale === "en" || locale === "zh-CN" ? locale : resolveLocale(locale, "");
    return Object.keys(DICTS[resolved]).sort();
  }

  // src/shared/bundle-entry.mjs
  globalThis.WNCore = Object.freeze({
    ...url_rules_exports,
    ...table_core_exports,
    ...formula_markdown_exports,
    ...note_invariants_exports,
    ...obsidian_math_exports,
    ...asset_protocol_exports,
    ...zip_store_exports,
    ...obsidian_sync_exports,
    ...i18n_exports
  });
})();
