// Pure helpers enforcing core WebNote persistence and layout invariants (INV-01, INV-02, INV-04).

import { normUrl } from './url-rules.mjs';

export function computeCascadeCoords(
  baseX,
  baseY,
  width,
  height,
  occupiedCoords = [],
  viewport = { width: 800, height: 600 },
) {
  const vw = viewport?.width || 800;
  const vh = viewport?.height || 600;
  const maxX = Math.max(20, vw - width - 16);
  const maxY = Math.max(60, vh - height - 16);
  let x = Math.max(20, Math.min(baseX, maxX));
  let y = Math.max(60, Math.min(baseY, maxY));

  const step = 28;
  for (let i = 0; i < 14; i++) {
    const collides = occupiedCoords.some(
      (c) => Math.abs((c?.x ?? 60) - x) < 22 && Math.abs((c?.y ?? 120) - y) < 22,
    );
    if (!collides) break;
    x += step;
    y += step;
    if (x > maxX || y > maxY) {
      x = Math.max(20, Math.min(baseX + ((i + 1) * 18) % 160, maxX));
      y = Math.max(60, Math.min(baseY + ((i + 1) * 14) % 120, maxY));
    }
  }
  return { x, y };
}

// INV-01: Preserve note object identity so live editor closures stay bound to the persisted object.
export function mergeExternalNoteInPlace(localNote, extNote) {
  if (!localNote || typeof localNote !== 'object') {
    throw new TypeError('localNote must be an object');
  }
  if (!extNote || typeof extNote !== 'object') return localNote;
  Object.assign(localNote, extNote);
  return localNote;
}

// INV-02: Replace only the current normalized URL slice when writing page notes back to storage.
export function mergePageNotesForStorage(allStoredNotes, currentPageNotes, currentPageUrl) {
  const targetUrl = normUrl(currentPageUrl);
  const others = Array.isArray(allStoredNotes)
    ? allStoredNotes.filter((n) => normUrl(n?.url) !== targetUrl)
    : [];
  const current = Array.isArray(currentPageNotes) ? currentPageNotes : [];
  return [...others, ...current];
}
