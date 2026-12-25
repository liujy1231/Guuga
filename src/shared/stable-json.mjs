// Order-insensitive JSON serialization for comparing in-memory objects with
// chrome.storage structured clones (storage restores object keys alphabetically).

function sortValue(value) {
  if (Array.isArray(value)) return value.map(sortValue);
  if (value && typeof value === 'object') {
    const out = {};
    for (const key of Object.keys(value).sort()) {
      if (value[key] !== undefined) out[key] = sortValue(value[key]);
    }
    return out;
  }
  return value;
}

export function canonicalJson(value) {
  if (value === undefined) return 'undefined';
  return JSON.stringify(sortValue(value));
}
