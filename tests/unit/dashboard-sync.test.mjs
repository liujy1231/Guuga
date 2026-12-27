import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function makeElement(id = '', tag = 'div') {
  const listeners = new Map();
  const classes = new Set();
  const el = {
    id,
    tagName: tag.toUpperCase(),
    value: '',
    checked: false,
    disabled: false,
    textContent: '',
    innerHTML: '',
    href: '',
    download: '',
    style: {},
    dataset: {},
    children: [],
    classList: {
      add: (...c) => c.forEach((x) => classes.add(x)),
      remove: (...c) => c.forEach((x) => classes.delete(x)),
      toggle: (x, force) => {
        const next = force === undefined ? !classes.has(x) : !!force;
        if (next) classes.add(x);
        else classes.delete(x);
        return next;
      },
      contains: (x) => classes.has(x),
    },
    addEventListener: (type, fn) => {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    dispatchEvent: async (evt) => {
      const fns = listeners.get(evt.type) || [];
      for (const fn of fns) await fn(evt);
    },
    appendChild: (child) => {
      el.children.push(child);
      return child;
    },
    querySelector: () => makeElement(),
    querySelectorAll: () => [],
    closest: () => null,
    focus: () => {},
    click: () => {
      if (typeof el.onclick === 'function') el.onclick({ stopPropagation: () => {} });
    },
  };
  return el;
}

function makeMockDirHandle(name = 'MyVault', options = {}) {
  const files = new Map();
  const meta = new Map();
  const dirs = new Map();
  let permState = options.permission || 'granted';
  let clock = 1700000000000;
  const makeErr = (errName, message) => Object.assign(new Error(message), { name: errName });
  const makeFileHandle = (filePath) => ({
    kind: 'file',
    name: filePath.split('/').pop(),
    getFile: async () => {
      if (!files.has(filePath)) throw makeErr('NotFoundError', 'File does not exist');
      const val = files.get(filePath);
      const info = meta.get(filePath) || { mtime: clock, size: 0 };
      const bytes = val instanceof Uint8Array ? val : new TextEncoder().encode(String(val ?? ''));
      return {
        size: bytes.byteLength,
        lastModified: info.mtime,
        type: '',
        text: async () => (val instanceof Uint8Array ? new TextDecoder().decode(val) : String(val ?? '')),
        arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
      };
    },
    createWritable: async () => {
      let written = null;
      return {
        write: async (data) => { written = data; },
        abort: async () => {},
        close: async () => {
          clock += 1000;
          files.set(filePath, written);
          const size = written instanceof Uint8Array ? written.byteLength : Buffer.byteLength(String(written ?? ''), 'utf8');
          meta.set(filePath, { mtime: clock, size });
        },
      };
    },
  });
  const makeDir = (prefix) => ({
    kind: 'directory',
    name: prefix ? prefix.split('/').pop() : name,
    queryPermission: async () => permState,
    requestPermission: async () => { permState = 'granted'; return 'granted'; },
    getDirectoryHandle: async (sub, opts = {}) => {
      const key = prefix ? `${prefix}/${sub}` : sub;
      if (!dirs.has(key)) {
        if (opts && opts.create === false) throw makeErr('NotFoundError', 'Dir not found');
        dirs.set(key, makeDir(key));
      }
      return dirs.get(key);
    },
    getFileHandle: async (fileName, opts = {}) => {
      const key = prefix ? `${prefix}/${fileName}` : fileName;
      if (opts && opts.create === false && !files.has(key)) throw makeErr('NotFoundError', 'File does not exist');
      return makeFileHandle(key);
    },
    entries: async function* () {
      const seen = new Set();
      for (const fullPath of files.keys()) {
        if (!prefix) {
          if (fullPath.includes('/')) continue;
          if (!seen.has(fullPath)) { seen.add(fullPath); yield [fullPath, makeFileHandle(fullPath)]; }
        } else if (fullPath.startsWith(`${prefix}/`)) {
          const rest = fullPath.slice(prefix.length + 1);
          if (rest.includes('/')) continue;
          if (!seen.has(rest)) { seen.add(rest); yield [rest, makeFileHandle(fullPath)]; }
        }
      }
    },
  });
  return {
    handle: makeDir(''),
    files,
    setPermission: (p) => { permState = p; },
    writeDirect: (filePath, data) => {
      const parts = filePath.split('/');
      let prefix = '';
      for (let i = 0; i < parts.length - 1; i++) {
        prefix = prefix ? `${prefix}/${parts[i]}` : parts[i];
        if (!dirs.has(prefix)) dirs.set(prefix, makeDir(prefix));
      }
      clock += 1000;
      files.set(filePath, data);
      const size = data instanceof Uint8Array ? data.byteLength : Buffer.byteLength(String(data ?? ''), 'utf8');
      meta.set(filePath, { mtime: clock, size });
    },
  };
}

async function flushAsync() {
  for (let i = 0; i < 6; i++) {
    await new Promise((resolve) => setImmediate(resolve));
  }
}

async function loadDashboardHarness({ initialStorage = {}, vaultDir = null } = {}) {
  const storage = { ...initialStorage };
  const elements = new Map();
  const getEl = (id) => {
    if (!elements.has(id)) elements.set(id, makeElement(id));
    return elements.get(id);
  };
  const downloads = [];
  const blobs = new Map();
  let blobSeq = 0;
  let storageChangedListener = null;
  const timers = new Map();
  let nextTimerId = 0;

  const document = {
    getElementById: (id) => getEl(id),
    querySelector: () => makeElement(),
    querySelectorAll: () => [],
    addEventListener: () => {},
    createElement: (tag) => {
      const el = makeElement('', tag);
      if (tag.toLowerCase() === 'a') {
        el.click = () => {
          downloads.push({
            download: el.download,
            href: el.href,
            content: blobs.get(el.href),
          });
        };
      }
      return el;
    },
  };

  const idbStores = {
    handles: new Map(vaultDir ? [['vaultDir', vaultDir]] : []),
    sync_meta: new Map(),
  };
  let openedVersion = 0;
  const makeIdbReq = (fn) => {
    const req = { onsuccess: null, onerror: null, result: undefined };
    queueMicrotask(() => {
      try { req.result = fn(); req.onsuccess && req.onsuccess(); }
      catch (err) { req.error = err; req.onerror && req.onerror(); }
    });
    return req;
  };
  const indexedDB = {
    open: (_name, version) => {
      openedVersion = version;
      const req = {
        result: {
          objectStoreNames: { contains: (n) => Object.prototype.hasOwnProperty.call(idbStores, n) },
          createObjectStore: (n) => { if (!idbStores[n]) idbStores[n] = new Map(); },
          transaction: (storeName) => ({
            objectStore: () => {
              const store = idbStores[storeName] || new Map();
              return {
                get: (k) => makeIdbReq(() => store.get(k)),
                getAll: () => makeIdbReq(() => [...store.values()]),
                put: (val, k) => makeIdbReq(() => { const key = k !== undefined ? k : val?.noteId; store.set(key, val); return key; }),
                delete: (k) => makeIdbReq(() => { store.delete(k); }),
              };
            },
            oncomplete: null,
            onerror: null,
          }),
        },
        onupgradeneeded: null,
        onsuccess: null,
        onerror: null,
      };
      queueMicrotask(() => {
        if (req.onupgradeneeded) req.onupgradeneeded();
        req.onsuccess && req.onsuccess();
      });
      return req;
    },
  };

  const chrome = {
    storage: {
      local: {
        get: async (keys) => {
          const list = Array.isArray(keys) ? keys : [keys];
          const out = {};
          for (const k of list) {
            if (Object.prototype.hasOwnProperty.call(storage, k)) out[k] = storage[k];
          }
          return out;
        },
        set: async (patch) => { Object.assign(storage, patch); },
      },
      onChanged: {
        addListener: (fn) => { storageChangedListener = fn; },
      },
    },
    commands: { getAll: async () => [] },
    runtime: {
      getManifest: () => ({ version: '3.2.0' }),
      sendMessage: async () => ({}),
    },
    tabs: {
      create: async () => {},
      query: async () => [],
      sendMessage: async () => {},
    },
  };

  class MockBlob {
    constructor(parts, opts = {}) {
      this.parts = parts;
      this.type = opts.type || '';
      this.textValue = parts.map((p) => String(p)).join('');
    }
  }

  const URL = {
    createObjectURL: (blob) => {
      const id = `blob:mock-${++blobSeq}`;
      blobs.set(id, blob.textValue);
      return id;
    },
    revokeObjectURL: () => {},
  };

  const window = {
    addEventListener: () => {},
    showDirectoryPicker: async () => vaultDir,
    WNRender: null,
  };

  const sandbox = {
    chrome,
    document,
    window,
    indexedDB,
    location: { hash: '' },
    navigator: { userAgent: 'Chrome/130' },
    Blob: MockBlob,
    URL,
    console,
    setTimeout: (fn, ms = 0) => {
      const id = ++nextTimerId;
      timers.set(id, { fn, ms });
      return id;
    },
    clearTimeout: (id) => { timers.delete(id); },
    atob: (s) => Buffer.from(s, 'base64').toString('binary'),
    Uint8Array,
    Promise,
    Set,
    Map,
    Array,
    Object,
    Number,
    String,
    Boolean,
    Date,
    RegExp,
    Math,
  };
  const ctx = vm.createContext(sandbox);
  // Mirror dashboard.html load order: assets/wn-core.js + assets/wn-dashboard-export.js.
  const coreSrc = fs.readFileSync('assets/wn-core.js', 'utf8');
  vm.runInContext(coreSrc, ctx, { filename: 'assets/wn-core.js' });
  const exportSrc = fs.readFileSync('assets/wn-dashboard-export.js', 'utf8');
  vm.runInContext(exportSrc, ctx, { filename: 'assets/wn-dashboard-export.js' });
  const src = fs.readFileSync('dashboard.js', 'utf8');
  vm.runInContext(src, ctx, { filename: 'dashboard.js' });
  await flushAsync();

  return {
    ctx,
    getEl,
    storage,
    downloads,
    idbStores,
    getOpenedDbVersion: () => openedVersion,
    pendingTimers: () => timers.size,
    flushTimers: async () => {
      while (timers.size) {
        const [id, timer] = timers.entries().next().value;
        timers.delete(id);
        await timer.fn();
        await flushAsync();
      }
    },
    fireStorageChange: (changes, area = 'local') => storageChangedListener(changes, area),
    evalInCtx: (expr) => vm.runInContext(expr, ctx),
  };
}

// ── (a) Obsidian autoSyncEnabled gating & cross-tab sync ───────────────────

test('autoSyncEnabled === false blocks syncGlobalNotesToObsidian on storage change', async () => {
  const vault = makeMockDirHandle('TestVault');
  const h = await loadDashboardHarness({
    initialStorage: { obAutoSync: false, global_notes: [] },
    vaultDir: vault.handle,
  });

  h.fireStorageChange({
    global_notes: {
      newValue: [{ id: 1700000000000, title: 'GlobalA', url: 'global://', content: 'hi' }],
    },
  });
  await flushAsync();
  await h.flushTimers();

  assert.equal(vault.files.size, 0, 'must not write to vault when obAutoSync is false');
  assert.equal(h.getEl('ob-auto-sync').checked, false);
});

test('autoSyncEnabled === true allows syncGlobalNotesToObsidian on storage change', async () => {
  const vault = makeMockDirHandle('TestVault');
  const h = await loadDashboardHarness({
    initialStorage: { obAutoSync: true, global_notes: [] },
    vaultDir: vault.handle,
  });

  h.fireStorageChange({
    global_notes: {
      newValue: [{ id: 1700000000000, title: 'GlobalB', url: 'global://', content: 'hello $theta$' }],
    },
  });
  await flushAsync();
  await h.flushTimers();

  assert.equal(vault.files.has('GlobalB.md'), true, 'must write to vault when obAutoSync is true');
  assert.match(vault.files.get('GlobalB.md'), /hello \$\\theta\$/);
});

test('changes.obAutoSync updates autoSyncEnabled state and checkbox UI across tabs', async () => {
  const vault = makeMockDirHandle('TestVault');
  const h = await loadDashboardHarness({
    initialStorage: { obAutoSync: false, global_notes: [] },
    vaultDir: vault.handle,
  });

  h.fireStorageChange({ obAutoSync: { oldValue: false, newValue: true } });
  await flushAsync();
  assert.equal(h.getEl('ob-auto-sync').checked, true);
  assert.equal(h.evalInCtx('autoSyncEnabled'), true);

  h.fireStorageChange({
    global_notes: { newValue: [{ id: 1700000000000, title: 'EnabledNote', url: 'global://', content: 'synced' }] },
  });
  await flushAsync();
  await h.flushTimers();
  assert.equal(vault.files.has('EnabledNote.md'), true);

  h.fireStorageChange({ obAutoSync: { oldValue: true, newValue: false } });
  await flushAsync();
  assert.equal(h.getEl('ob-auto-sync').checked, false);
  assert.equal(h.evalInCtx('autoSyncEnabled'), false);

  h.fireStorageChange({
    global_notes: { newValue: [{ id: 1700000000000, title: 'BlockedNote', url: 'global://', content: 'nope' }] },
  });
  await flushAsync();
  await h.flushTimers();
  assert.equal(vault.files.has('BlockedNote.md'), false);
});

// ── (b) Shared buildNoteMarkdownDocument consistency & escaping ────────────

test('buildNoteMarkdownDocument escapes quotes/backslashes/newlines, handles tags and valid/fallback created date', async () => {
  const h = await loadDashboardHarness();
  const build = (note) => h.evalInCtx(`buildNoteMarkdownDocument(${JSON.stringify(note)})`);

  // Variant 1: quotes, backslash, newline, tags array, valid numeric timestamp
  const doc1 = build({
    id: Date.UTC(2025, 4, 12),
    title: 'Note "A"\\B\nLine',
    url: 'https://example.com/?q="test"',
    tags: ['math', 'tag "quoted"'],
    content: 'Angle is $theta$\r\nDone.',
  });
  assert.equal(doc1.includes('\r'), false);
  assert.equal(
    doc1,
    [
      '---',
      `guuga_id: "${Date.UTC(2025, 4, 12)}"`,
      'guuga_scope: "page"',
      'title: "Note \\"A\\"\\\\B Line"',
      'source: "https://example.com/?q=\\"test\\""',
      'tags: ["math", "tag \\"quoted\\""]',
      'created: 2025-05-12',
      '---',
      '',
      'Angle is $\\theta$',
      'Done.',
      '',
    ].join('\n'),
  );

  // Variant 2: empty tags and non-numeric id falls back to today ISO date (YYYY-MM-DD)
  const doc2 = build({
    id: 'legacy-non-numeric-id',
    title: '',
    url: '',
    tags: [],
    content: 'plain',
  });
  const today = new Date().toISOString().slice(0, 10);
  assert.equal(
    doc2,
    [
      '---',
      'guuga_id: "legacy-non-numeric-id"',
      'guuga_scope: "page"',
      'title: "Untitled"',
      'source: ""',
      'tags: []',
      `created: ${today}`,
      '---',
      '',
      'plain',
      '',
    ].join('\n'),
  );

  // Variant 3: out-of-range numeric id (1e20) does not throw RangeError
  const doc3 = build({
    id: 1e20,
    title: 'HugeId',
    url: 'https://example.com',
    content: 'ok',
  });
  assert.match(doc3, new RegExp(`created: ${today}`));
});

test('downloadSingleMarkdown and writeNoteToObsidianDir emit identical frontmatter and normalized body', async () => {
  const vault = makeMockDirHandle('TestVault');
  const h = await loadDashboardHarness({ vaultDir: vault.handle });

  const note = {
    id: Date.UTC(2026, 0, 15),
    title: 'Parity "Test"',
    url: 'https://example.com/p',
    tags: ['alpha', 'notes'],
    content: 'Formula $alpha + beta$\r\n~~~~\r\n$theta$\r\n~~~~',
  };

  h.evalInCtx(`downloadSingleMarkdown(${JSON.stringify(note)})`);
  await h.evalInCtx(`writeNoteToObsidianDir(vaultDirHandle, ${JSON.stringify(note)})`);

  assert.equal(h.downloads.length, 1);
  const singleMd = h.downloads[0].content;
  const vaultMd = vault.files.get('Parity _Test_.md');
  assert.equal(singleMd, vaultMd);
  assert.match(singleMd, /tags: \["alpha", "notes"\]/);
  assert.match(singleMd, /created: 2026-01-15/);
  assert.equal(singleMd.includes('\r'), false);
});

// ── (c) normalizeMarkdownMathForObsidian code fences & CRLF ────────────────

test('normalizeMarkdownMathForObsidian preserves 3/4-backtick, tilde fences, inline code, verbatim TeX, and strips CR', async () => {
  const h = await loadDashboardHarness();
  const norm = (s) => h.evalInCtx(`normalizeMarkdownMathForObsidian(${JSON.stringify(s)})`);

  const input = [
    'Before $theta$ and $\\text{alpha} + beta$.',
    '```js',
    'const x = "$theta$";',
    '```',
    '````md',
    '```js',
    '$gamma$',
    '```',
    'still inside 4-backtick fence $delta$',
    '````',
    '~~~python',
    '# $omega$',
    '~~~',
    'Inline `$lambda$` vs real $lambda$.',
    '$$',
    'sigma + \\mathrm{pi}',
    '$$',
  ].join('\r\n');

  const expected = [
    'Before $\\theta$ and $\\text{alpha} + \\beta$.',
    '```js',
    'const x = "$theta$";',
    '```',
    '````md',
    '```js',
    '$gamma$',
    '```',
    'still inside 4-backtick fence $delta$',
    '````',
    '~~~python',
    '# $omega$',
    '~~~',
    'Inline `$lambda$` vs real $\\lambda$.',
    '$$',
    '\\sigma + \\mathrm{pi}',
    '$$',
  ].join('\n');

  const out = norm(input);
  assert.equal(out.includes('\r'), false);
  assert.equal(out, expected);
  assert.equal(norm(out), out, 'must be idempotent');
});

test('normalizeMarkdownMathForObsidian handles unclosed fence and mixed CR/CRLF line endings', async () => {
  const h = await loadDashboardHarness();
  const norm = (s) => h.evalInCtx(`normalizeMarkdownMathForObsidian(${JSON.stringify(s)})`);

  const input = 'Start $mu$\r\n~~~~sh\r$nu$\n$xi$';
  const expected = 'Start $\\mu$\n~~~~sh\n$nu$\n$xi$';
  assert.equal(norm(input), expected);
});

// ── (d) sanitizeFileName ───────────────────────────────────────────────────

test('sanitizeFileName strips illegal Windows/macOS path chars, collapses whitespace, and caps length at 60', async () => {
  const h = await loadDashboardHarness();
  const sanitize = (s) => h.evalInCtx(`sanitizeFileName(${JSON.stringify(s)})`);

  assert.equal(sanitize('a\\b/c:d*e?f"g<h>i|j'), 'a_b_c_d_e_f_g_h_i_j');
  assert.equal(sanitize('   multiple   spaces  '), 'multiple spaces');
  assert.equal(sanitize(''), 'Untitled');
  const longName = 'x'.repeat(85);
  assert.equal(sanitize(longName).length, 60);
  assert.equal(sanitize(longName), 'x'.repeat(60));
});

// ── (e) BUG-027: Collision safety & Windows-safe filenames ─────────────────

test('BUG-027: allocateUniqueFileBaseName and sanitizeFileName prevent long-title truncation, case, suffix, dot, control, and reserved-name collisions', async () => {
  const vault = makeMockDirHandle('TestVault');
  const longPrefix = 'A'.repeat(62);
  const noteLong1 = { id: Date.UTC(2026, 0, 1), title: `${longPrefix} First`, url: 'https://a.example', content: 'one' };
  const noteLong2 = { id: Date.UTC(2026, 0, 2), title: `${longPrefix} Second`, url: 'https://b.example', content: 'two' };
  const noteCase1 = { id: Date.UTC(2026, 0, 3), title: 'Weekly Notes', url: '', content: 'upper' };
  const noteCase2 = { id: Date.UTC(2026, 0, 4), title: 'weekly notes', url: '', content: 'lower' };
  const notePreSuffix = { id: Date.UTC(2026, 0, 5), title: 'Note (2)', url: '', content: 'existing-2' };
  const noteDup1 = { id: Date.UTC(2026, 0, 6), title: 'Note', url: '', content: 'dup-1' };
  const noteDup2 = { id: Date.UTC(2026, 0, 7), title: 'Note', url: '', content: 'dup-2' };

  const h = await loadDashboardHarness({
    initialStorage: {
      notes: [noteLong1, noteLong2, noteCase1, noteCase2, notePreSuffix, noteDup1, noteDup2],
      global_notes: [],
    },
    vaultDir: vault.handle,
  });

  const sanitize = (s) => h.evalInCtx(`sanitizeFileName(${JSON.stringify(s)})`);
  assert.equal(sanitize('v1.0...   '), 'v1.0');
  assert.equal(sanitize('...'), 'Untitled');
  assert.equal(sanitize('a\x00\x1f\x7fb'), 'ab');
  assert.equal(sanitize('CON'), '_CON');
  assert.equal(sanitize('nul'), '_nul');
  assert.equal(sanitize('COM1'), '_COM1');
  assert.equal(sanitize('lpt9'), '_lpt9');

  const alloc = (titles) => h.evalInCtx(`(() => {
    const used = new Set();
    return ${JSON.stringify(titles)}.map((t) => globalThis.WNDashboardExport.allocateUniqueFileBaseName(t, used, 60));
  })()`);
  const allocatedLong = alloc([noteLong1.title, noteLong2.title]);
  assert.equal(new Set(allocatedLong.map((x) => x.toLowerCase())).size, 2);
  assert.ok(allocatedLong.every((x) => x.length <= 60));

  await h.evalInCtx('syncAllNotesToObsidian(true)');
  assert.equal(vault.files.size, 7, 'all 7 notes must export to distinct files without overwriting');
  const keys = [...vault.files.keys()];
  assert.equal(new Set(keys.map((k) => k.toLowerCase())).size, 7, 'exported filenames must be unique case-insensitively');
  for (const k of keys) {
    const base = k.replace(/\.md$/i, '');
    assert.ok(base.length <= 60, `filename base must stay <= 60 chars: ${base}`);
  }
  const longContents = [...vault.files.values()].filter((v) => v.includes(longPrefix));
  assert.equal(longContents.length, 2, 'both long-title notes must preserve their full YAML title');
  assert.ok(longContents.some((v) => v.includes(`title: "${noteLong1.title}"`)));
  assert.ok(longContents.some((v) => v.includes(`title: "${noteLong2.title}"`)));
});

// ── (f) BUG-027: Transient InvalidStateError / NoModificationAllowedError retry ─

test('BUG-027: writeNoteToObsidianDir retries transient InvalidStateError/NoModificationAllowedError with fresh handles and surfaces persistent/non-transient errors', async () => {
  const STALE_MSG = 'An operation that depends on state cached in an interface object was made but the state had changed since it was read from disk.';

  const makeFlakyDir = (failures) => {
    const files = new Map();
    const events = { getFileHandleCalls: 0, abortCalls: 0 };
    const makeErr = (name, message) => Object.assign(new Error(message), { name });
    const dir = {
      name: 'FlakyVault',
      queryPermission: async () => 'granted',
      requestPermission: async () => 'granted',
      getDirectoryHandle: async () => dir,
      getFileHandle: async (fileName, opts = {}) => {
        if (opts && opts.create === false && !files.has(fileName)) {
          throw makeErr('NotFoundError', 'File does not exist');
        }
        const attempt = ++events.getFileHandleCalls;
        const fail = failures[attempt - 1] || null;
        return {
          name: fileName,
          createWritable: async () => {
            if (fail && fail.at === 'createWritable') {
              throw makeErr(fail.name, fail.message);
            }
            let buf = null;
            return {
              write: async (data) => { buf = data; },
              abort: async () => { events.abortCalls++; },
              close: async () => {
                if (fail && fail.at === 'close') {
                  throw makeErr(fail.name, fail.message);
                }
                files.set(fileName, buf);
              },
            };
          },
        };
      },
    };
    return { dir, files, events };
  };

  const h = await loadDashboardHarness();

  // Case 1: InvalidStateError twice (createWritable + close), succeeds on 3rd attempt
  const flaky1 = makeFlakyDir([
    { at: 'createWritable', name: 'InvalidStateError', message: STALE_MSG },
    { at: 'close', name: 'InvalidStateError', message: STALE_MSG },
  ]);
  h.ctx.__flakyDir1 = flaky1.dir;
  const outName1 = await h.evalInCtx(
    'globalThis.WNDashboardExport.writeNoteToObsidianDir(__flakyDir1, { id: 1700000000000, title: "RetryOk", url: "", content: "body" }, { delayFn: async () => {} })',
  );
  assert.equal(outName1, 'RetryOk.md');
  assert.equal(flaky1.events.getFileHandleCalls, 3);
  assert.equal(flaky1.events.abortCalls, 1);
  assert.match(flaky1.files.get('RetryOk.md'), /body/);

  // Case 2: NoModificationAllowedError once, succeeds on 2nd attempt
  const flaky2 = makeFlakyDir([
    { at: 'createWritable', name: 'NoModificationAllowedError', message: 'Locked by sync client' },
  ]);
  h.ctx.__flakyDir2 = flaky2.dir;
  const outName2 = await h.evalInCtx(
    'globalThis.WNDashboardExport.writeNoteToObsidianDir(__flakyDir2, { id: 1700000000000, title: "LockRetry", url: "", content: "ok" }, { delayFn: async () => {} })',
  );
  assert.equal(outName2, 'LockRetry.md');
  assert.equal(flaky2.events.getFileHandleCalls, 2);

  // Case 3: Persistent InvalidStateError rejects and syncAllNotesToObsidian shows actionable stale-handle message
  const flaky3 = makeFlakyDir([
    { at: 'close', name: 'InvalidStateError', message: STALE_MSG },
    { at: 'close', name: 'InvalidStateError', message: STALE_MSG },
    { at: 'close', name: 'InvalidStateError', message: STALE_MSG },
  ]);
  const h3 = await loadDashboardHarness({
    initialStorage: { notes: [{ id: 1700000000000, title: 'AlwaysStale', url: '', content: 'data' }], global_notes: [] },
    vaultDir: flaky3.dir,
  });
  const syncPromise3 = h3.evalInCtx('syncAllNotesToObsidian(true)');
  for (let i = 0; i < 6; i++) {
    await flushAsync();
    if (h3.pendingTimers() > 0) await h3.flushTimers();
  }
  await syncPromise3;
  assert.equal(flaky3.events.getFileHandleCalls, 3);
  assert.equal(flaky3.events.abortCalls, 3);
  assert.match(h3.getEl('ob-log').textContent, /重新绑定/);
  assert.ok(h3.getEl('ob-log').textContent.includes(STALE_MSG));

  // Case 4: Non-transient QuotaExceededError fails immediately on attempt 1
  const flaky4 = makeFlakyDir([
    { at: 'close', name: 'QuotaExceededError', message: 'Disk full' },
  ]);
  const h4 = await loadDashboardHarness({
    initialStorage: { notes: [{ id: 1700000000000, title: 'QuotaFail', url: '', content: 'data' }], global_notes: [] },
    vaultDir: flaky4.dir,
  });
  await h4.evalInCtx('syncAllNotesToObsidian(true)');
  assert.equal(flaky4.events.getFileHandleCalls, 1);
  assert.equal(h4.getEl('ob-log').textContent, '导出失败：Disk full');
});

// ── (g) BUG-027: Unchanged .md skip & attachment Uint8Array materialization ──

test('BUG-027: writeNoteToObsidianDir skips unchanged markdown and writes attachments as in-memory Uint8Array', async () => {
  const files = new Map();
  const writeLog = [];
  const makeDir = (prefix = '', store = new Map()) => ({
    name: prefix || 'IncVault',
    queryPermission: async () => 'granted',
    requestPermission: async () => 'granted',
    getDirectoryHandle: async (sub) => makeDir(prefix ? `${prefix}/${sub}` : sub, store),
    getFileHandle: async (fileName, opts = {}) => {
      const key = prefix ? `${prefix}/${fileName}` : fileName;
      if (opts && opts.create === false && !store.has(key)) {
        throw Object.assign(new Error('Not found'), { name: 'NotFoundError' });
      }
      return {
        name: fileName,
        getFile: async () => {
          const val = store.get(key);
          const size = val instanceof Uint8Array ? val.byteLength : Buffer.byteLength(String(val ?? ''), 'utf8');
          return {
            size,
            text: async () => String(val ?? ''),
          };
        },
        createWritable: async () => {
          let written = null;
          return {
            write: async (data) => {
              written = data;
              writeLog.push({ key, data, isUint8: data instanceof Uint8Array });
            },
            abort: async () => {},
            close: async () => { store.set(key, written); },
          };
        },
      };
    },
  });

  const dir = makeDir('', files);
  const imgBytes = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  const h = await loadDashboardHarness({ vaultDir: dir });
  h.ctx.WNAssetDB = {
    migrateMarkdownDataUrls: async (md) => ({ content: md }),
    getBytes: async (id) => (id === 'wn_1122334455667788.png' ? imgBytes : null),
    getBlob: async () => { throw new Error('should prefer getBytes or materialize Blob to Uint8Array'); },
  };
  h.ctx.__incDir = dir;

  const note = {
    id: Date.UTC(2026, 2, 1),
    title: 'WithImg',
    url: 'https://example.com',
    content: '![pic](wn-asset://wn_1122334455667788.png)',
  };

  // First export writes attachment (as Uint8Array) and markdown
  await h.evalInCtx(`globalThis.WNDashboardExport.writeNoteToObsidianDir(__incDir, ${JSON.stringify(note)})`);
  assert.equal(writeLog.length, 2);
  const attachWrite = writeLog.find((w) => w.key === 'attachments/wn_1122334455667788.png');
  assert.ok(attachWrite, 'attachment must be written');
  assert.equal(attachWrite.isUint8, true, 'attachment payload must be materialized Uint8Array');

  // Second export with identical note skips both attachment and markdown
  writeLog.length = 0;
  await h.evalInCtx(`globalThis.WNDashboardExport.writeNoteToObsidianDir(__incDir, ${JSON.stringify(note)})`);
  assert.equal(writeLog.length, 0, 'unchanged markdown and attachment must be skipped');

  // Changed markdown rewrites only markdown, still skipping identical attachment
  const updatedNote = { ...note, content: `${note.content}\nUpdated line` };
  await h.evalInCtx(`globalThis.WNDashboardExport.writeNoteToObsidianDir(__incDir, ${JSON.stringify(updatedNote)})`);
  assert.equal(writeLog.length, 1);
  assert.equal(writeLog[0].key, 'WithImg.md');

  // Fallback when only getBlob exists: still materializes into Uint8Array
  const dir2 = makeDir();
  h.ctx.__incDir2 = dir2;
  writeLog.length = 0;
  h.ctx.WNAssetDB = {
    migrateMarkdownDataUrls: async (md) => ({ content: md }),
    getBlob: async (id) => (id === 'wn_1122334455667788.png' ? { size: imgBytes.byteLength, arrayBuffer: async () => imgBytes.buffer.slice(0) } : null),
  };
  await h.evalInCtx(`globalThis.WNDashboardExport.writeNoteToObsidianDir(__incDir2, ${JSON.stringify(note)})`);
  const fallbackWrite = writeLog.find((w) => w.key === 'attachments/wn_1122334455667788.png');
  assert.ok(fallbackWrite);
  assert.equal(fallbackWrite.isUint8, true, 'getBlob fallback must materialize to Uint8Array');
});

// ── (h) BUG-027: Concurrency serialization between full & global sync ──────

test('BUG-027: syncAllNotesToObsidian and syncGlobalNotesToObsidian serialize writes and toggle #ob-sync-now disabled state', async () => {
  let inFlightWrites = 0;
  let maxConcurrentWrites = 0;
  const resolvers = [];
  const dir = {
    name: 'SerialVault',
    queryPermission: async () => 'granted',
    requestPermission: async () => 'granted',
    getDirectoryHandle: async () => dir,
    getFileHandle: async (fileName) => ({
      name: fileName,
      createWritable: async () => {
        inFlightWrites++;
        maxConcurrentWrites = Math.max(maxConcurrentWrites, inFlightWrites);
        await new Promise((resolve) => resolvers.push(resolve));
        return {
          write: async () => {},
          abort: async () => {},
          close: async () => { inFlightWrites--; },
        };
      },
    }),
  };

  const h = await loadDashboardHarness({
    initialStorage: {
      obAutoSync: true,
      global_notes: [{ id: 1700000000001, title: 'SharedGlobal', url: 'global://', content: 'g' }],
      notes: [{ id: 1700000000002, title: 'PageOne', url: 'https://example.com', content: 'p' }],
    },
    vaultDir: dir,
  });

  const pAll1 = h.evalInCtx('syncAllNotesToObsidian(true)');
  const pAll2 = h.evalInCtx('syncAllNotesToObsidian(true)');
  const pGlob = h.evalInCtx('syncGlobalNotesToObsidian(false)');
  await flushAsync();

  assert.equal(h.getEl('ob-sync-now').disabled, true, '#ob-sync-now must be disabled while exporting');
  assert.equal(maxConcurrentWrites, 1, 'concurrent sync calls must never write simultaneously');

  for (let i = 0; i < 20; i++) {
    while (resolvers.length) resolvers.shift()();
    await flushAsync();
    if (h.pendingTimers() > 0) await h.flushTimers();
  }
  await Promise.all([pAll1, pAll2, pGlob]);
  for (let i = 0; i < 10; i++) {
    while (resolvers.length) resolvers.shift()();
    await flushAsync();
    if (h.pendingTimers() > 0) await h.flushTimers();
  }

  assert.equal(maxConcurrentWrites, 1, 'maxConcurrentWrites must remain 1 across full and global sync');
  assert.equal(h.getEl('ob-sync-now').disabled, false, '#ob-sync-now must re-enable after export settles');
});

// ── (i) Milestone 2: Bidirectional 3-way Obsidian Sync (AC-OB-01..08) ──────

test('AC-OB-01 & AC-OB-02: editing note A never overwrites externally modified note B; Obsidian edits pull cleanly and settle to skip', async () => {
  const vault = makeMockDirHandle('BiDirVault');
  const noteA = { id: 1700000000010, scope: 'global', title: 'Alpha', url: 'global://', tags: ['g'], content: 'alpha v1' };
  const noteB = { id: 1700000000020, scope: 'global', title: 'Beta', url: 'global://', tags: ['g'], content: 'beta v1' };
  const h = await loadDashboardHarness({
    initialStorage: { obAutoSync: true, obSyncScope: 'global', global_notes: [noteA, noteB], notes: [] },
    vaultDir: vault.handle,
  });
  assert.equal(h.getOpenedDbVersion(), 2, 'VaultDB must open at schema version 2');

  await h.evalInCtx('syncAllNotesToObsidian(true)');
  assert.equal(vault.files.has('Alpha.md'), true);
  assert.equal(vault.files.has('Beta.md'), true);

  // User edits Beta in Obsidian.
  const betaDiskEdited = vault.files.get('Beta.md').replace('beta v1', 'beta from obsidian');
  vault.writeDirect('Beta.md', betaDiskEdited);

  // Plugin edits ONLY Alpha and fires storage.onChanged (mirroring chrome.storage.local.set).
  const noteAEdited = { ...noteA, content: 'alpha from plugin' };
  h.storage.global_notes = [noteAEdited, noteB];
  h.fireStorageChange({ global_notes: { newValue: [noteAEdited, noteB] } });
  await flushAsync();
  await h.flushTimers();

  assert.match(vault.files.get('Alpha.md'), /alpha from plugin/);
  assert.match(vault.files.get('Beta.md'), /beta from obsidian/, 'note B must never be silently overwritten');

  // Full bidirectional sync pulls Beta back into storage.
  await h.evalInCtx('syncAllNotesToObsidian(true)');
  const storedBeta = h.storage.global_notes.find((n) => n.id === noteB.id);
  assert.equal(storedBeta.content, 'beta from obsidian');

  // Next scan settles to pure skip (0 writes, 0 pulls).
  const beforeAlpha = vault.files.get('Alpha.md');
  const beforeBeta = vault.files.get('Beta.md');
  await h.evalInCtx('syncAllNotesToObsidian(true)');
  assert.equal(vault.files.get('Alpha.md'), beforeAlpha);
  assert.equal(vault.files.get('Beta.md'), beforeBeta);
  assert.match(h.getEl('ob-log').textContent, /推送 0，拉回 0，跳过 2/);
});

test('AC-OB-03: Obsidian file rename is tracked via guuga_id without creating duplicate files or notes', async () => {
  const vault = makeMockDirHandle('RenameVault');
  const note = { id: 1700000000030, scope: 'global', title: 'OriginalTitle', url: 'global://', tags: [], content: 'hello rename' };
  const h = await loadDashboardHarness({
    initialStorage: { obAutoSync: true, global_notes: [note], notes: [] },
    vaultDir: vault.handle,
  });

  await h.evalInCtx('syncAllNotesToObsidian(true)');
  const raw = vault.files.get('OriginalTitle.md');
  vault.files.delete('OriginalTitle.md');
  vault.writeDirect('RenamedByObsidian.md', raw);

  await h.evalInCtx('syncAllNotesToObsidian(true)');
  assert.equal(vault.files.has('OriginalTitle.md'), false, 'must not recreate old filename after rename');
  assert.equal(vault.files.has('RenamedByObsidian.md'), true);
  assert.equal(h.storage.global_notes.length, 1);
  assert.equal(h.idbStores.sync_meta.get(String(note.id)).fileName, 'RenamedByObsidian.md');
});

test('AC-OB-04: divergent edits preserve original file, write conflict copy, and support all 3 conflict resolutions', async () => {
  const setupConflict = async () => {
    const vault = makeMockDirHandle('ConflictVault');
    const note = { id: 1700000000040, scope: 'global', title: 'Collide', url: 'global://', tags: [], content: 'base' };
    const h = await loadDashboardHarness({
      initialStorage: { obAutoSync: false, global_notes: [note], notes: [] },
      vaultDir: vault.handle,
    });
    await h.evalInCtx('syncAllNotesToObsidian(true)');
    vault.writeDirect('Collide.md', vault.files.get('Collide.md').replace('base', 'obsidian change'));
    h.fireStorageChange({ global_notes: { newValue: [{ ...note, content: 'plugin change' }] } });
    await flushAsync();
    await h.evalInCtx('syncAllNotesToObsidian(true)');
    return { vault, h, note };
  };

  // Verify conflict copy creation & original untouched + use-plugin
  {
    const { vault, h, note } = await setupConflict();
    assert.match(vault.files.get('Collide.md'), /obsidian change/, 'original file must not be overwritten');
    const conflictKey = [...vault.files.keys()].find((k) => /\.conflict-\d{8}-\d{6}\.md$/.test(k));
    assert.ok(conflictKey, 'conflict copy file must be created');
    assert.match(vault.files.get(conflictKey), /plugin change/);
    assert.equal(h.idbStores.sync_meta.get(String(note.id)).status, 'conflict');

    await h.evalInCtx(`globalThis.WNDashboardExport.resolveConflictAction(vaultDirHandle, '${note.id}', 'use-plugin', { notes: [...globalNotes, ...notes], applyPullUpdatesFn: applyObsidianPullUpdates })`);
    assert.match(vault.files.get('Collide.md'), /plugin change/);
    assert.equal(h.idbStores.sync_meta.get(String(note.id)).status, 'synced');
  }

  // Verify use-disk
  {
    const { vault, h, note } = await setupConflict();
    await h.evalInCtx(`globalThis.WNDashboardExport.resolveConflictAction(vaultDirHandle, '${note.id}', 'use-disk', { notes: [...globalNotes, ...notes], applyPullUpdatesFn: applyObsidianPullUpdates })`);
    assert.equal(h.storage.global_notes[0].content, 'obsidian change');
    assert.equal(h.idbStores.sync_meta.get(String(note.id)).status, 'synced');
  }

  // Verify keep-both
  {
    const { vault, h, note } = await setupConflict();
    await h.evalInCtx(`globalThis.WNDashboardExport.resolveConflictAction(vaultDirHandle, '${note.id}', 'keep-both', { notes: [...globalNotes, ...notes], applyPullUpdatesFn: applyObsidianPullUpdates })`);
    assert.match(vault.files.get('Collide.md'), /obsidian change/);
    assert.equal(h.idbStores.sync_meta.get(String(note.id)).status, 'synced');
  }
});

test('AC-OB-05: D1 safe unlink keeps plugin notes when disk files vanish and plugin deletes never delete disk files', async () => {
  const vault = makeMockDirHandle('MissingVault');
  const note = { id: 1700000000050, scope: 'global', title: 'Archived', url: 'global://', tags: [], content: 'keep me' };
  const h = await loadDashboardHarness({
    initialStorage: { obAutoSync: false, global_notes: [note], notes: [] },
    vaultDir: vault.handle,
  });

  await h.evalInCtx('syncAllNotesToObsidian(true)');
  vault.files.delete('Archived.md');

  await h.evalInCtx('syncAllNotesToObsidian(true)');
  assert.equal(vault.files.has('Archived.md'), false, 'must not silently recreate moved/deleted file');
  assert.equal(h.storage.global_notes.length, 1, 'plugin note must remain intact');
  assert.equal(h.idbStores.sync_meta.get(String(note.id)).status, 'disk-missing');

  // Re-export restores it cleanly.
  await h.evalInCtx(`globalThis.WNDashboardExport.resolveMissingFileAction(vaultDirHandle, '${note.id}', 're-export', { notes: [...globalNotes, ...notes] })`);
  assert.equal(vault.files.has('Archived.md'), true);
  assert.equal(h.idbStores.sync_meta.get(String(note.id)).status, 'synced');

  // Remove again and ignore -> next sync skips quietly.
  vault.files.delete('Archived.md');
  await h.evalInCtx('syncAllNotesToObsidian(true)');
  await h.evalInCtx(`globalThis.WNDashboardExport.resolveMissingFileAction(vaultDirHandle, '${note.id}', 'ignore', { notes: [...globalNotes, ...notes] })`);
  assert.equal(h.idbStores.sync_meta.get(String(note.id)).status, 'ignored-missing');
  await h.evalInCtx('syncAllNotesToObsidian(true)');
  assert.equal(vault.files.has('Archived.md'), false);

  // Plugin delete unlinks sync_meta without deleting disk file.
  vault.writeDirect('Archived.md', 'user kept copy');
  await h.evalInCtx(`deleteNote(${note.id})`);
  assert.equal(h.idbStores.sync_meta.has(String(note.id)), false);
  assert.equal(vault.files.get('Archived.md'), 'user kept copy');
});

test('AC-OB-06: preserves unknown YAML fields, imports in-folder Obsidian images, and warns on out-of-folder images', async () => {
  const vault = makeMockDirHandle('FidelityVault');
  const note = { id: 1700000000060, scope: 'global', title: 'RichMeta', url: 'global://', tags: ['t1'], content: 'initial' };
  const h = await loadDashboardHarness({
    initialStorage: { obAutoSync: false, global_notes: [note], notes: [] },
    vaultDir: vault.handle,
  });

  const savedAssets = new Map();
  h.ctx.WNAssetDB = {
    migrateMarkdownDataUrls: async (md) => ({ changed: false, content: md }),
    getRecord: async (id) => (savedAssets.has(id) ? { id } : null),
    putBytes: async (bytes) => {
      const id = 'wn_fedcba9876543210.png';
      savedAssets.set(id, bytes);
      return { id, uri: `wn-asset://${id}` };
    },
    getBytes: async (id) => savedAssets.get(id) || null,
    pruneUnused: async () => 0,
  };

  await h.evalInCtx('syncAllNotesToObsidian(true)');
  vault.writeDirect('attachments/new.png', new Uint8Array([137, 80, 78, 71]));
  const diskEdited = vault.files.get('RichMeta.md')
    .replace('created:', 'aliases:\n  - "Alias1"\nstatus: reading\ncreated:')
    .replace('initial', '![[attachments/new.png|240]]\n![out](../OtherVault/secret.png)');
  vault.writeDirect('RichMeta.md', diskEdited);

  await h.evalInCtx('syncAllNotesToObsidian(true)');
  const pulled = h.storage.global_notes[0];
  assert.match(pulled.content, /!\[image\|240\]\(wn-asset:\/\/wn_fedcba9876543210\.png\)/);
  assert.match(pulled.content, /!\[out\]\(\.\.\/OtherVault\/secret\.png\)/);
  assert.equal(savedAssets.size, 1);

  // Plugin edits note and pushes -> unknown YAML properties must survive.
  const nextNote = { ...pulled, content: `${pulled.content}\nplugin line` };
  h.fireStorageChange({ global_notes: { newValue: [nextNote] } });
  await flushAsync();
  await h.evalInCtx('syncAllNotesToObsidian(true)');
  const diskAfter = vault.files.get('RichMeta.md');
  assert.match(diskAfter, /aliases:\n  - "Alias1"/);
  assert.match(diskAfter, /status: reading/);
  assert.match(diskAfter, /plugin line/);
});

test('AC-OB-07 & prompt fallback: modal editing defers pull, echo is suppressed, and prompt permission shows re-authorize button', async () => {
  const vault = makeMockDirHandle('FocusVault');
  const note = { id: 1700000000070, scope: 'global', title: 'EditingNow', url: 'global://', tags: [], content: 'orig' };
  const h = await loadDashboardHarness({
    initialStorage: { obAutoSync: true, global_notes: [note], notes: [] },
    vaultDir: vault.handle,
  });

  await h.evalInCtx('syncAllNotesToObsidian(true)');
  vault.writeDirect('EditingNow.md', vault.files.get('EditingNow.md').replace('orig', 'from disk while editing'));

  // Simulate modal open & editing
  h.evalInCtx(`currentModalNoteId = ${note.id}; isModalEditing = true;`);
  await h.evalInCtx('syncAllNotesToObsidian(true)');
  assert.equal(h.storage.global_notes[0].content, 'orig', 'must defer pull while note is actively edited in modal');

  // Stop editing -> pull succeeds, and firing storage.onChanged for pulled note must NOT bounce-push.
  h.evalInCtx('isModalEditing = false;');
  await h.evalInCtx('syncAllNotesToObsidian(true)');
  assert.equal(h.storage.global_notes[0].content, 'from disk while editing');
  const rawAfterPull = vault.files.get('EditingNow.md');
  let writeCount = 0;
  const origGetFH = vault.handle.getFileHandle;
  vault.handle.getFileHandle = async (fn, opts) => {
    const fh = await origGetFH(fn, opts);
    const origCreate = fh.createWritable;
    fh.createWritable = async () => { writeCount++; return origCreate(); };
    return fh;
  };
  h.fireStorageChange({ global_notes: { newValue: [{ ...h.storage.global_notes[0] }] } });
  await flushAsync();
  await h.flushTimers();
  assert.equal(writeCount, 0, 'pull echo must not trigger bounce-push');
  assert.equal(vault.files.get('EditingNow.md'), rawAfterPull);

  // Permission 'prompt' shows #ob-reauth-btn without throwing during silent focus scan.
  vault.setPermission('prompt');
  await h.evalInCtx('runSilentObScanIfGranted()');
  assert.equal(h.getEl('ob-reauth-btn').classList.contains('hidden'), false);
});
