// Zero-dependency pure-JS ZIP (STORE method, UTF-8 filenames) builder and reader.
// Used for multi-asset Markdown export (.zip) and full backup archives without external packages.

const CRC32_TABLE = (() => {
  const tbl = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    tbl[i] = c >>> 0;
  }
  return tbl;
})();

export function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC32_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

let _textEncoder = null;
let _textDecoder = null;
function getEncoder() {
  if (!_textEncoder) _textEncoder = new TextEncoder();
  return _textEncoder;
}
function getDecoder() {
  if (!_textDecoder) _textDecoder = new TextDecoder('utf-8');
  return _textDecoder;
}

function toUint8Array(data) {
  if (data instanceof Uint8Array) return data;
  if (data instanceof ArrayBuffer) return new Uint8Array(data);
  if (typeof data === 'string') return getEncoder().encode(data);
  return new Uint8Array(0);
}

/**
 * Create a standard ZIP archive (STORE / uncompressed, UTF-8 filenames).
 * @param {Array<{ name: string, data: Uint8Array | ArrayBuffer | string }>} entries
 * @returns {Uint8Array}
 */
export function createZipBytes(entries) {
  const prepared = [];
  let offset = 0;
  let centralSize = 0;

  for (const entry of entries || []) {
    const cleanName = String(entry?.name || '').replace(/\\/g, '/').replace(/^\/+/, '');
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

  // 1. Write local file headers + raw payloads
  let pos = 0;
  for (const item of prepared) {
    view.setUint32(pos, 0x04034b50, true); // Local file header signature
    view.setUint16(pos + 4, 20, true);     // Version needed: 2.0
    view.setUint16(pos + 6, 0x0800, true); // UTF-8 filename flag
    view.setUint16(pos + 8, 0, true);      // Method 0: STORE
    view.setUint16(pos + 10, 0, true);     // Mod time
    view.setUint16(pos + 12, 0x5421, true);// Mod date
    view.setUint32(pos + 14, item.crc, true);
    view.setUint32(pos + 18, item.dataBytes.length, true);
    view.setUint32(pos + 22, item.dataBytes.length, true);
    view.setUint16(pos + 26, item.nameBytes.length, true);
    view.setUint16(pos + 28, 0, true);     // Extra field length
    out.set(item.nameBytes, pos + 30);
    pos += 30 + item.nameBytes.length;
    out.set(item.dataBytes, pos);
    pos += item.dataBytes.length;
  }

  // 2. Write central directory records
  for (const item of prepared) {
    view.setUint32(pos, 0x02014b50, true); // Central directory signature
    view.setUint16(pos + 4, 20, true);     // Version made by
    view.setUint16(pos + 6, 20, true);     // Version needed
    view.setUint16(pos + 8, 0x0800, true); // UTF-8 flag
    view.setUint16(pos + 10, 0, true);     // Method 0: STORE
    view.setUint16(pos + 12, 0, true);     // Mod time
    view.setUint16(pos + 14, 0x5421, true);// Mod date
    view.setUint32(pos + 16, item.crc, true);
    view.setUint32(pos + 20, item.dataBytes.length, true);
    view.setUint32(pos + 24, item.dataBytes.length, true);
    view.setUint16(pos + 28, item.nameBytes.length, true);
    view.setUint16(pos + 30, 0, true);     // Extra length
    view.setUint16(pos + 32, 0, true);     // Comment length
    view.setUint16(pos + 34, 0, true);     // Disk start
    view.setUint16(pos + 36, 0, true);     // Internal attrs
    view.setUint32(pos + 38, 0, true);     // External attrs
    view.setUint32(pos + 42, item.offset, true);
    out.set(item.nameBytes, pos + 46);
    pos += 46 + item.nameBytes.length;
  }

  // 3. End of central directory record
  view.setUint32(pos, 0x06054b50, true);
  view.setUint16(pos + 4, 0, true);
  view.setUint16(pos + 6, 0, true);
  view.setUint16(pos + 8, prepared.length, true);
  view.setUint16(pos + 10, prepared.length, true);
  view.setUint32(pos + 12, centralSize, true);
  view.setUint32(pos + 16, centralOffset, true);
  view.setUint16(pos + 20, 0, true);

  return out;
}

/**
 * Parse a STORE-method ZIP archive into a Map<filename, Uint8Array>.
 * Rejects compressed (non-STORE) entries cleanly rather than silently corrupting data.
 * @param {Uint8Array | ArrayBuffer} input
 * @returns {Map<string, Uint8Array>}
 */
export function parseZipBytes(input) {
  const bytes = toUint8Array(input);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const files = new Map();
  if (bytes.length < 22) throw new Error('Invalid ZIP: file too short');

  // Locate End of Central Directory (EOCD)
  let eocdPos = -1;
  const minPos = Math.max(0, bytes.length - 65557);
  for (let i = bytes.length - 22; i >= minPos; i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdPos = i;
      break;
    }
  }
  if (eocdPos < 0) throw new Error('Invalid ZIP: EOCD not found');

  const entryCount = view.getUint16(eocdPos + 10, true);
  const centralOffset = view.getUint32(eocdPos + 16, true);
  let pos = centralOffset;

  for (let i = 0; i < entryCount; i++) {
    if (pos + 46 > bytes.length || view.getUint32(pos, true) !== 0x02014b50) {
      throw new Error('Invalid ZIP: corrupt central directory');
    }
    const method = view.getUint16(pos + 10, true);
    const compSize = view.getUint32(pos + 20, true);
    const nameLen = view.getUint16(pos + 28, true);
    const extraLen = view.getUint16(pos + 30, true);
    const commentLen = view.getUint16(pos + 32, true);
    const localOffset = view.getUint32(pos + 42, true);
    const name = getDecoder().decode(bytes.subarray(pos + 46, pos + 46 + nameLen));
    pos += 46 + nameLen + extraLen + commentLen;

    if (name.endsWith('/')) continue;
    if (method !== 0) {
      throw new Error(`Unsupported ZIP compression method (${method}) for ${name}`);
    }
    if (localOffset + 30 > bytes.length || view.getUint32(localOffset, true) !== 0x04034b50) {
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
