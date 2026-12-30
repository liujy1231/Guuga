// content.js - Built from src/content/ via `npm run build`. Do not edit directly.
(() => {
  // src/content/icons.js
  var ICONS = {
    vert: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 8 4-4 4 4"/><path d="M7 4v16"/><path d="m13 16 4 4 4-4"/><path d="M17 20V4"/></svg>`,
    horiz: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m8 3-4 4 4 4"/><path d="M4 7h16"/><path d="m16 13 4 4-4 4"/><path d="M20 17H4"/></svg>`,
    list: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>`,
    plus: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
    cursor: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 3 7.07 16.97 2.51-7.39 7.39-2.51L3 3z"/><path d="m13 13 6 6"/></svg>`,
    pen: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>`,
    highlighter: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 11-6 6v3h9l3-3"/><path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/></svg>`,
    rect: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/></svg>`,
    circle: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/></svg>`,
    line: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m2 22 20-20"/></svg>`,
    arrow: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19L19 5"/><path d="M19 5v6m0-6H13"/></svg>`,
    censorGlass: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 12h18"/><path d="M12 3v18"/></svg>`,
    censorSolid: `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/></svg>`,
    undo: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/></svg>`,
    redo: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 7v6h-6"/><path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3L21 13"/></svg>`,
    eraser: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.4 5.4c1 1 1 2.5 0 3.4L17 17"/><path d="m22 21H7"/><path d="m5 11 9 9"/></svg>`,
    left: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>`,
    up: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>`,
    close: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
    pin: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="17" x2="12" y2="22"/><path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z"/></svg>`,
    pinned: `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="17" x2="12" y2="22"/><path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z"/></svg>`,
    palette: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.92 0 1.7-.72 1.7-1.65 0-.44-.19-.84-.49-1.15-.3-.3-.49-.71-.49-1.2 0-.92.73-1.64 1.63-1.64h2.9c3.04 0 5.5-2.43 5.5-5.46C22 5.4 17.53 2 12 2z"/></svg>`,
    more: `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg>`,
    compact: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
    note: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15.5 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3z"/><path d="M15 3v6h6"/><path d="M9 13h6"/><path d="M9 17h6"/></svg>`,
    expand: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/></svg>`,
    trash: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>`,
    refresh: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M3 21v-5h5"/></svg>`,
    tags: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>`,
    camera: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>`,
    crop: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/></svg>`,
    monitor: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
    target: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/></svg>`,
    clipboard: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/></svg>`,
    download: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
    focusExit: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`,
    ctxBold: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"/><path d="M6 12h9a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"/></svg>`,
    ctxItalic: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="4" x2="10" y2="4"/><line x1="14" y1="20" x2="5" y2="20"/><line x1="15" y1="4" x2="9" y2="20"/></svg>`,
    ctxStrike: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4H9a3 3 0 0 0-2.83 4"/><path d="M14 12a4 4 0 0 1 0 8H6"/><line x1="4" y1="12" x2="20" y2="12"/></svg>`,
    ctxHighlight: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m9 11-6 6v3h9l3-3"/><path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/></svg>`,
    ctxCode: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
    ctxMath: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6H6l6 6-6 6h12"/></svg>`,
    ctxComment: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></svg>`,
    ctxImage: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>`,
    ctxTable: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/></svg>`,
    ctxClear: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.4 5.4c1 1 1 2.5 0 3.4L17 17"/><path d="m22 21H7"/><path d="m5 11 9 9"/></svg>`,
    ctxLink: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
    ctxExtLink: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>`,
    ctxFormat: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m9.06 11.9 8.07-8.06a2.85 2.85 0 1 1 4.03 4.03l-8.06 8.08"/><path d="M7.07 14.94c-1.66 0-3 1.35-3 3.02 0 1.33-2.5 1.52-2 2.02 1.08 1.1 2.49 2.02 4 2.02 2.2 0 4-1.8 4-4.04a3.01 3.01 0 0 0-3-3.02z"/></svg>`,
    ctxParagraph: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M13 4v16"/><path d="M17 4v16"/><path d="M19 4H9.5a4.5 4.5 0 0 0 0 9H13"/></svg>`,
    ctxInsert: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M11 12H3"/><path d="M16 6H3"/><path d="M16 18H3"/><path d="M18 9v6"/><path d="M21 12h-6"/></svg>`,
    ctxCut: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.12 15.88"/><path d="M14.47 14.48 20 20"/><path d="M8.12 8.12 12 12"/></svg>`,
    ctxCopy: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>`,
    ctxPaste: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/></svg>`,
    ctxPastePlain: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M9 12h6"/><path d="M12 12v5"/></svg>`,
    ctxSelectAll: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="3 2.5"><rect width="16" height="16" x="4" y="4" rx="2"/></svg>`,
    ctxChevron: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>`,
    ctxCheck: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    ctxUl: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><line x1="9" y1="6" x2="20" y2="6"/><line x1="9" y1="12" x2="20" y2="12"/><line x1="9" y1="18" x2="20" y2="18"/><circle cx="4.5" cy="6" r="1" fill="currentColor"/><circle cx="4.5" cy="12" r="1" fill="currentColor"/><circle cx="4.5" cy="18" r="1" fill="currentColor"/></svg>`,
    ctxOl: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><line x1="10" y1="6" x2="21" y2="6"/><line x1="10" y1="12" x2="21" y2="12"/><line x1="10" y1="18" x2="21" y2="18"/><path d="M4 6h1v4"/><path d="M4 10h2"/><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"/></svg>`,
    ctxTodo: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect width="16" height="16" x="4" y="4" rx="2"/><path d="m9 12 2 2 4-4"/></svg>`,
    ctxH1: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h8"/><path d="M4 18V6"/><path d="M12 18V6"/><path d="m17 12 3-2v8"/></svg>`,
    ctxH2: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h8"/><path d="M4 18V6"/><path d="M12 18V6"/><path d="M21 18h-4c0-4 4-3 4-6 0-1.5-2-2.5-4-1"/></svg>`,
    ctxH3: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h8"/><path d="M4 18V6"/><path d="M12 18V6"/><path d="M17.5 10.5c1.7-1 3.5 0 3.5 1.5a2 2 0 0 1-2 2"/><path d="M17 17.5c2 1.5 4 .3 4-1.5a2 2 0 0 0-2-2"/></svg>`,
    ctxH4: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h8"/><path d="M4 18V6"/><path d="M12 18V6"/><path d="M17 10v4h4"/><path d="M21 10v8"/></svg>`,
    ctxH5: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h8"/><path d="M4 18V6"/><path d="M12 18V6"/><path d="M17 13v-3h4"/><path d="M17 17.7c.4.2.8.3 1.3.3 1.5 0 2.7-1.1 2.7-2.5S19.8 13 18.3 13H17"/></svg>`,
    ctxH6: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h8"/><path d="M4 18V6"/><path d="M12 18V6"/><circle cx="19" cy="16" r="2"/><path d="M20 10c-2 2-3 3.5-3 6"/></svg>`,
    ctxBody: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="16" y2="12"/><line x1="4" y1="17" x2="18" y2="17"/></svg>`,
    ctxQuote: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M10 11h-4a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v6c0 2.667-1.333 4.333-4 5"/><path d="M19 11h-4a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v6c0 2.667-1.333 4.333-4 5"/></svg>`,
    ctxFootnote: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3v4a1 1 0 0 0 1 1h4"/><path d="M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2z"/><path d="M9 17h6"/><path d="M9 13h3"/></svg>`,
    ctxHr: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="12" x2="20" y2="12"/></svg>`,
    ctxMathBlock: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M15 8H9l3 4-3 4h6"/></svg>`,
    ctxRowAbove: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="10" x="3" y="10" rx="2"/><path d="M12 3v4"/><path d="M10 5h4"/></svg>`,
    ctxRowBelow: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="10" x="3" y="4" rx="2"/><path d="M12 17v4"/><path d="M10 19h4"/></svg>`,
    ctxColLeft: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect width="10" height="18" x="10" y="3" rx="2"/><path d="M3 12h4"/><path d="M5 10v4"/></svg>`,
    ctxColRight: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect width="10" height="18" x="4" y="3" rx="2"/><path d="M17 12h4"/><path d="M19 10v4"/></svg>`,
    ctxArrowUp: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>`,
    ctxArrowDown: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="m19 12-7 7-7-7"/></svg>`,
    ctxArrowLeft: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>`,
    ctxArrowRight: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`,
    ctxAlignLeft: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="14" y2="12"/><line x1="4" y1="18" x2="18" y2="18"/></svg>`,
    ctxAlignCenter: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="7" y1="12" x2="17" y2="12"/><line x1="5" y1="18" x2="19" y2="18"/></svg>`,
    ctxAlignRight: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="10" y1="12" x2="20" y2="12"/><line x1="6" y1="18" x2="20" y2="18"/></svg>`,
    ctxSortAsc: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m3 8 4-4 4 4"/><path d="M7 4v16"/><path d="M11 12h4"/><path d="M11 16h7"/><path d="M11 20h10"/></svg>`,
    ctxSortDesc: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m3 16 4 4 4-4"/><path d="M7 20V4"/><path d="M11 4h10"/><path d="M11 8h7"/><path d="M11 12h4"/></svg>`,
    ctxTrash: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>`,
    ctxVideo: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="15" height="12" x="2" y="6" rx="2"/><path d="m17 10 5-3v10l-5-3Z"/></svg>`,
    ctxVideoPick: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="14" x="3" y="5" rx="2" stroke-dasharray="4 2"/><path d="m10 9 5 3-5 3Z"/></svg>`,
    tblGripHoriz: `<svg width="14" height="10" viewBox="0 0 18 10" fill="currentColor" aria-hidden="true"><circle cx="4" cy="3" r="1.35"/><circle cx="9" cy="3" r="1.35"/><circle cx="14" cy="3" r="1.35"/><circle cx="4" cy="7" r="1.35"/><circle cx="9" cy="7" r="1.35"/><circle cx="14" cy="7" r="1.35"/></svg>`,
    tblGripVert: `<svg width="10" height="14" viewBox="0 0 10 18" fill="currentColor" aria-hidden="true"><circle cx="3" cy="4" r="1.35"/><circle cx="7" cy="4" r="1.35"/><circle cx="3" cy="9" r="1.35"/><circle cx="7" cy="9" r="1.35"/><circle cx="3" cy="14" r="1.35"/><circle cx="7" cy="14" r="1.35"/></svg>`,
    tblGripBlock: `<svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor" aria-hidden="true"><circle cx="3" cy="3" r="1.35"/><circle cx="7" cy="3" r="1.35"/><circle cx="3" cy="7" r="1.35"/><circle cx="7" cy="7" r="1.35"/></svg>`,
    tblAddPlus: `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
    globe: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`
  };
  var NOTE_COLORS = [
    { v: null, bg: "#ffffff", label: "默认", labelKey: "color.default" },
    { v: "#fef9c3", bg: "#fef9c3", label: "淡黄", labelKey: "color.yellow" },
    { v: "#dcfce7", bg: "#dcfce7", label: "淡绿", labelKey: "color.green" },
    { v: "#dbeafe", bg: "#dbeafe", label: "淡蓝", labelKey: "color.blue" },
    { v: "#fce7f3", bg: "#fce7f3", label: "淡粉", labelKey: "color.pink" },
    { v: "#ede9fe", bg: "#ede9fe", label: "淡紫", labelKey: "color.purple" },
    { v: "#ffedd5", bg: "#ffedd5", label: "淡橙", labelKey: "color.orange" },
    { v: "#f1f5f9", bg: "#f1f5f9", label: "淡灰", labelKey: "color.gray" }
  ];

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

  // src/content/state.js
  var WN_INSTANCE_ID = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  var state = {
    uiLanguage: "auto",
    locale: "zh-CN",
    notes: [],
    globalNotes: [],
    highlights: [],
    rules: { hiddenUrls: [] },
    shadow: null,
    activeNoteId: null,
    currentHoveredImg: null,
    lastImageTarget: null,
    currentHoveredFormula: null,
    lastFormulaTarget: null,
    selectedFormulaEl: null,
    formulaDragCandidate: null,
    isPointerInPage: false,
    boundCommands: {},
    lastClipTriggerAt: 0,
    customShortcuts: { clipToNote: null, newFocusNote: null, videoScreenshot: null },
    lockedVideoState: null,
    videoSourcePrefs: {},
    lastMousePos: null,
    sidebarSort: "date-desc",
    sidebarGroup: "none",
    drawings: [],
    activeTool: "cursor",
    activeColor: "#ef4444",
    activeHlColor: "#fef08a",
    selectedDrawingId: null,
    toolbarState: { x: null, y: 20, min: true, vert: false, hidden: false },
    onboardingPending: false,
    onboardingDone: true,
    onboardingTourActive: false,
    onboardingTourState: null,
    lastShadowPasteSeq: 0,
    lastShadowCopySeq: 0,
    lastShadowCutSeq: 0,
    initDone: false,
    initPromise: null,
    hostObserver: null,
    urlExclusionOverridden: false,
    isToolbarDragging: false,
    lastNormUrl: "",
    hostCssReady: false,
    cachedContentCssText: null,
    lastRenderedDrawingsKey: "",
    scrollSyncRaf: null,
    undoStack: [],
    redoStack: [],
    isEraserDragging: false,
    pageNotesHidden: false,
    lastTarget: null,
    lastPageRange: null,
    lastSelectionSnapshot: null,
    lastPageMouseDownAt: 0,
    navWatchersBound: false
  };
  var hooks = {
    showToast: () => {
    },
    getShadowSelection: () => null,
    extractFormulaTexFromElement: () => null,
    domNodeToMarkdown: () => "",
    parseHtmlTablesToMarkdown: null
  };
  function getLocale() {
    return state.locale;
  }
  function setLocaleFromPref(pref, browserLang = "") {
    state.uiLanguage = normalizeLanguagePref(pref);
    state.locale = resolveLocale(state.uiLanguage, browserLang);
    return state.locale;
  }
  function t2(key, vars) {
    return t(state.locale, key, vars);
  }
  function normalizeShortcutKey(e) {
    if (!e) return "";
    if (e.key && e.key !== "Process") return e.key.toLowerCase();
    if (e.code?.startsWith("Key")) return e.code.slice(3).toLowerCase();
    if (e.code?.startsWith("Digit")) return e.code.slice(5);
    return "";
  }

  // src/shared/url-rules.mjs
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

  // src/shared/table-core.mjs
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
    const t3 = (line || "").trim().replace(/｜/g, "|").replace(/[–—]/g, "--");
    if (!t3 || !t3.includes("-")) return false;
    if (/^\|\s*:?-{2,}:?\s*\|$/.test(t3)) return true;
    return /^\|?(?:\s*:?-+:?\s*\|)+\s*:?-+:?\s*\|?$/.test(t3);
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

  // src/content/parsers.js
  function escapeHtml(str) {
    return (str || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function markdownToPlainPreview(md, maxLen = 60) {
    if (!md) return "";
    const hasImg = /!\[[^\]]*\]\([^)]+\)/.test(md);
    const s = md.replace(/!\[[^\]]*\]\([^)]+\)/g, "").replace(/%%[\s\S]*?%%/g, "").replace(/<\/?small>/gi, "").replace(/```[\s\S]*?```/g, t2("parser.codePreview")).replace(/\$\$([\s\S]*?)\$\$/g, "[$1]").replace(/\$([^$\n]+)\$/g, "$1").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/(\*\*|~~|==|`|\*)/g, "").replace(/^\s{0,3}(?:#{1,6}\s+|>\s+|-\s+\[[ xX]\]\s+|-\s+|\d+\.\s+)/gm, "").replace(/\s+/g, " ").trim();
    const full = ((hasImg ? `${t2("parser.imagePreview")} ` : "") + s).trim();
    return maxLen && full.length > maxLen ? full.slice(0, maxLen) : full;
  }
  function legacyHtmlToMarkdown(html) {
    const div = document.createElement("div");
    div.innerHTML = html;
    return hooks.domNodeToMarkdown(div).replace(/\n{3,}/g, "\n\n").trim();
  }
  function parseImageRowLine(trimmedLine) {
    const s = (trimmedLine || "").trim();
    if (!s || !s.includes("![")) return null;
    const re = /(?:(\[((?:\d{1,2}:)?\d{1,2}:\d{2})\]\((https?:\/\/[^)\s]+)\))\s+)?!\[([^\]]*)\]\(((?:https?:\/\/|data:image\/|blob:|wn-asset:\/\/)[^)\s]+)\)/g;
    const items = [];
    let lastIdx = 0;
    let m;
    while ((m = re.exec(s)) !== null) {
      const gap = s.slice(lastIdx, m.index);
      if (gap && !/^\s*$/.test(gap)) return null;
      let rawAlt = m[4] || "image";
      let widthPx = "";
      const wm = rawAlt.match(/^(.*)\|(\d+)$/);
      if (wm) {
        rawAlt = wm[1] || "image";
        widthPx = wm[2];
      }
      items.push({
        tsLabel: m[2] || "",
        tsUrl: m[3] || "",
        alt: rawAlt,
        widthPx,
        src: m[5]
      });
      lastIdx = re.lastIndex;
    }
    if (!items.length || !/^\s*$/.test(s.slice(lastIdx))) return null;
    return items;
  }
  function appendCaptionBodyLines(out, lines) {
    let fence = null;
    for (const line of lines) {
      if (fence) {
        out.push(line);
        if (isFenceClose(line, fence.char, fence.len)) fence = null;
        continue;
      }
      const openFence = matchFenceOpen(line);
      if (openFence) {
        fence = openFence;
        out.push(line);
        continue;
      }
      const trimmed = line.trim();
      if (!trimmed) continue;
      if (parseImageRowLine(trimmed)) {
        out.push(trimmed);
        continue;
      }
      const splitImages = trimmed.replace(/(!\[[^\]]*\]\((?:https?:\/\/|data:image\/|blob:|wn-asset:\/\/)[^)\s]+\))/g, "\n$1\n").split("\n");
      for (const part of splitImages) {
        const segment = part.trim();
        if (!segment) continue;
        if (parseImageRowLine(segment)) out.push(segment);
        else out.push(`<small>${segment}</small>`);
      }
    }
  }
  function normalizeCaptionMarkup(md) {
    const lines = String(md || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
    const out = [];
    let outerFence = null;
    for (let i = 0; i < lines.length; ) {
      const line = lines[i];
      if (outerFence) {
        out.push(line);
        if (isFenceClose(line, outerFence.char, outerFence.len)) outerFence = null;
        i++;
        continue;
      }
      const openFence = matchFenceOpen(line);
      if (openFence) {
        outerFence = openFence;
        out.push(line);
        i++;
        continue;
      }
      const open = line.match(/^(\s*)<small\b[^>]*>(.*)$/i);
      if (!open) {
        out.push(line);
        i++;
        continue;
      }
      const captured = [line];
      const body = [];
      let innerFence = null;
      let closed = false;
      let suffix = "";
      const firstClose = open[2].match(/^([\s\S]*?)<\/small\s*>([\s\S]*)$/i);
      if (firstClose) {
        body.push(firstClose[1]);
        suffix = firstClose[2];
        closed = true;
      } else {
        body.push(open[2]);
        while (++i < lines.length) {
          const next = lines[i];
          captured.push(next);
          if (innerFence) {
            body.push(next);
            if (isFenceClose(next, innerFence.char, innerFence.len)) innerFence = null;
            continue;
          }
          const bodyFence = matchFenceOpen(next);
          if (bodyFence) {
            innerFence = bodyFence;
            body.push(next);
            continue;
          }
          const close = next.match(/^([\s\S]*?)<\/small\s*>([\s\S]*)$/i);
          if (close) {
            body.push(close[1]);
            suffix = close[2];
            closed = true;
            break;
          }
          body.push(next);
        }
      }
      if (!closed) {
        out.push(...captured);
        continue;
      }
      if (open[1].trim()) out.push(open[1].trim());
      appendCaptionBodyLines(out, body);
      if (suffix.trim()) out.push(suffix.trim());
      i++;
    }
    return out.join("\n");
  }
  function parseTimestampSec(label) {
    const m = (label || "").trim().match(/^(?:(\d{1,2}):)?(\d{1,2}):(\d{2})$/);
    if (!m) return 0;
    return m[1] ? Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) : Number(m[2]) * 60 + Number(m[3]);
  }
  function joinLatexTokens(parts) {
    let out = "";
    for (const p of parts) {
      if (!p) continue;
      if (/\\[a-zA-Z]+$/.test(out) && /^[a-zA-Z0-9]/.test(p)) out += " " + p;
      else out += p;
    }
    return out;
  }
  function normalizeAiMarkdown2(raw) {
    return normalizeAiMarkdown(raw, {
      parseHtmlTable: (html) => hooks.parseHtmlTablesToMarkdown?.(html) ?? null
    });
  }
  function buildVideoTimestampUrl2(pageUrl, seconds) {
    const base = pageUrl || (typeof location !== "undefined" ? location.href : "");
    return buildVideoTimestampUrl(base, seconds);
  }
  function stripVideoTimeParam2(rawUrl) {
    const base = typeof location !== "undefined" ? location.href : void 0;
    return stripVideoTimeParam(rawUrl, base);
  }
  function migrateNote(note) {
    if (!note.tags) note.tags = [];
    if (!note.title) note.title = note.scope === "global" ? t2("parser.globalNoteTitle") : t2("parser.untitledNote");
    if (note.color === void 0) note.color = null;
    if (note.pinnedToSelector !== void 0 || note.pinned === void 0) {
      note.pinned = false;
      delete note.pinnedToSelector;
      note.x = Math.max(20, Math.min(note.x || 80, 500));
      note.y = Math.max(60, Math.min(note.y || 100, 400));
    }
    if (note.scope === "global") {
      note.pinned = false;
      delete note.scrollSelector;
    }
    if (typeof note.pageX !== "number" || !Number.isFinite(note.pageX)) {
      note.pageX = (note.x || 80) + ((typeof window !== "undefined" ? window.scrollX : 0) || 0);
    }
    if (typeof note.pageY !== "number" || !Number.isFinite(note.pageY)) {
      note.pageY = (note.y || 100) + ((typeof window !== "undefined" ? window.scrollY : 0) || 0);
    }
    if (!["full", "focus", "icon"].includes(note.displayMode)) note.displayMode = "full";
    if (typeof note.opacity !== "number" || isNaN(note.opacity)) note.opacity = 0.76;
    note.width = typeof note.width === "number" && isFinite(note.width) ? Math.max(150, note.width) : 320;
    note.height = typeof note.height === "number" && isFinite(note.height) ? Math.max(120, note.height) : 250;
    if (typeof note.content === "string" && note.content && /<(div|p|br|strong|em|h[1-6]|ul|ol|li|blockquote|img|code|del|span) /i.test(note.content)) {
      note.content = legacyHtmlToMarkdown(note.content);
    }
    return note;
  }

  // src/content/onboarding-steps.js
  function getTourDemoTitle(t3) {
    return t3("tour.demoTitle");
  }
  function getTourDemoContent(t3) {
    return t3("tour.demoContent");
  }
  var STEP_SPECS = [
    { id: "capsule", n: 1, interactive: false },
    { id: "create-page", n: 2, interactive: true },
    { id: "create-global", n: 3, interactive: true },
    { id: "note-header", n: 4, interactive: true },
    { id: "note-opacity", n: 5, interactive: true },
    { id: "note-editor", n: 6, interactive: true },
    { id: "drawbar-tools", n: 7, interactive: false },
    { id: "floating-orbs", n: 8, interactive: false },
    { id: "shortcuts-clip", n: 9, interactive: true, centered: true },
    { id: "settings-vault", n: 10, interactive: true }
  ];
  function getOnboardingSteps(t3) {
    return STEP_SPECS.map((s) => ({
      id: s.id,
      phase: t3(`tour.step${s.n}.phase`),
      title: t3(`tour.step${s.n}.title`),
      body: t3(`tour.step${s.n}.body`),
      hint: t3(`tour.step${s.n}.hint`),
      interactive: s.interactive,
      ...s.centered ? { centered: true } : {}
    }));
  }
  function buildShortcutsStepBodyHtml(st, { t: t3, boundCommands = {}, escapeHtml: escapeHtml2 }) {
    const done = st?.step9Done || {};
    const unbound = t3("tour.step9.unbound");
    const tried = t3("tour.step9.tried");
    const kFocus = boundCommands["new-focus-note"] || unbound;
    const kClip = boundCommands["clip-to-note"] || unbound;
    const kVideo = boundCommands["video-screenshot"] || unbound;
    const rows = [
      { key: "focus", title: t3("tour.step9.focusTitle"), desc: t3("tour.step9.focusDesc"), label: done.focus ? tried : kFocus },
      { key: "clip", title: t3("tour.step9.clipTitle"), desc: t3("tour.step9.clipDesc"), label: done.clip ? tried : kClip },
      { key: "video", title: t3("tour.step9.videoTitle"), desc: t3("tour.step9.videoDesc"), label: done.video ? tried : kVideo }
    ];
    const rowsHtml = rows.map((r) => `
    <div class="wn-tour-kbd-row ${done[r.key] ? "is-done" : ""}" data-try-row="${r.key}">
      <div class="wn-tour-kbd-info">
        <strong>${escapeHtml2(r.title)}</strong>
        <span>${escapeHtml2(r.desc)}</span>
      </div>
      <button type="button" class="wn-tour-kbd-btn" data-tour-try="${r.key}">${escapeHtml2(r.label)}</button>
    </div>`).join("");
    return `<div class="wn-tour-kbd-list">${rowsHtml}
    <div class="wn-tour-sample-clip">${escapeHtml2(t3("tour.step9.clipSample"))}</div>
  </div>`;
  }
  var TOUR_ROOT_HTML = `
  <svg class="wn-tour-mask" aria-hidden="true">
    <defs>
      <mask id="wn-tour-hole">
        <rect x="0" y="0" width="100%" height="100%" fill="white"/>
        <rect class="wn-tour-cutout" x="0" y="0" width="0" height="0" rx="14" ry="14" fill="black"/>
      </mask>
    </defs>
    <rect x="0" y="0" width="100%" height="100%" fill="rgba(15, 23, 42, 0.48)" mask="url(#wn-tour-hole)"/>
  </svg>
  <div class="wn-tour-block t"></div>
  <div class="wn-tour-block b"></div>
  <div class="wn-tour-block l"></div>
  <div class="wn-tour-block r"></div>
  <div class="wn-tour-ring"></div>
  <div class="wn-tour-card" role="dialog" aria-modal="true">
    <div class="wn-tour-head">
      <span class="wn-tour-step-badge"></span>
      <div class="wn-tour-head-actions">
        <button type="button" class="wn-tour-lang-btn"></button>
        <button type="button" class="wn-tour-skip"></button>
      </div>
    </div>
    <div class="wn-tour-progress"><div class="wn-tour-progress-fill"></div></div>
    <h3 class="wn-tour-title"></h3>
    <div class="wn-tour-body"></div>
    <div class="wn-tour-hint"></div>
    <div class="wn-tour-quick-links hidden">
      <button type="button" class="wn-tour-btn" data-tour-link="#settings"></button>
      <button type="button" class="wn-tour-btn" data-tour-link="#obsidian"></button>
    </div>
    <div class="wn-tour-foot">
      <div class="wn-tour-dots"></div>
      <div class="wn-tour-actions">
        <button type="button" class="wn-tour-btn" data-tour-act="prev"></button>
        <button type="button" class="wn-tour-btn primary" data-tour-act="next"></button>
      </div>
    </div>
  </div>
`;
  var ROUND_STEPS = /* @__PURE__ */ new Set(["create-page", "create-global", "settings-vault", "floating-orbs"]);
  var SIDE_STEPS = /* @__PURE__ */ new Set(["note-header", "note-opacity", "note-editor"]);
  function computeTourSpotlightLayout({ step, targetRect, vw, vh, cardOffsetHeight, hasStep9Spotlight }) {
    if (step.centered && !hasStep9Spotlight) {
      const cw2 = Math.min(368, vw - 24);
      const ch2 = cardOffsetHeight || 280;
      return {
        centered: true,
        cardWidth: cw2,
        cx: Math.max(12, Math.round((vw - cw2) / 2)),
        cy: Math.max(12, Math.round((vh - ch2) / 2))
      };
    }
    let rx = Math.round(vw / 2 - 140), ry = 80, rw = 280, rh = 56;
    if (targetRect && targetRect.width > 0 && targetRect.height > 0) {
      const pad = ROUND_STEPS.has(step.id) ? 6 : 8;
      rx = Math.max(4, Math.round(targetRect.left - pad));
      ry = Math.max(4, Math.round(targetRect.top - pad));
      const right = Math.min(vw - 4, Math.round(targetRect.right + pad));
      const bottom = Math.min(vh - 4, Math.round(targetRect.bottom + pad));
      rw = Math.max(24, right - rx);
      rh = Math.max(24, bottom - ry);
    }
    const radius = ROUND_STEPS.has(step.id) ? Math.round(Math.min(rw, rh) / 2) : step.id === "capsule" || step.id === "drawbar-tools" ? 24 : 14;
    const cw = Math.min(348, vw - 24);
    const ch = cardOffsetHeight || 240;
    const gap = 14;
    let cx = rx;
    let cy = ry + rh + gap;
    if (SIDE_STEPS.has(step.id) || hasStep9Spotlight) {
      if (rx + rw + gap + cw <= vw - 12) {
        cx = rx + rw + gap;
        cy = Math.max(12, Math.min(ry, vh - ch - 12));
      } else if (rx - gap - cw >= 12) {
        cx = rx - gap - cw;
        cy = Math.max(12, Math.min(ry, vh - ch - 12));
      } else {
        cx = Math.max(12, Math.min(rx, vw - cw - 12));
        cy = ry + rh + gap + ch <= vh - 12 ? ry + rh + gap : Math.max(12, ry - ch - gap);
      }
    } else {
      if (cy + ch > vh - 12) {
        cy = ry - ch - gap >= 12 ? ry - ch - gap : Math.max(12, vh - ch - 12);
      }
      cx = step.id === "drawbar-tools" || step.id === "floating-orbs" ? Math.max(12, Math.min(Math.round(rx + rw / 2 - cw / 2), vw - cw - 12)) : Math.max(12, Math.min(rx + rw - cw, vw - cw - 12));
    }
    return {
      centered: false,
      rx,
      ry,
      rw,
      rh,
      radius,
      cardWidth: null,
      cx: Math.round(cx),
      cy: Math.round(cy)
    };
  }
  function applyTourSpotlightDOM(root, layout, vw, vh) {
    const cutout = root.querySelector(".wn-tour-cutout");
    const ring = root.querySelector(".wn-tour-ring");
    const card = root.querySelector(".wn-tour-card");
    const setBlock = (sel, x, y, w, h) => {
      const b = root.querySelector(sel);
      if (!b) return;
      b.style.left = `${Math.max(0, x)}px`;
      b.style.top = `${Math.max(0, y)}px`;
      b.style.width = `${Math.max(0, w)}px`;
      b.style.height = `${Math.max(0, h)}px`;
    };
    if (layout.centered) {
      if (cutout) ["x", "y", "width", "height"].forEach((a) => cutout.setAttribute(a, "0"));
      if (ring) ring.style.display = "none";
      setBlock(".wn-tour-block.t", 0, 0, vw, vh);
      [".b", ".l", ".r"].forEach((s) => setBlock(`.wn-tour-block${s}`, 0, 0, 0, 0));
    } else {
      const { rx, ry, rw, rh, radius } = layout;
      if (ring) {
        ring.style.display = "";
        ring.style.left = `${rx}px`;
        ring.style.top = `${ry}px`;
        ring.style.width = `${rw}px`;
        ring.style.height = `${rh}px`;
        ring.style.borderRadius = `${radius}px`;
      }
      if (cutout) {
        cutout.setAttribute("x", String(rx));
        cutout.setAttribute("y", String(ry));
        cutout.setAttribute("width", String(rw));
        cutout.setAttribute("height", String(rh));
        cutout.setAttribute("rx", String(radius));
        cutout.setAttribute("ry", String(radius));
      }
      setBlock(".wn-tour-block.t", 0, 0, vw, ry);
      setBlock(".wn-tour-block.b", 0, ry + rh, vw, vh - (ry + rh));
      setBlock(".wn-tour-block.l", 0, ry, rx, rh);
      setBlock(".wn-tour-block.r", rx + rw, ry, vw - (rx + rw), rh);
    }
    if (card) {
      card.style.width = layout.cardWidth ? `${layout.cardWidth}px` : "";
      card.style.left = `${layout.cx}px`;
      card.style.top = `${layout.cy}px`;
    }
  }
  function openNotePaletteDropdown(noteEl) {
    if (!noteEl) return null;
    const dp = noteEl.querySelector(".nc-dp");
    if (!dp) return null;
    dp.classList.remove("hidden");
    dp.style.left = "";
    dp.style.right = "0";
    const noteRect = noteEl.getBoundingClientRect();
    const dpRect = dp.getBoundingClientRect();
    const wrapRect = dp.parentElement.getBoundingClientRect();
    if (dpRect.left < noteRect.left + 8) {
      dp.style.right = "auto";
      dp.style.left = `${Math.round(noteRect.left + 8 - wrapRect.left)}px`;
    } else if (dpRect.right > noteRect.right - 8) {
      dp.style.right = "auto";
      dp.style.left = `${Math.round(noteRect.right - 8 - dpRect.width - wrapRect.left)}px`;
    }
    return dp;
  }

  // src/content/onboarding-tour.js
  function createOnboardingTour(deps) {
    const {
      state: state2,
      normUrl: normUrl2,
      createNote,
      deleteNoteInstance,
      closeDropdowns,
      applyToolbarStateToDOM,
      applyPageNotesVisibility,
      refreshBoundCommands,
      createFocusNoteAtCursor,
      clipToActiveNote,
      triggerVideoScreenshot,
      hasVideoSource,
      showToast: showToast2,
      saveNote,
      updateSidebarList,
      onLocaleChanged
    } = deps;
    const clearTourAdvanceTimer = (st) => {
      if (st?.advancingTimer) {
        clearTimeout(st.advancingTimer);
        st.advancingTimer = null;
      }
    };
    function showTourPositiveHint(msg) {
      const hintEl = state2.shadow?.querySelector("#wn-tour-root .wn-tour-hint");
      if (!hintEl) return;
      hintEl.textContent = msg;
      hintEl.classList.add("is-success");
      hintEl.style.display = "";
    }
    function notifyOnboardingOpacityChange(pct) {
      if (!state2.onboardingTourActive || state2.onboardingTourState?.stepId !== "note-opacity") return;
      showTourPositiveHint(pct <= 1 ? t2("tour.hint.opacityZero") : t2("tour.hint.opacityValue", { pct }));
    }
    function notifyOnboardingPaletteInteraction(msg) {
      if (!state2.onboardingTourActive || state2.onboardingTourState?.stepId !== "note-opacity") return;
      showTourPositiveHint(t2("tour.hint.palette", { msg }));
    }
    function advanceOnboardingTourFromAction(expectedStepId, createdNote = null) {
      if (!state2.onboardingTourActive || !state2.onboardingTourState) return;
      const st = state2.onboardingTourState;
      if (createdNote?.id) st.focusNoteId = createdNote.id;
      if (st.stepId !== expectedStepId) return;
      clearTourAdvanceTimer(st);
      showTourPositiveHint(expectedStepId === "create-page" ? t2("tour.hint.createdPage") : t2("tour.hint.createdGlobal"));
      st.advancingTimer = setTimeout(() => {
        st.advancingTimer = null;
        if (!state2.onboardingTourActive || state2.onboardingTourState !== st || st.stepId !== expectedStepId) return;
        const steps = getOnboardingSteps(t2);
        st.stepIndex = Math.min(steps.length - 1, st.stepIndex + 1);
        renderOnboardingStep();
      }, 360);
    }
    function ensureTourDemoNoteData(st) {
      const pool = [...state2.notes, ...state2.globalNotes];
      if (st?.focusNoteId) {
        const found = pool.find((n) => n.id === st.focusNoteId);
        if (found) return found;
      }
      const cur = normUrl2(location.href);
      const existing = pool.find((n) => (n.scope === "global" || normUrl2(n.url) === cur) && n.displayMode !== "icon");
      if (existing) {
        st.focusNoteId = existing.id;
        return existing;
      }
      const demoTitle = getTourDemoTitle(t2);
      const demoContent = getTourDemoContent(t2);
      const demo = createNote({
        x: Math.max(40, Math.round((window.innerWidth || 960) * 0.12)),
        y: 96,
        width: 332,
        height: 268,
        exactPos: true,
        scope: "page",
        title: demoTitle,
        content: demoContent,
        focus: false
      });
      st.tourDemoNoteId = demo.id;
      st.tourDemoTitleBaseline = demoTitle;
      st.tourDemoBaseline = demoContent;
      st.focusNoteId = demo.id;
      return demo;
    }
    function syncDemoNoteLocale(prevTitle, prevContent) {
      const st = state2.onboardingTourState;
      if (!st?.tourDemoNoteId) return;
      const demo = state2.notes.find((n) => n.id === st.tourDemoNoteId) || state2.globalNotes.find((n) => n.id === st.tourDemoNoteId);
      if (!demo) return;
      const nextTitle = getTourDemoTitle(t2);
      const nextContent = getTourDemoContent(t2);
      let changed = false;
      const titleMatchesBase = (demo.title || "") === (st.tourDemoTitleBaseline || prevTitle || "");
      if (titleMatchesBase && prevTitle && demo.title === prevTitle) {
        demo.title = nextTitle;
        st.tourDemoTitleBaseline = nextTitle;
        changed = true;
      }
      const curTrim = (demo.content || "").trim();
      const baseTrim = (st.tourDemoBaseline || prevContent || "").trim();
      if (prevContent && curTrim === baseTrim && curTrim === prevContent.trim()) {
        demo.content = nextContent;
        st.tourDemoBaseline = nextContent;
        changed = true;
      }
      if (!changed) return;
      const el = state2.shadow?.querySelector(`#note-${demo.id}`);
      if (el) {
        const inp = el.querySelector(".t-inp");
        if (inp && inp.readOnly) inp.value = demo.title;
        const fi = el.querySelector(".note-float-icon");
        if (fi) fi.setAttribute("data-title", demo.title || t2("note.untitled"));
        if (el._wnReloadContent) el._wnReloadContent(demo.content || "");
      }
      saveNote?.(demo);
      updateSidebarList?.();
    }
    function ensureTourDemoNote(st) {
      const target = getTourTargetElement("note-header");
      if (target) return target;
      const demo = ensureTourDemoNoteData(st);
      return state2.shadow?.querySelector(`#note-${demo.id}`) || null;
    }
    function getTourTargetElement(stepId) {
      const shadow = state2.shadow;
      if (!shadow) return null;
      if (stepId === "capsule") return shadow.querySelector("#webnote-quick-capsule");
      if (stepId === "create-page" || stepId === "create-global") return shadow.querySelector("#wn-qc-add");
      if (stepId === "settings-vault") return shadow.querySelector("#wn-qc-set");
      if (stepId === "drawbar-tools" || stepId === "floating-orbs") return shadow.querySelector("#webnote-drawbar");
      if (stepId === "shortcuts-clip" && state2.onboardingTourState?.step9SpotlightId) {
        return shadow.querySelector(`#note-${state2.onboardingTourState.step9SpotlightId}`);
      }
      if (stepId === "note-header" || stepId === "note-opacity" || stepId === "note-editor") {
        const pref = state2.onboardingTourState?.focusNoteId ? shadow.querySelector(`#note-${state2.onboardingTourState.focusNoteId}`) : null;
        const noteEl = pref && !pref.classList.contains("wn-page-hidden") ? pref : shadow.querySelector(".webnote-sticky:not(.m-icon):not(.wn-page-hidden)") || shadow.querySelector(".webnote-sticky:not(.wn-page-hidden)");
        if (!noteEl) return null;
        if (stepId === "note-header") return noteEl.querySelector(".nh") || noteEl;
        if (stepId === "note-opacity") return noteEl.querySelector(".nc-dp:not(.hidden)") || noteEl;
        if (stepId === "note-editor") return noteEl.querySelector(".nb-wrap") || noteEl;
      }
      return null;
    }
    function completeOnboardingShortcutTry(kind, targetNote = null, opts = {}) {
      if (!state2.onboardingTourActive || !state2.onboardingTourState || state2.onboardingTourState.stepId !== "shortcuts-clip") return;
      const st = state2.onboardingTourState;
      if (!st.step9Done) st.step9Done = { focus: false, clip: false, video: false };
      st.step9Done[kind] = true;
      if (kind === "focus" && targetNote?.id) {
        st.tourTempFocusNoteId = targetNote.id;
        st.step9SpotlightId = targetNote.id;
      } else if (targetNote?.id) {
        st.step9SpotlightId = targetNote.id;
      }
      const root = state2.shadow?.querySelector("#wn-tour-root");
      if (!root) return;
      const row = root.querySelector(`[data-try-row="${kind}"]`);
      if (row) row.classList.add("is-done");
      const btn = root.querySelector(`[data-tour-try="${kind}"]`);
      if (btn) btn.textContent = t2("tour.step9.tried");
      if (opts.customHint) {
        showTourPositiveHint(opts.customHint);
      } else {
        const labelMap = {
          focus: t2("tour.step9.toastFocus"),
          clip: t2("tour.step9.toastClip"),
          video: t2("tour.step9.toastVideo")
        };
        showTourPositiveHint(t2("tour.step9.toastHint", { msg: labelMap[kind] || t2("tour.step9.toastDefault") }));
      }
      const nextBtn = root.querySelector('[data-tour-act="next"]');
      if (nextBtn) {
        nextBtn.classList.remove("muted-next");
        nextBtn.classList.add("primary");
        nextBtn.textContent = t2("tour.continue");
      }
      positionOnboardingUI();
    }
    function bindTourStep9Buttons(root) {
      root.querySelectorAll("[data-tour-try]").forEach((btn) => {
        btn.onclick = (e) => {
          e.stopPropagation();
          const kind = btn.getAttribute("data-tour-try");
          if (kind === "focus") {
            createFocusNoteAtCursor({ x: 42, y: 108 });
          } else if (kind === "clip") {
            clipToActiveNote({ tourSample: true });
          } else if (kind === "video") {
            const hasVideo = typeof hasVideoSource === "function" ? !!hasVideoSource() : false;
            if (hasVideo && typeof triggerVideoScreenshot === "function") {
              Promise.resolve(triggerVideoScreenshot({ forcePicker: false })).catch(() => {
              }).finally(() => completeOnboardingShortcutTry("video"));
            } else {
              const kVideo = state2.boundCommands?.["video-screenshot"] || t2("tour.step9.unbound");
              const hintMsg = t2("tour.step9.videoNoSourceHint", { shortcut: kVideo });
              showToast2?.(hintMsg);
              completeOnboardingShortcutTry("video", null, { customHint: hintMsg });
            }
          }
        };
      });
    }
    function positionOnboardingUI() {
      const shadow = state2.shadow;
      if (!state2.onboardingTourActive || !state2.onboardingTourState || !shadow) return;
      const root = shadow.querySelector("#wn-tour-root");
      if (!root) return;
      const step = getOnboardingSteps(t2)[state2.onboardingTourState.stepIndex];
      if (!step) return;
      const vw = window.innerWidth || 1e3;
      const vh = window.innerHeight || 700;
      const card = root.querySelector(".wn-tour-card");
      const target = getTourTargetElement(step.id);
      const hasStep9Spotlight = step.id === "shortcuts-clip" && !!target;
      const layout = computeTourSpotlightLayout({
        step,
        targetRect: target ? target.getBoundingClientRect() : null,
        vw,
        vh,
        cardOffsetHeight: card ? card.offsetHeight : 0,
        hasStep9Spotlight
      });
      applyTourSpotlightDOM(root, layout, vw, vh);
    }
    function createTourRoot(st) {
      const root = document.createElement("div");
      root.id = "wn-tour-root";
      root.innerHTML = TOUR_ROOT_HTML;
      root.querySelector(".wn-tour-lang-btn").onclick = (e) => {
        e.stopPropagation();
        const prevTitle = getTourDemoTitle(t2);
        const prevContent = getTourDemoContent(t2);
        const next = getLocale() === "en" ? "zh-CN" : "en";
        setLocaleFromPref(next, chrome.i18n?.getUILanguage?.() || navigator?.language || "");
        try {
          chrome.storage.local.set({ uiLanguage: next });
        } catch (_) {
        }
        syncDemoNoteLocale(prevTitle, prevContent);
        onLocaleChanged?.(next);
        renderOnboardingStep();
      };
      root.querySelector(".wn-tour-skip").onclick = () => endOnboardingTour({ markDone: true, keepDemoNote: false });
      root.querySelector('[data-tour-act="prev"]').onclick = () => {
        if (st.stepIndex > 0) {
          st.stepIndex--;
          renderOnboardingStep();
        }
      };
      root.querySelector('[data-tour-act="next"]').onclick = () => {
        const curSteps = getOnboardingSteps(t2);
        if (st.stepIndex < curSteps.length - 1) {
          st.stepIndex++;
          renderOnboardingStep();
        } else endOnboardingTour({ markDone: true, keepDemoNote: false });
      };
      root.querySelectorAll("[data-tour-link]").forEach((btn) => {
        btn.onclick = () => {
          const hash = btn.getAttribute("data-tour-link");
          endOnboardingTour({ markDone: true, keepDemoNote: false });
          try {
            chrome.runtime.sendMessage({ action: "OPEN_SETTINGS", hash });
          } catch (_) {
          }
        };
      });
      return root;
    }
    function renderOnboardingStep() {
      const shadow = state2.shadow;
      if (!state2.onboardingTourActive || !state2.onboardingTourState || !shadow) return;
      const st = state2.onboardingTourState;
      clearTourAdvanceTimer(st);
      const steps = getOnboardingSteps(t2);
      const step = steps[st.stepIndex];
      if (!step) return;
      st.stepId = step.id;
      const hasStep9Spotlight = step.id === "shortcuts-clip" && !!getTourTargetElement("shortcuts-clip");
      const qc = shadow.querySelector("#webnote-quick-capsule");
      const bar = shadow.querySelector("#webnote-drawbar");
      if (st.prevRenderedStepId === "shortcuts-clip" && step.id !== "shortcuts-clip" && st.tourTempFocusNoteId) {
        const tempF = state2.notes.find((n) => n.id === st.tourTempFocusNoteId);
        if (tempF && !(tempF.content || "").trim()) deleteNoteInstance(tempF);
        st.tourTempFocusNoteId = null;
        st.step9SpotlightId = null;
      }
      st.prevRenderedStepId = step.id;
      closeDropdowns();
      if (step.id === "drawbar-tools" || step.id === "floating-orbs") {
        if (qc) qc.classList.add("hidden");
        if (bar) {
          state2.toolbarState.hidden = false;
          state2.toolbarState.min = step.id === "floating-orbs";
          applyToolbarStateToDOM(bar, { instant: true });
        }
      } else {
        if (bar) {
          state2.toolbarState.hidden = st.prevBarHidden;
          state2.toolbarState.min = st.prevBarMin;
          applyToolbarStateToDOM(bar, { instant: true });
        }
        if (["note-header", "note-opacity", "note-editor"].includes(step.id) || hasStep9Spotlight) {
          if (qc) qc.classList.add("hidden");
          state2.urlExclusionOverridden = true;
          if (state2.pageNotesHidden) state2.pageNotesHidden = false;
          applyPageNotesVisibility();
          const noteEl = ensureTourDemoNote(st);
          if (step.id === "note-opacity" && noteEl) openNotePaletteDropdown(noteEl);
        } else if (step.centered) {
          if (qc) qc.classList.add("hidden");
        } else if (qc) {
          shadow.appendChild(qc);
          qc.classList.remove("hidden");
          if (qc._syncEye) qc._syncEye();
        }
      }
      const root = shadow.querySelector("#wn-tour-root") || createTourRoot(st);
      shadow.appendChild(root);
      const langBtn = root.querySelector(".wn-tour-lang-btn");
      if (langBtn) {
        langBtn.textContent = t2("tour.langBtn");
        langBtn.title = t2("tour.langBtnTitle");
        langBtn.setAttribute("aria-label", t2("tour.langBtnTitle"));
      }
      root.querySelector(".wn-tour-skip").textContent = t2("tour.skip");
      root.querySelector('[data-tour-link="#settings"]').textContent = t2("tour.quickSettings");
      root.querySelector('[data-tour-link="#obsidian"]').textContent = t2("tour.quickObsidian");
      root.querySelector(".wn-tour-step-badge").textContent = `${step.phase} · ${st.stepIndex + 1} / ${steps.length}`;
      root.querySelector(".wn-tour-progress-fill").style.width = `${Math.round((st.stepIndex + 1) / steps.length * 100)}%`;
      root.querySelector(".wn-tour-title").textContent = step.title;
      root.querySelector(".wn-tour-body").innerHTML = step.id === "shortcuts-clip" ? buildShortcutsStepBodyHtml(st, { t: t2, boundCommands: state2.boundCommands, escapeHtml }) : step.body;
      if (step.id === "shortcuts-clip") bindTourStep9Buttons(root);
      const hintEl = root.querySelector(".wn-tour-hint");
      hintEl.classList.remove("is-success");
      hintEl.textContent = step.hint || "";
      hintEl.style.display = step.hint ? "" : "none";
      root.querySelector(".wn-tour-quick-links")?.classList.toggle("hidden", step.id !== "settings-vault");
      root.querySelector(".wn-tour-dots").innerHTML = steps.map((_, i) => `<span class="wn-tour-dot ${i === st.stepIndex ? "active" : ""}"></span>`).join("");
      const prevBtn = root.querySelector('[data-tour-act="prev"]');
      const nextBtn = root.querySelector('[data-tour-act="next"]');
      prevBtn.textContent = t2("tour.prev");
      prevBtn.style.display = st.stepIndex === 0 ? "none" : "";
      const step9AnyDone = st.step9Done && Object.values(st.step9Done).some(Boolean);
      const isMutedSkip = step.id === "shortcuts-clip" && !step9AnyDone;
      nextBtn.classList.toggle("muted-next", isMutedSkip);
      nextBtn.classList.toggle("primary", !isMutedSkip);
      nextBtn.textContent = isMutedSkip ? t2("tour.skipShort") : step.id === "shortcuts-clip" && step9AnyDone ? t2("tour.continue") : st.stepIndex === steps.length - 1 ? t2("tour.done") : t2("tour.next");
      positionOnboardingUI();
      requestAnimationFrame(() => positionOnboardingUI());
      setTimeout(() => positionOnboardingUI(), 260);
    }
    function endOnboardingTour({ markDone = true, keepDemoNote = false } = {}) {
      if (!state2.onboardingTourActive) return;
      const st = state2.onboardingTourState;
      clearTourAdvanceTimer(st);
      state2.onboardingTourActive = false;
      state2.onboardingTourState = null;
      if (markDone) {
        state2.onboardingPending = false;
        state2.onboardingDone = true;
        try {
          chrome.storage.local.set({ onboardingPending: false, onboardingDone: true });
        } catch (_) {
        }
      }
      closeDropdowns();
      if (st?.onResize) window.removeEventListener("resize", st.onResize);
      if (st?.onScroll) window.removeEventListener("scroll", st.onScroll);
      if (st?.onKey) document.removeEventListener("keydown", st.onKey, true);
      state2.shadow?.querySelector("#wn-tour-root")?.remove();
      const bar = state2.shadow?.querySelector("#webnote-drawbar");
      if (bar && st) {
        state2.toolbarState.min = st.prevBarMin;
        state2.toolbarState.hidden = st.prevBarHidden;
        applyToolbarStateToDOM(bar, { instant: true });
      }
      const qc = state2.shadow?.querySelector("#webnote-quick-capsule");
      if (qc && st?.prevQcHidden) qc.classList.add("hidden");
      if (!keepDemoNote && st?.tourTempFocusNoteId) {
        const tempF = state2.notes.find((n) => n.id === st.tourTempFocusNoteId);
        if (tempF && !(tempF.content || "").trim()) deleteNoteInstance(tempF);
      }
      if (!keepDemoNote && st?.tourDemoNoteId) {
        const demo = state2.notes.find((n) => n.id === st.tourDemoNoteId) || state2.globalNotes.find((n) => n.id === st.tourDemoNoteId);
        const baseTxt = (st.tourDemoBaseline || getTourDemoContent(t2)).trim();
        const baseTitle = st.tourDemoTitleBaseline || getTourDemoTitle(t2);
        if (demo && (demo.content || "").trim() === baseTxt && (demo.title || "") === baseTitle) {
          deleteNoteInstance(demo);
        }
      }
    }
    function startOnboardingTour({ force = false } = {}) {
      const shadow = state2.shadow;
      if (!shadow || state2.onboardingTourActive) return;
      if (!force && (!state2.onboardingPending || state2.onboardingDone)) return;
      refreshBoundCommands();
      const qc = shadow.querySelector("#webnote-quick-capsule");
      state2.onboardingTourActive = true;
      const onResize = () => positionOnboardingUI();
      const onScroll = () => positionOnboardingUI();
      const onKey = (e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          endOnboardingTour({ markDone: true, keepDemoNote: false });
        }
      };
      const steps = getOnboardingSteps(t2);
      state2.onboardingTourState = {
        stepIndex: 0,
        stepId: steps[0].id,
        prevRenderedStepId: null,
        prevBarMin: state2.toolbarState.min,
        prevBarHidden: state2.toolbarState.hidden,
        prevQcHidden: qc ? qc.classList.contains("hidden") : true,
        focusNoteId: null,
        tourDemoNoteId: null,
        tourDemoTitleBaseline: getTourDemoTitle(t2),
        tourDemoBaseline: getTourDemoContent(t2),
        tourTempFocusNoteId: null,
        step9SpotlightId: null,
        step9Done: { focus: false, clip: false, video: false },
        advancingTimer: null,
        onResize,
        onScroll,
        onKey
      };
      window.addEventListener("resize", onResize, { passive: true });
      window.addEventListener("scroll", onScroll, { passive: true });
      document.addEventListener("keydown", onKey, true);
      renderOnboardingStep();
    }
    return {
      startOnboardingTour,
      endOnboardingTour,
      renderOnboardingStep,
      positionOnboardingUI,
      notifyOnboardingOpacityChange,
      notifyOnboardingPaletteInteraction,
      advanceOnboardingTourFromAction,
      completeOnboardingShortcutTry,
      openNotePaletteDropdown,
      ensureTourDemoNoteData,
      syncDemoNoteLocale
    };
  }

  // src/shared/note-invariants.mjs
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

  // src/shared/stable-json.mjs
  function sortValue(value) {
    if (Array.isArray(value)) return value.map(sortValue);
    if (value && typeof value === "object") {
      const out = {};
      for (const key of Object.keys(value).sort()) {
        if (value[key] !== void 0) out[key] = sortValue(value[key]);
      }
      return out;
    }
    return value;
  }
  function canonicalJson(value) {
    if (value === void 0) return "undefined";
    return JSON.stringify(sortValue(value));
  }

  // src/content/editor/inline-tokens.js
  var INLINE_TOKEN_RE = /(\$\$[^$\n]+\$\$|\$[^$\n]+\$|!\[[^\]]*\]\((?:https?:\/\/|data:image\/|blob:|wn-asset:\/\/)[^)\s]+\)|\[[^\]\n]+\]\(https?:\/\/[^)\s]+\)|\*\*(?!\s+\*\*)(?:[^*$`\n]+|\$(?:(?!\*\*)[^$\n])+\$|`(?:(?!\*\*)[^`\n])+`|\$(?!(?:(?!\*\*)[^$\n])+\$)|`(?!(?:(?!\*\*)[^`\n])+`))+\*\*|~~[^~\n]+~~|==[^=\n]+==|`[^`\n]+`|%%[^%\n]+%%|\*[^\s*](?:[^*\n]*[^\s*])?\*)/g;
  var TOKEN_SPEC = {
    bold: { open: "**", close: "**" },
    italic: { open: "*", close: "*" },
    strike: { open: "~~", close: "~~" },
    highlight: { open: "==", close: "==" },
    code: { open: "`", close: "`" },
    math: { open: "$", close: "$" },
    mathblk: { open: "$$", close: "$$" },
    comment: { open: "%%", close: "%%" }
  };
  function normalizeBareLatexSymbols(tex) {
    return window.WNRender.normalizeBareLatexSymbols(tex);
  }
  function renderLatexToHtml(tex, displayMode = false) {
    return window.WNRender.renderLatexToHtml(tex, displayMode);
  }
  function highlightLatexSource(rawMath) {
    let out = "", i = 0;
    while (i < rawMath.length) {
      const ch = rawMath[i];
      if (ch === "\\") {
        const m = rawMath.slice(i).match(/^\\[a-zA-Z]+|^\\[^a-zA-Z]/);
        if (m) {
          out += `<span class="wn-tok-cmd">${escapeHtml(m[0])}</span>`;
          i += m[0].length;
          continue;
        }
      }
      if (ch === "_" || ch === "^") {
        out += `<span class="wn-tok-op">${ch}</span>`;
        i++;
      } else if ("{}()[]".includes(ch)) {
        out += `<span class="wn-tok-brace">${ch}</span>`;
        i++;
      } else if (/[0-9]/.test(ch)) {
        const m = rawMath.slice(i).match(/^\d+(?:\.\d+)?/);
        out += `<span class="wn-tok-num">${m[0]}</span>`;
        i += m[0].length;
      } else if (/[a-zA-Z]/.test(ch)) {
        out += `<span class="wn-tok-var">${ch}</span>`;
        i++;
      } else {
        out += escapeHtml(ch);
        i++;
      }
    }
    return out;
  }
  function detectTokenKind(raw) {
    if (raw.length > 4 && raw.startsWith("$$") && raw.endsWith("$$") && !/^\$+$/.test(raw)) return ["mathblk", raw.slice(2, -2)];
    if (raw.length > 2 && raw.startsWith("$") && raw.endsWith("$") && !/^\$+$/.test(raw)) return ["math", raw.slice(1, -1)];
    if (raw.length > 4 && raw.startsWith("**") && raw.endsWith("**") && !/^\*+$/.test(raw)) return ["bold", raw.slice(2, -2)];
    if (raw.length > 4 && raw.startsWith("~~") && raw.endsWith("~~") && !/^~+$/.test(raw)) return ["strike", raw.slice(2, -2)];
    if (raw.length > 4 && raw.startsWith("==") && raw.endsWith("==") && !/^=+$/.test(raw)) return ["highlight", raw.slice(2, -2)];
    if (raw.length > 2 && raw.startsWith("`") && raw.endsWith("`") && !/^`+$/.test(raw)) return ["code", raw.slice(1, -1)];
    if (raw.length > 4 && raw.startsWith("%%") && raw.endsWith("%%") && !/^%+$/.test(raw)) return ["comment", raw.slice(2, -2)];
    if (raw.length > 2 && raw.startsWith("*") && raw.endsWith("*") && !/^\*+$/.test(raw)) return ["italic", raw.slice(1, -1)];
    if (raw.startsWith("![")) return ["img", raw];
    if (raw.startsWith("[")) return ["link", raw];
    return [null, raw];
  }
  function renderInlineInnerHtml(inner) {
    if (!inner) return "";
    const nestedRe = /(\$[^$\n]+\$|`[^`\n]+`|\[[^\]\n]+\]\(https?:\/\/[^)\s]+\))/g;
    let out = "";
    let last = 0;
    let m;
    while ((m = nestedRe.exec(inner)) !== null) {
      if (m.index > last) out += escapeHtml(inner.slice(last, m.index));
      const tok = m[0];
      if (tok.startsWith("$") && tok.endsWith("$")) {
        out += renderLatexToHtml(normalizeBareLatexSymbols(tok.slice(1, -1)), false);
      } else if (tok.startsWith("`") && tok.endsWith("`")) {
        out += `<code>${escapeHtml(tok.slice(1, -1))}</code>`;
      } else {
        const lm = tok.match(/^\[([^\]\n]+)\]\((https?:\/\/[^)\s]+)\)$/);
        out += lm ? `<a class="wn-link" href="${escapeHtml(lm[2])}" target="_blank" rel="noopener noreferrer">${escapeHtml(lm[1])}</a>` : escapeHtml(tok);
      }
      last = nestedRe.lastIndex;
    }
    if (last < inner.length) out += escapeHtml(inner.slice(last));
    return out;
  }
  function buildRenderedTokenHtml(raw) {
    const [kind, inner] = detectTokenKind(raw);
    if (kind === "mathblk") return renderLatexToHtml(inner, true);
    if (kind === "math") return renderLatexToHtml(inner, false);
    if (kind === "bold") return `<strong>${renderInlineInnerHtml(inner)}</strong>`;
    if (kind === "italic") return `<em>${renderInlineInnerHtml(inner)}</em>`;
    if (kind === "strike") return `<del>${renderInlineInnerHtml(inner)}</del>`;
    if (kind === "highlight") return `<mark class="wn-mark">${renderInlineInnerHtml(inner)}</mark>`;
    if (kind === "code") return `<code>${escapeHtml(inner)}</code>`;
    if (kind === "comment") return `<span class="wn-comment-pill" title="${t2("token.commentTooltip")}">%%</span>`;
    if (kind === "img") {
      const m = raw.match(/^!\[([^\]]*)\]\(((?:https?:\/\/|data:image\/|blob:|wn-asset:\/\/)[^)\s]+)\)$/i);
      if (m) return `<img class="wn-img" src="${escapeHtml(m[2])}" alt="${escapeHtml(m[1])}">`;
    }
    if (kind === "link") {
      const m = raw.match(/^\[([^\]\n]+)\]\((https?:\/\/[^)\s]+)\)$/);
      if (m) {
        const label = m[1].trim();
        const tsMatch = label.match(/^(?:(\d{1,2}):)?(\d{1,2}):(\d{2})$/);
        if (tsMatch) {
          const sec = tsMatch[1] ? Number(tsMatch[1]) * 3600 + Number(tsMatch[2]) * 60 + Number(tsMatch[3]) : Number(tsMatch[2]) * 60 + Number(tsMatch[3]);
          return `<a class="wn-link wn-ts-link" data-ts-sec="${sec}" href="${escapeHtml(m[2])}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a>`;
        }
        return `<a class="wn-link" href="${escapeHtml(m[2])}" target="_blank" rel="noopener noreferrer">${escapeHtml(m[1])}</a>`;
      }
    }
    return escapeHtml(raw);
  }
  function createRenderedToken(raw) {
    const [kind, inner] = detectTokenKind(raw);
    if ((kind === "math" || kind === "mathblk") && inner) {
      const normalized = normalizeBareLatexSymbols(inner);
      if (normalized !== inner) {
        raw = TOKEN_SPEC[kind].open + normalized + TOKEN_SPEC[kind].close;
      }
    }
    const span = document.createElement("span");
    span.className = "wn-lp-token";
    if (kind) span.setAttribute("data-kind", kind);
    span.setAttribute("data-md", raw);
    span.setAttribute("contenteditable", "false");
    span.innerHTML = buildRenderedTokenHtml(raw);
    return span;
  }
  function syncMathBlockLivePreview(tok) {
    if (!tok || !tok.classList?.contains("is-src")) return;
    const kind = tok.getAttribute("data-kind");
    let preview = tok.querySelector(":scope > .wn-mathblk-preview");
    if (kind !== "mathblk") {
      if (preview) preview.remove();
      return;
    }
    const body = tok.querySelector(".wn-tok-body");
    const inner = (body ? body.textContent : "").replace(/\u200B/g, "").trim();
    if (!preview) {
      preview = document.createElement("span");
      preview.className = "wn-mathblk-preview";
      preview.setAttribute("contenteditable", "false");
      tok.appendChild(preview);
    }
    if (!inner) {
      preview.innerHTML = "";
      preview.classList.add("is-empty");
      return;
    }
    preview.classList.remove("is-empty");
    preview.innerHTML = renderLatexToHtml(inner, true);
  }
  function createActiveEditableToken(kind, innerText = "") {
    const spec = TOKEN_SPEC[kind];
    const span = document.createElement("span");
    span.className = "wn-lp-token is-src";
    span.setAttribute("data-kind", kind);
    span.setAttribute("data-md", spec.open + innerText + spec.close);
    const dOpen = document.createElement("span");
    dOpen.className = "wn-d-open";
    dOpen.setAttribute("contenteditable", "true");
    dOpen.title = t2("token.delimTooltip");
    dOpen.textContent = spec.open;
    const body = document.createElement("span");
    body.className = "wn-tok-body";
    if (kind === "math" || kind === "mathblk") {
      body.innerHTML = innerText ? highlightLatexSource(innerText) : "​";
    } else {
      body.textContent = innerText || "​";
    }
    const dClose = document.createElement("span");
    dClose.className = "wn-d-close";
    dClose.setAttribute("contenteditable", "true");
    dClose.title = t2("token.delimTooltip");
    dClose.textContent = spec.close;
    span.append(dOpen, body, dClose);
    if (kind === "mathblk") syncMathBlockLivePreview(span);
    return span;
  }
  function expandTokenEl(tok) {
    if (tok.classList.contains("is-src")) return tok;
    const raw = tok.getAttribute("data-md") || "";
    const [kind, inner] = detectTokenKind(raw);
    if (kind === "img") return tok;
    if (kind && TOKEN_SPEC[kind]) {
      const activeTok = createActiveEditableToken(kind, inner);
      tok.replaceWith(activeTok);
      return activeTok;
    }
    tok.classList.add("is-src");
    tok.removeAttribute("contenteditable");
    tok.textContent = raw;
    return tok;
  }
  function collapseTokenEl(tok) {
    if (!tok.classList.contains("is-src")) return tok;
    const kind = tok.getAttribute("data-kind");
    const spec = kind ? TOKEN_SPEC[kind] : null;
    if (spec) {
      const body = tok.querySelector(".wn-tok-body");
      if (!body) {
        tok.remove();
        return null;
      }
      let inner = body.textContent.replace(/\u200B/g, "");
      if (!inner) {
        tok.remove();
        return null;
      }
      if (kind === "math" || kind === "mathblk") {
        inner = normalizeBareLatexSymbols(inner);
      }
      const raw2 = spec.open + inner + spec.close;
      const rendered = createRenderedToken(raw2);
      tok.replaceWith(rendered);
      return rendered;
    }
    const raw = tok.textContent.replace(/\u200B/g, "");
    const isSafeImg = /^!\[[^\]\n]*\]\((?:https?:\/\/|data:image\/|blob:|wn-asset:\/\/)[^)\s]+\)$/i.test(raw);
    const isSafeLink = /^\[[^\]\n]+\]\(https?:\/\/[^)\s]+\)$/i.test(raw);
    if (isSafeImg || isSafeLink) {
      const rendered = createRenderedToken(raw);
      tok.replaceWith(rendered);
      return rendered;
    }
    const tn = document.createTextNode(raw);
    tok.replaceWith(tn);
    return tn;
  }
  function renderInlineTextToNodes(text) {
    const frag = document.createDocumentFragment();
    const re = new RegExp(INLINE_TOKEN_RE.source, "g");
    let last = 0, m;
    while ((m = re.exec(text)) !== null) {
      if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
      frag.appendChild(createRenderedToken(m[0]));
      last = re.lastIndex;
    }
    if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
    return frag;
  }

  // src/content/editor/code-blocks.js
  var CODE_LANG_TOKENS = /* @__PURE__ */ new Set([
    "plaintext",
    "text",
    "txt",
    "plain",
    "json",
    "jsonc",
    "json5",
    "jsonl",
    "javascript",
    "js",
    "mjs",
    "cjs",
    "typescript",
    "ts",
    "jsx",
    "tsx",
    "python",
    "py",
    "bash",
    "sh",
    "shell",
    "zsh",
    "fish",
    "powershell",
    "ps1",
    "cmd",
    "bat",
    "batch",
    "dos",
    "console",
    "terminal",
    "html",
    "xml",
    "svg",
    "css",
    "scss",
    "sass",
    "less",
    "sql",
    "mysql",
    "postgresql",
    "postgres",
    "sqlite",
    "plsql",
    "yaml",
    "yml",
    "toml",
    "ini",
    "cfg",
    "conf",
    "env",
    "properties",
    "markdown",
    "md",
    "mdx",
    "c",
    "h",
    "cpp",
    "c++",
    "cxx",
    "cc",
    "hpp",
    "csharp",
    "c#",
    "cs",
    "java",
    "kotlin",
    "kt",
    "go",
    "golang",
    "rust",
    "rs",
    "ruby",
    "rb",
    "php",
    "swift",
    "dart",
    "r",
    "matlab",
    "octave",
    "latex",
    "tex",
    "bibtex",
    "diff",
    "patch",
    "dockerfile",
    "docker",
    "nginx",
    "apache",
    "graphql",
    "gql",
    "protobuf",
    "proto",
    "makefile",
    "make",
    "cmake",
    "lua",
    "perl",
    "scala",
    "haskell",
    "hs",
    "elixir",
    "ex",
    "erlang",
    "clojure",
    "clj",
    "groovy",
    "gradle",
    "objective-c",
    "objc",
    "verilog",
    "vhdl",
    "asm",
    "assembly",
    "wasm",
    "wat",
    "csv",
    "tsv",
    "log",
    "http",
    "regex",
    "mermaid",
    "vue",
    "svelte",
    "astro",
    "solidity",
    "sol",
    "zig",
    "nim",
    "fortran",
    "julia",
    "jl",
    "ocaml",
    "f#",
    "fsharp",
    "vb",
    "vba",
    "prisma",
    "hcl",
    "terraform",
    "tf",
    "nix",
    "jq",
    "awk",
    "sed"
  ]);
  var CODE_CHROME_TEXT_RE = /^(?:copy(?:\s+code)?|copied!?|复制(?:代码)?|已复制|wrap|unwrap|run|运行|edit|编辑|download|下载|collapse|expand|展开|收起)$/i;
  function isUiControlNode(el) {
    if (!el || el.nodeType !== 1) return false;
    const tag = el.tagName?.toUpperCase?.() || "";
    if (tag === "BUTTON" || tag === "SVG" || tag === "INPUT" || tag === "SELECT") return true;
    if ((el.getAttribute?.("role") || "").toLowerCase() === "button") return true;
    if (el.getAttribute?.("aria-hidden") === "true") return true;
    return false;
  }
  function collectNonControlText(node) {
    if (!node) return "";
    if (node.nodeType === 3) return node.textContent || "";
    if (node.nodeType !== 1) return "";
    if (isUiControlNode(node)) return "";
    return Array.from(node.childNodes || []).map(collectNonControlText).join(" ");
  }
  function normalizeCodeHeaderLang(rawText) {
    const cleaned = String(rawText || "").replace(/\u00A0/g, " ").replace(/\s+/g, " ").trim();
    if (!cleaned) return { ok: true, lang: "" };
    if (CODE_CHROME_TEXT_RE.test(cleaned)) return { ok: true, lang: "" };
    const lower = cleaned.toLowerCase();
    if (CODE_LANG_TOKENS.has(lower)) return { ok: true, lang: lower };
    const compact = lower.replace(/\s+/g, "");
    if (CODE_LANG_TOKENS.has(compact)) return { ok: true, lang: compact };
    const parts = cleaned.split(/\s+/);
    if (parts.length >= 2 && CODE_LANG_TOKENS.has(parts[0].toLowerCase())) {
      const rest = parts.slice(1).join(" ");
      if (CODE_CHROME_TEXT_RE.test(rest)) return { ok: true, lang: parts[0].toLowerCase() };
    }
    return { ok: false, lang: "" };
  }
  function isLineNumberGutterNode(el) {
    if (!el || el.nodeType !== 1) return false;
    const txt = (el.textContent || "").trim();
    if (!txt) return true;
    if (el.getAttribute?.("aria-hidden") === "true" && /^[\d\s]+$/.test(txt)) return true;
    return false;
  }
  function tryExtractCodeBlockContainer(el, renderPreNode) {
    if (!el || el.nodeType !== 1) return null;
    const tag = el.tagName?.toUpperCase?.() || "";
    if (["BODY", "HTML", "MAIN", "PRE", "CODE", "TABLE", "UL", "OL", "LI", "BLOCKQUOTE", "P"].includes(tag)) {
      return null;
    }
    const pres = Array.from(el.querySelectorAll?.("pre") || []);
    if (pres.length !== 1) return null;
    if (el.querySelector?.("h1, h2, h3, h4, h5, h6, ul, ol, table, blockquote, img")) return null;
    const pre = pres[0];
    let headerLang = "";
    let nonEmptyNonPreSiblings = 0;
    const checkNode = (node) => {
      if (node === pre) return true;
      if (node.nodeType === 3) {
        const t3 = (node.textContent || "").trim();
        if (!t3) return true;
        const parsed2 = normalizeCodeHeaderLang(t3);
        if (!parsed2.ok) return false;
        if (parsed2.lang) {
          if (headerLang && headerLang !== parsed2.lang) return false;
          headerLang = parsed2.lang;
        }
        nonEmptyNonPreSiblings += 1;
        return nonEmptyNonPreSiblings <= 2;
      }
      if (node.nodeType !== 1) return true;
      if (node.querySelector?.("pre") === pre) {
        return Array.from(node.childNodes || []).every(checkNode);
      }
      if (isUiControlNode(node) || isLineNumberGutterNode(node)) return true;
      if (node.tagName?.toUpperCase?.() === "P") return false;
      const txt = collectNonControlText(node).replace(/\s+/g, " ").trim();
      if (!txt) return true;
      const parsed = normalizeCodeHeaderLang(txt);
      if (!parsed.ok) return false;
      if (parsed.lang) {
        if (headerLang && headerLang !== parsed.lang) return false;
        headerLang = parsed.lang;
      }
      nonEmptyNonPreSiblings += 1;
      return nonEmptyNonPreSiblings <= 2;
    };
    if (!Array.from(el.childNodes || []).every(checkNode)) return null;
    const codeEl = pre.children.length === 1 && pre.firstElementChild?.tagName === "CODE" ? pre.firstElementChild : pre.querySelector?.("code");
    const lang = extractCodeBlockLanguage(pre, codeEl) || headerLang;
    const codeTxt = renderPreNode(pre, codeEl);
    return formatFencedCodeBlock(lang, codeTxt);
  }
  function extractCodeBlockLanguage(preEl, codeEl) {
    const candidates = [codeEl, preEl, preEl?.parentElement].filter(Boolean);
    for (const el of candidates) {
      const dataLang = (el.getAttribute?.("data-lang") || el.getAttribute?.("data-language") || "").trim();
      if (/^[a-zA-Z0-9_+#.-]+$/.test(dataLang)) return dataLang.toLowerCase();
      const cls = typeof el.className === "string" ? el.className : el.getAttribute?.("class") || "";
      const m = cls.match(/(?:^|\s)(?:language|lang|highlight-source)-([a-zA-Z0-9_+#.-]+)/i);
      if (m) return m[1].toLowerCase();
    }
    return "";
  }
  function formatFencedCodeBlock(lang, rawCode) {
    const cleaned = String(rawCode ?? "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").replace(/^\n+|\n+$/g, "");
    if (!cleaned) return "";
    const fence = chooseCodeFence(cleaned);
    return `
${fence}${lang || ""}
${cleaned}
${fence}
`;
  }
  function tryExtractLineNumberCodeTable(tableEl, renderNode2) {
    if (!tableEl || tableEl.querySelector?.("table, th")) return null;
    const pres = Array.from(tableEl.querySelectorAll("pre"));
    if (pres.length === 0) return null;
    const rows = Array.from(tableEl.querySelectorAll("tr"));
    if (rows.length === 0) return null;
    for (const tr of rows) {
      const cells = Array.from(tr.children).filter((c) => c.tagName === "TD" || c.tagName === "TH");
      if (cells.length === 0 || cells.length > 2) return null;
      if (cells.length === 2) {
        const leftTxt = (cells[0].textContent || "").replace(/\s+/g, "");
        if (leftTxt && !/^\d+$/.test(leftTxt)) return null;
      }
      if (cells[cells.length - 1].querySelector("pre") === null && cells[cells.length - 1].textContent.trim()) {
        return null;
      }
    }
    const readPre = (pre) => {
      const codeEl = pre.querySelector("code");
      if (codeEl && pre.children.length === 1) return renderNode2(codeEl);
      return Array.from(pre.childNodes).map(renderNode2).join("");
    };
    const firstCodeEl = pres[0].querySelector("code");
    const lang = extractCodeBlockLanguage(pres[0], firstCodeEl);
    if (pres.length === 1) return formatFencedCodeBlock(lang, readPre(pres[0]));
    const combined = pres.map((pre) => readPre(pre).replace(/\r\n/g, "\n").replace(/\r/g, "\n").replace(/\n+$/g, "")).join("\n");
    return formatFencedCodeBlock(lang, combined);
  }
  var CODE_BLOCK_MAX_HEIGHT = 300;
  function replaceSelectionPreservingUndo(ta, start, end, text, nextSelStart, nextSelEnd) {
    let replaced = false;
    try {
      ta.setSelectionRange(start, end);
      if (typeof document !== "undefined" && typeof document.execCommand === "function") {
        replaced = document.execCommand("insertText", false, text);
      }
    } catch (_) {
      replaced = false;
    }
    if (!replaced) {
      if (typeof ta.setRangeText === "function") {
        ta.setRangeText(text, start, end, "end");
      } else {
        const v = ta.value;
        ta.value = v.slice(0, start) + text + v.slice(end);
      }
    }
    ta.selectionStart = nextSelStart;
    ta.selectionEnd = nextSelEnd;
  }
  function createCodeBlockElement({ lang = "", code = "", autoFocus = false } = {}) {
    const initialCode = String(code ?? "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    const wrap = document.createElement("div");
    wrap.className = "wn-line wn-code-block";
    wrap.setAttribute("data-block", "code");
    wrap.setAttribute("data-lang", lang || "");
    wrap.setAttribute("data-code", initialCode);
    wrap.setAttribute("contenteditable", "false");
    wrap.setAttribute("tabindex", "-1");
    const head = document.createElement("div");
    head.className = "wn-code-head";
    const langInp = document.createElement("input");
    langInp.type = "text";
    langInp.className = "wn-code-lang";
    langInp.placeholder = t2("code.langPlaceholder");
    langInp.value = lang || "";
    langInp.spellcheck = false;
    langInp.addEventListener("input", () => {
      wrap.setAttribute("data-lang", langInp.value.trim().toLowerCase());
      wrap._wnOnChange?.();
    });
    langInp.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        ta.focus();
      }
    });
    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "wn-code-copy";
    copyBtn.setAttribute("title", t2("code.copy"));
    copyBtn.setAttribute("aria-label", t2("code.copy"));
    copyBtn.innerHTML = ICONS.ctxCopy;
    copyBtn.addEventListener("click", async (e) => {
      e.stopPropagation();
      try {
        await navigator.clipboard.writeText(ta.value || "");
        copyBtn.setAttribute("title", t2("code.copied"));
        setTimeout(() => {
          copyBtn.setAttribute("title", t2("code.copy"));
        }, 1200);
      } catch {
        hooks.showToast?.(t2("code.copyFail"));
      }
    });
    head.append(langInp, copyBtn);
    const ta = document.createElement("textarea");
    ta.className = "wn-code-input";
    ta.spellcheck = false;
    ta.autocomplete = "off";
    ta.autocapitalize = "off";
    ta.value = initialCode;
    const initialLineCount = initialCode.split("\n").length;
    ta.rows = Math.max(1, Math.min(18, initialLineCount));
    ta.style.maxHeight = `${CODE_BLOCK_MAX_HEIGHT}px`;
    ta.style.overflowY = initialLineCount > 12 ? "auto" : "hidden";
    const autoResize = () => {
      if (ta.scrollHeight === 0) return;
      ta.style.height = "auto";
      if (ta.scrollHeight === 0) {
        ta.style.height = "";
        return;
      }
      const hBar = ta.scrollWidth > ta.clientWidth ? Math.max(0, ta.offsetHeight - ta.clientHeight) : 0;
      const rawH = Math.max(28, ta.scrollHeight + hBar);
      if (rawH > CODE_BLOCK_MAX_HEIGHT) {
        ta.style.height = `${CODE_BLOCK_MAX_HEIGHT}px`;
        ta.style.overflowY = "auto";
      } else {
        ta.style.height = `${rawH}px`;
        ta.style.overflowY = "hidden";
      }
    };
    ta.addEventListener("input", () => {
      wrap.setAttribute("data-code", ta.value);
      autoResize();
      wrap._wnOnChange?.();
    });
    ta.addEventListener("keydown", (e) => {
      const mod = e.ctrlKey || e.metaKey;
      if (!mod && (e.isComposing || e.keyCode === 229 || e.key === "Process")) {
        e.stopPropagation();
        return;
      }
      const kLow = normalizeShortcutKey(e);
      if (e.key !== "Escape") e.stopPropagation();
      if (mod && !e.altKey && !e.shiftKey && kLow === "a") {
        const allSelected = !ta.value || ta.selectionStart === 0 && ta.selectionEnd === ta.value.length;
        if (allSelected && typeof wrap._wnSelectAllNote === "function") {
          e.preventDefault();
          wrap._wnSelectAllNote();
        }
        return;
      }
      if (e.key === "Tab") {
        e.preventDefault();
        const s = ta.selectionStart;
        const en = ta.selectionEnd;
        const v = ta.value;
        if (!e.shiftKey) {
          if (s === en) {
            replaceSelectionPreservingUndo(ta, s, en, "  ", s + 2, s + 2);
          } else {
            const lineStart = v.lastIndexOf("\n", s - 1) + 1;
            const block = v.slice(lineStart, en);
            const indented = block.replace(/^/gm, "  ");
            replaceSelectionPreservingUndo(
              ta,
              lineStart,
              en,
              indented,
              s + 2,
              en + (indented.length - block.length)
            );
          }
        } else {
          const lineStart = v.lastIndexOf("\n", s - 1) + 1;
          const lineEnd = v.indexOf("\n", en);
          const endPos = lineEnd === -1 ? v.length : lineEnd;
          const block = v.slice(lineStart, endPos);
          const outdented = block.replace(/^(?: {1,2}|\t)/gm, "");
          const removed = block.length - outdented.length;
          const nextStart = Math.max(lineStart, s - Math.min(2, removed));
          const nextEnd = Math.max(nextStart, en - removed);
          replaceSelectionPreservingUndo(ta, lineStart, endPos, outdented, nextStart, nextEnd);
        }
        wrap.setAttribute("data-code", ta.value);
        autoResize();
        wrap._wnOnChange?.();
        return;
      }
      if (e.key === "Enter" && mod) {
        e.preventDefault();
        wrap._wnExitAfter?.();
        return;
      }
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        const s = ta.selectionStart;
        const en = ta.selectionEnd;
        const v = ta.value;
        const lineStart = v.lastIndexOf("\n", s - 1) + 1;
        const leading = (v.slice(lineStart, s).match(/^[ \t]*/) || [""])[0];
        const insert = "\n" + leading;
        replaceSelectionPreservingUndo(ta, s, en, insert, s + insert.length, s + insert.length);
        wrap.setAttribute("data-code", ta.value);
        autoResize();
        wrap._wnOnChange?.();
        return;
      }
      if (e.key === "Backspace" && ta.value === "" && ta.selectionStart === 0 && ta.selectionEnd === 0) {
        e.preventDefault();
        wrap._wnDeleteToParagraph?.();
        return;
      }
      if (e.key === "ArrowDown" && ta.selectionEnd === ta.value.length && !e.shiftKey) {
        const rest = ta.value.slice(ta.selectionEnd);
        if (!rest.includes("\n")) {
          e.preventDefault();
          wrap._wnExitAfter?.();
          return;
        }
      }
      if (e.key === "ArrowUp" && ta.selectionStart === 0 && !e.shiftKey) {
        e.preventDefault();
        wrap._wnExitBefore?.();
        return;
      }
      if (e.altKey && !mod && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
        e.preventDefault();
        wrap._wnMoveVertically?.(e.key === "ArrowUp" ? -1 : 1);
        return;
      }
    });
    ta.addEventListener("focus", autoResize);
    ta.addEventListener("mousedown", (e) => {
      if (e.button === 2 && ((ta.selectionEnd ?? 0) > (ta.selectionStart ?? 0) || wrap.closest?.(".webnote-sticky")?._wnIsAllSelected?.())) {
        e.preventDefault();
      }
      e.stopPropagation();
    });
    ta.addEventListener("click", (e) => e.stopPropagation());
    wrap.append(head, ta);
    wrap._wnFocusInput = () => {
      autoResize();
      ta.focus({ preventScroll: true });
    };
    requestAnimationFrame(autoResize);
    if (autoFocus) {
      requestAnimationFrame(() => ta.focus({ preventScroll: true }));
    }
    return wrap;
  }
  function renumberOrderedLists(container) {
    if (!container) return;
    const counters = [0, 0, 0, 0];
    let inList = false;
    Array.from(container.children).forEach((el) => {
      const blk = el.getAttribute?.("data-block") || "p";
      if (blk === "ol") {
        const ind = Math.max(0, Math.min(3, Number(el.getAttribute("data-indent") || 0)));
        if (!inList) counters.fill(0);
        inList = true;
        for (let d = ind + 1; d < counters.length; d++) counters[d] = 0;
        counters[ind] += 1;
        el.setAttribute("data-ol-num", String(counters[ind]));
      } else if (blk === "ul" || blk === "todo") {
        const ind = Number(el.getAttribute("data-indent") || 0);
        if (ind === 0) {
          inList = false;
          counters.fill(0);
        }
      } else {
        inList = false;
        counters.fill(0);
      }
    });
  }

  // src/shared/asset-protocol.mjs
  var WN_ASSET_URI_RE = /^wn-asset:\/\/([a-zA-Z0-9_-]+\.[a-zA-Z0-9]{2,5})$/i;
  function isAssetUri(src) {
    if (typeof src !== "string") return false;
    return WN_ASSET_URI_RE.test(src.trim());
  }
  function parseAssetId(src) {
    if (typeof src !== "string") return null;
    const m = src.trim().match(WN_ASSET_URI_RE);
    return m ? m[1] : null;
  }

  // src/content/asset-client.js
  var TRANSPARENT_PIXEL = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
  var blobUrlCache = /* @__PURE__ */ new Map();
  var dataUrlCache = /* @__PURE__ */ new Map();
  var inFlightRequests = /* @__PURE__ */ new Map();
  var cleanupBound = false;
  function ensureCleanupListener() {
    if (cleanupBound || typeof window === "undefined" || !window.addEventListener) return;
    cleanupBound = true;
    window.addEventListener("pagehide", () => {
      for (const url of blobUrlCache.values()) {
        try {
          URL.revokeObjectURL(url);
        } catch (_) {
        }
      }
      blobUrlCache.clear();
      dataUrlCache.clear();
      inFlightRequests.clear();
    });
  }
  function base64ToBlob(base64, mime = "image/webp") {
    const bin = atob(base64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes], { type: mime });
  }
  async function sendRuntimeMessage(payload) {
    try {
      if (typeof chrome === "undefined" || !chrome?.runtime?.sendMessage) {
        return null;
      }
      const res = await chrome.runtime.sendMessage(payload);
      return res || null;
    } catch (_) {
      return null;
    }
  }
  async function storeImageDataUrl(dataUrl) {
    if (typeof dataUrl !== "string" || !dataUrl.startsWith("data:image/")) return dataUrl;
    const res = await sendRuntimeMessage({ action: "WN_ASSET_PUT_DATA_URL", dataUrl });
    if (res?.ok && res.uri) {
      const id = parseAssetId(res.uri);
      if (id) dataUrlCache.set(id, dataUrl);
      return res.uri;
    }
    return dataUrl;
  }
  async function fetchAssetRecord(id) {
    if (inFlightRequests.has(id)) return inFlightRequests.get(id);
    const p = sendRuntimeMessage({ action: "WN_ASSET_GET", id }).then((res) => res?.ok && res.base64 ? { mime: res.mime || "image/webp", base64: res.base64 } : null).finally(() => {
      inFlightRequests.delete(id);
    });
    inFlightRequests.set(id, p);
    return p;
  }
  async function resolveAssetBlobUrl(src) {
    const id = parseAssetId(src);
    if (!id) return src;
    if (blobUrlCache.has(id)) return blobUrlCache.get(id);
    ensureCleanupListener();
    const cachedDataUrl = dataUrlCache.get(id);
    if (cachedDataUrl) {
      const m = cachedDataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
      if (m) {
        const url2 = URL.createObjectURL(base64ToBlob(m[2], m[1]));
        blobUrlCache.set(id, url2);
        return url2;
      }
    }
    const rec = await fetchAssetRecord(id);
    if (!rec) return "";
    const url = URL.createObjectURL(base64ToBlob(rec.base64, rec.mime));
    blobUrlCache.set(id, url);
    return url;
  }
  async function resolveAssetToDataUrl(src) {
    const id = parseAssetId(src);
    if (!id) return src;
    if (dataUrlCache.has(id)) return dataUrlCache.get(id);
    const rec = await fetchAssetRecord(id);
    if (!rec) return "";
    const dataUrl = `data:${rec.mime};base64,${rec.base64}`;
    dataUrlCache.set(id, dataUrl);
    return dataUrl;
  }
  function hydrateAssetImage(imgEl, assetUri) {
    if (!imgEl || !isAssetUri(assetUri)) return;
    imgEl.setAttribute("data-wn-asset", assetUri);
    imgEl.src = TRANSPARENT_PIXEL;
    resolveAssetBlobUrl(assetUri).then((blobUrl) => {
      if (!blobUrl || imgEl.getAttribute("data-wn-asset") !== assetUri) return;
      let triedFallback = false;
      const onErr = () => {
        if (triedFallback || imgEl.getAttribute("data-wn-asset") !== assetUri) return;
        triedFallback = true;
        resolveAssetToDataUrl(assetUri).then((dataUrl) => {
          if (dataUrl && imgEl.getAttribute("data-wn-asset") === assetUri) {
            imgEl.src = dataUrl;
          }
        });
      };
      imgEl.addEventListener("error", onErr, { once: true });
      imgEl.src = blobUrl;
    });
  }

  // src/content/editor/images.js
  var SAFE_IMG_SRC_RE = /^(?:https?:\/\/|data:image\/|blob:|wn-asset:\/\/)/i;
  var SAFE_HTTP_URL_RE = /^https?:\/\//i;
  function sanitizeImageSrc(raw) {
    const s = String(raw || "").trim();
    return SAFE_IMG_SRC_RE.test(s) ? s : "";
  }
  function sanitizeHttpUrl(raw) {
    const s = String(raw || "").trim();
    return SAFE_HTTP_URL_RE.test(s) ? s : "";
  }
  function normalizeImageWidthPx(raw) {
    const m = String(raw ?? "").trim().match(/^(\d+)(?:px)?$/i);
    if (!m) return "";
    const n = Number(m[1]);
    return Number.isFinite(n) && n > 0 ? String(n) : "";
  }
  function sanitizeImageAlt(raw) {
    const s = String(raw ?? "").replace(/[\r\n]+/g, " ").replace(/\]/g, "").trim();
    return s || t2("image.alt");
  }
  function createImageItemElement({ src, alt = t2("image.alt"), widthPx = "", tsLabel = "", tsUrl = "" } = {}) {
    const safeSrc = sanitizeImageSrc(src);
    const safeAlt = sanitizeImageAlt(alt);
    const safeWidth = normalizeImageWidthPx(widthPx);
    const safeTsUrl = sanitizeHttpUrl(tsUrl);
    const item = document.createElement("div");
    item.className = "wn-img-item";
    item.setAttribute("data-src", safeSrc);
    item.setAttribute("data-alt", safeAlt);
    if (safeWidth) {
      item.setAttribute("data-width", safeWidth);
      item.style.flex = "0 0 auto";
    }
    if (tsLabel && safeTsUrl) {
      item.setAttribute("data-ts-label", tsLabel);
      item.setAttribute("data-ts-url", safeTsUrl);
      const tsA = document.createElement("a");
      tsA.className = "wn-link wn-ts-link wn-img-ts";
      tsA.setAttribute("data-ts-sec", String(parseTimestampSec(tsLabel)));
      tsA.href = safeTsUrl;
      tsA.target = "_blank";
      tsA.rel = "noopener noreferrer";
      tsA.textContent = tsLabel;
      item.appendChild(tsA);
    }
    const frame = document.createElement("div");
    frame.className = "wn-img-frame";
    if (safeWidth) frame.style.width = `${safeWidth}px`;
    const img = document.createElement("img");
    img.className = "wn-img";
    if (isAssetUri(safeSrc)) {
      hydrateAssetImage(img, safeSrc);
    } else {
      img.src = safeSrc;
    }
    img.alt = safeAlt;
    img.draggable = false;
    const tools = document.createElement("div");
    tools.className = "wn-img-tools";
    tools.innerHTML = `<button type="button" class="wn-img-btn copy" title="${t2("image.copy")}" aria-label="${t2("image.copy")}">${ICONS.ctxCopy}</button><span class="wn-img-sep" aria-hidden="true"></span><button type="button" class="wn-img-btn reset" title="${t2("image.reset")}" aria-label="${t2("image.reset")}">${ICONS.refresh}</button><span class="wn-img-sep" aria-hidden="true"></span><button type="button" class="wn-img-btn del" title="${t2("image.delete")}" aria-label="${t2("image.delete")}">${ICONS.ctxTrash}</button>`;
    const handle = document.createElement("div");
    handle.className = "wn-img-resize";
    handle.title = t2("image.resize");
    frame.append(img, tools, handle);
    item.appendChild(frame);
    return item;
  }
  function syncImageBlockLayout(imgBlock) {
    if (!imgBlock) return;
    const items = Array.from(imgBlock.querySelectorAll(":scope > .wn-img-item"));
    if (items.length === 0) {
      imgBlock.remove();
      return;
    }
    imgBlock.classList.toggle("is-multi", items.length >= 2);
  }
  function createImageRowBlock(items = []) {
    const div = document.createElement("div");
    div.className = "wn-line wn-img-block";
    div.setAttribute("data-block", "image");
    div.setAttribute("contenteditable", "false");
    div.setAttribute("tabindex", "-1");
    items.forEach((it) => div.appendChild(createImageItemElement(it)));
    syncImageBlockLayout(div);
    return div;
  }
  function serializeImageItemMarkdown(item, singleInRow = true) {
    if (!item) return "";
    const src = sanitizeImageSrc(item.getAttribute("data-src") || item.querySelector("img")?.src || "");
    if (!src) return "";
    const alt = sanitizeImageAlt(item.getAttribute("data-alt") || t2("image.alt"));
    const w = normalizeImageWidthPx(item.getAttribute("data-width") || "");
    const tsLabel = (item.getAttribute("data-ts-label") || "").trim();
    const tsUrl = sanitizeHttpUrl(item.getAttribute("data-ts-url") || "");
    const imgMd = `![${w ? alt + "|" + w : alt}](${src})`;
    if (tsLabel && tsUrl) {
      return singleInRow ? `[${tsLabel}](${tsUrl})
${imgMd}` : `[${tsLabel}](${tsUrl}) ${imgMd}`;
    }
    return imgMd;
  }

  // src/content/editor/table-extract.js
  var extractFormulaTexFromElement = (...a) => hooks.extractFormulaTexFromElement?.(...a) ?? null;
  var SR_ONLY_CLS_RE = /\b(?:sr-only|visually-hidden|visuallyhidden|screen-reader-text)\b/i;
  var ARIA_TABLE_ROLES = /* @__PURE__ */ new Set(["table", "grid", "treegrid"]);
  var ARIA_ROW_ROLES = /* @__PURE__ */ new Set(["rowgroup", "row"]);
  var ARIA_CELL_ROLES = /* @__PURE__ */ new Set(["columnheader", "rowheader", "cell", "gridcell"]);
  var HTML_TABLE_SECTION_TAGS = /* @__PURE__ */ new Set(["THEAD", "TBODY", "TFOOT", "COLGROUP", "CAPTION", "TR"]);
  var HTML_TABLE_CELL_TAGS = /* @__PURE__ */ new Set(["TH", "TD"]);
  var BLOCK_OR_MEDIA_SEL = "p, ul, ol, table, pre, blockquote, h1, h2, h3, h4, h5, h6, article, section, img, math, .katex, mjx-container";
  function getRole(el) {
    return (el?.getAttribute?.("role") || "").trim().toLowerCase();
  }
  function isHiddenDomElement(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.hasAttribute?.("hidden") || el.getAttribute?.("aria-hidden") === "true") return true;
    const cls = (el.getAttribute?.("class") || "").toLowerCase();
    if (SR_ONLY_CLS_RE.test(cls)) return true;
    const style = (el.getAttribute?.("style") || "").toLowerCase().replace(/\s+/g, "");
    if (!style) return false;
    if (/display:none/.test(style) || /visibility:hidden/.test(style) || /mso-hide:all/.test(style)) return true;
    if (/(?:^|;)width:0(?:px|pt|%)?(?:;|$)/.test(style) || /(?:^|;)height:0(?:px|pt|%)?(?:;|$)/.test(style)) return true;
    return false;
  }
  function isUiChromeNode(el) {
    if (!el || el.nodeType !== 1) return false;
    const cls = el.getAttribute?.("class") || "";
    if (SR_ONLY_CLS_RE.test(cls)) return true;
    const role = getRole(el);
    if (role === "toolbar") return true;
    if (role === "button") {
      if (el.querySelector?.(BLOCK_OR_MEDIA_SEL)) return false;
      const text = (el.textContent || "").replace(/[\u200B\uFEFF\u00A0]/g, " ").trim();
      return !text.includes("\n") && text.length <= 40;
    }
    return false;
  }
  function isAriaTableElement(el) {
    if (!el || el.nodeType !== 1 || isHiddenDomElement(el)) return false;
    return ARIA_TABLE_ROLES.has(getRole(el));
  }
  function isLikelyLayoutTable(tableEl) {
    if (!tableEl) return true;
    const role = getRole(tableEl);
    if (role === "presentation" || role === "none") return true;
    const rows = Array.from(tableEl.querySelectorAll("tr")).filter((tr) => tr.closest("table") === tableEl && !isHiddenDomElement(tr));
    if (rows.length === 0) return true;
    const maxCols = Math.max(...rows.map((tr) => Array.from(tr.children).filter((c) => (c.tagName === "TH" || c.tagName === "TD") && !isHiddenDomElement(c)).length));
    if (maxCols <= 1 && !tableEl.querySelector("th")) {
      const hasBlockWidgets = !!tableEl.querySelector("table, form, nav, header, footer, article");
      if (hasBlockWidgets || rows.length > 4) return true;
    }
    return false;
  }
  function extractCleanCellMarkdown(cellEl, baseUrl) {
    if (!cellEl) return "";
    const extractNode = (node) => {
      if (!node) return "";
      if (node.nodeType === 3) return decodeHtmlEntitiesSafe(node.textContent);
      if (node.nodeType !== 1) return "";
      if (node.hasAttribute?.("hidden")) return "";
      const nodeStyle = (node.getAttribute?.("style") || "").toLowerCase().replace(/\s+/g, "");
      if (/display:none|visibility:hidden|mso-hide:all/.test(nodeStyle)) return "";
      const formula = extractFormulaTexFromElement(node);
      if (formula && formula.tex) return `$${formula.tex}$`;
      if (isHiddenDomElement(node) || isUiChromeNode(node)) return "";
      const tag = node.tagName.toUpperCase();
      if (["SCRIPT", "STYLE", "NOSCRIPT", "IFRAME", "BUTTON", "TEMPLATE", "TEXTAREA", "SELECT"].includes(tag)) return "";
      if (tag === "INPUT") {
        const tp = (node.getAttribute?.("type") || "").toLowerCase();
        if (tp === "checkbox") return node.hasAttribute?.("checked") ? "☑ " : "☐ ";
        return "";
      }
      if (tag === "SVG") {
        const aria = `${node.getAttribute?.("aria-label") || ""} ${node.getAttribute?.("class") || ""}`.toLowerCase();
        if (/check|tick|success|yes/.test(aria)) return "✓ ";
        if (/cross|close|fail|no|times/.test(aria)) return "✗ ";
        return "";
      }
      if (tag === "BR") return "\n";
      if (tag === "DIV" && /line-?break/i.test(typeof node.className === "string" ? node.className : "") && !node.textContent.trim() && !node.children.length) return "\n";
      if (node.classList?.contains?.("katex-html") && node.parentElement?.querySelector?.(".katex-mathml, math, annotation") || node.classList?.contains?.("MathJax_Preview") || tag === "MJX-MATH" || tag === "MJX-ASSISTIVE-MML") return "";
      if (tag === "TABLE") {
        const nestedRows = Array.from(node.querySelectorAll("tr")).filter((tr) => tr.closest("table") === node && !isHiddenDomElement(tr));
        return nestedRows.map(
          (tr) => Array.from(tr.children).filter((c) => (c.tagName === "TH" || c.tagName === "TD") && !isHiddenDomElement(c)).map((c) => extractNode(c).replace(/\s*\n+\s*/g, " ").trim()).filter(Boolean).join(": ")
        ).filter(Boolean).join("\n");
      }
      if (tag === "A") {
        const inner2 = Array.from(node.childNodes).map(extractNode).join("").trim();
        const rawHref = (node.getAttribute?.("href") || "").trim();
        if (!rawHref || /^(?:javascript:|#)/i.test(rawHref)) return inner2;
        let absHref = rawHref;
        try {
          absHref = new URL(rawHref, baseUrl || (typeof location !== "undefined" ? location.href : void 0)).href;
        } catch (_) {
        }
        return inner2 && /^https?:\/\//i.test(absHref) ? `[${inner2}](${absHref})` : inner2;
      }
      if (tag === "IMG") {
        return (node.getAttribute?.("alt") || "").trim();
      }
      if (tag === "CODE") {
        const txt = node.textContent.replace(/[\r\n]+/g, " ").trim();
        return txt ? `\`${txt}\`` : "";
      }
      let inner = Array.from(node.childNodes).map(extractNode).join("");
      if ((tag === "STRONG" || tag === "B") && inner.trim()) {
        return node.parentElement?.closest?.('strong, b, th, [role="columnheader"]') ? inner : wrapInlineMarker(inner, "**", "**");
      }
      if ((tag === "EM" || tag === "I") && inner.trim()) {
        return node.parentElement?.closest?.("em, i") ? inner : wrapInlineMarker(inner, "*", "*");
      }
      if ((tag === "DEL" || tag === "S") && inner.trim()) return wrapInlineMarker(inner, "~~", "~~");
      if (tag === "MARK" && inner.trim()) return wrapInlineMarker(inner, "==", "==");
      if (tag === "SPAN" && !node.querySelector?.("p, div, ul, ol, li, table")) {
        const isBold = node.getAttribute?.("data-wn-bold") === "1" || /font-weight\s*:\s*(?:bold|[6-9]00)/.test(nodeStyle);
        const isItalic = node.getAttribute?.("data-wn-italic") === "1" || /font-style\s*:\s*italic/.test(nodeStyle);
        if (isBold && !node.closest?.('strong, b, th, [role="columnheader"]')) inner = wrapInlineMarker(inner, "**", "**");
        if (isItalic && !node.closest?.("em, i")) inner = wrapInlineMarker(inner, "*", "*");
      }
      if (["P", "DIV", "LI"].includes(tag) && inner.trim()) return `
${inner.trim()}
`;
      return inner;
    };
    let raw = extractNode(cellEl);
    raw = decodeHtmlEntitiesSafe(raw).replace(/\u00A0/g, " ").replace(/[ \t]+\n/g, "\n").replace(/\n[ \t]+/g, "\n").replace(/\n{2,}/g, "\n").trim();
    return escapeTableCellMd(raw);
  }
  function detectCellAlign(cellEl) {
    const attrAlign = (cellEl.getAttribute?.("align") || "").toLowerCase();
    if (["left", "center", "right"].includes(attrAlign)) return attrAlign;
    const style = (cellEl.getAttribute?.("style") || "").toLowerCase();
    const m = style.match(/text-align\s*:\s*(left|center|right)/);
    return m ? m[1] : null;
  }
  function buildGfmFromGrid(grid, gridMeta, colAligns, maxCols, hiddenColIndices = /* @__PURE__ */ new Set(), { requireNonEmpty = false } = {}) {
    const activeEntries = grid.map((row, r) => row?.some((v) => v !== void 0) ? { row, meta: gridMeta[r] || [] } : null).filter(Boolean);
    const activeRows = activeEntries.map((e) => e.row);
    const activeMeta = activeEntries.map((e) => e.meta);
    if (!activeRows.length || maxCols === 0) return null;
    const keptColIndices = [];
    for (let c = 0; c < maxCols; c++) if (!hiddenColIndices.has(c)) keptColIndices.push(c);
    const colCount = keptColIndices.length;
    if (colCount === 0) return null;
    if (requireNonEmpty && !activeRows.some((r) => keptColIndices.some((c) => (r?.[c] || "").trim().length > 0))) return null;
    let headerRowCount = 0;
    for (let r = 0; r < activeRows.length; r++) {
      const metaRow = activeMeta[r] || [];
      if (metaRow.some(Boolean) && metaRow.every((m) => !m || m.isHeader)) headerRowCount = r + 1;
      else break;
    }
    if (headerRowCount === 0) headerRowCount = 1;
    if (headerRowCount >= activeRows.length && activeRows.length > 1) headerRowCount = activeRows.length - 1;
    const totalLogicalRows = 1 + Math.max(0, activeRows.length - headerRowCount);
    if (isTableOversized(totalLogicalRows, colCount)) return { oversized: true, rows: totalLogicalRows, cols: colCount };
    const headers = keptColIndices.map((origCol) => {
      const parts = [];
      for (let r = 0; r < headerRowCount; r++) {
        const val = (activeRows[r]?.[origCol] || "").trim();
        if (val && parts[parts.length - 1] !== val) parts.push(val);
      }
      return parts.join(" · ") || "";
    });
    const aligns = keptColIndices.map((origCol) => colAligns[origCol] || "left");
    const bodyRows = activeRows.slice(headerRowCount).map((row) => keptColIndices.map((origCol) => row?.[origCol] ?? ""));
    if (bodyRows.length === 0) bodyRows.push(Array(colCount).fill(""));
    const gfm = [`| ${headers.join(" | ")} |`, `| ${aligns.map(alignToSep).join(" | ")} |`, ...bodyRows.map((r) => `| ${r.join(" | ")} |`)].join("\n");
    return { gfm, rows: totalLogicalRows, cols: colCount };
  }
  function buildGfmFromRowDescs(rowDescs, baseUrl, hiddenColIndices = /* @__PURE__ */ new Set(), opts = {}) {
    const grid = [], gridMeta = [], colAligns = [];
    let maxCols = 0;
    rowDescs.forEach(({ cells, isInThead }, rIdx) => {
      if (!cells.length) return;
      if (!grid[rIdx]) {
        grid[rIdx] = [];
        gridMeta[rIdx] = [];
      }
      let cIdx = 0;
      const allHeader = cells.every((c) => c.isHeader);
      cells.forEach(({ el, isHeader, rowspan, colspan }) => {
        while (grid[rIdx][cIdx] !== void 0) cIdx++;
        const text = extractCleanCellMarkdown(el, baseUrl);
        const align = detectCellAlign(el);
        if (align && !colAligns[cIdx]) colAligns[cIdx] = align;
        const cellIsHeader = isInThead || allHeader || isHeader;
        for (let dr = 0; dr < rowspan; dr++) {
          for (let dc = 0; dc < colspan; dc++) {
            const rr = rIdx + dr, cc = cIdx + dc;
            if (!grid[rr]) {
              grid[rr] = [];
              gridMeta[rr] = [];
            }
            grid[rr][cc] = dr === 0 && dc === 0 ? text : cellIsHeader ? text : "";
            gridMeta[rr][cc] = { isHeader: cellIsHeader, isOrigin: dr === 0 && dc === 0 };
          }
        }
        cIdx += colspan;
        if (cIdx > maxCols) maxCols = cIdx;
      });
    });
    return { maxCols, result: buildGfmFromGrid(grid, gridMeta, colAligns, maxCols, hiddenColIndices, opts) };
  }
  var clampSpan = (val) => Math.max(1, Math.min(30, parseInt(val || "1", 10) || 1));
  function htmlRowsToDescriptors(rowItems) {
    return rowItems.map(({ tr, isInThead }) => ({
      isInThead,
      cells: Array.from(tr.children || []).filter((c) => (c.tagName === "TH" || c.tagName === "TD") && !isHiddenDomElement(c)).map((el) => ({ el, isHeader: el.tagName === "TH", rowspan: clampSpan(el.getAttribute?.("rowspan")), colspan: clampSpan(el.getAttribute?.("colspan")) }))
    })).filter((r) => r.cells.length > 0);
  }
  function collectAriaRowDescriptors(rowNodes) {
    return rowNodes.filter((r) => r && !isHiddenDomElement(r)).map((row) => ({
      isInThead: false,
      cells: Array.from(row.children || []).filter((c) => c.nodeType === 1 && ARIA_CELL_ROLES.has(getRole(c)) && !isHiddenDomElement(c)).map((el) => ({ el, isHeader: getRole(el) === "columnheader", rowspan: clampSpan(el.getAttribute?.("aria-rowspan")), colspan: clampSpan(el.getAttribute?.("aria-colspan")) }))
    })).filter((r) => r.cells.length > 0);
  }
  function expandAriaRowNodes(containerNodes) {
    const rows = [];
    for (const node of containerNodes) {
      if (!node || node.nodeType !== 1 || isHiddenDomElement(node)) continue;
      const role = getRole(node);
      if (role === "row") rows.push(node);
      else if (role === "rowgroup") rows.push(...Array.from(node.children || []).filter((ch) => ch.nodeType === 1 && getRole(ch) === "row" && !isHiddenDomElement(ch)));
    }
    return rows;
  }
  function convertHtmlTableElementToGfm(tableEl, baseUrl) {
    if (!tableEl || isLikelyLayoutTable(tableEl)) return null;
    const hiddenColIndices = /* @__PURE__ */ new Set();
    let colPos = 0;
    Array.from(tableEl.querySelectorAll("colgroup > col, col")).filter((c) => c.closest("table") === tableEl).forEach((col) => {
      const span = Math.max(1, parseInt(col.getAttribute?.("span") || "1", 10) || 1);
      if (isHiddenDomElement(col)) for (let k = 0; k < span; k++) hiddenColIndices.add(colPos + k);
      colPos += span;
    });
    const trs = Array.from(tableEl.querySelectorAll("tr")).filter((tr) => tr.closest("table") === tableEl && !isHiddenDomElement(tr));
    if (!trs.length) return null;
    const rowDescs = htmlRowsToDescriptors(trs.map((tr) => ({ tr, isInThead: !!tr.closest?.("thead") })));
    return buildGfmFromRowDescs(rowDescs, baseUrl, hiddenColIndices).result;
  }
  function convertAriaTableElementToGfm(tableEl, baseUrl) {
    if (!isAriaTableElement(tableEl)) return null;
    const role = getRole(tableEl);
    const rowDescs = collectAriaRowDescriptors(expandAriaRowNodes(Array.from(tableEl.children || [])));
    if (!rowDescs.length) return null;
    const { maxCols, result } = buildGfmFromRowDescs(rowDescs, baseUrl, /* @__PURE__ */ new Set(), { requireNonEmpty: true });
    if ((role === "grid" || role === "treegrid") && (maxCols < 2 || rowDescs.length < 2 && !rowDescs.some((r) => r.cells.every((c) => c.isHeader)))) {
      return null;
    }
    return result;
  }
  var isOrphanHtmlTableNode = (el) => !!(el && el.nodeType === 1 && HTML_TABLE_SECTION_TAGS.has(el.tagName.toUpperCase()));
  var isOrphanHtmlCellNode = (el) => !!(el && el.nodeType === 1 && HTML_TABLE_CELL_TAGS.has(el.tagName.toUpperCase()));
  var isOrphanAriaRowNode = (el) => !!(el && el.nodeType === 1 && ARIA_ROW_ROLES.has(getRole(el)));
  function convertOrphanTableNodesToGfm(nodes, baseUrl) {
    const els = (nodes || []).filter((n) => n && n.nodeType === 1 && !isHiddenDomElement(n));
    if (!els.length) return null;
    if (els.every(isOrphanAriaRowNode)) {
      const rowDescs = collectAriaRowDescriptors(expandAriaRowNodes(els));
      return rowDescs.length ? buildGfmFromRowDescs(rowDescs, baseUrl, /* @__PURE__ */ new Set(), { requireNonEmpty: true }).result : null;
    }
    if (els.every(isOrphanHtmlCellNode)) {
      if (els.length < 2) return null;
      const rowDescs = [{ isInThead: false, cells: els.map((el) => ({ el, isHeader: el.tagName.toUpperCase() === "TH", rowspan: clampSpan(el.getAttribute?.("rowspan")), colspan: clampSpan(el.getAttribute?.("colspan")) })) }];
      return buildGfmFromRowDescs(rowDescs, baseUrl).result;
    }
    const rowItems = [];
    for (const el of els) {
      const tag = el.tagName.toUpperCase();
      if (tag === "TR") rowItems.push({ tr: el, isInThead: false });
      else if (tag === "THEAD" || tag === "TBODY" || tag === "TFOOT") {
        for (const ch of Array.from(el.children || [])) {
          if (ch.nodeType === 1 && ch.tagName.toUpperCase() === "TR" && !isHiddenDomElement(ch)) rowItems.push({ tr: ch, isInThead: tag === "THEAD" });
        }
      }
    }
    return rowItems.length ? buildGfmFromRowDescs(htmlRowsToDescriptors(rowItems), baseUrl).result : null;
  }
  function wrapOrphanTableHtml(rawHtml) {
    if (!rawHtml || typeof rawHtml !== "string") return rawHtml;
    if (/<table\b/i.test(rawHtml)) return rawHtml;
    const openRe = /<(thead|tbody|tfoot|colgroup|caption|tr|th|td)\b/gi;
    const firstMatch = openRe.exec(rawHtml);
    if (!firstMatch) return rawHtml;
    const startIdx = firstMatch.index;
    const closeRe = /<\/(thead|tbody|tfoot|colgroup|caption|tr|th|td)\s*>/gi;
    let endIdx = rawHtml.length;
    let cm;
    while ((cm = closeRe.exec(rawHtml)) !== null) {
      endIdx = cm.index + cm[0].length;
    }
    const before = rawHtml.slice(0, startIdx);
    const frag = rawHtml.slice(startIdx, endIdx);
    const after = rawHtml.slice(endIdx);
    if (/<(?:thead|tbody|tfoot|colgroup|caption)\b/i.test(frag)) {
      return `${before}<table>${frag}</table>${after}`;
    }
    if (/<tr\b/i.test(frag)) {
      return `${before}<table><tbody>${frag}</tbody></table>${after}`;
    }
    const cellMatches = frag.match(/<(?:th|td)\b/gi) || [];
    if (cellMatches.length >= 2) {
      return `${before}<table><tbody><tr>${frag}</tr></tbody></table>${after}`;
    }
    return rawHtml;
  }
  function wrapOrphanTableDomNodes(container) {
    if (!container?.childNodes || typeof document === "undefined" || typeof document.createElement !== "function" || typeof container.insertBefore !== "function") {
      return;
    }
    const children = Array.from(container.childNodes);
    const wrapRuns = (predicate, minEls, makeWrapper) => {
      let i = 0;
      while (i < children.length) {
        if (!predicate(children[i])) {
          i++;
          continue;
        }
        const run = [children[i]];
        let j = i + 1;
        while (j < children.length) {
          const cur = children[j];
          if (predicate(cur) || cur.nodeType === 3 && !cur.textContent.trim()) {
            run.push(cur);
            j++;
          } else break;
        }
        while (run.length > 0 && run[run.length - 1].nodeType === 3) run.pop();
        const matchedEls = run.filter(predicate);
        if (matchedEls.length >= minEls) {
          const { outer, inner } = makeWrapper();
          container.insertBefore(outer, run[0]);
          for (const node of run) inner.appendChild(node);
        }
        i = j;
      }
    };
    wrapRuns(isOrphanHtmlTableNode, 1, () => {
      const t3 = document.createElement("table");
      return { outer: t3, inner: t3 };
    });
    wrapRuns(isOrphanHtmlCellNode, 2, () => {
      const t3 = document.createElement("table");
      const tb = document.createElement("tbody");
      const tr = document.createElement("tr");
      tb.appendChild(tr);
      t3.appendChild(tb);
      return { outer: t3, inner: tr };
    });
    wrapRuns(isOrphanAriaRowNode, 1, () => {
      const d = document.createElement("div");
      d.setAttribute("role", "table");
      return { outer: d, inner: d };
    });
  }
  function isTableOnlyClipboardBody(body) {
    if (!body?.cloneNode) return false;
    const probe = body.cloneNode(true);
    probe.querySelectorAll('table, [role="table"], [role="grid"], [role="treegrid"], button, [role="toolbar"], .sr-only, .visually-hidden, .visuallyhidden, .screen-reader-text, [aria-hidden="true"]').forEach((n) => n.remove());
    probe.querySelectorAll('[role="button"]').forEach((n) => {
      if (isUiChromeNode(n)) n.remove();
    });
    return !probe.textContent.replace(/[\u200B\uFEFF\u00A0]/g, "").trim() && !probe.querySelector("img, math, .katex, mjx-container, .MathJax");
  }
  function renderChildrenWithOrphanTables(parent, renderChild, customOpts, oversizedRef) {
    const nodes = Array.from(parent.childNodes || []);
    const tag = parent.tagName?.toUpperCase?.() || "";
    if (customOpts.inPre || ["TABLE", "THEAD", "TBODY", "TFOOT", "TR", "TH", "TD"].includes(tag) || isAriaTableElement(parent)) {
      return nodes.map((ch) => renderChild(ch, customOpts)).join("");
    }
    let acc = "";
    for (let i = 0; i < nodes.length; i++) {
      const ch = nodes[i];
      const kind = isOrphanHtmlTableNode(ch) ? "sec" : isOrphanHtmlCellNode(ch) ? "cell" : isOrphanAriaRowNode(ch) ? "aria" : null;
      if (!kind) {
        acc += renderChild(ch, customOpts);
        continue;
      }
      const pred = kind === "sec" ? isOrphanHtmlTableNode : kind === "cell" ? isOrphanHtmlCellNode : isOrphanAriaRowNode;
      const run = [ch];
      let j = i + 1;
      while (j < nodes.length && (pred(nodes[j]) || nodes[j].nodeType === 3 && !nodes[j].textContent.trim())) run.push(nodes[j++]);
      while (run.length > 0 && run[run.length - 1].nodeType === 3) run.pop();
      if (kind === "cell" && run.filter(pred).length < 2) {
        acc += run.map((n) => renderChild(n, customOpts)).join("");
        i = j - 1;
        continue;
      }
      const res = convertOrphanTableNodesToGfm(run, customOpts.baseUrl);
      if (res?.oversized) {
        if (oversizedRef) oversizedRef.oversized = res;
      } else if (res?.gfm) acc += `
${res.gfm}
`;
      else acc += run.map((n) => renderChild(n, customOpts)).join("");
      i = j - 1;
    }
    return acc;
  }
  function parseHtmlTablesToMarkdown(rawHtml, fallbackBaseUrl = "") {
    if (!rawHtml || typeof rawHtml !== "string") return null;
    let baseUrl = fallbackBaseUrl || (typeof location !== "undefined" ? location.href : "");
    const srcM = rawHtml.match(/SourceURL:([^\r\n]+)/i);
    if (srcM && srcM[1]) {
      try {
        baseUrl = new URL(srcM[1].trim()).href;
      } catch (_) {
      }
    }
    const html = wrapOrphanTableHtml(rawHtml);
    if (!/<table\b|role\s*=\s*["'](?:table|grid|treegrid|rowgroup|row)["']/i.test(html)) return null;
    try {
      const doc = new DOMParser().parseFromString(html, "text/html");
      if (!doc?.body) return null;
      wrapOrphanTableDomNodes(doc.body);
      const isNestedTable = (el) => {
        let cur = el.parentElement;
        while (cur) {
          if (cur.tagName?.toUpperCase?.() === "TABLE" || ARIA_TABLE_ROLES.has(getRole(cur))) return true;
          cur = cur.parentElement;
        }
        return false;
      };
      const topTables = Array.from(doc.body.querySelectorAll('table, [role="table"], [role="grid"], [role="treegrid"]')).filter((t3) => !isNestedTable(t3));
      if (!topTables.length) return null;
      const chunks = [];
      for (const tbl of topTables) {
        const res = tbl.tagName.toUpperCase() === "TABLE" ? convertHtmlTableElementToGfm(tbl, baseUrl) : convertAriaTableElementToGfm(tbl, baseUrl);
        if (res?.oversized) return res;
        if (res?.gfm) chunks.push(res.gfm);
      }
      if (!chunks.length) return null;
      return { gfm: chunks.join("\n\n") };
    } catch (_) {
      return null;
    }
  }

  // src/content/editor/tables.js
  var showToast = (...a) => hooks.showToast(...a);
  function notifyOversizedTable(rowCount, colCount) {
    showToast(t2("table.oversized", { rows: rowCount, cols: colCount, maxRows: WN_TABLE_MAX_ROWS, maxCols: WN_TABLE_MAX_COLS }));
  }
  function renderTableCellContent(cell, md) {
    const clean = String(md ?? "").replace(/\u200B/g, "").trim();
    cell.dataset.md = clean;
    cell.innerHTML = "";
    if (!clean) {
      cell.appendChild(document.createElement("br"));
      return;
    }
    const parts = clean.split(/<br\s*\/?>/i);
    parts.forEach((part, idx) => {
      if (idx > 0) cell.appendChild(document.createElement("br"));
      if (part) cell.appendChild(renderInlineTextToNodes(part));
    });
  }
  function getTableAlignsArray(tableBlock, colCount) {
    let aligns = [];
    try {
      aligns = JSON.parse(tableBlock.getAttribute("data-aligns") || "[]");
    } catch (_) {
    }
    while (aligns.length < colCount) aligns.push("left");
    return aligns.slice(0, colCount);
  }
  function readCellDomFallback(cell) {
    const clone = cell.cloneNode(true);
    clone.querySelectorAll("br").forEach((br) => br.replaceWith("\n"));
    clone.querySelectorAll(".wn-lp-token[data-md]").forEach((tok) => tok.replaceWith(tok.getAttribute("data-md") || ""));
    return clone.textContent.replace(/\u200B/g, "");
  }
  function readTableCellMd(cell) {
    if (!cell) return "";
    if (cell.classList.contains("is-editing") || state.shadow?.activeElement === cell) {
      return escapeTableCellMd(readCellDomFallback(cell));
    }
    const md = cell.dataset.md !== void 0 ? cell.dataset.md : readCellDomFallback(cell);
    return escapeTableCellMd(md);
  }
  function createTableBlockElement({ headers = ["", ""], aligns = [], rows = [] } = {}) {
    const colCount = Math.max(1, headers.length, aligns.length, ...rows.map((r) => r.length));
    const normHeaders = Array.from({ length: colCount }, (_, i) => headers[i] ?? "");
    const normAligns = Array.from({ length: colCount }, (_, i) => aligns[i] || "left");
    const normRows = (rows.length ? rows : [Array(colCount).fill("")]).map(
      (r) => Array.from({ length: colCount }, (_, i) => r[i] ?? "")
    );
    const div = document.createElement("div");
    div.className = "wn-line wn-table-block";
    div.setAttribute("data-block", "table");
    div.setAttribute("data-aligns", JSON.stringify(normAligns));
    div.setAttribute("contenteditable", "false");
    div.setAttribute("tabindex", "-1");
    const scroll = document.createElement("div");
    scroll.className = "wn-tbl-scroll";
    const stage = document.createElement("div");
    stage.className = "wn-tbl-stage";
    const colHandles = document.createElement("div");
    colHandles.className = "wn-tbl-col-handles";
    colHandles.setAttribute("contenteditable", "false");
    const rowHandles = document.createElement("div");
    rowHandles.className = "wn-tbl-row-handles";
    rowHandles.setAttribute("contenteditable", "false");
    const frame = document.createElement("div");
    frame.className = "wn-tbl-frame";
    const table = document.createElement("table");
    table.className = "wn-tbl";
    const makeCell = (tagName, mdVal, align) => {
      const cell = document.createElement(tagName);
      cell.setAttribute("contenteditable", "true");
      cell.setAttribute("spellcheck", "false");
      cell.setAttribute("data-align", align || "left");
      renderTableCellContent(cell, mdVal);
      return cell;
    };
    const thead = document.createElement("thead");
    const hTr = document.createElement("tr");
    normHeaders.forEach((h, i) => hTr.appendChild(makeCell("th", h, normAligns[i])));
    thead.appendChild(hTr);
    const tbody = document.createElement("tbody");
    normRows.forEach((row) => {
      const tr = document.createElement("tr");
      row.forEach((c, i) => tr.appendChild(makeCell("td", c, normAligns[i])));
      tbody.appendChild(tr);
    });
    table.append(thead, tbody);
    frame.appendChild(table);
    const addColBar = document.createElement("button");
    addColBar.type = "button";
    addColBar.className = "wn-tbl-add-col-bar";
    addColBar.setAttribute("aria-label", t2("table.addColRight"));
    addColBar.innerHTML = ICONS.tblAddPlus;
    const addRowBar = document.createElement("button");
    addRowBar.type = "button";
    addRowBar.className = "wn-tbl-add-row-bar";
    addRowBar.setAttribute("aria-label", t2("table.addRowBelow"));
    addRowBar.innerHTML = ICONS.tblAddPlus;
    const blockHandle = document.createElement("button");
    blockHandle.type = "button";
    blockHandle.className = "wn-tbl-block-handle";
    blockHandle.setAttribute("contenteditable", "false");
    blockHandle.setAttribute("aria-label", t2("table.blockHandleAria"));
    blockHandle.title = t2("table.blockHandleTitle");
    blockHandle.innerHTML = `<span class="wn-tbl-grip-pill">${ICONS.tblGripBlock}</span>`;
    stage.append(blockHandle, colHandles, rowHandles, frame, addColBar, addRowBar);
    scroll.appendChild(stage);
    div.appendChild(scroll);
    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(() => syncTableHandles(div));
      ro.observe(table);
      div._wnTblRO = ro;
    }
    requestAnimationFrame(() => syncTableHandles(div));
    return div;
  }
  function syncTableHandles(tblBlock) {
    if (!tblBlock) return;
    if (!tblBlock.isConnected) {
      if (tblBlock._wnTblWasConnected) {
        tblBlock._wnTblRO?.disconnect?.();
        tblBlock._wnTblRO = null;
      }
      return;
    }
    tblBlock._wnTblWasConnected = true;
    const table = tblBlock.querySelector("table.wn-tbl");
    const colLayer = tblBlock.querySelector(".wn-tbl-col-handles");
    const rowLayer = tblBlock.querySelector(".wn-tbl-row-handles");
    if (!table || !colLayer || !rowLayer) return;
    const ths = Array.from(table.querySelectorAll("thead tr th"));
    const cLayerRect = colLayer.getBoundingClientRect();
    const useColRect = cLayerRect.width > 0;
    colLayer.innerHTML = "";
    ths.forEach((th, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "wn-tbl-col-handle";
      btn.dataset.colIdx = String(idx);
      btn.setAttribute("aria-label", t2("table.colHandleAria", { index: idx + 1 }));
      btn.innerHTML = `<span class="wn-tbl-grip-pill">${ICONS.tblGripHoriz}</span>`;
      const thRect = useColRect ? th.getBoundingClientRect() : null;
      const leftPos = useColRect ? thRect.left - cLayerRect.left : th.offsetLeft;
      const widthPx = useColRect ? thRect.width : th.offsetWidth;
      btn.style.left = `${Math.round(leftPos)}px`;
      btn.style.width = `${Math.max(24, Math.round(widthPx))}px`;
      colLayer.appendChild(btn);
    });
    const headTr = table.querySelector("thead tr");
    const bodyTrs = Array.from(table.querySelectorAll("tbody tr"));
    const allRows = [];
    if (headTr) allRows.push({ tr: headTr, type: "head", idx: -1 });
    bodyTrs.forEach((tr, idx) => allRows.push({ tr, type: "body", idx }));
    const rLayerRect = rowLayer.getBoundingClientRect();
    const useRowRect = rLayerRect.height > 0;
    rowLayer.innerHTML = "";
    allRows.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "wn-tbl-row-handle";
      btn.dataset.rowType = item.type;
      btn.dataset.rowIdx = String(item.idx);
      btn.setAttribute("aria-label", item.type === "head" ? t2("table.rowHandleHeadAria") : t2("table.rowHandleAria", { index: item.idx + 1 }));
      btn.innerHTML = `<span class="wn-tbl-grip-pill">${ICONS.tblGripVert}</span>`;
      const trRect = useRowRect ? item.tr.getBoundingClientRect() : null;
      const topPos = useRowRect ? trRect.top - rLayerRect.top : item.tr.offsetTop;
      const heightPx = useRowRect ? trRect.height : item.tr.offsetHeight;
      btn.style.top = `${Math.round(topPos)}px`;
      btn.style.height = `${Math.max(22, Math.round(heightPx))}px`;
      rowLayer.appendChild(btn);
    });
  }
  function showTableTooltip(anchorEl, text) {
    if (!state.shadow || !anchorEl) return;
    let tip = state.shadow.querySelector("#wn-tbl-tip");
    if (!tip) {
      tip = document.createElement("div");
      tip.id = "wn-tbl-tip";
      tip.className = "wn-tbl-tip hidden";
      state.shadow.appendChild(tip);
    }
    tip.textContent = text;
    tip.classList.remove("hidden");
    const r = anchorEl.getBoundingClientRect();
    const left = Math.max(54, Math.min(window.innerWidth - 54, r.left + r.width / 2));
    const top = Math.min(window.innerHeight - 32, r.bottom + 7);
    tip.style.left = `${Math.round(left)}px`;
    tip.style.top = `${Math.round(top)}px`;
  }
  function hideTableTooltip() {
    const tip = state.shadow?.querySelector("#wn-tbl-tip");
    if (tip) tip.classList.add("hidden");
  }
  function showTableDropLine(orientation, x, y, len) {
    if (!state.shadow) return;
    let line = state.shadow.querySelector("#wn-tbl-drop-line");
    if (!line) {
      line = document.createElement("div");
      line.id = "wn-tbl-drop-line";
      line.className = "wn-tbl-drop-line hidden";
      state.shadow.appendChild(line);
    }
    line.classList.remove("hidden");
    if (orientation === "vertical") {
      line.style.left = `${Math.round(x - 1)}px`;
      line.style.top = `${Math.round(y)}px`;
      line.style.width = "2.5px";
      line.style.height = `${Math.max(12, Math.round(len))}px`;
    } else {
      line.style.left = `${Math.round(x)}px`;
      line.style.top = `${Math.round(y - 1)}px`;
      line.style.width = `${Math.max(12, Math.round(len))}px`;
      line.style.height = "2.5px";
    }
  }
  function hideTableDropLine() {
    const line = state.shadow?.querySelector("#wn-tbl-drop-line");
    if (line) line.classList.add("hidden");
  }
  function clearTableSelectionHighlights() {
    if (!state.shadow) return;
    state.shadow.querySelectorAll(".wn-row-selected, .wn-col-selected, .wn-row-dragging, .wn-col-dragging").forEach((el) => {
      el.classList.remove("wn-row-selected", "wn-col-selected", "wn-row-dragging", "wn-col-dragging");
    });
    state.shadow.querySelectorAll(".wn-tbl-block-handle.is-active, .wn-tbl-col-handle.is-active, .wn-tbl-row-handle.is-active, .wn-tbl-block-handle.is-dragging, .wn-tbl-col-handle.is-dragging, .wn-tbl-row-handle.is-dragging").forEach((el) => {
      el.classList.remove("is-active", "is-dragging");
    });
  }
  function serializeTableBlockToMarkdown(tableBlock) {
    const hCells = Array.from(tableBlock.querySelectorAll("thead tr th"));
    const colCount = Math.max(1, hCells.length);
    const aligns = getTableAlignsArray(tableBlock, colCount);
    const headers = hCells.map(readTableCellMd);
    const sep = aligns.map(alignToSep);
    const rows = Array.from(tableBlock.querySelectorAll("tbody tr")).map((tr) => {
      const tds = Array.from(tr.querySelectorAll("td"));
      return Array.from({ length: colCount }, (_, i) => readTableCellMd(tds[i]));
    });
    const lines = [
      `| ${headers.join(" | ")} |`,
      `| ${sep.join(" | ")} |`,
      ...rows.map((r) => `| ${r.join(" | ")} |`)
    ];
    return lines.join("\n");
  }
  function serializeTableBlockToHtml(tableBlock) {
    const esc = (s) => escapeHtml(s || "").replace(/&lt;br&gt;/gi, "<br>");
    const hCells = Array.from(tableBlock.querySelectorAll("thead tr th"));
    const colCount = Math.max(1, hCells.length);
    const aligns = getTableAlignsArray(tableBlock, colCount);
    const alignAttr = (i) => aligns[i] === "center" || aligns[i] === "right" ? ` style="text-align:${aligns[i]}"` : "";
    const hHtml = hCells.map((c, i) => `<th${alignAttr(i)}>${esc(readTableCellMd(c))}</th>`).join("");
    const rowsHtml = Array.from(tableBlock.querySelectorAll("tbody tr")).map((tr) => {
      const tds = Array.from(tr.querySelectorAll("td"));
      const cells = Array.from({ length: colCount }, (_, i) => `<td${alignAttr(i)}>${esc(readTableCellMd(tds[i]))}</td>`).join("");
      return `<tr>${cells}</tr>`;
    }).join("");
    return `<table><thead><tr>${hHtml}</tr></thead><tbody>${rowsHtml}</tbody></table>`;
  }

  // src/content/editor/blocks.js
  var getShadowSelection = () => hooks.getShadowSelection();
  var PAIR_CLOSE_CHARS = /* @__PURE__ */ new Set(["」", "】", "]", ")", "}", '"', "'", "”", "’", "》", ">", "）", "』", "〕", "〉"]);
  function isAtomicBlock(el) {
    const blk = el?.getAttribute?.("data-block");
    return blk === "image" || blk === "table" || blk === "hr" || blk === "code";
  }
  function createBlockElementsFromMarkdown(md, { enforceLimit = false } = {}) {
    const lines = normalizeCaptionMarkup(md).split("\n");
    const out = [];
    for (let i = 0; i < lines.length; i++) {
      const cur = lines[i];
      const fence = matchFenceOpen(cur);
      if (fence) {
        const codeLines = [];
        let j = i + 1;
        while (j < lines.length && !isFenceClose(lines[j], fence.char, fence.len)) {
          codeLines.push(lines[j]);
          j++;
        }
        out.push(createCodeBlockElement({ lang: fence.lang, code: codeLines.join("\n") }));
        i = j;
        continue;
      }
      if (cur.includes("|") && i + 1 < lines.length && isTableSeparatorLine(lines[i + 1])) {
        const headers = splitTableRow(cur);
        const aligns = splitTableRow(lines[i + 1]).map(parseTableAlign);
        const rows = [];
        let j = i + 2;
        while (j < lines.length) {
          const rl = lines[j];
          if (!rl.trim() || !rl.includes("|") || isTableSeparatorLine(rl)) break;
          rows.push(splitTableRow(rl));
          j++;
        }
        const totalRows = 1 + rows.length;
        const totalCols = Math.max(headers.length, aligns.length, ...rows.map((r) => r.length));
        if (enforceLimit && isTableOversized(totalRows, totalCols)) {
          notifyOversizedTable(totalRows, totalCols);
          return null;
        }
        out.push(createTableBlockElement({ headers, aligns, rows }));
        i = j - 1;
        continue;
      }
      const trimmed = cur.trim();
      const tsOnly = trimmed.match(/^\[((?:\d{1,2}:)?\d{1,2}:\d{2})\]\((https?:\/\/[^)\s]+)\)$/);
      if (tsOnly && i + 1 < lines.length) {
        const nextItems = parseImageRowLine(lines[i + 1].trim());
        if (nextItems && nextItems.length === 1 && !nextItems[0].tsLabel) {
          nextItems[0].tsLabel = tsOnly[1];
          nextItems[0].tsUrl = tsOnly[2];
          out.push(createImageRowBlock(nextItems));
          i++;
          continue;
        }
      }
      const rowItems = parseImageRowLine(trimmed);
      if (rowItems) {
        out.push(createImageRowBlock(rowItems));
        continue;
      }
      if (trimmed && !trimmed.startsWith("|") && trimmed.includes("![")) {
        const normalizedImg = trimmed.replace(/(!\[[^\]]*\]\((?:https?:\/\/|data:image\/|blob:|wn-asset:\/\/)[^)\s]+\))/g, "\n$1\n").replace(/\n{2,}/g, "\n").trim();
        normalizedImg.split("\n").forEach((sub) => out.push(createLineElement(sub)));
      } else {
        out.push(createLineElement(cur));
      }
    }
    return out;
  }
  function createLineElement(lineText = "") {
    const t3 = lineText || "";
    const trimmed = t3.trim();
    const rowItems = parseImageRowLine(trimmed);
    if (rowItems) {
      return createImageRowBlock(rowItems);
    }
    const div = document.createElement("div");
    div.className = "wn-line";
    const tm = t3.match(/^(\s*)-\s+\[([ xX])\]\s*(.*)$/);
    if (tm) {
      const checked = tm[2].toLowerCase() === "x";
      const indent = Math.min(3, Math.floor(tm[1].replace(/\t/g, "  ").length / 2));
      div.setAttribute("data-block", "todo");
      div.setAttribute("data-checked", String(checked));
      div.setAttribute("data-indent", String(indent));
      div.style.setProperty("--indent", String(indent));
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.className = "wn-todo-cb";
      if (checked) cb.setAttribute("checked", "checked");
      cb.setAttribute("contenteditable", "false");
      const span = document.createElement("span");
      span.className = "wn-todo-text";
      span.appendChild(tm[3] ? renderInlineTextToNodes(tm[3]) : document.createElement("br"));
      div.append(cb, span);
      return div;
    }
    if (trimmed === "---") {
      div.setAttribute("data-block", "hr");
      div.setAttribute("contenteditable", "false");
      const hr = document.createElement("hr");
      hr.className = "wn-hr";
      div.appendChild(hr);
      return div;
    }
    const hm = t3.match(/^(#{1,6})\s+(.*)$/);
    if (hm) {
      div.setAttribute("data-block", `h${hm[1].length}`);
      div.appendChild(hm[2] ? renderInlineTextToNodes(hm[2]) : document.createElement("br"));
      return div;
    }
    const cm = t3.match(/^<small>([\s\S]*)<\/small>$/i);
    if (cm) {
      div.setAttribute("data-block", "caption");
      div.appendChild(cm[1] ? renderInlineTextToNodes(cm[1]) : document.createElement("br"));
      return div;
    }
    const qm = t3.match(/^>\s?(.*)$/);
    if (qm) {
      div.setAttribute("data-block", "quote");
      div.appendChild(qm[1] ? renderInlineTextToNodes(qm[1]) : document.createElement("br"));
      return div;
    }
    const um = t3.match(/^(\s*)-\s+(.*)$/);
    if (um) {
      const indent = Math.min(3, Math.floor(um[1].replace(/\t/g, "  ").length / 2));
      div.setAttribute("data-block", "ul");
      div.setAttribute("data-indent", String(indent));
      div.style.setProperty("--indent", String(indent));
      div.appendChild(um[2] ? renderInlineTextToNodes(um[2]) : document.createElement("br"));
      return div;
    }
    const om = t3.match(/^(\s*)(\d+)\.\s+(.*)$/);
    if (om) {
      const indent = Math.min(3, Math.floor(om[1].replace(/\t/g, "  ").length / 2));
      div.setAttribute("data-block", "ol");
      div.setAttribute("data-ol-num", om[2]);
      div.setAttribute("data-indent", String(indent));
      div.style.setProperty("--indent", String(indent));
      div.appendChild(om[3] ? renderInlineTextToNodes(om[3]) : document.createElement("br"));
      return div;
    }
    div.setAttribute("data-block", "p");
    if (!t3) div.innerHTML = "<br>";
    else div.appendChild(renderInlineTextToNodes(t3));
    return div;
  }
  function getBlockSourcePrefix(line) {
    const block = line?.getAttribute?.("data-block") || "p";
    if (/^h[1-6]$/.test(block)) return `${"#".repeat(Number(block[1]))} `;
    return "";
  }
  function syncBlockSourcePrefix(line, active = true) {
    if (!line) return null;
    const existing = line.querySelector(":scope > .wn-block-prefix");
    const prefix = active ? getBlockSourcePrefix(line) : "";
    if (!prefix) {
      existing?.remove();
      return null;
    }
    if (existing && existing.textContent === prefix) return existing;
    existing?.remove();
    const marker = document.createElement("span");
    marker.className = "wn-block-prefix";
    marker.setAttribute("contenteditable", "true");
    marker.setAttribute("data-prefix", prefix);
    marker.setAttribute("spellcheck", "false");
    marker.title = t2("block.markerTooltip");
    marker.textContent = prefix;
    const selection = getShadowSelection();
    const range = selection?.rangeCount ? selection.getRangeAt(0) : null;
    const caretWasBeforeLineContent = !!(range?.collapsed && range.startContainer === line && range.startOffset === 0);
    line.prepend(marker);
    if (caretWasBeforeLineContent) {
      range.setStartAfter(marker);
      range.collapse(true);
      selection.removeAllRanges();
      selection.addRange(range);
    }
    return marker;
  }
  function serializeInlineNodes(root) {
    let out = "";
    root.childNodes.forEach((child) => {
      if (child.nodeType === 3) {
        out += child.textContent.replace(/\u200B/g, "");
      } else if (child.nodeType === 1) {
        if (child.tagName === "BR") return;
        if (child.classList.contains("wn-block-prefix")) return;
        if (child.classList.contains("wn-lp-token")) {
          if (child.classList.contains("is-src")) {
            const kind = child.getAttribute("data-kind");
            const spec = kind ? TOKEN_SPEC[kind] : null;
            if (spec) {
              const inner = (child.querySelector(".wn-tok-body")?.textContent || "").replace(/\u200B/g, "");
              if (inner) out += spec.open + inner + spec.close;
            } else {
              out += child.textContent.replace(/\u200B/g, "");
            }
          } else {
            out += child.getAttribute("data-md") || "";
          }
        } else if (child.tagName === "IMG") {
          const src = child.getAttribute("src") || "";
          const alt = child.getAttribute("alt") || "image";
          if (src) out += `![${alt}](${src})`;
        } else {
          out += serializeInlineNodes(child);
        }
      }
    });
    return out;
  }
  function serializeLineToMarkdown(lineEl) {
    if (!lineEl || lineEl.nodeType !== 1) return (lineEl?.textContent || "").replace(/\u200B/g, "");
    const blk = lineEl.getAttribute("data-block") || "p";
    const indent = "  ".repeat(Number(lineEl.getAttribute("data-indent") || 0));
    if (blk === "image") {
      const items = Array.from(lineEl.querySelectorAll(":scope > .wn-img-item"));
      if (items.length > 0) {
        const single = items.length === 1;
        return items.map((it) => serializeImageItemMarkdown(it, single)).filter(Boolean).join(" ");
      }
      const src = lineEl.getAttribute("data-src") || "";
      const alt = lineEl.getAttribute("data-alt") || "image";
      const w = lineEl.getAttribute("data-width") || "";
      return src ? `![${w ? alt + "|" + w : alt}](${src})` : "";
    }
    if (blk === "table") return serializeTableBlockToMarkdown(lineEl);
    if (blk === "code") {
      const lang = (lineEl.getAttribute("data-lang") || "").trim().toLowerCase();
      const ta = lineEl.querySelector?.(".wn-code-input");
      const code = String(ta ? ta.value : lineEl.getAttribute("data-code") || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
      const fence = chooseCodeFence(code);
      return `${fence}${lang}
${code}
${fence}`;
    }
    if (blk === "hr") return "---";
    if (blk === "todo") {
      const checked = lineEl.getAttribute("data-checked") === "true";
      const inner2 = serializeInlineNodes(lineEl.querySelector(".wn-todo-text") || lineEl);
      return `${indent}- [${checked ? "x" : " "}] ${inner2}`;
    }
    const inner = serializeInlineNodes(lineEl);
    if (/^h[1-6]$/.test(blk)) return `${"#".repeat(Number(blk[1]))} ${inner}`;
    if (blk === "caption") return `<small>${inner}</small>`;
    if (blk === "quote") return `> ${inner}`;
    if (blk === "ul") return `${indent}- ${inner}`;
    if (blk === "ol") return `${indent}${lineEl.getAttribute("data-ol-num") || "1"}. ${inner}`;
    return inner;
  }
  function serializeEditorToMarkdown(nb) {
    const lines = [];
    nb.childNodes.forEach((child) => {
      if (child.nodeType === 3) {
        const t3 = child.textContent.replace(/\u200B/g, "");
        if (t3) lines.push(t3);
      } else if (child.nodeType === 1) {
        lines.push(serializeLineToMarkdown(child));
      }
    });
    return lines.join("\n").replace(/\u00A0/g, " ");
  }
  function getLineOfNode(nb, node) {
    if (!node || !nb.contains(node)) return null;
    if (node.nodeType === 3 && node.parentNode === nb) {
      const div = document.createElement("div");
      div.className = "wn-line";
      div.setAttribute("data-block", "p");
      nb.insertBefore(div, node);
      div.appendChild(node);
      return div;
    }
    let cur = node.nodeType === 1 ? node : node.parentElement;
    while (cur && cur.parentNode !== nb) cur = cur.parentElement;
    if (cur && cur.parentNode === nb && cur.nodeType === 1) {
      if (!cur.classList.contains("wn-line")) {
        cur.classList.add("wn-line");
        if (!cur.getAttribute("data-block")) cur.setAttribute("data-block", "p");
      }
      return cur;
    }
    return null;
  }
  function placeCaretInside(el, atEnd = true) {
    const sel = getShadowSelection();
    if (!sel || !el) return;
    const r = document.createRange();
    r.selectNodeContents(el);
    r.collapse(!atEnd);
    sel.removeAllRanges();
    sel.addRange(r);
  }
  function exitActiveToken(tok, nb, persist) {
    const rendered = collapseTokenEl(tok);
    const sel = getShadowSelection();
    if (rendered && rendered.parentNode) {
      const exitNode = document.createTextNode("​");
      rendered.after(exitNode);
      if (sel) {
        const r = document.createRange();
        r.setStart(exitNode, 1);
        r.collapse(true);
        sel.removeAllRanges();
        sel.addRange(r);
      }
    }
    persist();
  }
  function exitActiveTokenLeft(tok, nb, persist) {
    const rendered = collapseTokenEl(tok);
    const sel = getShadowSelection();
    if (rendered && rendered.parentNode) {
      const prev = rendered.previousSibling;
      if (prev && prev.nodeType === 3) {
        if (sel) {
          const r = document.createRange();
          r.setStart(prev, prev.textContent.length);
          r.collapse(true);
          sel.removeAllRanges();
          sel.addRange(r);
        }
      } else {
        const entryNode = document.createTextNode("​");
        rendered.before(entryNode);
        if (sel) {
          const r = document.createRange();
          r.setStart(entryNode, 0);
          r.collapse(true);
          sel.removeAllRanges();
          sel.addRange(r);
        }
      }
    }
    persist();
  }
  function normalizeAdjacentTextNodes(line) {
    const sel = getShadowSelection();
    if (!sel || sel.rangeCount === 0 || !sel.isCollapsed) return;
    const range = sel.getRangeAt(0);
    const startNode = range.startContainer;
    if (startNode.nodeType !== 3 || !line.contains(startNode)) return;
    if (startNode.parentElement?.closest?.(".wn-lp-token")) return;
    let caretOffset = range.startOffset;
    let merged = startNode;
    while (merged.previousSibling && merged.previousSibling.nodeType === 3) {
      const prev = merged.previousSibling;
      caretOffset += prev.textContent.length;
      merged.textContent = prev.textContent + merged.textContent;
      prev.remove();
    }
    while (merged.nextSibling && merged.nextSibling.nodeType === 3) {
      const next = merged.nextSibling;
      merged.textContent = merged.textContent + next.textContent;
      next.remove();
    }
    const nr = document.createRange();
    nr.setStart(merged, Math.min(caretOffset, merged.textContent.length));
    nr.collapse(true);
    sel.removeAllRanges();
    sel.addRange(nr);
  }
  function tryJumpOverClosingPair(range, sel, boundaryRoot) {
    if (!range || !range.collapsed || !sel || !boundaryRoot) return false;
    const sc = range.startContainer;
    const so = range.startOffset;
    if (sc.nodeType === 3) {
      const txt = sc.textContent || "";
      let i = so;
      while (i < txt.length && txt[i] === "​") i++;
      if (i < txt.length && PAIR_CLOSE_CHARS.has(txt[i])) {
        const nr = document.createRange();
        nr.setStart(sc, i + 1);
        nr.collapse(true);
        sel.removeAllRanges();
        sel.addRange(nr);
        return true;
      }
    }
    const walker = document.createTreeWalker(boundaryRoot, NodeFilter.SHOW_TEXT, null);
    let node;
    let passedStart = sc === boundaryRoot && so === 0;
    while (node = walker.nextNode()) {
      if (node.parentElement?.closest?.(".wn-d-open, .wn-d-close, .wn-mathblk-preview")) continue;
      if (!passedStart) {
        if (node === sc) {
          passedStart = true;
          continue;
        }
        if (sc.nodeType === 1 && sc.contains(node)) {
          const idx = Array.prototype.indexOf.call(sc.childNodes, node);
          if (idx >= so) {
            passedStart = true;
          } else {
            continue;
          }
        } else if (range.comparePoint(node, 0) >= 0) {
          passedStart = true;
        } else {
          continue;
        }
      }
      const txt = node.textContent || "";
      let i = 0;
      while (i < txt.length && txt[i] === "​") i++;
      if (i < txt.length) {
        if (PAIR_CLOSE_CHARS.has(txt[i])) {
          const nr = document.createRange();
          nr.setStart(node, i + 1);
          nr.collapse(true);
          sel.removeAllRanges();
          sel.addRange(nr);
          return true;
        }
        return false;
      }
    }
    return false;
  }
  function unwrapInlineToken(tok, caretAtStart = false, persistFn = null) {
    if (!tok || !tok.parentNode) return;
    const inner = (tok.querySelector(".wn-tok-body")?.textContent || tok.textContent || "").replace(/\u200B/g, "");
    const parent = tok.parentNode;
    const tn = document.createTextNode(inner || "​");
    tok.replaceWith(tn);
    if (!inner && parent.classList?.contains("wn-line") && !parent.textContent.replace(/\u200B/g, "") && !parent.querySelector("img")) {
      parent.innerHTML = "<br>";
      placeCaretInside(parent, false);
    } else {
      const sel = getShadowSelection();
      if (sel) {
        const r = document.createRange();
        r.setStart(tn, !inner ? 0 : caretAtStart ? 0 : inner.length);
        r.collapse(true);
        sel.removeAllRanges();
        sel.addRange(r);
      }
    }
    if (typeof persistFn === "function") persistFn(true);
  }

  // src/content/screenshot-overlay.js
  function dataURLToBlob(dataURL) {
    const parts = String(dataURL || "").split(";base64,");
    const contentType = parts[0] && parts[0].includes(":") ? parts[0].split(":")[1] : "image/png";
    const raw = window.atob(parts[1] || "");
    const uInt8Array = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; ++i) {
      uInt8Array[i] = raw.charCodeAt(i);
    }
    return new Blob([uInt8Array], { type: contentType });
  }
  function computeVisualViewportCrop(rect, win = typeof window !== "undefined" ? window : null) {
    if (!rect || ![rect.left, rect.top, rect.right, rect.bottom].every(Number.isFinite)) return null;
    const winW = Math.floor(Number.isFinite(win?.innerWidth) && win.innerWidth > 0 ? win.innerWidth : rect.right);
    const winH = Math.floor(Number.isFinite(win?.innerHeight) && win.innerHeight > 0 ? win.innerHeight : rect.bottom);
    const vv = win?.visualViewport;
    const vvScale = vv && Number.isFinite(Number(vv.scale)) && Number(vv.scale) > 0 ? Number(vv.scale) : 1;
    const offX = vv && Number.isFinite(Number(vv.offsetLeft)) ? Number(vv.offsetLeft) : 0;
    const offY = vv && Number.isFinite(Number(vv.offsetTop)) ? Number(vv.offsetTop) : 0;
    const vpW = vvScale === 1 ? winW : winW / vvScale;
    const vpH = vvScale === 1 ? winH : winH / vvScale;
    const vx = Math.max(0, Math.round(rect.left - offX));
    const vy = Math.max(0, Math.round(rect.top - offY));
    const vw = Math.min(Math.round(vpW), Math.round(rect.right - offX)) - vx;
    const vh = Math.min(Math.round(vpH), Math.round(rect.bottom - offY)) - vy;
    if (vw < 10 || vh < 10) return null;
    const rawDpr = Number(win?.devicePixelRatio);
    const baseDpr = Number.isFinite(rawDpr) && rawDpr > 0 ? rawDpr : 1;
    const dpr = Math.min(4, Math.max(0.5, baseDpr * vvScale));
    return {
      crop: { x: vx, y: vy, w: vw, h: vh, dpr },
      viewport: { w: vpW, h: vpH },
      layoutRect: { x: vx + offX, y: vy + offY, w: vw, h: vh }
    };
  }
  function cropCapturedDataUrl(dataUrl, crop, viewport, { maxWidth = 0, mime = "image/png", quality = 0.92 } = {}) {
    if (!dataUrl || !crop) return Promise.resolve(null);
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        let canvas = null;
        try {
          const imgW = Number(img.naturalWidth || img.width);
          const imgH = Number(img.naturalHeight || img.height);
          if (!Number.isFinite(imgW) || !Number.isFinite(imgH) || imgW <= 0 || imgH <= 0) {
            resolve(null);
            return;
          }
          const vpW = Number(viewport?.w), vpH = Number(viewport?.h);
          const scale = Number.isFinite(Number(crop.dpr)) && Number(crop.dpr) > 0 ? Math.min(4, Number(crop.dpr)) : 1;
          const sx = Number.isFinite(vpW) && vpW > 0 ? imgW / vpW : scale;
          const sy = Number.isFinite(vpH) && vpH > 0 ? imgH / vpH : scale;
          const rawX = Number(crop.x) * sx;
          const rawY = Number(crop.y) * sy;
          const rawW = Number(crop.w) * sx;
          const rawH = Number(crop.h) * sy;
          if (![rawX, rawY, rawW, rawH].every(Number.isFinite)) {
            resolve(null);
            return;
          }
          const rx = Math.max(0, Math.round(rawX));
          const ry = Math.max(0, Math.round(rawY));
          const rw = Math.min(imgW - rx, Math.round(rawW));
          const rh = Math.min(imgH - ry, Math.round(rawH));
          if (rw <= 0 || rh <= 0) {
            resolve(null);
            return;
          }
          let outW = rw, outH = rh;
          if (maxWidth > 0 && outW > maxWidth) {
            outH = Math.max(1, Math.round(outH * (maxWidth / outW)));
            outW = maxWidth;
          }
          canvas = document.createElement("canvas");
          canvas.width = outW;
          canvas.height = outH;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            resolve(null);
            return;
          }
          ctx.drawImage(img, rx, ry, rw, rh, 0, 0, outW, outH);
          resolve(canvas.toDataURL(mime, mime === "image/png" ? void 0 : quality));
        } catch (_) {
          resolve(null);
        } finally {
          if (canvas) {
            canvas.width = 0;
            canvas.height = 0;
          }
        }
      };
      img.onerror = () => resolve(null);
      img.src = dataUrl;
    });
  }
  function hideOverlappingShadowElements(shadowRoot, rect, pad = 16) {
    if (!shadowRoot?.children || !rect) return { count: 0, restore() {
    } };
    const rx = Number(rect.x ?? rect.left ?? 0);
    const ry = Number(rect.y ?? rect.top ?? 0);
    const rw = Number(rect.w ?? rect.width ?? 0);
    const rh = Number(rect.h ?? rect.height ?? 0);
    if (![rx, ry, rw, rh].every(Number.isFinite) || rw <= 0 || rh <= 0) return { count: 0, restore() {
    } };
    const left = rx - pad, top = ry - pad, right = rx + rw + pad, bottom = ry + rh + pad;
    const intersects = (r) => r && r.width > 0 && r.height > 0 && r.right > left && r.left < right && r.bottom > top && r.top < bottom;
    const saved = [];
    for (const el of Array.from(shadowRoot.children)) {
      const tag = String(el?.tagName || "").toUpperCase();
      if (!el || tag === "STYLE" || tag === "SCRIPT" || tag === "LINK") continue;
      const cs = typeof getComputedStyle === "function" ? getComputedStyle(el) : null;
      if (cs && (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0)) continue;
      if (el.id === "webnote-drawing-board") {
        const shapes = el.querySelectorAll ? Array.from(el.querySelectorAll("path,line,rect,ellipse,circle,polyline,polygon,text")) : [];
        if (!shapes.some((s) => intersects(s.getBoundingClientRect?.()))) continue;
      } else if (!intersects(el.getBoundingClientRect?.())) {
        continue;
      }
      saved.push([el, el.style.visibility]);
      el.style.visibility = "hidden";
    }
    let restored = false;
    return {
      count: saved.length,
      restore() {
        if (restored) return;
        restored = true;
        for (const [el, prev] of saved) el.style.visibility = prev;
      }
    };
  }
  function createScreenshotOverlayModule({ ICONS: ICONS2, showToast: showToast2, triggerVideoScreenshot }) {
    function downloadBlob(blob) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `webnote-ss-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5e3);
    }
    function startScreenshotMode() {
      const container = document.querySelector("#webnote-shadow-host");
      if (!container) return;
      const shadow = container.shadowRoot;
      if (!shadow) return;
      const old = shadow.querySelector(".wn-ss-overlay");
      if (old) old.remove();
      const overlay = document.createElement("div");
      overlay.className = "wn-ss-overlay";
      overlay.style.pointerEvents = "all";
      let mode = "crop";
      let dest = "clipboard";
      overlay.innerHTML = `
      <div class="wn-ss-tools">
        <button class="wn-ss-tool active" data-m="crop" title="${t2("screenshot.crop")}">${ICONS2.crop}</button>
        <button class="wn-ss-tool" data-m="target" title="${t2("screenshot.target")}">${ICONS2.target}</button>
        <button class="wn-ss-tool" data-m="screen" title="${t2("screenshot.screen")}">${ICONS2.monitor}</button>
        <div class="db-sep"></div>
        <button class="wn-ss-tool" data-m="video" title="${t2("screenshot.video")}">${ICONS2.ctxVideo}</button>
        <button class="wn-ss-tool" data-m="video-pick" title="${t2("screenshot.videoPick")}">${ICONS2.ctxVideoPick}</button>
        <div class="db-sep"></div>
        <button class="wn-ss-tool wn-ss-dest active" data-d="clipboard" title="${t2("screenshot.clipboard")}">${ICONS2.clipboard}</button>
        <button class="wn-ss-tool wn-ss-dest" data-d="download" title="${t2("screenshot.download")}">${ICONS2.download}</button>
        <div class="db-sep"></div>
        <button class="wn-ss-tool wn-ss-close" title="${t2("screenshot.cancel")}">${ICONS2.close}</button>
      </div>
      <div class="wn-ss-hint">${t2("screenshot.hintCrop")}</div>
      <div class="wn-ss-area" style="display:none; position:absolute; border:2px solid #6366f1; background:rgba(99,102,241,0.1); pointer-events:none;"></div>
      <div class="wn-ss-target" style="display:none; position:absolute; border:2px solid #6366f1; background:rgba(99,102,241,0.2); pointer-events:none; z-index:2147483646;"></div>
    `;
      shadow.appendChild(overlay);
      const tools = overlay.querySelectorAll(".wn-ss-tool[data-m]");
      const hint = overlay.querySelector(".wn-ss-hint");
      const areaEl = overlay.querySelector(".wn-ss-area");
      const targetEl = overlay.querySelector(".wn-ss-target");
      const destBtns = overlay.querySelectorAll(".wn-ss-dest");
      destBtns.forEach((btn) => {
        btn.onclick = (e) => {
          e.stopPropagation();
          dest = btn.dataset.d;
          destBtns.forEach((b) => b.classList.toggle("active", b.dataset.d === dest));
        };
      });
      const setMode = (m) => {
        mode = m;
        tools.forEach((t3) => t3.classList.toggle("active", t3.dataset.m === m));
        hint.textContent = m === "crop" ? t2("screenshot.hintCrop") : m === "target" ? t2("screenshot.hintTarget") : t2("screenshot.hintScreen");
        areaEl.style.display = "none";
        targetEl.style.display = "none";
      };
      tools.forEach((t3) => {
        t3.onclick = (e) => {
          e.stopPropagation();
          const m = t3.dataset.m;
          if (m === "video" || m === "video-pick") {
            overlay.remove();
            triggerVideoScreenshot({ forcePicker: m === "video-pick" });
            return;
          }
          setMode(m);
        };
      });
      overlay.querySelector(".wn-ss-close").onclick = (e) => {
        e.stopPropagation();
        overlay.remove();
      };
      let isDragging = false;
      let sX;
      let sY;
      overlay.addEventListener("mousedown", (e) => {
        if (e.target.closest(".wn-ss-tools")) return;
        if (e.target !== overlay && e.target !== areaEl) return;
        if (mode === "screen") {
          doCapture();
          return;
        }
        if (mode === "target") return;
        isDragging = true;
        sX = e.clientX;
        sY = e.clientY;
        areaEl.style.left = sX + "px";
        areaEl.style.top = sY + "px";
        areaEl.style.width = "0px";
        areaEl.style.height = "0px";
        areaEl.style.display = "block";
      });
      overlay.addEventListener("mousemove", (e) => {
        if (mode === "target") {
          overlay.style.pointerEvents = "none";
          const el = document.elementFromPoint(e.clientX, e.clientY);
          overlay.style.pointerEvents = "all";
          if (el && el.id !== "webnote-shadow-host" && el !== document.documentElement && el !== document.body) {
            const r = el.getBoundingClientRect();
            targetEl.style.left = r.left + "px";
            targetEl.style.top = r.top + "px";
            targetEl.style.width = r.width + "px";
            targetEl.style.height = r.height + "px";
            targetEl.style.display = "block";
          } else {
            targetEl.style.display = "none";
          }
        }
        if (!isDragging) return;
        const curX = e.clientX;
        const curY = e.clientY;
        const x = Math.min(sX, curX);
        const y = Math.min(sY, curY);
        const w = Math.abs(curX - sX);
        const h = Math.abs(curY - sY);
        areaEl.style.left = x + "px";
        areaEl.style.top = y + "px";
        areaEl.style.width = w + "px";
        areaEl.style.height = h + "px";
      });
      overlay.addEventListener("mouseup", (e) => {
        if (e.target.closest(".wn-ss-tools")) return;
        if (mode === "target") {
          overlay.style.pointerEvents = "none";
          const el = document.elementFromPoint(e.clientX, e.clientY);
          overlay.style.pointerEvents = "all";
          if (el && el.id !== "webnote-shadow-host" && el !== document.documentElement && el !== document.body) {
            const r2 = el.getBoundingClientRect();
            if (r2.width > 5 && r2.height > 5) {
              doCapture(r2.left, r2.top, r2.width, r2.height);
            }
          }
          return;
        }
        if (!isDragging) return;
        isDragging = false;
        const r = areaEl.getBoundingClientRect();
        if (r.width > 5 && r.height > 5) {
          doCapture(r.left, r.top, r.width, r.height);
        }
      });
      function doCapture(x, y, w, h) {
        overlay.remove();
        setTimeout(() => {
          const isFullscreen = x === void 0 || y === void 0;
          const dpr = window.devicePixelRatio || 1;
          const msg = { action: "CAPTURE_VISIBLE" };
          if (!isFullscreen) {
            const geo = computeVisualViewportCrop({ left: x, top: y, right: x + w, bottom: y + h });
            if (!geo) return;
            msg.crop = geo.crop;
            msg.viewport = geo.viewport;
          }
          chrome.runtime.sendMessage(msg, async (res) => {
            if (!res || !res.dataUrl) {
              console.error("[WebNote] Capture failed or no dataUrl");
              return;
            }
            if (!isFullscreen && res.cropped === false) {
              const cropped = await cropCapturedDataUrl(res.dataUrl, msg.crop, msg.viewport, { mime: "image/png" });
              if (!cropped) return;
              handleResult(cropped);
              return;
            }
            handleResult(res.dataUrl);
          });
        }, 150);
      }
      async function handleResult(dataUrl) {
        if (dest === "clipboard") {
          window.focus();
          try {
            const blob = dataURLToBlob(dataUrl);
            const item = new ClipboardItem({ [blob.type]: blob });
            await navigator.clipboard.write([item]);
            showToast2(t2("screenshot.copiedToast"));
          } catch (err) {
            console.error("[WebNote] Clipboard error:", err);
            try {
              const blob = dataURLToBlob(dataUrl);
              downloadBlob(blob);
            } catch (_) {
            }
          }
        } else {
          try {
            const blob = dataURLToBlob(dataUrl);
            downloadBlob(blob);
          } catch (_) {
          }
        }
      }
    }
    return { startScreenshotMode };
  }

  // src/content/video.js
  function createVideoModule(deps) {
    const {
      state: st,
      applyPageNotesVisibility,
      compressImageBlob,
      getOrActivateTargetNote,
      saveNote,
      showToast: showToast2,
      updateBadge,
      updateSidebarList
    } = deps;
    const safeNonNeg = (v) => {
      const n = Number(v);
      return Number.isFinite(n) && n >= 0 ? n : 0;
    };
    const clampSeekTarget = (sec, dur) => {
      const d = Number(dur);
      return Number.isFinite(d) && d > 0 ? Math.min(sec, d) : sec;
    };
    const safeViewport = () => ({
      vw: Number.isFinite(window.innerWidth) && window.innerWidth > 0 ? window.innerWidth : 1280,
      vh: Number.isFinite(window.innerHeight) && window.innerHeight > 0 ? window.innerHeight : 720
    });
    const parseSafeUrl = (raw, base) => {
      try {
        return raw ? new URL(raw, base) : null;
      } catch (_) {
        return null;
      }
    };
    const isVisibleBox = (el) => {
      if (!el || typeof el.getBoundingClientRect !== "function") return false;
      const r = el.getBoundingClientRect();
      if (!Number.isFinite(r.width) || !Number.isFinite(r.height) || r.width < 80 || r.height < 60) return false;
      const cs = getComputedStyle(el);
      return cs.display !== "none" && cs.visibility !== "hidden" && parseFloat(cs.opacity) !== 0;
    };
    const isLiveMediaEl = (el) => Boolean(el && el.isConnected && isVisibleBox(el));
    const playSafe = (el) => {
      const p = el?.play?.();
      if (p && typeof p.catch === "function") p.catch(() => {
      });
    };
    const getPref = () => st.videoSourcePrefs?.[location.hostname || "default"] || null;
    function normalizeVideoPageKey(rawUrl) {
      const stripped = stripVideoTimeParam2(rawUrl);
      const u = parseSafeUrl(stripped);
      if (!u) return stripped;
      u.searchParams.sort();
      return u.hash ? u.toString() : u.toString().replace(/\/$/, "");
    }
    function isSameVideoPageUrl(href) {
      if (!href || !href.trim()) return false;
      return normalizeVideoPageKey(href) === normalizeVideoPageKey(location.href);
    }
    function getElementCssHint(el) {
      if (!el || el.nodeType !== 1) return "";
      const parts = [];
      for (let cur = el, depth = 0; cur && cur.nodeType === 1 && depth < 4; cur = cur.parentElement, depth++) {
        if (cur.id) {
          parts.unshift(`#${cur.id}`);
          break;
        }
        const cls = Array.from(cur.classList || []).filter((c) => !/^wn-/.test(c) && c.length < 32).slice(0, 2);
        parts.unshift(cur.tagName.toLowerCase() + (cls.length ? "." + cls.join(".") : ""));
      }
      return parts.join(" > ");
    }
    function walkShadowTag(tag, cb) {
      const visit = (root, inShadow, hostHint) => {
        if (!root || !root.querySelectorAll) return;
        root.querySelectorAll(tag).forEach((el) => cb(el, inShadow, hostHint));
        root.querySelectorAll("*").forEach((el) => {
          if (el.id !== "webnote-shadow-host" && el.shadowRoot) {
            visit(el.shadowRoot, true, hostHint || getElementCssHint(el));
          }
        });
      };
      visit(document, false, "");
    }
    function collectLocalVideos() {
      const found = [];
      walkShadowTag("video", (v, inShadow, shadowHostHint) => {
        if (!isVisibleBox(v)) return;
        const r = v.getBoundingClientRect();
        found.push({
          kind: "video",
          el: v,
          inShadow,
          shadowHostHint,
          rect: r,
          width: Math.round(r.width),
          height: Math.round(r.height),
          videoWidth: Number(v.videoWidth) || 0,
          videoHeight: Number(v.videoHeight) || 0,
          currentTime: safeNonNeg(v.currentTime),
          duration: Number(v.duration),
          paused: !!v.paused,
          readyState: Number(v.readyState) || 0,
          label: inShadow ? t2("video.srcShadow") : t2("video.srcPage")
        });
      });
      return found;
    }
    const dimsClose = (el, f) => {
      const r = el.getBoundingClientRect();
      return Math.abs(r.width - (Number(f.width) || 0)) <= 24 && Math.abs(r.height - (Number(f.height) || 0)) <= 24;
    };
    async function collectAllVideoSources() {
      const local = collectLocalVideos();
      const iframeSources = [];
      try {
        const res = await chrome.runtime.sendMessage({ action: "PROBE_IFRAME_VIDEOS" });
        const frames = Array.isArray(res?.frames) ? res.frames : [];
        if (frames.length > 0) {
          const iframeEls = [];
          walkShadowTag("iframe", (ifr) => {
            if (isVisibleBox(ifr)) iframeEls.push(ifr);
          });
          const used = /* @__PURE__ */ new Set();
          for (const f of frames) {
            const candidates = iframeEls.filter((ifr) => !used.has(ifr));
            const fUrl = parseSafeUrl(f.frameUrl);
            const getSrc = (ifr) => parseSafeUrl(ifr.getAttribute("src") || ifr.src || "", location.href);
            const matchedEl = fUrl && candidates.find((ifr) => getSrc(ifr)?.href === fUrl.href) || fUrl && candidates.find((ifr) => getSrc(ifr)?.origin === fUrl.origin && dimsClose(ifr, f)) || fUrl && candidates.find((ifr) => getSrc(ifr)?.origin === fUrl.origin) || candidates.find((ifr) => dimsClose(ifr, f)) || candidates[0];
            if (!matchedEl) continue;
            used.add(matchedEl);
            const r = matchedEl.getBoundingClientRect();
            iframeSources.push({
              kind: "iframe",
              iframeEl: matchedEl,
              frameId: f.frameId,
              frameUrl: f.frameUrl,
              rect: r,
              width: Math.round(r.width),
              height: Math.round(r.height),
              videoWidth: Number(f.videoWidth) || Math.round(r.width),
              videoHeight: Number(f.videoHeight) || Math.round(r.height),
              currentTime: safeNonNeg(f.currentTime),
              duration: safeNonNeg(f.duration),
              paused: !!f.paused,
              readyState: Number(f.readyState) || 0,
              label: t2("video.srcIframe")
            });
          }
        }
      } catch (_) {
      }
      const all = [...local, ...iframeSources];
      all.sort((a, b) => (b.paused ? 0 : 1e8) + (b.readyState >= 2 ? 1e5 : 0) + b.width * b.height - ((a.paused ? 0 : 1e8) + (a.readyState >= 2 ? 1e5 : 0) + a.width * a.height));
      return all;
    }
    function buildVideoFingerprint(src) {
      const { vw, vh } = safeViewport();
      const cx = (src.rect.left + src.rect.width / 2) / vw;
      const cy = (src.rect.top + src.rect.height / 2) / vh;
      if (src.kind === "iframe") {
        const u = parseSafeUrl(src.frameUrl);
        return { kind: "iframe", id: src.iframeEl?.id || "", hint: getElementCssHint(src.iframeEl), iframeOrigin: u ? u.origin : "", cx, cy };
      }
      return { kind: "video", id: src.el?.id || "", hint: src.inShadow ? src.shadowHostHint : getElementCssHint(src.el), inShadow: !!src.inShadow, cx, cy };
    }
    function matchVideoByFingerprint(sources, pref) {
      if (!pref || !sources.length) return null;
      const { vw, vh } = safeViewport();
      let best = null;
      let bestScore = 0;
      for (const s of sources) {
        if (s.kind !== pref.kind) continue;
        let score = 15;
        const fp = buildVideoFingerprint(s);
        if (pref.id && fp.id && pref.id === fp.id) score += 60;
        if (pref.hint && fp.hint && pref.hint === fp.hint) score += 45;
        if (pref.kind === "iframe" && pref.iframeOrigin && fp.iframeOrigin === pref.iframeOrigin) score += 35;
        if (pref.kind === "video" && pref.inShadow !== void 0) {
          score += Boolean(pref.inShadow) === Boolean(fp.inShadow) ? 10 : -10;
        }
        const dist = Math.hypot(fp.cx - (Number.isFinite(pref.cx) ? pref.cx : fp.cx), fp.cy - (Number.isFinite(pref.cy) ? pref.cy : fp.cy));
        if (dist < 0.15) score += 20;
        else if (dist < 0.3) score += 10;
        if (!s.paused) score += 8;
        if (s.width * s.height >= vw * vh * 0.15) score += 5;
        if (score > bestScore) {
          bestScore = score;
          best = s;
        }
      }
      return bestScore >= 45 ? best : null;
    }
    async function saveSiteVideoPref(src) {
      try {
        if (!st.videoSourcePrefs || typeof st.videoSourcePrefs !== "object") st.videoSourcePrefs = {};
        st.videoSourcePrefs[location.hostname || "default"] = buildVideoFingerprint(src);
        await chrome.storage.local.set({ videoSourcePrefs: st.videoSourcePrefs });
      } catch (_) {
      }
    }
    function openVideoSourcePicker(sources) {
      return new Promise((resolve) => {
        const fsEl = document.fullscreenElement;
        let pickerShadow = st.shadow;
        let tempHost = null;
        if (fsEl && fsEl.tagName !== "VIDEO") {
          tempHost = document.createElement("div");
          tempHost.id = "wn-fs-vid-picker-host";
          tempHost.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:2147483647;pointer-events:all;";
          fsEl.appendChild(tempHost);
          pickerShadow = tempHost.attachShadow({ mode: "open" });
          const styleEl = document.createElement("style");
          styleEl.textContent = [
            ".wn-vid-picker-root{position:fixed;inset:0;z-index:2147483647;background:rgba(15,23,42,.26);font-family:Inter,system-ui,sans-serif;}",
            ".wn-vid-picker-bar{position:fixed;top:16px;left:50%;transform:translateX(-50%);display:inline-flex;align-items:center;gap:12px;padding:8px 14px;border-radius:999px;background:rgba(15,23,42,.92);color:#f8fafc;font-size:12.5px;box-shadow:0 10px 30px rgba(15,23,42,.28);white-space:nowrap;}",
            ".wn-vid-picker-cancel{border:none;background:rgba(255,255,255,.16);color:#fff;font-size:12px;padding:3px 10px;border-radius:999px;cursor:pointer;}",
            ".wn-vid-frame{position:fixed;box-sizing:border-box;border:2.5px solid #4f46e5;border-radius:8px;background:rgba(79,70,229,.12);cursor:pointer;display:flex;flex-direction:column;justify-content:space-between;padding:8px;}",
            ".wn-vid-frame:hover{background:rgba(79,70,229,.22);border-color:#6366f1;}",
            ".wn-vid-badge{align-self:flex-start;padding:3px 9px;border-radius:6px;background:#4f46e5;color:#fff;font-size:12px;font-weight:600;}",
            ".wn-vid-pick-cta{align-self:flex-end;padding:3px 9px;border-radius:6px;background:rgba(15,23,42,.86);color:#fff;font-size:12px;font-family:monospace;}"
          ].join("");
          pickerShadow.appendChild(styleEl);
        }
        pickerShadow.querySelector(".wn-vid-picker-root")?.remove();
        const pickerContainer = document.createElement("div");
        pickerContainer.className = "wn-vid-picker-root";
        const bar = document.createElement("div");
        bar.className = "wn-vid-picker-bar";
        bar.innerHTML = `<span>${t2("video.pickerBar", { count: sources.length, max: Math.min(9, sources.length) })}</span><button type="button" class="wn-vid-picker-cancel">${t2("video.pickerCancel")}</button>`;
        pickerContainer.appendChild(bar);
        const frameEntries = sources.map((src, idx) => {
          const num = idx + 1;
          const frameEl = document.createElement("div");
          frameEl.className = "wn-vid-frame";
          const stateStr = t2(src.paused ? "video.statePaused" : "video.statePlaying");
          const dimStr = `${src.videoWidth || src.width}×${src.videoHeight || src.height}`;
          frameEl.innerHTML = `<span class="wn-vid-badge">${t2("video.frameBadge", { num, dims: dimStr, label: src.label, state: stateStr, time: formatVideoTimestamp(src.currentTime) })}</span><span class="wn-vid-pick-cta">${t2("video.frameCta", { num })}</span>`;
          frameEl.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            finish(src);
          });
          pickerContainer.appendChild(frameEl);
          return { src, frameEl };
        });
        const syncPositions = () => {
          const { vw, vh } = safeViewport();
          for (const item of frameEntries) {
            const targetEl = item.src.kind === "iframe" ? item.src.iframeEl : item.src.el;
            if (!targetEl || !targetEl.isConnected) {
              item.frameEl.style.display = "none";
              continue;
            }
            const r = targetEl.getBoundingClientRect();
            item.src.rect = r;
            const left = Math.max(0, r.left), top = Math.max(0, r.top);
            const right = Math.min(vw, r.right), bottom = Math.min(vh, r.bottom);
            if (right - left < 1 || bottom - top < 1) {
              item.frameEl.style.display = "none";
              continue;
            }
            item.frameEl.style.display = "";
            item.frameEl.style.left = `${left}px`;
            item.frameEl.style.top = `${top}px`;
            item.frameEl.style.width = `${right - left}px`;
            item.frameEl.style.height = `${bottom - top}px`;
          }
        };
        let settled = false;
        let rafId = 0;
        const loop = () => {
          if (!settled) {
            syncPositions();
            rafId = requestAnimationFrame(loop);
          }
        };
        const onCancel = () => finish(null);
        const onFsChange = () => {
          if (tempHost && document.fullscreenElement !== fsEl) finish(null);
        };
        const onKey = (e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            finish(null);
            return;
          }
          if (!e.ctrlKey && !e.metaKey && !e.altKey && /^[1-9]$/.test(e.key)) {
            const idx = Number(e.key) - 1;
            if (idx >= 0 && idx < sources.length) {
              e.preventDefault();
              e.stopPropagation();
              finish(sources[idx]);
            }
          }
        };
        const finish = (chosen) => {
          if (settled) return;
          settled = true;
          cancelAnimationFrame(rafId);
          document.removeEventListener("keydown", onKey, true);
          document.removeEventListener("fullscreenchange", onFsChange);
          ["blur", "pagehide", "popstate", "hashchange"].forEach((ev) => window.removeEventListener(ev, onCancel));
          pickerContainer.remove();
          if (tempHost) tempHost.remove();
          resolve(chosen);
        };
        bar.querySelector(".wn-vid-picker-cancel").addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          finish(null);
        });
        pickerContainer.addEventListener("click", (e) => {
          if (e.target === pickerContainer) finish(null);
        });
        pickerShadow.appendChild(pickerContainer);
        syncPositions();
        rafId = requestAnimationFrame(loop);
        document.addEventListener("keydown", onKey, true);
        document.addEventListener("fullscreenchange", onFsChange);
        ["blur", "pagehide", "popstate", "hashchange"].forEach((ev) => window.addEventListener(ev, onCancel));
      });
    }
    async function resolveTargetVideoSource(sources, forcePicker = false) {
      if (!sources.length) return null;
      if (!forcePicker) {
        const locked = st.lockedVideoState;
        if (locked?.kind === "video") {
          if (!isLiveMediaEl(locked.el)) st.lockedVideoState = null;
          else {
            const match = sources.find((s) => s.kind === "video" && s.el === locked.el);
            if (match) return match;
          }
        } else if (locked?.kind === "iframe") {
          if (locked.iframeEl && !isLiveMediaEl(locked.iframeEl)) st.lockedVideoState = null;
          else {
            const match = sources.find((s) => s.kind === "iframe" && (s.iframeEl === locked.iframeEl || s.frameId === locked.frameId && (!locked.frameUrl || s.frameUrl === locked.frameUrl)));
            if (match) return match;
          }
        }
        const pref = getPref();
        const matched = pref && matchVideoByFingerprint(sources, pref);
        if (matched) return matched;
        if (sources.length === 1) return sources[0];
      }
      const chosen = await openVideoSourcePicker(sources);
      if (chosen) await saveSiteVideoPref(chosen);
      return chosen;
    }
    function captureLocalVideoCanvas(videoEl) {
      if (!videoEl || typeof videoEl.readyState === "number" && videoEl.readyState < 2) return null;
      const vw = Number(videoEl.videoWidth);
      const vh = Number(videoEl.videoHeight);
      if (!Number.isFinite(vw) || !Number.isFinite(vh) || vw <= 0 || vh <= 0) return null;
      let canvas = null;
      try {
        const scale = vw > 1280 ? 1280 / vw : 1;
        canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(vw * scale));
        canvas.height = Math.max(1, Math.round(vh * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) return null;
        ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
        return canvas.toDataURL("image/jpeg", 0.88);
      } catch (_) {
        return null;
      } finally {
        if (canvas) {
          canvas.width = 0;
          canvas.height = 0;
        }
      }
    }
    async function captureVisibleRegionFallback(rect) {
      const geo = computeVisualViewportCrop(rect);
      if (!geo) return null;
      const { crop, viewport, layoutRect } = geo;
      const guard = hideOverlappingShadowElements(st.shadow, layoutRect);
      if (guard.count > 0) await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      let res = null;
      try {
        res = await chrome.runtime.sendMessage({ action: "CAPTURE_VISIBLE", crop, viewport });
      } catch (_) {
        return null;
      } finally {
        guard.restore();
      }
      if (!res?.dataUrl) return null;
      if (res.cropped === false) {
        return await cropCapturedDataUrl(res.dataUrl, crop, viewport, { maxWidth: 1200, mime: "image/jpeg", quality: 0.85 });
      }
      try {
        return await compressImageBlob(await (await fetch(res.dataUrl)).blob(), 1200, 0.85);
      } catch (_) {
        return res.dataUrl;
      }
    }
    async function captureFromVideoSource(source) {
      if (source.kind === "video") {
        const v = source.el;
        const currentTime2 = safeNonNeg(v.currentTime);
        const wasPlaying2 = !v.paused;
        if (wasPlaying2) {
          try {
            v.pause();
          } catch (_) {
          }
        }
        const dataUrl2 = captureLocalVideoCanvas(v) || await captureVisibleRegionFallback(v.getBoundingClientRect());
        return { dataUrl: dataUrl2, currentTime: currentTime2, wasPlaying: wasPlaying2 };
      }
      let res = null;
      try {
        res = await chrome.runtime.sendMessage({ action: "CAPTURE_IFRAME_VIDEO", frameId: source.frameId, autoPause: true });
      } catch (_) {
        res = null;
      }
      const currentTime = safeNonNeg(res?.currentTime ?? source.currentTime);
      const wasPlaying = Boolean(res?.wasPlaying ?? !source.paused);
      const dataUrl = res?.dataUrl || await captureVisibleRegionFallback(source.iframeEl.getBoundingClientRect());
      return { dataUrl, currentTime, wasPlaying };
    }
    async function triggerVideoScreenshot({ forcePicker = false } = {}) {
      cancelPendingAutoSeek();
      const sources = await collectAllVideoSources();
      if (!sources.length) {
        showToast2(t2("video.toastNoSource"));
        return;
      }
      const chosen = await resolveTargetVideoSource(sources, forcePicker);
      if (!chosen) return;
      st.lockedVideoState = chosen.kind === "iframe" ? { kind: "iframe", iframeEl: chosen.iframeEl, frameId: chosen.frameId, frameUrl: chosen.frameUrl } : { kind: "video", el: chosen.el };
      if (sources.length > 1) saveSiteVideoPref(chosen);
      const captured = await captureFromVideoSource(chosen);
      if (!captured?.dataUrl) {
        showToast2(t2("video.toastCaptureFail"));
        return;
      }
      const ts = formatVideoTimestamp(captured.currentTime);
      const assetSrc = await storeImageDataUrl(captured.dataUrl);
      const clipMd = `[${ts}](${buildVideoTimestampUrl2(location.href, captured.currentTime)})
![video ${ts}](${assetSrc})`;
      st.urlExclusionOverridden = true;
      if (st.pageNotesHidden) st.pageNotesHidden = false;
      applyPageNotesVisibility();
      const target = getOrActivateTargetNote();
      const noteEl = st.shadow?.querySelector(`#note-${target.id}`);
      if (noteEl && noteEl._wnAppendMarkdown) {
        if (noteEl._wnAppendMarkdown(clipMd) === false) return;
      } else {
        target.content = target.content ? `${target.content}

${clipMd}` : clipMd;
        saveNote(target);
      }
      updateSidebarList();
      updateBadge();
      showToast2(t2(captured.wasPlaying ? "video.toast.capturedPaused" : "video.toast.captured", { ts, title: target.title }));
    }
    async function trySeekIframe(frameId, sec) {
      try {
        return Boolean((await chrome.runtime.sendMessage({ action: "SEEK_IFRAME_VIDEO", frameId, seconds: sec }))?.ok);
      } catch (_) {
        return false;
      }
    }
    async function seekVideoSource(src, sec, { guard = () => true, lock = true } = {}) {
      if (!src) return { ok: false, target: sec };
      const target = clampSeekTarget(sec, src.kind === "video" ? src.el?.duration : src.duration);
      if (src.kind === "video" && src.el) {
        src.el.currentTime = target;
        playSafe(src.el);
        if (lock) st.lockedVideoState = { kind: "video", el: src.el };
        return { ok: true, target };
      }
      if (src.kind === "iframe" && typeof src.frameId === "number") {
        const ok = await trySeekIframe(src.frameId, target);
        if (!ok || !guard()) return { ok: false, target };
        if (lock) st.lockedVideoState = { kind: "iframe", iframeEl: src.iframeEl, frameId: src.frameId, frameUrl: src.frameUrl };
        return { ok: true, target };
      }
      return { ok: false, target };
    }
    let autoSeekGen = 0;
    let autoSeekTimer = 0;
    let autoSeekCleanup = null;
    let activeAutoSeekHref = "";
    let lastHandledAutoSeekHref = "";
    function cancelPendingAutoSeek() {
      autoSeekGen++;
      if (autoSeekTimer) {
        clearTimeout(autoSeekTimer);
        autoSeekTimer = 0;
      }
      if (autoSeekCleanup) {
        const fn = autoSeekCleanup;
        autoSeekCleanup = null;
        fn();
      }
      activeAutoSeekHref = "";
    }
    function applyPendingUrlTimestampSeek({ timeoutMs = 12e3, intervalMs = 250 } = {}) {
      const href = location.href;
      const sec = extractVideoTimestampFromUrl(href);
      if (sec === null) {
        lastHandledAutoSeekHref = "";
        cancelPendingAutoSeek();
        return Promise.resolve(false);
      }
      if (href === lastHandledAutoSeekHref || href === activeAutoSeekHref) return Promise.resolve(false);
      cancelPendingAutoSeek();
      const gen = ++autoSeekGen;
      activeAutoSeekHref = href;
      const startedAt = Date.now();
      const boundMetaEls = /* @__PURE__ */ new Map();
      return new Promise((resolve) => {
        let settled = false;
        const isCurrent = () => !settled && gen === autoSeekGen && location.href === href;
        const finish = (ok, markHandled = false) => {
          if (settled) return;
          settled = true;
          for (const [el, h] of boundMetaEls) el.removeEventListener("loadedmetadata", h);
          boundMetaEls.clear();
          if (gen === autoSeekGen) {
            if (autoSeekTimer) {
              clearTimeout(autoSeekTimer);
              autoSeekTimer = 0;
            }
            autoSeekCleanup = null;
            activeAutoSeekHref = "";
            if (markHandled) lastHandledAutoSeekHref = href;
          }
          resolve(ok);
        };
        autoSeekCleanup = () => finish(false, false);
        const attempt = async () => {
          if (!isCurrent()) {
            finish(false, false);
            return;
          }
          const sources = await collectAllVideoSources();
          if (!isCurrent()) {
            finish(false, false);
            return;
          }
          const ready = sources.filter((s) => s.readyState >= 1 && (s.kind !== "video" || isLiveMediaEl(s.el)));
          if (ready.length > 0) {
            const pref = getPref();
            const best = pref && matchVideoByFingerprint(ready, pref) || ready[0];
            const res = await seekVideoSource(best, sec, { guard: isCurrent });
            if (!isCurrent()) {
              finish(false, false);
              return;
            }
            if (res.ok) {
              finish(true, true);
              showToast2(t2("video.toastJumped", { ts: formatVideoTimestamp(res.target) }));
              return;
            }
          }
          for (const s of sources) {
            if (s.kind === "video" && isLiveMediaEl(s.el) && s.readyState === 0 && !boundMetaEls.has(s.el)) {
              const onMeta = () => {
                boundMetaEls.delete(s.el);
                if (!isCurrent()) return;
                if (autoSeekTimer) {
                  clearTimeout(autoSeekTimer);
                  autoSeekTimer = 0;
                }
                attempt();
              };
              boundMetaEls.set(s.el, onMeta);
              s.el.addEventListener("loadedmetadata", onMeta, { once: true });
            }
          }
          if (Date.now() - startedAt >= timeoutMs) {
            finish(false, true);
            return;
          }
          autoSeekTimer = setTimeout(attempt, intervalMs);
        };
        attempt();
      });
    }
    async function seekLockedOrBestVideo(seconds) {
      cancelPendingAutoSeek();
      const sec = safeNonNeg(seconds);
      const ts = formatVideoTimestamp(sec);
      const locked = st.lockedVideoState;
      if (locked?.kind === "video") {
        if (isLiveMediaEl(locked.el) && (await seekVideoSource(locked, sec, { lock: false })).ok) {
          showToast2(t2("video.toastJumped", { ts }));
          return true;
        }
        st.lockedVideoState = null;
      } else if (locked?.kind === "iframe") {
        if ((!locked.iframeEl || isLiveMediaEl(locked.iframeEl)) && (await seekVideoSource(locked, sec, { lock: false })).ok) {
          showToast2(t2("video.toastJumped", { ts }));
          return true;
        }
        st.lockedVideoState = null;
      }
      const sources = await collectAllVideoSources();
      if (!sources.length) return false;
      const pref = getPref();
      const best = pref && matchVideoByFingerprint(sources, pref) || sources[0];
      if ((await seekVideoSource(best, sec)).ok) {
        showToast2(t2("video.toastJumped", { ts }));
        return true;
      }
      return false;
    }
    function handleTimestampLinkClick(anchorEl) {
      if (!anchorEl) return false;
      if (!isSameVideoPageUrl(anchorEl.getAttribute("href") || "")) return false;
      const secAttr = anchorEl.getAttribute("data-ts-sec");
      if (secAttr === null || !secAttr.trim()) return false;
      const sec = Number(secAttr);
      if (!Number.isFinite(sec) || sec < 0) return false;
      seekLockedOrBestVideo(sec);
      return true;
    }
    return { isSameVideoPageUrl, triggerVideoScreenshot, seekLockedOrBestVideo, handleTimestampLinkClick, applyPendingUrlTimestampSeek, cancelPendingAutoSeek };
  }

  // src/content/editor/selection-ops.js
  function serializeSelectionToMarkdown(nb, range) {
    if (!range || range.collapsed) return "";
    const allLines = Array.from(nb.children);
    const startLine = range.startContainer === nb ? allLines[Math.min(range.startOffset, Math.max(0, allLines.length - 1))] || allLines[0] : getLineOfNode(nb, range.startContainer) || allLines[0];
    const endLine = range.endContainer === nb ? allLines[Math.max(0, Math.min(range.endOffset - 1, allLines.length - 1))] || allLines[allLines.length - 1] : getLineOfNode(nb, range.endContainer) || allLines[allLines.length - 1];
    const sIdx = allLines.indexOf(startLine);
    const eIdx = allLines.indexOf(endLine);
    if (sIdx < 0 || eIdx < 0) return serializeInlineNodes(range.cloneContents());
    const getBlockPrefix = (lineEl) => {
      const blk = lineEl.getAttribute("data-block") || "p";
      const indent = "  ".repeat(Number(lineEl.getAttribute("data-indent") || 0));
      if (/^h[1-6]$/.test(blk)) return `${"#".repeat(Number(blk[1]))} `;
      if (blk === "quote") return "> ";
      if (blk === "ul") return `${indent}- `;
      if (blk === "ol") return `${indent}${lineEl.getAttribute("data-ol-num") || "1"}. `;
      if (blk === "todo") return `${indent}- [${lineEl.getAttribute("data-checked") === "true" ? "x" : " "}] `;
      return "";
    };
    const isAtLineStart = (lineEl, container, offset) => {
      if (isAtomicBlock(lineEl) || container === nb) return true;
      const root = lineEl.getAttribute("data-block") === "todo" ? lineEl.querySelector(".wn-todo-text") || lineEl : lineEl;
      try {
        const pre = document.createRange();
        pre.selectNodeContents(root);
        const sourcePrefix = root === lineEl ? lineEl.querySelector(":scope > .wn-block-prefix") : null;
        if (sourcePrefix) pre.setStartAfter(sourcePrefix);
        pre.setEnd(container, offset);
        return pre.toString().replace(/\u200B/g, "").length === 0;
      } catch (_) {
        return false;
      }
    };
    const isAtLineEnd = (lineEl, container, offset) => {
      if (isAtomicBlock(lineEl) || container === nb) return true;
      const root = lineEl.getAttribute("data-block") === "todo" ? lineEl.querySelector(".wn-todo-text") || lineEl : lineEl;
      try {
        const post = document.createRange();
        post.selectNodeContents(root);
        post.setStart(container, offset);
        return post.toString().replace(/\u200B/g, "").length === 0;
      } catch (_) {
        return false;
      }
    };
    if (sIdx === eIdx) {
      if (isAtomicBlock(startLine)) {
        if (startLine.getAttribute("data-block") === "table") {
          const tblCell = (range.commonAncestorContainer.nodeType === 1 ? range.commonAncestorContainer : range.commonAncestorContainer.parentElement)?.closest?.(".wn-tbl th, .wn-tbl td");
          if (tblCell) return range.toString().replace(/\u200B/g, "");
        }
        return serializeLineToMarkdown(startLine);
      }
      const atStart = isAtLineStart(startLine, range.startContainer, range.startOffset);
      const atEnd = isAtLineEnd(startLine, range.endContainer, range.endOffset);
      const inner = serializeInlineNodes(range.cloneContents());
      if (atStart && atEnd) {
        if (startLine.getAttribute("data-block") === "caption") return `<small>${inner}</small>`;
        return getBlockPrefix(startLine) + inner;
      }
      return inner;
    }
    const outLines = [];
    for (let idx = sIdx; idx <= eIdx; idx++) {
      const lineEl = allLines[idx];
      if (isAtomicBlock(lineEl)) {
        outLines.push(serializeLineToMarkdown(lineEl));
        continue;
      }
      if (idx > sIdx && idx < eIdx) {
        outLines.push(serializeLineToMarkdown(lineEl));
        continue;
      }
      const root = lineEl.getAttribute("data-block") === "todo" ? lineEl.querySelector(".wn-todo-text") || lineEl : lineEl;
      const subR = document.createRange();
      subR.selectNodeContents(root);
      if (idx === sIdx) {
        try {
          subR.setStart(range.startContainer, range.startOffset);
        } catch (_) {
        }
        const inner = serializeInlineNodes(subR.cloneContents());
        const atStart = isAtLineStart(lineEl, range.startContainer, range.startOffset);
        outLines.push((atStart ? getBlockPrefix(lineEl) : "") + inner);
      } else {
        try {
          subR.setEnd(range.endContainer, range.endOffset);
        } catch (_) {
        }
        const inner = serializeInlineNodes(subR.cloneContents());
        outLines.push(getBlockPrefix(lineEl) + inner);
      }
    }
    return outLines.join("\n").replace(/\u00A0/g, " ");
  }
  function deleteNonCollapsedSelectionSafely(nb, range, ctx, { skipHistory = false, skipPersist = false } = {}) {
    if (!range || range.collapsed) return false;
    const {
      pushHistory,
      persist,
      getShadowSelection: getShadowSelection2,
      ensureTrailingEditableLine,
      syncLastCaretFromSelection
    } = ctx;
    if (!skipHistory) pushHistory(true);
    let startLine = range.startContainer === nb ? nb.children[Math.min(range.startOffset, Math.max(0, nb.children.length - 1))] || nb.firstElementChild : getLineOfNode(nb, range.startContainer);
    let endLine = range.endContainer === nb ? nb.children[Math.max(0, Math.min(range.endOffset - 1, nb.children.length - 1))] || nb.lastElementChild : getLineOfNode(nb, range.endContainer);
    if (!startLine || !endLine) {
      nb.innerHTML = "";
      const p = createLineElement("");
      nb.appendChild(p);
      placeCaretInside(p, false);
      if (!skipPersist) persist(true);
      return true;
    }
    const linesArr = Array.from(nb.children);
    let sIdx = linesArr.indexOf(startLine);
    let eIdx = linesArr.indexOf(endLine);
    if (sIdx > eIdx) {
      [sIdx, eIdx] = [eIdx, sIdx];
      [startLine, endLine] = [endLine, startLine];
    }
    if (sIdx === eIdx) {
      if (isAtomicBlock(startLine)) {
        const nextTarget = startLine.nextElementSibling || startLine.previousElementSibling;
        startLine.remove();
        const fallback = ensureTrailingEditableLine();
        const focusEl = nextTarget && nextTarget.parentNode === nb && !isAtomicBlock(nextTarget) ? nextTarget : fallback;
        if (focusEl && !isAtomicBlock(focusEl)) placeCaretInside(focusEl, false);
        if (!skipPersist) persist(true);
        return true;
      }
      const blk = startLine.getAttribute("data-block") || "p";
      const root = blk === "todo" ? startLine.querySelector(".wn-todo-text") || startLine : startLine;
      const headR = document.createRange();
      headR.selectNodeContents(root);
      headR.setEnd(range.startContainer, range.startOffset);
      const headFrag2 = headR.cloneContents();
      const tailR = document.createRange();
      tailR.selectNodeContents(root);
      tailR.setStart(range.endContainer, range.endOffset);
      const tailFrag2 = tailR.cloneContents();
      const sel = getShadowSelection2();
      root.innerHTML = "";
      root.appendChild(headFrag2);
      const marker2 = document.createTextNode("​");
      root.appendChild(marker2);
      root.appendChild(tailFrag2);
      if (!root.textContent.replace(/\u200B/g, "") && !root.querySelector("img, .wn-lp-token")) {
        root.innerHTML = "<br>";
        placeCaretInside(root, false);
      } else if (sel) {
        const nr = document.createRange();
        nr.setStart(marker2, 1);
        nr.collapse(true);
        sel.removeAllRanges();
        sel.addRange(nr);
      }
      if (!skipPersist) persist(true);
      return true;
    }
    let headFrag = null;
    if (!isAtomicBlock(startLine) && range.startContainer !== nb) {
      const sBlk = startLine.getAttribute("data-block") || "p";
      const sRoot = sBlk === "todo" ? startLine.querySelector(".wn-todo-text") || startLine : startLine;
      if (sRoot.contains(range.startContainer)) {
        const headR = document.createRange();
        headR.selectNodeContents(sRoot);
        headR.setEnd(range.startContainer, range.startOffset);
        headFrag = headR.cloneContents();
        headFrag.querySelectorAll?.(".wn-block-prefix").forEach((n) => n.remove());
      }
    }
    let tailFrag = null;
    if (!isAtomicBlock(endLine) && range.endContainer !== nb) {
      const eBlk = endLine.getAttribute("data-block") || "p";
      const eRoot = eBlk === "todo" ? endLine.querySelector(".wn-todo-text") || endLine : endLine;
      if (eRoot.contains(range.endContainer)) {
        const tailR = document.createRange();
        tailR.selectNodeContents(eRoot);
        tailR.setStart(range.endContainer, range.endOffset);
        tailFrag = tailR.cloneContents();
        tailFrag.querySelectorAll?.(".wn-block-prefix").forEach((n) => n.remove());
      }
    }
    for (let k = eIdx; k > sIdx; k--) {
      linesArr[k]?.remove();
    }
    const hasHead = !!(headFrag && (headFrag.textContent.replace(/\u200B/g, "") || headFrag.querySelector?.("img, .wn-lp-token")));
    const hasTail = !!(tailFrag && (tailFrag.textContent.replace(/\u200B/g, "") || tailFrag.querySelector?.("img, .wn-lp-token")));
    let anchorLine = startLine;
    if (isAtomicBlock(startLine) || !hasHead && !hasTail && (startLine.getAttribute("data-block") || "p") !== "p") {
      const pLine = createLineElement("");
      startLine.replaceWith(pLine);
      anchorLine = pLine;
    }
    const aBlk = anchorLine.getAttribute("data-block") || "p";
    const aRoot = aBlk === "todo" ? anchorLine.querySelector(".wn-todo-text") || anchorLine : anchorLine;
    aRoot.innerHTML = "";
    if (hasHead) aRoot.appendChild(headFrag);
    const marker = document.createTextNode("​");
    aRoot.appendChild(marker);
    if (hasTail) aRoot.appendChild(tailFrag);
    if (!aRoot.textContent.replace(/\u200B/g, "") && !aRoot.querySelector("img, .wn-lp-token")) {
      aRoot.innerHTML = "<br>";
      placeCaretInside(aRoot, false);
    } else {
      const sel = getShadowSelection2();
      if (sel) {
        const nr = document.createRange();
        nr.setStart(marker, 1);
        nr.collapse(true);
        sel.removeAllRanges();
        sel.addRange(nr);
      }
    }
    ensureTrailingEditableLine();
    renumberOrderedLists(nb);
    syncLastCaretFromSelection();
    if (!skipPersist) persist(true);
    return true;
  }
  async function writePlainTextToClipboard(text, { shadowRoot = null, html = "" } = {}) {
    if (typeof text !== "string" || !text.length) return false;
    if (!html && typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {
      }
    } else if (html && typeof navigator !== "undefined" && navigator.clipboard?.write && typeof ClipboardItem !== "undefined") {
      try {
        await navigator.clipboard.write([new ClipboardItem({ "text/plain": new Blob([text], { type: "text/plain" }), "text/html": new Blob([html], { type: "text/html" }) })]);
        return true;
      } catch (_) {
      }
    } else if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {
      }
    }
    if (typeof document !== "undefined" && document.createElement && (shadowRoot || document.body)) {
      const prevDocActive = document.activeElement;
      const prevShActive = shadowRoot?.activeElement || null;
      const shSel = shadowRoot?.getSelection?.() || null;
      const savedRange = shSel && shSel.rangeCount > 0 ? shSel.getRangeAt(0).cloneRange?.() || shSel.getRangeAt(0) : null;
      let ta = null, sawEv = false, wroteEv = false;
      const onCopy = (ev) => {
        sawEv = true;
        if (ev.defaultPrevented) return;
        ev.preventDefault();
        ev.stopPropagation();
        ev.clipboardData?.setData("text/plain", text);
        if (html) ev.clipboardData?.setData("text/html", html);
        wroteEv = true;
      };
      try {
        ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("aria-hidden", "true");
        ta.style.cssText = "position:fixed;top:-9999px;left:-9999px;width:1px;height:1px;opacity:0;pointer-events:none;";
        (shadowRoot || document.body).appendChild(ta);
        ta.addEventListener?.("copy", onCopy);
        ta.focus({ preventScroll: true });
        ta.select();
        ta.setSelectionRange(0, text.length);
        if (document.execCommand?.("copy") && (wroteEv || !sawEv)) return true;
      } catch (_) {
      } finally {
        ta?.removeEventListener?.("copy", onCopy);
        ta?.remove?.();
        const restore = prevShActive && prevShActive !== ta && prevShActive.isConnected ? prevShActive : prevDocActive && prevDocActive !== ta && prevDocActive.isConnected ? prevDocActive : null;
        if (restore && typeof restore.focus === "function") {
          try {
            restore.focus({ preventScroll: true });
          } catch (_) {
          }
        }
        if (savedRange && shSel) {
          try {
            shSel.removeAllRanges();
            shSel.addRange(savedRange);
          } catch (_) {
          }
        }
      }
    }
    if (typeof chrome !== "undefined" && chrome.runtime?.sendMessage) {
      try {
        return !!(await chrome.runtime.sendMessage({ action: "WRITE_CLIPBOARD_OFFSCREEN", text, html }))?.ok;
      } catch (_) {
      }
    }
    return false;
  }
  function getFullNoteMarkdownForCopy(nb) {
    if (!nb) return "";
    let md = serializeEditorToMarkdown(nb);
    if (!md.trim()) return "";
    const ch = nb.children;
    if (ch && ch.length >= 2 && isAtomicBlock(ch[ch.length - 2]) && !serializeLineToMarkdown(ch[ch.length - 1]) && md.endsWith("\n")) {
      md = md.slice(0, -1);
    }
    return md;
  }
  function createAllNoteSelectionState(nb, getShadowSelection2) {
    let active = false;
    let snap = null;
    const clear = () => {
      active = false;
      snap = null;
    };
    const readSnap = (sel) => {
      if (!sel || sel.rangeCount === 0) return null;
      const r = sel.getRangeAt(0);
      return { sc: r.startContainer, so: r.startOffset, ec: r.endContainer, eo: r.endOffset };
    };
    return {
      isActive: () => active,
      clear,
      activate() {
        active = getFullNoteMarkdownForCopy(nb).length > 0;
        const sel = getShadowSelection2?.();
        if (sel) {
          const rAll = document.createRange();
          rAll.selectNodeContents(nb);
          sel.removeAllRanges();
          sel.addRange(rAll);
          if (sel.isCollapsed) {
            const editableLines = Array.from(nb.children).filter(
              (ch) => !isAtomicBlock(ch) && (ch.textContent.replace(/\u200B/g, "").length > 0 || ch.querySelector?.(".wn-lp-token"))
            );
            if (editableLines.length > 0) {
              const firstEd = editableLines[0];
              const lastEd = editableLines[editableLines.length - 1];
              const rVis = document.createRange();
              rVis.setStart(firstEd, 0);
              rVis.setEnd(lastEd, lastEd.childNodes.length);
              sel.removeAllRanges();
              sel.addRange(rVis);
            }
          }
          snap = readSnap(sel);
        } else {
          snap = null;
        }
      },
      syncOnSelectionChange() {
        if (!active) return false;
        const cur = readSnap(getShadowSelection2?.());
        if (!snap) {
          if (!cur) return true;
          clear();
          return false;
        }
        if (cur && cur.sc === snap.sc && cur.so === snap.so && cur.ec === snap.ec && cur.eo === snap.eo) {
          return true;
        }
        clear();
        return false;
      },
      clearAllContent(ctx, { skipHistory = false, skipPersist = false } = {}) {
        if (!skipHistory) ctx.pushHistory?.(true);
        nb.innerHTML = "";
        const pLine = createLineElement("");
        nb.appendChild(pLine);
        clear();
        placeCaretInside(pLine, false);
        ctx.ensureTrailingEditableLine?.();
        ctx.syncLastCaretFromSelection?.();
        if (!skipPersist) ctx.persist?.(true);
      }
    };
  }
  function resolveEditorCopyPayload(nb, {
    allSel,
    activeCell,
    range,
    serializeTableBlockToMarkdown: serializeTableBlockToMarkdown2,
    serializeTableBlockToHtml: serializeTableBlockToHtml2,
    serializeImageItemMarkdown: serializeImageItemMarkdown2
  }) {
    if (allSel?.isActive?.()) {
      const md = getFullNoteMarkdownForCopy(nb);
      return md ? { kind: "all", md, html: "" } : null;
    }
    if (activeCell && range && activeCell.contains?.(range.commonAncestorContainer)) {
      const txt = range.toString().replace(/\u200B/g, "");
      return txt ? { kind: "cell", md: txt, html: "" } : null;
    }
    const selImg = nb.querySelector?.(".wn-img-item.is-selected") || nb.querySelector?.(".wn-img-block.is-selected");
    if (!range && selImg) {
      const targetItem = selImg.classList.contains("wn-img-item") ? selImg : selImg.querySelector?.(".wn-img-item") || selImg;
      const md = targetItem.classList.contains("wn-img-item") ? serializeImageItemMarkdown2(targetItem, true) : serializeLineToMarkdown(selImg);
      const src = targetItem.getAttribute?.("data-src") || "";
      return md ? { kind: "image", targetItem, md, html: src ? `<img src="${src}">` : "" } : null;
    }
    const selTbl = nb.querySelector?.(".wn-table-block.is-selected");
    if (!range && selTbl) {
      const md = serializeTableBlockToMarkdown2(selTbl);
      const html = serializeTableBlockToHtml2(selTbl);
      return md ? { kind: "table", tblBlock: selTbl, md, html } : null;
    }
    if (range) {
      const md = serializeSelectionToMarkdown(nb, range);
      return md ? { kind: "range", md, html: "" } : null;
    }
    return null;
  }
  function scheduleShadowClipboardKeydownFallback(e, {
    st,
    shActive,
    inShadowHost,
    getShadowSelection: getShadowSelection2,
    readRawClipboardPayload,
    insertPlainTextIntoControl
  }) {
    if (!inShadowHost || !shActive) return;
    const isTextCtrl = shActive.tagName === "INPUT" || shActive.tagName === "TEXTAREA";
    const inShadowEditable = !!(shActive.isContentEditable || isTextCtrl);
    if (!inShadowEditable) return;
    const kLow = normalizeShortcutKey(e);
    const mod = !!(e.ctrlKey || e.metaKey) && !e.altKey;
    const isModV = mod && kLow === "v";
    const isShiftIns = e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey && e.key === "Insert";
    const isModC = mod && !e.shiftKey && kLow === "c";
    const isModX = mod && !e.shiftKey && kLow === "x";
    const readonlyCtrl = isTextCtrl && (shActive.readOnly || shActive.disabled);
    const noteEl = shActive.closest ? shActive.closest(".webnote-sticky") : null;
    const cellSnap = shActive.closest ? shActive.closest(".wn-tbl th, .wn-tbl td") : null;
    const sel = getShadowSelection2?.();
    const rangeSnap = sel && sel.rangeCount > 0 ? sel.getRangeAt(0).cloneRange() : null;
    if ((isModV || isShiftIns) && !readonlyCtrl) {
      const seqSnap = st.lastShadowPasteSeq;
      const plainOnly = !!(isModV && e.shiftKey);
      setTimeout(async () => {
        if (st.lastShadowPasteSeq !== seqSnap || !shActive.isConnected) return;
        if (isTextCtrl) {
          const payload = await readRawClipboardPayload();
          if (payload?.plain) insertPlainTextIntoControl(shActive, payload.plain);
        } else if (typeof noteEl?._wnPasteFromClipboard === "function") {
          await noteEl._wnPasteFromClipboard({ plainOnly, targetRange: rangeSnap, targetCell: cellSnap });
        }
      }, 25);
    } else if (isModC) {
      const seqSnap = st.lastShadowCopySeq;
      setTimeout(async () => {
        if (st.lastShadowCopySeq !== seqSnap || !shActive.isConnected) return;
        if (isTextCtrl) {
          const start = shActive.selectionStart ?? 0;
          const end = shActive.selectionEnd ?? 0;
          if (end > start) await writePlainTextToClipboard(shActive.value.slice(start, end), { shadowRoot: st?.shadow });
        } else if (typeof noteEl?._wnCopySelection === "function") {
          await noteEl._wnCopySelection({ targetRange: rangeSnap, targetCell: cellSnap });
        }
      }, 25);
    } else if (isModX && !readonlyCtrl) {
      const seqSnap = st.lastShadowCutSeq;
      setTimeout(async () => {
        if (st.lastShadowCutSeq !== seqSnap || !shActive.isConnected) return;
        if (isTextCtrl) {
          const start = shActive.selectionStart ?? 0;
          const end = shActive.selectionEnd ?? 0;
          if (end > start && await writePlainTextToClipboard(shActive.value.slice(start, end), { shadowRoot: st?.shadow })) {
            shActive.setRangeText?.("", start, end, "start");
            shActive.dispatchEvent?.(new Event("input", { bubbles: true }));
          }
        } else if (typeof noteEl?._wnCutSelection === "function") {
          await noteEl._wnCutSelection({ targetRange: rangeSnap, targetCell: cellSnap });
        }
      }, 25);
    }
  }

  // src/content/editor/table-actions.js
  function getCtxTableCellCoords(cellEl) {
    const tblBlock = cellEl?.closest?.(".wn-table-block");
    const tr = cellEl?.closest?.("tr");
    if (!tblBlock || !tr) return null;
    const isHeader = cellEl.tagName === "TH" || !!tr.closest("thead");
    const colIdx = Array.prototype.indexOf.call(tr.children, cellEl);
    const bodyRows = Array.from(tblBlock.querySelectorAll("tbody tr"));
    const rowIdx = isHeader ? -1 : bodyRows.indexOf(tr);
    const colCount = Math.max(1, tblBlock.querySelectorAll("thead tr th").length);
    return { tblBlock, tr, isHeader, rowIdx, colIdx, bodyRows, colCount };
  }
  function makeCtxTableCell(tagName, align = "left", mdVal = "") {
    const cell = document.createElement(tagName);
    cell.setAttribute("contenteditable", "true");
    cell.setAttribute("spellcheck", "false");
    cell.setAttribute("data-align", align || "left");
    renderTableCellContent(cell, mdVal);
    return cell;
  }
  function insertTableRowAt(cellEl, position, ctx) {
    const info = getCtxTableCellCoords(cellEl);
    if (!info) return;
    const { tblBlock, tr, isHeader, colIdx, colCount } = info;
    const aligns = getTableAlignsArray(tblBlock, colCount);
    const tbody = tblBlock.querySelector("tbody");
    if (!tbody) return;
    ctx.pushHistory(true);
    const newTr = document.createElement("tr");
    for (let i = 0; i < colCount; i++) newTr.appendChild(makeCtxTableCell("td", aligns[i], ""));
    if (isHeader || position === "below") {
      if (isHeader) tbody.prepend(newTr);
      else tr.after(newTr);
    } else {
      tr.before(newTr);
    }
    const target = newTr.children[Math.max(0, Math.min(colIdx, colCount - 1))];
    requestAnimationFrame(() => syncTableHandles(tblBlock));
    if (target) ctx.focusTableCell(target, false);
    ctx.persist(true);
  }
  function moveTableRow(cellEl, dir, ctx) {
    const info = getCtxTableCellCoords(cellEl);
    if (!info || info.isHeader) return;
    const { tblBlock, tr, rowIdx, colIdx, bodyRows } = info;
    const targetIdx = rowIdx + dir;
    if (targetIdx < 0 || targetIdx >= bodyRows.length) return;
    ctx.pushHistory(true);
    if (dir < 0) bodyRows[targetIdx].before(tr);
    else bodyRows[targetIdx].after(tr);
    requestAnimationFrame(() => syncTableHandles(tblBlock));
    const focusCell = tr.children[Math.max(0, colIdx)];
    if (focusCell) ctx.focusTableCell(focusCell, true);
    ctx.persist(true);
  }
  function moveTableRowTo(tblBlock, fromIdx, toIdx, ctx) {
    const bodyRows = Array.from(tblBlock?.querySelectorAll("tbody tr") || []);
    if (fromIdx < 0 || fromIdx >= bodyRows.length || toIdx < 0 || toIdx >= bodyRows.length || fromIdx === toIdx) return;
    const moving = bodyRows[fromIdx];
    const ref = bodyRows[toIdx];
    ctx.pushHistory(true);
    if (toIdx < fromIdx) ref.before(moving);
    else ref.after(moving);
    requestAnimationFrame(() => syncTableHandles(tblBlock));
    const focusCell = moving.children[0];
    if (focusCell) ctx.focusTableCell(focusCell, true);
    ctx.persist(true);
  }
  function duplicateTableRow(cellEl, ctx) {
    const info = getCtxTableCellCoords(cellEl);
    if (!info || info.isHeader) return;
    const { tblBlock, tr, colIdx, colCount } = info;
    const aligns = getTableAlignsArray(tblBlock, colCount);
    ctx.pushHistory(true);
    const newTr = document.createElement("tr");
    Array.from(tr.children).forEach((c, i) => {
      newTr.appendChild(makeCtxTableCell("td", aligns[i] || "left", readTableCellMd(c)));
    });
    tr.after(newTr);
    requestAnimationFrame(() => syncTableHandles(tblBlock));
    const target = newTr.children[Math.max(0, Math.min(colIdx, colCount - 1))];
    if (target) ctx.focusTableCell(target, true);
    ctx.persist(true);
  }
  function deleteTableRow(cellEl, ctx) {
    const info = getCtxTableCellCoords(cellEl);
    if (!info || info.isHeader || info.bodyRows.length <= 1) return;
    const { tblBlock, tr, rowIdx, colIdx, bodyRows } = info;
    ctx.pushHistory(true);
    const nextRow = bodyRows[rowIdx + 1] || bodyRows[rowIdx - 1];
    tr.remove();
    requestAnimationFrame(() => syncTableHandles(tblBlock));
    const target = nextRow?.children?.[Math.max(0, colIdx)];
    if (target) ctx.focusTableCell(target, true);
    ctx.persist(true);
  }
  function insertTableColAt(cellEl, side, ctx) {
    const info = getCtxTableCellCoords(cellEl);
    if (!info) return;
    const { tblBlock, rowIdx, colIdx, colCount } = info;
    const at = side === "left" ? colIdx : colIdx + 1;
    const aligns = getTableAlignsArray(tblBlock, colCount);
    aligns.splice(at, 0, "left");
    ctx.pushHistory(true);
    tblBlock.setAttribute("data-aligns", JSON.stringify(aligns));
    const hTr = tblBlock.querySelector("thead tr");
    const newTh = makeCtxTableCell("th", "left", "");
    if (hTr) {
      if (at >= hTr.children.length) hTr.appendChild(newTh);
      else hTr.children[at].before(newTh);
    }
    tblBlock.querySelectorAll("tbody tr").forEach((r) => {
      const newTd = makeCtxTableCell("td", "left", "");
      if (at >= r.children.length) r.appendChild(newTd);
      else r.children[at].before(newTd);
    });
    requestAnimationFrame(() => syncTableHandles(tblBlock));
    const targetRow = rowIdx < 0 ? hTr : tblBlock.querySelectorAll("tbody tr")[rowIdx];
    const target = targetRow?.children?.[at] || newTh;
    if (target) ctx.focusTableCell(target, true);
    ctx.persist(true);
  }
  function moveTableCol(cellEl, dir, ctx) {
    const info = getCtxTableCellCoords(cellEl);
    if (!info) return;
    const { tblBlock, rowIdx, colIdx, colCount } = info;
    const targetIdx = colIdx + dir;
    if (targetIdx < 0 || targetIdx >= colCount) return;
    const aligns = getTableAlignsArray(tblBlock, colCount);
    [aligns[colIdx], aligns[targetIdx]] = [aligns[targetIdx], aligns[colIdx]];
    ctx.pushHistory(true);
    tblBlock.setAttribute("data-aligns", JSON.stringify(aligns));
    tblBlock.querySelectorAll("tr").forEach((tr) => {
      const cells = tr.children;
      if (colIdx >= cells.length || targetIdx >= cells.length) return;
      const moving = cells[colIdx];
      const ref = cells[targetIdx];
      if (dir < 0) ref.before(moving);
      else ref.after(moving);
    });
    requestAnimationFrame(() => syncTableHandles(tblBlock));
    const targetTr = rowIdx < 0 ? tblBlock.querySelector("thead tr") : tblBlock.querySelectorAll("tbody tr")[rowIdx];
    const focusCell = targetTr?.children?.[targetIdx];
    if (focusCell) ctx.focusTableCell(focusCell, true);
    ctx.persist(true);
  }
  function moveTableColTo(tblBlock, fromIdx, toIdx, ctx) {
    const hTr = tblBlock?.querySelector("thead tr");
    const colCount = hTr ? hTr.children.length : 0;
    if (fromIdx < 0 || fromIdx >= colCount || toIdx < 0 || toIdx >= colCount || fromIdx === toIdx) return;
    const aligns = getTableAlignsArray(tblBlock, colCount);
    const [movedAlign] = aligns.splice(fromIdx, 1);
    aligns.splice(toIdx, 0, movedAlign);
    ctx.pushHistory(true);
    tblBlock.setAttribute("data-aligns", JSON.stringify(aligns));
    tblBlock.querySelectorAll("tr").forEach((tr) => {
      const cells = tr.children;
      if (fromIdx >= cells.length || toIdx >= cells.length) return;
      const moving = cells[fromIdx];
      const ref = cells[toIdx];
      if (toIdx < fromIdx) ref.before(moving);
      else ref.after(moving);
    });
    requestAnimationFrame(() => syncTableHandles(tblBlock));
    const focusCell = tblBlock.querySelectorAll("thead tr th")[toIdx];
    if (focusCell) ctx.focusTableCell(focusCell, true);
    ctx.persist(true);
  }
  function setTableColAlign(cellEl, align, ctx) {
    const info = getCtxTableCellCoords(cellEl);
    if (!info) return;
    const { tblBlock, colIdx, colCount } = info;
    const aligns = getTableAlignsArray(tblBlock, colCount);
    aligns[colIdx] = align;
    ctx.pushHistory(true);
    tblBlock.setAttribute("data-aligns", JSON.stringify(aligns));
    tblBlock.querySelectorAll("tr").forEach((tr) => {
      const c = tr.children[colIdx];
      if (c) c.setAttribute("data-align", align);
    });
    ctx.persist(true);
  }
  function duplicateTableCol(cellEl, ctx) {
    const info = getCtxTableCellCoords(cellEl);
    if (!info) return;
    const { tblBlock, rowIdx, colIdx, colCount } = info;
    const aligns = getTableAlignsArray(tblBlock, colCount);
    const colAlign = aligns[colIdx] || "left";
    aligns.splice(colIdx + 1, 0, colAlign);
    ctx.pushHistory(true);
    tblBlock.setAttribute("data-aligns", JSON.stringify(aligns));
    const hTr = tblBlock.querySelector("thead tr");
    if (hTr && hTr.children[colIdx]) {
      const hVal = readTableCellMd(hTr.children[colIdx]);
      hTr.children[colIdx].after(makeCtxTableCell("th", colAlign, hVal));
    }
    tblBlock.querySelectorAll("tbody tr").forEach((r) => {
      if (r.children[colIdx]) {
        r.children[colIdx].after(makeCtxTableCell("td", colAlign, readTableCellMd(r.children[colIdx])));
      }
    });
    requestAnimationFrame(() => syncTableHandles(tblBlock));
    const targetTr = rowIdx < 0 ? hTr : tblBlock.querySelectorAll("tbody tr")[rowIdx];
    const focusCell = targetTr?.children?.[colIdx + 1];
    if (focusCell) ctx.focusTableCell(focusCell, true);
    ctx.persist(true);
  }
  function deleteTableCol(cellEl, ctx) {
    const info = getCtxTableCellCoords(cellEl);
    if (!info || info.colCount <= 1) return;
    const { tblBlock, rowIdx, colIdx, colCount } = info;
    const aligns = getTableAlignsArray(tblBlock, colCount);
    aligns.splice(colIdx, 1);
    ctx.pushHistory(true);
    tblBlock.setAttribute("data-aligns", JSON.stringify(aligns));
    tblBlock.querySelectorAll("tr").forEach((r) => {
      if (r.children[colIdx]) r.children[colIdx].remove();
    });
    requestAnimationFrame(() => syncTableHandles(tblBlock));
    const nextCol = Math.min(colIdx, colCount - 2);
    const targetTr = rowIdx < 0 ? tblBlock.querySelector("thead tr") : tblBlock.querySelectorAll("tbody tr")[rowIdx];
    const focusCell = targetTr?.children?.[nextCol];
    if (focusCell) ctx.focusTableCell(focusCell, true);
    ctx.persist(true);
  }
  function sortTableByCol(cellEl, dir, ctx) {
    const info = getCtxTableCellCoords(cellEl);
    if (!info || info.bodyRows.length < 2) return;
    const { tblBlock, colIdx, bodyRows } = info;
    const tbody = tblBlock.querySelector("tbody");
    if (!tbody) return;
    ctx.pushHistory(true);
    const sorted = [...bodyRows].sort((trA, trB) => {
      const a = readTableCellMd(trA.children[colIdx]);
      const b = readTableCellMd(trB.children[colIdx]);
      const aTrim = a.trim();
      const bTrim = b.trim();
      if (!aTrim && !bTrim) return 0;
      if (!aTrim) return 1;
      if (!bTrim) return -1;
      const numRe = /^[+-]?(?:\d+\.?\d*|\.\d+)$/;
      if (numRe.test(aTrim) && numRe.test(bTrim)) {
        const diff = Number(aTrim) - Number(bTrim);
        if (diff !== 0) return diff * dir;
      }
      return a.localeCompare(b, "zh-Hans-CN", { numeric: true, sensitivity: "base" }) * dir;
    });
    sorted.forEach((tr) => tbody.appendChild(tr));
    requestAnimationFrame(() => syncTableHandles(tblBlock));
    ctx.persist(true);
  }

  // src/content/editor/context-menu.js
  function createContextMenuModule(deps) {
    const {
      state: st,
      clipFromClipboardToActiveNote,
      closeDropdowns,
      compressImageBlob,
      getShadowSelection: getShadowSelection2,
      insertPlainTextIntoControl,
      readRawClipboardPayload,
      showToast: showToast2
    } = deps;
    function isSingleEditableLineRange(nb, range) {
      if (!range || range.startContainer === nb || range.endContainer === nb || range.commonAncestorContainer === nb || !nb.contains(range.commonAncestorContainer)) return false;
      const sLine = getLineOfNode(nb, range.startContainer);
      return !!(sLine && sLine === getLineOfNode(nb, range.endContainer) && !isAtomicBlock(sLine));
    }
    function toggleInlineToken(nb, kind, persist, savedRange = null, pushHistory = null) {
      const spec = TOKEN_SPEC[kind];
      if (!spec) return false;
      const sel = getShadowSelection2();
      const range = savedRange || (sel && sel.rangeCount > 0 ? sel.getRangeAt(0) : null);
      if (!isSingleEditableLineRange(nb, range)) return false;
      const curTok = (range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement)?.closest?.(".wn-lp-token");
      if (curTok && curTok.getAttribute("data-kind") === kind) {
        pushHistory?.(true);
        const inner = (curTok.querySelector(".wn-tok-body")?.textContent || curTok.textContent || "").replace(/\u200B/g, "");
        const tn = document.createTextNode(inner);
        curTok.replaceWith(tn);
        if (sel) {
          const r = document.createRange();
          r.selectNodeContents(tn);
          r.collapse(false);
          sel.removeAllRanges();
          sel.addRange(r);
        }
        persist();
        return true;
      }
      pushHistory?.(true);
      const selectedText = range.toString().replace(/\u200B/g, "");
      if (selectedText) {
        range.deleteContents();
        const tok = createRenderedToken(spec.open + selectedText + spec.close);
        range.insertNode(tok);
        const exit = document.createTextNode("​");
        tok.after(exit);
        if (sel) {
          const r = document.createRange();
          r.setStart(exit, 1);
          r.collapse(true);
          sel.removeAllRanges();
          sel.addRange(r);
        }
      } else {
        const tok = createActiveEditableToken(kind, "");
        range.insertNode(tok);
        placeCaretInside(tok.querySelector(".wn-tok-body"), true);
      }
      persist();
      return true;
    }
    function clearSelectionInEditor(nb, persist, savedRange = null, pushHistory = null) {
      const sel = getShadowSelection2();
      const range = savedRange || (sel && sel.rangeCount > 0 ? sel.getRangeAt(0) : null);
      if (!range) return false;
      const curTok = (range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement)?.closest?.(".wn-lp-token");
      if (curTok && !curTok.closest(".wn-table-block, .wn-code-block, .wn-img-block") && (range.collapsed || curTok.contains(range.endContainer))) {
        pushHistory?.(true);
        unwrapInlineToken(curTok, false, persist);
        return true;
      }
      if (!range.collapsed) {
        if (isSingleEditableLineRange(nb, range)) {
          pushHistory?.(true);
          const plain = range.toString().replace(/\u200B/g, "").replace(/(\*\*|~~|==|`|%%|\$|\*)/g, "");
          range.deleteContents();
          const tn = document.createTextNode(plain);
          range.insertNode(tn);
          if (sel) {
            const nr = document.createRange();
            nr.setStartAfter(tn);
            nr.collapse(true);
            sel.removeAllRanges();
            sel.addRange(nr);
          }
          persist(true);
          return true;
        }
        const allLines = Array.from(nb.children);
        const sLine = range.startContainer === nb ? allLines[Math.min(range.startOffset, Math.max(0, allLines.length - 1))] : getLineOfNode(nb, range.startContainer);
        const eLine = range.endContainer === nb ? allLines[Math.max(0, Math.min(range.endOffset - 1, allLines.length - 1))] : getLineOfNode(nb, range.endContainer);
        const sIdx = Math.max(0, allLines.indexOf(sLine));
        const eIdx = eLine ? allLines.indexOf(eLine) : allLines.length - 1;
        const toks = [];
        for (let i = Math.min(sIdx, eIdx); i <= Math.max(sIdx, eIdx); i++) {
          const ln = allLines[i];
          if (ln && !isAtomicBlock(ln)) toks.push(...ln.querySelectorAll(".wn-lp-token"));
        }
        if (!toks.length) return false;
        pushHistory?.(true);
        toks.forEach((tok) => unwrapInlineToken(tok, false, () => {
        }));
        persist(true);
        return true;
      }
      return false;
    }
    function setLineBlockType(nb, lineEl, targetType, persist, pushHistory) {
      const line = lineEl && lineEl.parentNode === nb && !isAtomicBlock(lineEl) ? lineEl : null;
      if (!line) return;
      const curBlk = line.getAttribute("data-block") || "p";
      const curRoot = curBlk === "todo" ? line.querySelector(".wn-todo-text") || line : line;
      const innerMd = serializeInlineNodes(curRoot);
      pushHistory(true);
      let nextMd = innerMd;
      if (/^h[1-6]$/.test(targetType)) nextMd = `${"#".repeat(Number(targetType[1]))} ${innerMd}`;
      else if (targetType === "ul") nextMd = `- ${innerMd}`;
      else if (targetType === "ol") nextMd = `1. ${innerMd}`;
      else if (targetType === "todo") nextMd = `- [ ] ${innerMd}`;
      else if (targetType === "quote") nextMd = `> ${innerMd}`;
      const newEl = createLineElement(nextMd);
      newEl.classList.add("is-active");
      line.replaceWith(newEl);
      renumberOrderedLists(nb);
      const focusTarget = targetType === "todo" ? newEl.querySelector(".wn-todo-text") || newEl : newEl;
      placeCaretInside(focusTarget, true);
      persist(true);
    }
    function closeRichContextMenu() {
      const menu = st.shadow?.querySelector("#wn-ctx-menu");
      const sub = st.shadow?.querySelector("#wn-ctx-submenu");
      if (menu) menu.classList.add("hidden");
      if (sub) sub.classList.add("hidden");
      st.shadow?.querySelectorAll(".wn-ctx-cell").forEach((c) => c.classList.remove("wn-ctx-cell"));
      clearTableSelectionHighlights();
    }
    function ensureRichContextMenuContainers() {
      if (!st.shadow) return null;
      let menu = st.shadow.querySelector("#wn-ctx-menu");
      let sub = st.shadow.querySelector("#wn-ctx-submenu");
      if (!menu) {
        menu = document.createElement("div");
        menu.id = "wn-ctx-menu";
        menu.className = "wn-ctx-menu hidden";
        st.shadow.appendChild(menu);
        sub = document.createElement("div");
        sub.id = "wn-ctx-submenu";
        sub.className = "wn-ctx-submenu hidden";
        st.shadow.appendChild(sub);
        if (!st.shadow._wnCtxListenersBound) {
          st.shadow._wnCtxListenersBound = true;
          st.shadow.addEventListener("mousedown", (ev) => {
            const m = st.shadow?.querySelector("#wn-ctx-menu");
            const s = st.shadow?.querySelector("#wn-ctx-submenu");
            if (m && s && !m.contains(ev.target) && !s.contains(ev.target)) closeRichContextMenu();
          });
          document.addEventListener("mousedown", (ev) => {
            const host = document.querySelector("#webnote-shadow-host");
            if (!host || !host.contains(ev.target)) closeRichContextMenu();
          });
          document.addEventListener("keydown", (ev) => {
            if (ev.key !== "Escape") return;
            const m = st.shadow?.querySelector("#wn-ctx-menu");
            const s = st.shadow?.querySelector("#wn-ctx-submenu");
            if (m && !m.classList.contains("hidden") || s && !s.classList.contains("hidden")) {
              closeRichContextMenu();
            }
          }, true);
        }
      }
      return { menu, sub };
    }
    function openTableHandleMenu(kind, anchorEl, cellEl, ctx) {
      if (!st.shadow || !anchorEl || !cellEl) return;
      closeDropdowns();
      closeRichContextMenu();
      const containers = ensureRichContextMenuContainers();
      if (!containers) return;
      const { menu, sub } = containers;
      sub.classList.add("hidden");
      const coords = getCtxTableCellCoords(cellEl);
      if (!coords) return;
      const { tblBlock, tr, isHeader, rowIdx, colIdx, bodyRows, colCount } = coords;
      const curColAlign = getTableAlignsArray(tblBlock, colCount)[colIdx] || "left";
      anchorEl.classList.add("is-active");
      if (kind === "col") {
        tblBlock.querySelectorAll("tr").forEach((r) => r.children[colIdx]?.classList.add("wn-col-selected"));
      } else if (kind === "row") {
        tr.classList.add("wn-row-selected");
      } else if (kind === "table") {
        tblBlock.classList.add("is-selected");
      }
      const prevSib = tblBlock.previousElementSibling;
      const nextSib = tblBlock.nextElementSibling;
      const nextIsTrailingEmptyGuard = !!(nextSib && !nextSib.nextElementSibling && !isAtomicBlock(nextSib) && (nextSib.getAttribute("data-block") || "p") === "p" && !nextSib.textContent.replace(/\u200B/g, "").trim() && !nextSib.querySelector("img"));
      const items = kind === "table" ? [
        { cmd: "tbl-copy", ic: ICONS.ctxCopy, label: t2("ctx.tblCopyFull") },
        { cmd: "tbl-cut", ic: ICONS.ctxCut, label: t2("ctx.tblCutFull") },
        { sep: true },
        { cmd: "tbl-block-up", ic: ICONS.ctxArrowUp, label: t2("ctx.tblBlockUp"), disabled: !prevSib },
        { cmd: "tbl-block-down", ic: ICONS.ctxArrowDown, label: t2("ctx.tblBlockDown"), disabled: !nextSib || nextIsTrailingEmptyGuard },
        { sep: true },
        { cmd: "tbl-del", ic: ICONS.ctxTrash, label: t2("ctx.tblDel") }
      ] : kind === "col" ? [
        { cmd: "tbl-sort-asc", ic: ICONS.ctxSortAsc, label: t2("ctx.tblSortAsc"), disabled: bodyRows.length < 2 },
        { cmd: "tbl-sort-desc", ic: ICONS.ctxSortDesc, label: t2("ctx.tblSortDesc"), disabled: bodyRows.length < 2 },
        { sep: true },
        { cmd: "tbl-col-left", ic: ICONS.ctxColLeft, label: t2("ctx.tblColLeft") },
        { cmd: "tbl-col-right", ic: ICONS.ctxColRight, label: t2("ctx.tblColRight") },
        { sep: true },
        { cmd: "tbl-col-move-left", ic: ICONS.ctxArrowLeft, label: t2("ctx.tblColMoveLeft"), disabled: colIdx <= 0 },
        { cmd: "tbl-col-move-right", ic: ICONS.ctxArrowRight, label: t2("ctx.tblColMoveRight"), disabled: colIdx >= colCount - 1 },
        { sep: true },
        { cmd: "tbl-align-left", ic: ICONS.ctxAlignLeft, label: t2("ctx.tblAlignLeft"), checked: curColAlign === "left" },
        { cmd: "tbl-align-center", ic: ICONS.ctxAlignCenter, label: t2("ctx.tblAlignCenter"), checked: curColAlign === "center" },
        { cmd: "tbl-align-right", ic: ICONS.ctxAlignRight, label: t2("ctx.tblAlignRight"), checked: curColAlign === "right" },
        { sep: true },
        { cmd: "tbl-col-dup", ic: ICONS.ctxCopy, label: t2("ctx.tblColDup") },
        { cmd: "tbl-col-del", ic: ICONS.ctxTrash, label: t2("ctx.tblColDel"), disabled: colCount <= 1 }
      ] : [
        { cmd: "tbl-row-above", ic: ICONS.ctxRowAbove, label: t2("ctx.tblRowAbove"), disabled: isHeader },
        { cmd: "tbl-row-below", ic: ICONS.ctxRowBelow, label: t2("ctx.tblRowBelow") },
        { sep: true },
        { cmd: "tbl-row-up", ic: ICONS.ctxArrowUp, label: t2("ctx.tblRowUp"), disabled: isHeader || rowIdx <= 0 },
        { cmd: "tbl-row-down", ic: ICONS.ctxArrowDown, label: t2("ctx.tblRowDown"), disabled: isHeader || rowIdx >= bodyRows.length - 1 },
        { sep: true },
        { cmd: "tbl-row-dup", ic: ICONS.ctxCopy, label: t2("ctx.tblRowDup"), disabled: isHeader },
        { cmd: "tbl-row-del", ic: ICONS.ctxTrash, label: t2("ctx.tblRowDel"), disabled: isHeader || bodyRows.length <= 1 }
      ];
      menu.innerHTML = items.map((it) => {
        if (it.sep) return '<div class="wn-ctx-sep"></div>';
        const rightIcon = it.checked ? `<span class="wn-ctx-check">${ICONS.ctxCheck}</span>` : "";
        return `<button type="button" class="wn-ctx-item" data-cmd="${it.cmd}" ${it.disabled ? "disabled" : ""}>
      <span class="wn-ctx-item-left"><span class="wn-ctx-ic">${it.ic || ""}</span><span>${escapeHtml(it.label)}</span></span>
      ${rightIcon}
    </button>`;
      }).join("");
      menu.classList.remove("hidden");
      const pillEl = anchorEl.querySelector(".wn-tbl-grip-pill") || anchorEl;
      const ar = pillEl.getBoundingClientRect();
      const menuW = menu.offsetWidth || 204;
      const menuH = menu.offsetHeight || 280;
      const rawLeft = kind === "col" ? ar.left + ar.width / 2 - menuW / 2 : ar.right + 6;
      const rawTop = kind === "col" ? ar.bottom + 6 : ar.top;
      const left = Math.max(8, Math.min(rawLeft, Math.max(8, window.innerWidth - menuW - 8)));
      const top = Math.max(8, Math.min(rawTop, Math.max(8, window.innerHeight - menuH - 8)));
      menu.style.left = `${Math.round(left)}px`;
      menu.style.top = `${Math.round(top)}px`;
      menu.querySelectorAll("[data-cmd]").forEach((btn) => {
        btn.onmousedown = (e) => {
          e.preventDefault();
          e.stopPropagation();
          const cmd = btn.dataset.cmd;
          closeRichContextMenu();
          if (cmd === "tbl-row-above") insertTableRowAt(cellEl, "above", ctx);
          else if (cmd === "tbl-row-below") insertTableRowAt(cellEl, "below", ctx);
          else if (cmd === "tbl-row-up") moveTableRow(cellEl, -1, ctx);
          else if (cmd === "tbl-row-down") moveTableRow(cellEl, 1, ctx);
          else if (cmd === "tbl-row-dup") duplicateTableRow(cellEl, ctx);
          else if (cmd === "tbl-row-del") deleteTableRow(cellEl, ctx);
          else if (cmd === "tbl-col-left") insertTableColAt(cellEl, "left", ctx);
          else if (cmd === "tbl-col-right") insertTableColAt(cellEl, "right", ctx);
          else if (cmd === "tbl-col-move-left") moveTableCol(cellEl, -1, ctx);
          else if (cmd === "tbl-col-move-right") moveTableCol(cellEl, 1, ctx);
          else if (cmd.startsWith("tbl-align-")) setTableColAlign(cellEl, cmd.slice(10), ctx);
          else if (cmd === "tbl-col-dup") duplicateTableCol(cellEl, ctx);
          else if (cmd === "tbl-col-del") deleteTableCol(cellEl, ctx);
          else if (cmd === "tbl-sort-asc") sortTableByCol(cellEl, 1, ctx);
          else if (cmd === "tbl-sort-desc") sortTableByCol(cellEl, -1, ctx);
          else if (cmd === "tbl-copy") ctx.copyTableBlockToClipboard?.(tblBlock);
          else if (cmd === "tbl-cut") ctx.cutWholeTableBlock?.(tblBlock);
          else if (cmd === "tbl-block-up") ctx.moveAtomicBlockVertically?.(tblBlock, -1, { keepSelected: true });
          else if (cmd === "tbl-block-down") ctx.moveAtomicBlockVertically?.(tblBlock, 1, { keepSelected: true });
          else if (cmd === "tbl-del") {
            ctx.pushHistory(true);
            const nextFocus = tblBlock.nextElementSibling || tblBlock.previousElementSibling;
            tblBlock.remove();
            const fallback = ctx.ensureTrailingEditableLine();
            const focusEl = nextFocus && nextFocus.parentNode === ctx.nb && !isAtomicBlock(nextFocus) ? nextFocus : fallback;
            if (focusEl && !isAtomicBlock(focusEl)) {
              ctx.recordCaretLine(focusEl);
              placeCaretInside(focusEl, false);
            }
            ctx.persist(true);
          }
        };
      });
    }
    function openRichContextMenu(clientX, clientY, ctx) {
      if (!st.shadow) return;
      closeDropdowns();
      closeRichContextMenu();
      const containers = ensureRichContextMenuContainers();
      if (!containers) return;
      const { menu, sub } = containers;
      const { nb, savedRange, persist, pushHistory, noteEl, note, cellEl, lineEl, codeInput } = ctx;
      if (cellEl) cellEl.classList.add("wn-ctx-cell");
      const hasRangeSel = !!(savedRange && !savedRange.collapsed && savedRange.toString().replace(/\u200B/g, "").length > 0);
      const hasCtrlSel = !!(codeInput && (codeInput.selectionEnd ?? 0) > (codeInput.selectionStart ?? 0));
      const selAtomic = nb.querySelector(".wn-img-item.is-selected, .wn-img-block.is-selected, .wn-table-block.is-selected");
      const canCopyCut = hasRangeSel || hasCtrlSel || !!selAtomic || !!noteEl?._wnIsAllSelected?.();
      const curBlockType = lineEl && !isAtomicBlock(lineEl) ? lineEl.getAttribute("data-block") || "p" : null;
      const tblCoords = cellEl ? getCtxTableCellCoords(cellEl) : null;
      const curColAlign = tblCoords ? getTableAlignsArray(tblCoords.tblBlock, tblCoords.colCount)[tblCoords.colIdx] || "left" : "left";
      const subMenus = {
        format: [
          { cmd: "bold", ic: ICONS.ctxBold, label: t2("ctx.bold") },
          { cmd: "italic", ic: ICONS.ctxItalic, label: t2("ctx.italic") },
          { cmd: "strike", ic: ICONS.ctxStrike, label: t2("ctx.strike") },
          { cmd: "highlight", ic: ICONS.ctxHighlight, label: t2("ctx.highlight") },
          { sep: true },
          { cmd: "code", ic: ICONS.ctxCode, label: t2("ctx.code") },
          { cmd: "math", ic: ICONS.ctxMath, label: t2("ctx.math") },
          { cmd: "comment", ic: ICONS.ctxComment, label: t2("ctx.comment") },
          { sep: true },
          { cmd: "clear", ic: ICONS.ctxClear, label: t2("ctx.clear") }
        ],
        paragraph: [
          { cmd: "blk-ul", ic: ICONS.ctxUl, label: t2("ctx.ul"), checked: curBlockType === "ul" },
          { cmd: "blk-ol", ic: ICONS.ctxOl, label: t2("ctx.ol"), checked: curBlockType === "ol" },
          { cmd: "blk-todo", ic: ICONS.ctxTodo, label: t2("ctx.todo"), checked: curBlockType === "todo" },
          { sep: true },
          { cmd: "blk-h1", ic: ICONS.ctxH1, label: t2("ctx.h1"), checked: curBlockType === "h1" },
          { cmd: "blk-h2", ic: ICONS.ctxH2, label: t2("ctx.h2"), checked: curBlockType === "h2" },
          { cmd: "blk-h3", ic: ICONS.ctxH3, label: t2("ctx.h3"), checked: curBlockType === "h3" },
          { cmd: "blk-h4", ic: ICONS.ctxH4, label: t2("ctx.h4"), checked: curBlockType === "h4" },
          { cmd: "blk-h5", ic: ICONS.ctxH5, label: t2("ctx.h5"), checked: curBlockType === "h5" },
          { cmd: "blk-h6", ic: ICONS.ctxH6, label: t2("ctx.h6"), checked: curBlockType === "h6" },
          { cmd: "blk-p", ic: ICONS.ctxBody, label: t2("ctx.body"), checked: curBlockType === "p" },
          { sep: true },
          { cmd: "blk-quote", ic: ICONS.ctxQuote, label: t2("ctx.quote"), checked: curBlockType === "quote" }
        ],
        insert: [
          { cmd: "ins-footnote", ic: ICONS.ctxFootnote, label: t2("ctx.footnote") },
          { cmd: "insert-table", ic: ICONS.ctxTable, label: t2("ctx.table") },
          { cmd: "ins-callout", ic: ICONS.ctxQuote, label: t2("ctx.callout") },
          { cmd: "ins-hr", ic: ICONS.ctxHr, label: t2("ctx.hr") },
          { sep: true },
          { cmd: "ins-codeblk", ic: ICONS.ctxCode, label: t2("ctx.codeblk") },
          { cmd: "ins-mathblk", ic: ICONS.ctxMathBlock, label: t2("ctx.mathblk") },
          { sep: true },
          { cmd: "paste-img", ic: ICONS.ctxImage, label: t2("ctx.pasteImg") },
          { cmd: "paste-clip", ic: ICONS.clipboard, label: t2("ctx.pasteClip") }
        ]
      };
      if (tblCoords) {
        subMenus.row = [
          { cmd: "tbl-row-above", ic: ICONS.ctxRowAbove, label: t2("ctx.tblRowAbove"), disabled: tblCoords.isHeader },
          { cmd: "tbl-row-below", ic: ICONS.ctxRowBelow, label: t2("ctx.tblRowBelow") },
          { sep: true },
          { cmd: "tbl-row-up", ic: ICONS.ctxArrowUp, label: t2("ctx.tblRowUp"), disabled: tblCoords.isHeader || tblCoords.rowIdx <= 0 },
          { cmd: "tbl-row-down", ic: ICONS.ctxArrowDown, label: t2("ctx.tblRowDown"), disabled: tblCoords.isHeader || tblCoords.rowIdx >= tblCoords.bodyRows.length - 1 },
          { sep: true },
          { cmd: "tbl-row-dup", ic: ICONS.ctxCopy, label: t2("ctx.tblRowDup"), disabled: tblCoords.isHeader },
          { cmd: "tbl-row-del", ic: ICONS.ctxTrash, label: t2("ctx.tblRowDel"), disabled: tblCoords.isHeader || tblCoords.bodyRows.length <= 1 }
        ];
        subMenus.col = [
          { cmd: "tbl-col-left", ic: ICONS.ctxColLeft, label: t2("ctx.tblColLeft") },
          { cmd: "tbl-col-right", ic: ICONS.ctxColRight, label: t2("ctx.tblColRight") },
          { sep: true },
          { cmd: "tbl-col-move-left", ic: ICONS.ctxArrowLeft, label: t2("ctx.tblColMoveLeft"), disabled: tblCoords.colIdx <= 0 },
          { cmd: "tbl-col-move-right", ic: ICONS.ctxArrowRight, label: t2("ctx.tblColMoveRight"), disabled: tblCoords.colIdx >= tblCoords.colCount - 1 },
          { sep: true },
          { cmd: "tbl-align-left", ic: ICONS.ctxAlignLeft, label: t2("ctx.tblAlignLeft"), checked: curColAlign === "left" },
          { cmd: "tbl-align-center", ic: ICONS.ctxAlignCenter, label: t2("ctx.tblAlignCenter"), checked: curColAlign === "center" },
          { cmd: "tbl-align-right", ic: ICONS.ctxAlignRight, label: t2("ctx.tblAlignRight"), checked: curColAlign === "right" },
          { sep: true },
          { cmd: "tbl-col-dup", ic: ICONS.ctxCopy, label: t2("ctx.tblColDup") },
          { cmd: "tbl-col-del", ic: ICONS.ctxTrash, label: t2("ctx.tblColDel"), disabled: tblCoords.colCount <= 1 }
        ];
      }
      const mainItems = [
        { cmd: "link-internal", ic: ICONS.ctxLink, label: t2("ctx.linkInternal") },
        { cmd: "link-external", ic: ICONS.ctxExtLink, label: t2("ctx.linkExternal") },
        { sep: true },
        { sub: "format", ic: ICONS.ctxFormat, label: t2("ctx.subFormat") },
        { sub: "paragraph", ic: ICONS.ctxParagraph, label: t2("ctx.subParagraph"), disabled: !!tblCoords },
        { sub: "insert", ic: ICONS.ctxInsert, label: t2("ctx.subInsert"), disabled: !!tblCoords },
        { sep: true },
        { cmd: "edit-cut", ic: ICONS.ctxCut, label: t2("ctx.cut"), disabled: !canCopyCut },
        { cmd: "edit-copy", ic: ICONS.ctxCopy, label: t2("ctx.copy"), disabled: !canCopyCut },
        { cmd: "edit-paste", ic: ICONS.ctxPaste, label: t2("ctx.paste") },
        { cmd: "edit-paste-plain", ic: ICONS.ctxPastePlain, label: t2("ctx.pastePlain") },
        { cmd: "edit-select-all", ic: ICONS.ctxSelectAll, label: t2("ctx.selectAll") }
      ];
      if (tblCoords) {
        const tb = tblCoords.tblBlock;
        const nextSib = tb.nextElementSibling;
        const nextIsGuard = !!(nextSib && !nextSib.nextElementSibling && !isAtomicBlock(nextSib) && (nextSib.getAttribute("data-block") || "p") === "p" && !nextSib.textContent.replace(/\u200B/g, "").trim() && !nextSib.querySelector("img"));
        mainItems.push(
          { sep: true },
          { sub: "row", ic: ICONS.ctxTable, label: t2("ctx.rowSub") },
          { sub: "col", ic: ICONS.ctxTable, label: t2("ctx.colSub") },
          { sep: true },
          { cmd: "tbl-sort-asc", ic: ICONS.ctxSortAsc, label: t2("ctx.tblSortAsc"), disabled: tblCoords.bodyRows.length < 2 },
          { cmd: "tbl-sort-desc", ic: ICONS.ctxSortDesc, label: t2("ctx.tblSortDesc"), disabled: tblCoords.bodyRows.length < 2 },
          { sep: true },
          { cmd: "tbl-select", ic: ICONS.ctxSelectAll, label: t2("ctx.tblSelect") },
          { cmd: "tbl-block-up", ic: ICONS.ctxArrowUp, label: t2("ctx.tblBlockUp"), disabled: !tb.previousElementSibling },
          { cmd: "tbl-block-down", ic: ICONS.ctxArrowDown, label: t2("ctx.tblBlockDown"), disabled: !nextSib || nextIsGuard },
          { cmd: "tbl-copy", ic: ICONS.ctxCopy, label: t2("ctx.tblCopy") },
          { cmd: "tbl-cut", ic: ICONS.ctxCut, label: t2("ctx.tblCut") },
          { cmd: "tbl-del", ic: ICONS.ctxTrash, label: t2("ctx.tblDel") }
        );
      }
      const renderMenuItems = (items, isSub) => items.map((it) => {
        if (it.sep) return '<div class="wn-ctx-sep"></div>';
        const rightIcon = it.sub ? `<span class="wn-ctx-arrow">${ICONS.ctxChevron}</span>` : it.checked ? `<span class="wn-ctx-check">${ICONS.ctxCheck}</span>` : "";
        const attr = it.sub ? `data-sub="${it.sub}"` : `data-cmd="${it.cmd}"`;
        return `<button type="button" class="wn-ctx-item" ${attr} ${it.disabled ? "disabled" : ""}>
      <span class="wn-ctx-item-left"><span class="wn-ctx-ic">${it.ic || ""}</span><span>${escapeHtml(it.label)}</span></span>
      ${rightIcon}
    </button>`;
      }).join("");
      const insertBlockAtCaret = (elOrLines) => {
        const arr = Array.isArray(elOrLines) ? elOrLines : [elOrLines];
        pushHistory(true);
        const refNode = cellEl ? cellEl.closest(".wn-table-block") : lineEl && lineEl.parentNode === nb ? lineEl : savedRange ? getLineOfNode(nb, savedRange.startContainer) : null;
        const isRefEmpty = refNode && !isAtomicBlock(refNode) && !refNode.textContent.replace(/\u200B/g, "").trim() && !refNode.querySelector("img");
        if (isRefEmpty) {
          const frag = document.createDocumentFragment();
          arr.forEach((x) => frag.appendChild(x));
          refNode.replaceWith(frag);
        } else if (refNode && refNode.parentNode === nb) {
          let anchor = refNode;
          arr.forEach((x) => {
            anchor.after(x);
            anchor = x;
          });
        } else {
          arr.forEach((x) => nb.appendChild(x));
        }
        const tail = ctx.ensureTrailingEditableLine();
        persist(true);
        return tail;
      };
      const insertInlineLink = (isExternal) => {
        const url = isExternal ? (prompt(t2("ctx.promptLinkUrl"), t2("ctx.promptLinkUrlDefault")) || "").trim() : typeof location !== "undefined" ? location.href : "";
        if (!url) return;
        if (!/^https?:\/\/[^\s<>]+$/i.test(url)) {
          showToast2(t2("ctx.invalidLinkScheme"));
          return;
        }
        const sel = getShadowSelection2();
        const r = savedRange || (sel && sel.rangeCount > 0 ? sel.getRangeAt(0) : null);
        const selTxt = r && !r.collapsed ? r.toString().replace(/\u200B/g, "").trim() : "";
        const rawLabel = selTxt || (isExternal ? (prompt(t2("ctx.promptLinkText"), t2("ctx.promptLinkTextDefault")) || "").trim() || url : (document.title || t2("ctx.currentPageLink")).slice(0, 30));
        const label = rawLabel.replace(/[\r\n]+/g, " ").replace(/\]/g, "");
        const mdLink = `[${label || url}](${url})`;
        pushHistory(true);
        if (cellEl) {
          const prevMd = readTableCellMd(cellEl);
          renderTableCellContent(cellEl, prevMd ? `${prevMd} ${mdLink}` : mdLink);
          persist(true);
          return;
        }
        if (r && nb.contains(r.startContainer)) {
          if (!r.collapsed) r.deleteContents();
          const tok = createRenderedToken(mdLink);
          r.insertNode(tok);
          const exit = document.createTextNode("​");
          tok.after(exit);
          if (sel) {
            const nr = document.createRange();
            nr.setStart(exit, 1);
            nr.collapse(true);
            sel.removeAllRanges();
            sel.addRange(nr);
          }
          persist(true);
        } else {
          noteEl._wnAppendMarkdown?.(mdLink);
        }
      };
      const runCmd = async (cmd) => {
        closeRichContextMenu();
        if (!cmd) return;
        if (TOKEN_SPEC[cmd]) {
          toggleInlineToken(nb, cmd, persist, savedRange, pushHistory);
          return;
        }
        if (cmd === "clear") {
          const rClear = noteEl?._wnIsAllSelected?.() ? (() => {
            const r = document.createRange();
            r.selectNodeContents(nb);
            return r;
          })() : savedRange;
          clearSelectionInEditor(nb, persist, rClear, pushHistory);
          return;
        }
        if (cmd === "link-internal" || cmd === "link-external") {
          insertInlineLink(cmd === "link-external");
          return;
        }
        if (cmd.startsWith("blk-")) {
          setLineBlockType(nb, lineEl, cmd.slice(4), persist, pushHistory);
          return;
        }
        if (cmd === "insert-table") {
          const tblEl = createTableBlockElement({ headers: ["", ""], rows: [["", ""]] });
          insertBlockAtCaret(tblEl);
          const firstCell = tblEl.querySelector("th, td");
          if (firstCell) ctx.focusTableCell(firstCell, false);
          return;
        }
        if (cmd === "ins-hr") {
          const hrEl = createLineElement("---");
          const tail = insertBlockAtCaret(hrEl);
          if (tail && !isAtomicBlock(tail)) placeCaretInside(tail, false);
          return;
        }
        if (cmd === "ins-quote" || cmd === "ins-callout") {
          const qEl = createLineElement("> ");
          insertBlockAtCaret(qEl);
          placeCaretInside(qEl, false);
          return;
        }
        if (cmd === "ins-footnote") {
          const fnEl = createLineElement("[^1]: ");
          insertBlockAtCaret(fnEl);
          placeCaretInside(fnEl, true);
          return;
        }
        if (cmd === "ins-codeblk") {
          const codeEl = createCodeBlockElement({ lang: "", code: "", autoFocus: true });
          insertBlockAtCaret(codeEl);
          ctx.wireCodeBlockCallbacks?.(codeEl);
          codeEl._wnFocusInput?.();
          return;
        }
        if (cmd === "ins-mathblk") {
          const pEl = createLineElement("");
          insertBlockAtCaret(pEl);
          nb.focus();
          const tok = createActiveEditableToken("mathblk", "");
          pEl.innerHTML = "";
          pEl.appendChild(tok);
          syncMathBlockLivePreview(tok);
          placeCaretInside(tok.querySelector(".wn-tok-body"), true);
          return;
        }
        if (cmd === "paste-clip") {
          await clipFromClipboardToActiveNote(note);
          return;
        }
        if (cmd === "paste-img") {
          try {
            const clipItems = await navigator.clipboard.read();
            let found = false;
            for (const ci of clipItems) {
              const imgType = ci.types.find((t3) => t3.startsWith("image/"));
              if (imgType) {
                const dataUrl = await compressImageBlob(await ci.getType(imgType));
                const assetSrc = await storeImageDataUrl(dataUrl);
                const imgEl = createLineElement(`![image](${assetSrc})`);
                const tail = insertBlockAtCaret(imgEl);
                if (tail && !isAtomicBlock(tail)) placeCaretInside(tail, false);
                found = true;
                break;
              }
            }
            if (!found) showToast2(t2("ctx.noClipboardImage"));
          } catch (_) {
            showToast2(t2("ctx.pasteImageHint"));
          }
          return;
        }
        if (cmd === "edit-copy" || cmd === "edit-cut") {
          const isCut = cmd === "edit-cut";
          if (noteEl?._wnIsAllSelected?.()) {
            await (isCut ? noteEl._wnCutSelection?.() : noteEl._wnCopySelection?.());
            return;
          }
          if (codeInput && (codeInput.selectionEnd ?? 0) > (codeInput.selectionStart ?? 0)) {
            const s = codeInput.selectionStart ?? 0;
            const en = codeInput.selectionEnd ?? 0;
            const ok = await writePlainTextToClipboard(codeInput.value.slice(s, en), { shadowRoot: st.shadow });
            if (isCut && ok) {
              codeInput.focus?.({ preventScroll: true });
              codeInput.setRangeText?.("", s, en, "start");
              codeInput.dispatchEvent?.(new Event("input", { bubbles: true }));
            }
            return;
          }
          const sel = getShadowSelection2();
          if (savedRange && sel) {
            sel.removeAllRanges();
            sel.addRange(savedRange);
          }
          const seqKey = isCut ? "lastShadowCutSeq" : "lastShadowCopySeq";
          const seqBefore = st[seqKey];
          nb.focus();
          document.execCommand(isCut ? "cut" : "copy");
          const scopedCell = cellEl && savedRange && cellEl.contains(savedRange.commonAncestorContainer) ? cellEl : null;
          if (st[seqKey] === seqBefore) await (isCut ? noteEl?._wnCutSelection?.({ targetRange: savedRange, targetCell: scopedCell }) : noteEl?._wnCopySelection?.({ targetRange: savedRange, targetCell: scopedCell }));
          return;
        }
        if (cmd === "edit-paste" || cmd === "edit-paste-plain") {
          if (!noteEl?._wnIsAllSelected?.() && codeInput && typeof readRawClipboardPayload === "function") {
            const p = await readRawClipboardPayload();
            if (p?.plain) {
              codeInput.focus?.({ preventScroll: true });
              insertPlainTextIntoControl?.(codeInput, p.plain);
            }
            return;
          }
          if (noteEl && typeof noteEl._wnPasteFromClipboard === "function") {
            await noteEl._wnPasteFromClipboard({
              plainOnly: cmd === "edit-paste-plain",
              targetRange: savedRange,
              targetCell: cellEl,
              targetLine: lineEl
            });
          } else {
            await clipFromClipboardToActiveNote(note);
          }
          return;
        }
        if (cmd === "edit-select-all") {
          if (typeof noteEl?._wnSelectAll === "function") noteEl._wnSelectAll();
          else {
            nb.focus();
            const sel = getShadowSelection2();
            if (sel) {
              const r = document.createRange();
              r.selectNodeContents(nb);
              sel.removeAllRanges();
              sel.addRange(r);
            }
          }
          return;
        }
        if (!cellEl) return;
        if (cmd === "tbl-row-above") insertTableRowAt(cellEl, "above", ctx);
        else if (cmd === "tbl-row-below") insertTableRowAt(cellEl, "below", ctx);
        else if (cmd === "tbl-row-up") moveTableRow(cellEl, -1, ctx);
        else if (cmd === "tbl-row-down") moveTableRow(cellEl, 1, ctx);
        else if (cmd === "tbl-row-dup") duplicateTableRow(cellEl, ctx);
        else if (cmd === "tbl-row-del") deleteTableRow(cellEl, ctx);
        else if (cmd === "tbl-col-left") insertTableColAt(cellEl, "left", ctx);
        else if (cmd === "tbl-col-right") insertTableColAt(cellEl, "right", ctx);
        else if (cmd === "tbl-col-move-left") moveTableCol(cellEl, -1, ctx);
        else if (cmd === "tbl-col-move-right") moveTableCol(cellEl, 1, ctx);
        else if (cmd.startsWith("tbl-align-")) setTableColAlign(cellEl, cmd.slice(10), ctx);
        else if (cmd === "tbl-col-dup") duplicateTableCol(cellEl, ctx);
        else if (cmd === "tbl-col-del") deleteTableCol(cellEl, ctx);
        else if (cmd === "tbl-sort-asc") sortTableByCol(cellEl, 1, ctx);
        else if (cmd === "tbl-sort-desc") sortTableByCol(cellEl, -1, ctx);
        else if (cmd === "tbl-select") ctx.selectWholeTableBlock?.(cellEl.closest(".wn-table-block"));
        else if (cmd === "tbl-block-up") ctx.moveAtomicBlockVertically?.(cellEl.closest(".wn-table-block"), -1, { keepSelected: true });
        else if (cmd === "tbl-block-down") ctx.moveAtomicBlockVertically?.(cellEl.closest(".wn-table-block"), 1, { keepSelected: true });
        else if (cmd === "tbl-copy") ctx.copyTableBlockToClipboard(cellEl.closest(".wn-table-block"));
        else if (cmd === "tbl-cut") ctx.cutWholeTableBlock?.(cellEl.closest(".wn-table-block"));
        else if (cmd === "tbl-del") {
          const tblBlock = cellEl.closest(".wn-table-block");
          if (!tblBlock) return;
          pushHistory(true);
          const nextFocus = tblBlock.nextElementSibling || tblBlock.previousElementSibling;
          tblBlock.remove();
          const fallback = ctx.ensureTrailingEditableLine();
          const focusEl = nextFocus && nextFocus.parentNode === nb && !isAtomicBlock(nextFocus) ? nextFocus : fallback;
          if (focusEl && !isAtomicBlock(focusEl)) {
            ctx.recordCaretLine(focusEl);
            placeCaretInside(focusEl, false);
          }
          persist(true);
        }
      };
      const openSubMenu = (anchorBtn, subKey) => {
        const items = subMenus[subKey];
        if (!items) return;
        menu.querySelectorAll(".wn-ctx-item.is-active").forEach((b) => b.classList.remove("is-active"));
        anchorBtn.classList.add("is-active");
        sub.innerHTML = renderMenuItems(items, true);
        sub.classList.remove("hidden");
        const ar = anchorBtn.getBoundingClientRect();
        const subW = sub.offsetWidth || 176;
        const subH = sub.offsetHeight || 220;
        const rawLeft = ar.right + subW + 8 <= window.innerWidth ? ar.right + 4 : ar.left - subW - 4;
        const left = Math.max(8, Math.min(rawLeft, Math.max(8, window.innerWidth - subW - 8)));
        const top = Math.max(8, Math.min(ar.top, Math.max(8, window.innerHeight - subH - 8)));
        sub.style.left = `${left}px`;
        sub.style.top = `${top}px`;
        sub.querySelectorAll("[data-cmd]").forEach((b) => {
          b.onmousedown = (e) => {
            e.preventDefault();
            e.stopPropagation();
            runCmd(b.dataset.cmd);
          };
        });
      };
      menu.innerHTML = renderMenuItems(mainItems, false);
      menu.classList.remove("hidden");
      const menuW = menu.offsetWidth || 204;
      const menuH = menu.offsetHeight || 360;
      menu.style.left = `${Math.max(8, Math.min(clientX, Math.max(8, window.innerWidth - menuW - 8)))}px`;
      menu.style.top = `${Math.max(8, Math.min(clientY, Math.max(8, window.innerHeight - menuH - 8)))}px`;
      menu.querySelectorAll("[data-sub]").forEach((btn) => {
        btn.addEventListener("mouseenter", () => openSubMenu(btn, btn.dataset.sub));
        btn.onmousedown = (e) => {
          e.preventDefault();
          e.stopPropagation();
          openSubMenu(btn, btn.dataset.sub);
        };
      });
      menu.querySelectorAll("[data-cmd]").forEach((btn) => {
        btn.addEventListener("mouseenter", () => {
          menu.querySelectorAll(".wn-ctx-item.is-active").forEach((b) => b.classList.remove("is-active"));
          sub.classList.add("hidden");
        });
        btn.onmousedown = (e) => {
          e.preventDefault();
          e.stopPropagation();
          runCmd(btn.dataset.cmd);
        };
      });
    }
    return {
      toggleInlineToken,
      clearSelectionInEditor,
      getCtxTableCellCoords,
      makeCtxTableCell,
      insertTableRowAt,
      moveTableRow,
      moveTableRowTo,
      duplicateTableRow,
      deleteTableRow,
      insertTableColAt,
      moveTableCol,
      moveTableColTo,
      setTableColAlign,
      duplicateTableCol,
      deleteTableCol,
      sortTableByCol,
      setLineBlockType,
      closeRichContextMenu,
      ensureRichContextMenuContainers,
      openTableHandleMenu,
      openRichContextMenu
    };
  }

  // src/content/formula/mathml-extractor.js
  var MATH_SYMBOL_UNICODE_TO_TEX = {
    "∑": "\\sum",
    "∫": "\\int",
    "∬": "\\iint",
    "∭": "\\iiint",
    "∮": "\\oint",
    "∏": "\\prod",
    "∐": "\\coprod",
    "∞": "\\infty",
    "≤": "\\le",
    "≥": "\\ge",
    "≠": "\\neq",
    "≈": "\\approx",
    "≡": "\\equiv",
    "∝": "\\propto",
    "≅": "\\cong",
    "∼": "\\sim",
    "≃": "\\simeq",
    "≍": "\\asymp",
    "⋈": "\\bowtie",
    "≪": "\\ll",
    "≫": "\\gg",
    "≺": "\\prec",
    "≻": "\\succ",
    "⪯": "\\preceq",
    "⪰": "\\succeq",
    "⊢": "\\vdash",
    "⊣": "\\dashv",
    "⊨": "\\models",
    "⊧": "\\models",
    "⊥": "\\perp",
    "⊤": "\\top",
    "∈": "\\in",
    "∉": "\\notin",
    "∋": "\\ni",
    "⊂": "\\subset",
    "⊆": "\\subseteq",
    "⊃": "\\supset",
    "⊇": "\\supseteq",
    "∪": "\\cup",
    "∩": "\\cap",
    "∖": "\\setminus",
    "∅": "\\emptyset",
    "∀": "\\forall",
    "∃": "\\exists",
    "∄": "\\nexists",
    "¬": "\\neg",
    "∧": "\\land",
    "∨": "\\lor",
    "⊕": "\\oplus",
    "⊗": "\\otimes",
    "⊙": "\\odot",
    "→": "\\to",
    "←": "\\leftarrow",
    "⇒": "\\Rightarrow",
    "⇐": "\\Leftarrow",
    "↔": "\\leftrightarrow",
    "⇔": "\\Leftrightarrow",
    "↦": "\\mapsto",
    "⟶": "\\longrightarrow",
    "⟵": "\\longleftarrow",
    "⟹": "\\Longrightarrow",
    "⟸": "\\Longleftarrow",
    "⟺": "\\Longleftrightarrow",
    "↑": "\\uparrow",
    "↓": "\\downarrow",
    "×": "\\times",
    "·": "\\cdot",
    "±": "\\pm",
    "∓": "\\mp",
    "÷": "\\div",
    "∂": "\\partial",
    "∇": "\\nabla",
    "ℓ": "\\ell",
    "ℏ": "\\hbar",
    "ℎ": "h",
    "ℜ": "\\Re",
    "ℑ": "\\Im",
    "℘": "\\wp",
    "ℵ": "\\aleph",
    "⋆": "\\star",
    "∗": "*",
    "∘": "\\circ",
    "∙": "\\bullet",
    "†": "\\dagger",
    "‡": "\\ddagger",
    "‖": "\\|",
    "∥": "\\|",
    "∣": "\\mid",
    "⌈": "\\lceil",
    "⌉": "\\rceil",
    "⌊": "\\lfloor",
    "⌋": "\\rfloor",
    "◁": "\\triangleleft",
    "▷": "\\triangleright",
    "∠": "\\angle",
    "−": "-",
    "⟨": "\\langle",
    "⟩": "\\rangle",
    "′": "'",
    "″": "''",
    "‴": "'''",
    "…": "\\ldots",
    "⋯": "\\cdots",
    "⋮": "\\vdots",
    "⋱": "\\ddots",
    "α": "\\alpha",
    "β": "\\beta",
    "γ": "\\gamma",
    "δ": "\\delta",
    "ε": "\\varepsilon",
    "ϵ": "\\epsilon",
    "ζ": "\\zeta",
    "η": "\\eta",
    "θ": "\\theta",
    "ϑ": "\\vartheta",
    "ι": "\\iota",
    "κ": "\\kappa",
    "ϰ": "\\varkappa",
    "λ": "\\lambda",
    "μ": "\\mu",
    "ν": "\\nu",
    "ξ": "\\xi",
    "π": "\\pi",
    "ϖ": "\\varpi",
    "ρ": "\\rho",
    "ϱ": "\\varrho",
    "σ": "\\sigma",
    "ς": "\\varsigma",
    "τ": "\\tau",
    "υ": "\\upsilon",
    "φ": "\\varphi",
    "ϕ": "\\phi",
    "χ": "\\chi",
    "ψ": "\\psi",
    "ω": "\\omega",
    "Γ": "\\Gamma",
    "Δ": "\\Delta",
    "Θ": "\\Theta",
    "Λ": "\\Lambda",
    "Ξ": "\\Xi",
    "Π": "\\Pi",
    "Σ": "\\Sigma",
    "Υ": "\\Upsilon",
    "Φ": "\\Phi",
    "Ψ": "\\Psi",
    "Ω": "\\Omega",
    "ℝ": "\\mathbb{R}",
    "ℕ": "\\mathbb{N}",
    "ℤ": "\\mathbb{Z}",
    "ℂ": "\\mathbb{C}",
    "ℚ": "\\mathbb{Q}",
    "𝔼": "\\mathbb{E}",
    "ℙ": "\\mathbb{P}",
    "𝕀": "\\mathbb{I}",
    "𝔽": "\\mathbb{F}",
    "ℍ": "\\mathbb{H}",
    "ℬ": "\\mathcal{B}",
    "ℰ": "\\mathcal{E}",
    "ℱ": "\\mathcal{F}",
    "ℋ": "\\mathcal{H}",
    "ℐ": "\\mathcal{I}",
    "ℒ": "\\mathcal{L}",
    "ℳ": "\\mathcal{M}",
    "ℛ": "\\mathcal{R}",
    "ℭ": "\\mathfrak{C}",
    "ℌ": "\\mathfrak{H}",
    "ℨ": "\\mathfrak{Z}"
  };
  var GREEK_UPPER_TEX = [
    "A",
    "B",
    "\\Gamma",
    "\\Delta",
    "E",
    "Z",
    "H",
    "\\Theta",
    "I",
    "K",
    "\\Lambda",
    "M",
    "N",
    "\\Xi",
    "O",
    "\\Pi",
    "P",
    "\\Theta",
    "\\Sigma",
    "T",
    "\\Upsilon",
    "\\Phi",
    "X",
    "\\Psi",
    "\\Omega"
  ];
  var GREEK_LOWER_TEX = [
    "\\alpha",
    "\\beta",
    "\\gamma",
    "\\delta",
    "\\varepsilon",
    "\\zeta",
    "\\eta",
    "\\theta",
    "\\iota",
    "\\kappa",
    "\\lambda",
    "\\mu",
    "\\nu",
    "\\xi",
    "o",
    "\\pi",
    "\\rho",
    "\\varsigma",
    "\\sigma",
    "\\tau",
    "\\upsilon",
    "\\varphi",
    "\\chi",
    "\\psi",
    "\\omega"
  ];
  var GREEK_EXTRA_TEX = ["\\partial", "\\epsilon", "\\vartheta", "\\varkappa", "\\phi", "\\varrho", "\\varpi"];
  var LIMIT_OPS = /* @__PURE__ */ new Set([
    "\\sum",
    "\\prod",
    "\\int",
    "\\iint",
    "\\iiint",
    "\\oint",
    "\\coprod",
    "\\lim",
    "\\limsup",
    "\\liminf",
    "\\max",
    "\\min",
    "\\sup",
    "\\inf",
    "\\bigcup",
    "\\bigcap",
    "\\bigoplus",
    "\\bigotimes",
    "lim",
    "max",
    "min",
    "sup",
    "inf"
  ]);
  var OVER_ACCENT_MAP = {
    "^": "hat",
    "ˆ": "hat",
    "̂": "hat",
    "¯": "bar",
    "̄": "bar",
    "‾": "overline",
    "―": "overline",
    "─": "overline",
    "~": "tilde",
    "˜": "tilde",
    "̃": "tilde",
    "→": "vec",
    "⃗": "vec",
    "˙": "dot",
    "̇": "dot",
    "¨": "ddot",
    "̈": "ddot",
    "˘": "breve",
    "̆": "breve",
    "ˇ": "check",
    "̌": "check",
    "⏞": "overbrace",
    "︷": "overbrace"
  };
  var UNDER_ACCENT_MAP = {
    "_": "underline",
    "‾": "underline",
    "¯": "underline",
    "̲": "underline",
    "▁": "underline",
    "─": "underline",
    "⏟": "underbrace",
    "︸": "underbrace"
  };
  var STRIKE_NOTATIONS = /* @__PURE__ */ new Set(["updiagonalstrike", "downdiagonalstrike", "horizontalstrike", "verticalstrike", "actuarial"]);
  var BOX_NOTATIONS = /* @__PURE__ */ new Set(["box", "roundedbox", "circle"]);
  var LATIN_RANGES = [
    [119808, 119833, 65, "mathbf"],
    [119834, 119859, 97, "mathbf"],
    [119860, 119885, 65, null],
    [119886, 119911, 97, null],
    [119912, 119937, 65, "boldsymbol"],
    [119938, 119963, 97, "boldsymbol"],
    [119964, 119989, 65, "mathcal"],
    [119990, 120015, 97, "mathcal"],
    [120016, 120041, 65, "mathcal"],
    [120042, 120067, 97, "mathcal"],
    [120068, 120093, 65, "mathfrak"],
    [120094, 120119, 97, "mathfrak"],
    [120120, 120145, 65, "mathbb"],
    [120146, 120171, 97, "mathbb"],
    [120172, 120197, 65, "mathfrak"],
    [120198, 120223, 97, "mathfrak"],
    [120224, 120249, 65, "mathsf"],
    [120250, 120275, 97, "mathsf"],
    [120276, 120301, 65, "mathbf"],
    [120302, 120327, 97, "mathbf"],
    [120328, 120353, 65, "mathsf"],
    [120354, 120379, 97, "mathsf"],
    [120380, 120405, 65, "boldsymbol"],
    [120406, 120431, 97, "boldsymbol"],
    [120432, 120457, 65, "mathtt"],
    [120458, 120483, 97, "mathtt"],
    [120782, 120791, 48, "mathbf"],
    [120792, 120801, 48, "mathbb"],
    [120802, 120811, 48, "mathsf"],
    [120812, 120821, 48, "mathbf"],
    [120822, 120831, 48, "mathtt"]
  ];
  var GREEK_BLOCKS = [
    [120488, "mathbf", "boldsymbol"],
    [120546, null, null],
    [120604, "boldsymbol", "boldsymbol"],
    [120662, "mathbf", "boldsymbol"],
    [120720, "boldsymbol", "boldsymbol"]
  ];
  var MV_CMD_MAP = {
    script: "mathcal",
    "bold-script": "mathcal",
    "double-struck": "mathbb",
    fraktur: "mathfrak",
    "bold-fraktur": "mathfrak",
    monospace: "mathtt",
    "sans-serif": "mathsf",
    "sans-serif-italic": "mathsf",
    "bold-sans-serif": "mathbf",
    "sans-serif-bold": "mathbf"
  };
  var getTag = (n) => String(n?.localName || n?.tagName || "").toLowerCase();
  var getChildren = (n) => n?.children ? Array.from(n.children) : [];
  var getChildNodes = (n) => n?.childNodes ? Array.from(n.childNodes) : [];
  var getAttr = (n, k) => typeof n?.getAttribute === "function" ? n.getAttribute(k) ?? "" : "";
  var getAttrNullable = (n, k) => typeof n?.getAttribute === "function" ? n.getAttribute(k) : null;
  var getText = (n) => String(n?.textContent ?? "");
  var queryFirst = (n, sel) => typeof n?.querySelector === "function" ? n.querySelector(sel) || null : null;
  function decodeMathAlphaChar(cp) {
    for (const [lo, hi, base, cmd] of LATIN_RANGES) {
      if (cp >= lo && cp <= hi) return { tex: String.fromCodePoint(base + cp - lo), cmd };
    }
    for (const [start, upperCmd, lowerCmd] of GREEK_BLOCKS) {
      if (cp >= start && cp <= start + 24) return { tex: GREEK_UPPER_TEX[cp - start], cmd: upperCmd };
      if (cp === start + 25) return { tex: "\\nabla", cmd: upperCmd };
      if (cp >= start + 26 && cp <= start + 50) return { tex: GREEK_LOWER_TEX[cp - start - 26], cmd: lowerCmd };
      if (cp >= start + 51 && cp <= start + 57) return { tex: GREEK_EXTRA_TEX[cp - start - 51], cmd: lowerCmd };
    }
    if (cp === 120778 || cp === 120779) return { tex: "\\digamma", cmd: "mathbf" };
    return null;
  }
  function convertMathText(text) {
    if (!text) return { tex: "", styled: false };
    if (MATH_SYMBOL_UNICODE_TO_TEX[text]) return { tex: MATH_SYMBOL_UNICODE_TO_TEX[text], styled: false };
    const segments = [];
    let styled = false;
    const push = (tex, cmd) => {
      const prev = segments[segments.length - 1];
      if (prev && prev.cmd === cmd && (cmd === null || !tex.startsWith("\\") && !prev.tex.startsWith("\\"))) {
        prev.tex = joinLatexTokens([prev.tex, tex]);
      } else {
        segments.push({ tex, cmd });
      }
    };
    for (const ch of text) {
      if (MATH_SYMBOL_UNICODE_TO_TEX[ch]) {
        push(MATH_SYMBOL_UNICODE_TO_TEX[ch], null);
        continue;
      }
      const decoded = decodeMathAlphaChar(ch.codePointAt(0));
      if (decoded) {
        if (decoded.cmd) styled = true;
        push(decoded.tex, decoded.cmd);
        continue;
      }
      push(ch, null);
    }
    return { tex: joinLatexTokens(segments.map((s) => s.cmd ? `\\${s.cmd}{${s.tex}}` : s.tex)), styled };
  }
  function applyMathVariant(tex, mv) {
    if (!tex || !mv || mv === "normal" || mv === "italic") return tex;
    if (mv === "bold") {
      if (/^\\[a-z]+$/.test(tex)) return `\\boldsymbol{${tex}}`;
      return /^[a-zA-Z0-9]+$/.test(tex) || /^\\[a-zA-Z]+$/.test(tex) ? `\\mathbf{${tex}}` : tex;
    }
    if (mv === "bold-italic" || mv === "sans-serif-bold-italic") {
      return /^[a-zA-Z0-9]+$/.test(tex) || /^\\[a-zA-Z]+$/.test(tex) ? `\\boldsymbol{${tex}}` : tex;
    }
    const cmd = MV_CMD_MAP[mv];
    return cmd && /^[a-zA-Z0-9]+$/.test(tex) ? `\\${cmd}{${tex}}` : tex;
  }
  function getMatrixEnv(openCh, closeCh) {
    const o = (openCh || "").trim();
    const c = (closeCh || "").trim();
    if (o === "[" && c === "]") return "bmatrix";
    if (o === "(" && c === ")") return "pmatrix";
    if ((o === "|" || o === "∣") && (c === "|" || c === "∣")) return "vmatrix";
    if ((o === "‖" || o === "∥") && (c === "‖" || c === "∥")) return "Vmatrix";
    if (o === "{" && c === "}") return "Bmatrix";
    if (o === "{" && (c === "" || c === ".")) return "cases";
    return null;
  }
  function unwrapTableNode(node) {
    if (!node) return null;
    const tag = getTag(node);
    if (tag === "mtable") return node;
    if (tag === "mrow" || tag === "mstyle" || tag === "mpadded") {
      const kids = getChildren(node);
      if (kids.length === 1) return unwrapTableNode(kids[0]);
    }
    return null;
  }
  function formatTableRows(tableNode, env, inheritedVariant = "") {
    let eqnTag = null;
    const rows = [];
    for (const r of getChildren(tableNode)) {
      const rtag = getTag(r);
      if (rtag === "mlabeledtr") {
        const cells = getChildren(r);
        if (cells.length > 0) {
          const lbl = getText(cells[0]).trim().replace(/^\(|\)$/g, "").trim();
          if (lbl) eqnTag = lbl;
          rows.push(cells.slice(1).map((c) => renderNode(c, inheritedVariant)).join(" & "));
        }
      } else if (rtag === "mtr") {
        rows.push(getChildren(r).map((c) => renderNode(c, inheritedVariant)).join(" & "));
      }
    }
    if (!rows.length) return "";
    const body = rows.join(" \\\\ ");
    if (env) return `\\begin{${env}}${body}\\end{${env}}`;
    const base = rows.length > 1 ? `\\begin{aligned}${body}\\end{aligned}` : body;
    return eqnTag ? `${base} \\tag{${eqnTag}}` : base;
  }
  function findSemanticsTex(node) {
    let fallback = "";
    for (const k of getChildren(node)) {
      if (getTag(k) !== "annotation") continue;
      const enc = getAttr(k, "encoding").toLowerCase().trim();
      const raw = getText(k).trim();
      if (!raw) continue;
      if (enc === "application/x-tex" || enc === "application/x-latex" || enc === "text/x-latex") {
        return cleanExtractedTex(stripTexDelimiters(raw).tex);
      }
      if (!fallback && enc.includes("tex")) fallback = cleanExtractedTex(stripTexDelimiters(raw).tex);
    }
    return fallback;
  }
  function renderMultiscripts(kids, inheritedVariant) {
    if (!kids.length) return "";
    const base = renderNode(kids[0], inheritedVariant);
    if (kids.length === 1) return base;
    const postSubs = [];
    const postSups = [];
    const preSubs = [];
    const preSups = [];
    let inPre = false;
    let slot = 0;
    for (let i = 1; i < kids.length; i++) {
      const k = kids[i];
      const kt = getTag(k);
      if (kt === "mprescripts") {
        inPre = true;
        slot = 0;
        continue;
      }
      if (kt !== "none") {
        const val = renderNode(k, inheritedVariant);
        if (val) (inPre ? slot === 0 ? preSubs : preSups : slot === 0 ? postSubs : postSups).push(val);
      }
      slot = slot === 0 ? 1 : 0;
    }
    const pre = preSubs.length || preSups.length ? `{}${preSubs.length ? `_{${preSubs.join(" ")}}` : ""}${preSups.length ? `^{${preSups.join(" ")}}` : ""}` : "";
    return `${pre}${base}${postSubs.length ? `_{${postSubs.join(" ")}}` : ""}${postSups.length ? `^{${postSups.join(" ")}}` : ""}`;
  }
  function renderNode(node, inheritedVariant = "") {
    if (!node) return "";
    if (node.nodeType === 3) return convertMathText(getText(node).trim()).tex;
    if (node.nodeType !== 1) return "";
    const tag = getTag(node);
    const kids = getChildren(node);
    const mv = (getAttr(node, "mathvariant") || inheritedVariant || "").toLowerCase().trim();
    const joinKids = (variant = inheritedVariant) => joinLatexTokens(getChildNodes(node).map((c) => renderNode(c, variant)));
    if (tag === "annotation" || tag === "annotation-xml" || tag === "none" || tag === "mprescripts" || tag === "mphantom") return "";
    if (tag === "mspace") return " ";
    if (tag === "mtext") {
      const t3 = getText(node).replace(/\u00A0/g, " ");
      return t3.trim() ? `\\text{${t3}}` : "";
    }
    if (tag === "semantics") {
      const tex = findSemanticsTex(node);
      if (tex) return tex;
      const first = kids.find((k) => {
        const kt = getTag(k);
        return kt !== "annotation" && kt !== "annotation-xml";
      });
      return first ? renderNode(first, inheritedVariant) : "";
    }
    if (tag === "mstyle") return joinKids(mv || inheritedVariant);
    if (tag === "mi" || tag === "mn" || tag === "mo") {
      const t3 = getText(node).trim();
      if (!t3) return "";
      const { tex, styled } = convertMathText(t3);
      return styled ? tex : applyMathVariant(tex, mv);
    }
    if (tag === "mrow") {
      const parts = [];
      for (let i = 0; i < kids.length; i++) {
        const cur = kids[i];
        const tbl = i + 1 < kids.length ? unwrapTableNode(kids[i + 1]) : null;
        if (tbl && getTag(cur) === "mo") {
          const openCh = getText(cur).trim();
          const after = i + 2 < kids.length ? kids[i + 2] : null;
          if (after && getTag(after) === "mo") {
            const env = getMatrixEnv(openCh, getText(after).trim());
            if (env) {
              parts.push(formatTableRows(tbl, env, inheritedVariant));
              i += 2;
              continue;
            }
          }
          if (openCh === "{") {
            parts.push(formatTableRows(tbl, "cases", inheritedVariant));
            i += 1;
            continue;
          }
        }
        parts.push(renderNode(cur, inheritedVariant));
      }
      return joinLatexTokens(parts);
    }
    if (tag === "mtable") return formatTableRows(node, null, inheritedVariant);
    if (tag === "mfenced") {
      const openCh = getAttrNullable(node, "open") ?? "(";
      const closeCh = getAttrNullable(node, "close") ?? ")";
      const tbl = kids.length === 1 ? unwrapTableNode(kids[0]) : null;
      if (tbl) return formatTableRows(tbl, getMatrixEnv(openCh, closeCh) || "pmatrix", inheritedVariant);
      const sepRaw = getAttrNullable(node, "separators");
      const seps = sepRaw === null ? "," : sepRaw.replace(/\s+/g, "");
      const items = kids.map((k) => renderNode(k, inheritedVariant));
      let inner = items[0] || "";
      for (let i = 1; i < items.length; i++) inner += `${seps.length ? seps[Math.min(i - 1, seps.length - 1)] : ""}${items[i]}`;
      return `${openCh}${inner}${closeCh}`;
    }
    if (tag === "mfrac") {
      if (!kids.length) return "";
      const num = renderNode(kids[0], inheritedVariant);
      const den = kids.length >= 2 ? renderNode(kids[1], inheritedVariant) : "";
      const lt = getAttr(node, "linethickness").trim().toLowerCase();
      return lt === "0" || lt === "0px" || lt === "0em" || lt === "0pt" ? `\\binom{${num}}{${den}}` : `\\frac{${num}}{${den}}`;
    }
    if (tag === "msqrt") {
      const inner = joinKids();
      return inner ? `\\sqrt{${inner}}` : "";
    }
    if (tag === "mroot") {
      if (!kids.length) return "";
      const base = renderNode(kids[0], inheritedVariant);
      const deg = kids.length >= 2 ? renderNode(kids[1], inheritedVariant) : "";
      return !base && !deg ? "" : deg ? `\\sqrt[${deg}]{${base}}` : `\\sqrt{${base}}`;
    }
    if (tag === "msub" || tag === "msup") {
      if (!kids.length) return "";
      const base = renderNode(kids[0], inheritedVariant);
      const arg = kids.length >= 2 ? renderNode(kids[1], inheritedVariant) : "";
      return arg ? `${base}${tag === "msub" ? "_" : "^"}{${arg}}` : base;
    }
    if (tag === "msubsup") {
      if (!kids.length) return "";
      const base = renderNode(kids[0], inheritedVariant);
      const sub = kids.length >= 2 ? renderNode(kids[1], inheritedVariant) : "";
      const sup = kids.length >= 3 ? renderNode(kids[2], inheritedVariant) : "";
      return `${base}${sub ? `_{${sub}}` : ""}${sup ? `^{${sup}}` : ""}`;
    }
    if (tag === "mmultiscripts") return renderMultiscripts(kids, inheritedVariant);
    if (tag === "menclose") {
      let out = joinKids();
      if (!out) return "";
      const ns = (getAttr(node, "notation") || "").toLowerCase().trim().split(/\s+/).filter(Boolean);
      if (ns.some((n) => STRIKE_NOTATIONS.has(n))) out = `\\cancel{${out}}`;
      if (ns.includes("top")) out = `\\overline{${out}}`;
      if (ns.includes("bottom")) out = `\\underline{${out}}`;
      if (ns.some((n) => BOX_NOTATIONS.has(n))) out = `\\boxed{${out}}`;
      return out;
    }
    if (tag === "munder" || tag === "mover") {
      if (!kids.length) return "";
      const base = renderNode(kids[0], inheritedVariant);
      if (kids.length < 2) return base;
      const accMap = tag === "mover" ? OVER_ACCENT_MAP : UNDER_ACCENT_MAP;
      const cmd = accMap[getText(kids[1]).trim()];
      if (cmd) return `\\${cmd}{${base}}`;
      const arg = renderNode(kids[1], inheritedVariant);
      return arg ? `${base}${tag === "munder" ? "_" : "^"}{${arg}}` : base;
    }
    if (tag === "munderover") {
      if (!kids.length) return "";
      const base = renderNode(kids[0], inheritedVariant);
      const underCmd = kids.length >= 2 ? UNDER_ACCENT_MAP[getText(kids[1]).trim()] : "";
      const overCmd = kids.length >= 3 ? OVER_ACCENT_MAP[getText(kids[2]).trim()] : "";
      if (LIMIT_OPS.has(base) || !underCmd && !overCmd) {
        const sub = kids.length >= 2 ? renderNode(kids[1], inheritedVariant) : "";
        const sup = kids.length >= 3 ? renderNode(kids[2], inheritedVariant) : "";
        return `${base}${sub ? `_{${sub}}` : ""}${sup ? `^{${sup}}` : ""}`;
      }
      let out = underCmd ? `\\${underCmd}{${base}}` : kids.length >= 2 ? `${base}_{${renderNode(kids[1], inheritedVariant)}}` : base;
      if (overCmd) out = `\\${overCmd}{${out}}`;
      else if (kids.length >= 3) {
        const sup = renderNode(kids[2], inheritedVariant);
        if (sup) out += `^{${sup}}`;
      }
      return out;
    }
    return joinKids();
  }
  function mathmlToLatex(node) {
    return renderNode(node, "");
  }
  var TEX_STYLE_PREFIX_RE = /^\{\\(?:display|text|script|scriptscript)style\s+([\s\S]*)\}$/;
  function unwrapBalancedTexStyle(s) {
    const m = s.match(TEX_STYLE_PREFIX_RE);
    if (!m) return { tex: s, matched: false };
    let depth = 0;
    for (let i = 0; i < s.length; i++) {
      if (s[i] === "{") depth++;
      else if (s[i] === "}") depth--;
      if (depth === 0 && i < s.length - 1) return { tex: s, matched: false };
    }
    return { tex: m[1].trim(), matched: true };
  }
  function parseAltTex(rawAlt) {
    const s = String(rawAlt ?? "").trim();
    if (!s) return null;
    if (TEX_STYLE_PREFIX_RE.test(s) && !unwrapBalancedTexStyle(s).matched) {
      const tex2 = cleanExtractedTex(s);
      return tex2 ? { tex: tex2, explicitBlock: null } : null;
    }
    const parsed = stripTexDelimiters(unwrapBalancedTexStyle(s).tex);
    const tex = cleanExtractedTex(unwrapBalancedTexStyle(parsed.tex).tex);
    return tex ? { tex, explicitBlock: parsed.explicitBlock } : null;
  }
  function extractMathJaxOrAltTex(el, isBlock = false) {
    if (!el || el.nodeType !== 1) return null;
    const tag = getTag(el);
    const selfBlock = Boolean(
      isBlock || tag === "mjx-container" && typeof el.hasAttribute === "function" && el.hasAttribute("display") && getAttr(el, "display") !== "false"
    );
    const isMathScript = (n) => n && n.nodeType === 1 && getTag(n) === "script" && getAttr(n, "type").toLowerCase().startsWith("math/tex");
    const scriptEl = isMathScript(el) ? el : queryFirst(el, 'script[type^="math/tex"]') || (isMathScript(el.nextElementSibling) ? el.nextElementSibling : null);
    if (scriptEl && getText(scriptEl).trim()) {
      const parsed = stripTexDelimiters(getText(scriptEl));
      const tex = cleanExtractedTex(parsed.tex);
      if (tex) return { tex, block: selfBlock || getAttr(scriptEl, "type").toLowerCase().includes("mode=display") || parsed.explicitBlock === true };
      if (isMathScript(el)) return null;
    }
    const assistiveEl = tag === "mjx-assistive-mml" ? el : queryFirst(el, "mjx-assistive-mml");
    if (assistiveEl) {
      const mathEl = getTag(assistiveEl) === "math" ? assistiveEl : queryFirst(assistiveEl, "math");
      if (mathEl) {
        const tex = cleanExtractedTex(mathmlToLatex(mathEl));
        if (tex) return { tex, block: selfBlock };
      }
    }
    const imgEl = tag === "img" ? el : queryFirst(el, "img[alt]");
    if (imgEl) {
      const parsed = parseAltTex(getAttr(imgEl, "alt"));
      if (parsed) {
        const cls = String(imgEl.className || getAttr(imgEl, "class") || "");
        const block = parsed.explicitBlock !== null ? parsed.explicitBlock : selfBlock || /\bmwe-math-fallback-image-display\b/i.test(cls);
        return { tex: parsed.tex, block };
      }
    }
    return null;
  }

  // src/content/formula/katex-extractor.js
  var KATEX_UNICODE_TO_TEX = {
    "∑": "\\sum",
    "∫": "\\int",
    "∬": "\\iint",
    "∭": "\\iiint",
    "∮": "\\oint",
    "∏": "\\prod",
    "∞": "\\infty",
    "≤": "\\le",
    "≥": "\\ge",
    "≠": "\\neq",
    "≈": "\\approx",
    "≡": "\\equiv",
    "∝": "\\propto",
    "∼": "\\sim",
    "≃": "\\simeq",
    "≅": "\\cong",
    "≪": "\\ll",
    "≫": "\\gg",
    "≺": "\\prec",
    "≻": "\\succ",
    "⪯": "\\preceq",
    "⪰": "\\succeq",
    "⊢": "\\vdash",
    "⊣": "\\dashv",
    "⊨": "\\models",
    "≍": "\\asymp",
    "⋈": "\\bowtie",
    "∈": "\\in",
    "∉": "\\notin",
    "⊂": "\\subset",
    "⊆": "\\subseteq",
    "⊃": "\\supset",
    "⊇": "\\supseteq",
    "∪": "\\cup",
    "∩": "\\cap",
    "∖": "\\setminus",
    "∅": "\\emptyset",
    "∀": "\\forall",
    "∃": "\\exists",
    "¬": "\\neg",
    "∧": "\\land",
    "∨": "\\lor",
    "→": "\\to",
    "←": "\\leftarrow",
    "⇒": "\\Rightarrow",
    "⇐": "\\Leftarrow",
    "↔": "\\leftrightarrow",
    "⇔": "\\Leftrightarrow",
    "↦": "\\mapsto",
    "×": "\\times",
    "·": "\\cdot",
    "±": "\\pm",
    "∓": "\\mp",
    "÷": "\\div",
    "∂": "\\partial",
    "∇": "\\nabla",
    "ℓ": "\\ell",
    "ℏ": "\\hbar",
    "⋆": "\\star",
    "∗": "*",
    "∘": "\\circ",
    "⊗": "\\otimes",
    "⊕": "\\oplus",
    "⊙": "\\odot",
    "‖": "\\|",
    "∥": "\\|",
    "∣": "\\mid",
    "◁": "\\triangleleft",
    "▷": "\\triangleright",
    "∠": "\\angle",
    "−": "-",
    "–": "-",
    "⟨": "\\langle",
    "⟩": "\\rangle",
    "⌈": "\\lceil",
    "⌉": "\\rceil",
    "⌊": "\\lfloor",
    "⌋": "\\rfloor",
    "′": "'",
    "…": "\\ldots",
    "⋯": "\\cdots",
    "⋮": "\\vdots",
    "⋱": "\\ddots",
    "ℜ": "\\Re",
    "ℑ": "\\Im",
    "℘": "\\wp",
    "ℵ": "\\aleph",
    "α": "\\alpha",
    "β": "\\beta",
    "γ": "\\gamma",
    "δ": "\\delta",
    "ε": "\\varepsilon",
    "ϵ": "\\epsilon",
    "ζ": "\\zeta",
    "η": "\\eta",
    "θ": "\\theta",
    "ϑ": "\\vartheta",
    "ι": "\\iota",
    "κ": "\\kappa",
    "λ": "\\lambda",
    "μ": "\\mu",
    "ν": "\\nu",
    "ξ": "\\xi",
    "π": "\\pi",
    "ρ": "\\rho",
    "σ": "\\sigma",
    "τ": "\\tau",
    "υ": "\\upsilon",
    "φ": "\\varphi",
    "ϕ": "\\phi",
    "χ": "\\chi",
    "ψ": "\\psi",
    "ω": "\\omega",
    "Γ": "\\Gamma",
    "Δ": "\\Delta",
    "Θ": "\\Theta",
    "Λ": "\\Lambda",
    "Ξ": "\\Xi",
    "Π": "\\Pi",
    "Σ": "\\Sigma",
    "Φ": "\\Phi",
    "Ψ": "\\Psi",
    "Ω": "\\Omega",
    "ℝ": "\\mathbb{R}",
    "ℕ": "\\mathbb{N}",
    "ℤ": "\\mathbb{Z}",
    "ℂ": "\\mathbb{C}",
    "ℚ": "\\mathbb{Q}",
    "𝔼": "\\mathbb{E}",
    "ℙ": "\\mathbb{P}",
    "𝕀": "\\mathbb{I}",
    "𝔽": "\\mathbb{F}",
    "ℬ": "\\mathcal{B}",
    "ℰ": "\\mathcal{E}",
    "ℱ": "\\mathcal{F}",
    "ℋ": "\\mathcal{H}",
    "ℐ": "\\mathcal{I}",
    "ℒ": "\\mathcal{L}",
    "ℳ": "\\mathcal{M}",
    "ℛ": "\\mathcal{R}"
  };
  var GREEK_LOWER = ["alpha", "beta", "gamma", "delta", "epsilon", "zeta", "eta", "theta", "iota", "kappa", "lambda", "mu", "nu", "xi", "omicron", "pi", "rho", "varsigma", "sigma", "tau", "upsilon", "phi", "chi", "psi", "omega"];
  var GREEK_UPPER = ["Alpha", "Beta", "Gamma", "Delta", "Epsilon", "Zeta", "Eta", "Theta", "Iota", "Kappa", "Lambda", "Mu", "Nu", "Xi", "Omicron", "Pi", "Rho", "Theta", "Sigma", "Tau", "Upsilon", "Phi", "Chi", "Psi", "Omega"];
  var STANDARD_MATH_OPS = /* @__PURE__ */ new Set(["log", "ln", "lg", "exp", "sin", "cos", "tan", "cot", "sec", "csc", "arcsin", "arccos", "arctan", "sinh", "cosh", "tanh", "max", "min", "arg", "lim", "limsup", "liminf", "sup", "inf", "det", "dim", "ker", "deg", "gcd", "Pr"]);
  var STRUCTURAL_CONTAINERS = ["mfrac", "msupsub", "mtable", "sqrt", "accent", "op-limits", "root", "overline", "underline", "overbrace", "underbrace"];
  var SKIP_CLASSES = ["strut", "pstrut", "vlist-s", "frac-line", "overline-line", "underline-line", "sqrt-line", "nulldelimiter", "hide-tail", "arraycolsep", "cancel-lap", "brace-left", "brace-center", "brace-right"];
  var ROW_DECORATION_SELECTOR = ":scope > .frac-line, :scope > .svg-align, :scope > .overline-line, :scope > .underline-line, :scope > .sqrt-line, :scope > .brace-left, :scope > .brace-center, :scope > .brace-right";
  var MATH_CHILD_SELECTOR = ".mord, .mrel, .mbin, .mop, .mopen, .mclose, .mpunct, .minner, .vlist-t";
  var DISPLAY_PARENT_TAGS = /* @__PURE__ */ new Set(["P", "DIV", "SECTION", "ARTICLE", "BLOCKQUOTE", "MAIN", "ASIDE", "FIGCAPTION"]);
  var ACCENT_MAP = /* @__PURE__ */ new Map([
    ["^", "hat"],
    ["ˆ", "hat"],
    ["̂", "hat"],
    ["¯", "bar"],
    ["‾", "bar"],
    ["̄", "bar"],
    ["~", "tilde"],
    ["˜", "tilde"],
    ["̃", "tilde"],
    ["→", "vec"],
    ["⃗", "vec"],
    ["˙", "dot"],
    ["̇", "dot"],
    ["¨", "ddot"],
    ["̈", "ddot"],
    ["ˇ", "check"],
    ["̌", "check"],
    ["˘", "breve"],
    ["̆", "breve"],
    ["´", "acute"],
    ["́", "acute"],
    ["`", "grave"],
    ["̀", "grave"]
  ]);
  var NEGATED_REL_MAP = [
    ["∈", "\\notin"],
    ["⊆", "\\nsubseteq"],
    ["⊂", "\\not\\subset"],
    ["≡", "\\not\\equiv"],
    ["≈", "\\not\\approx"],
    ["≤", "\\nleq"],
    ["≥", "\\ngeq"],
    ["∣", "\\nmid"],
    ["|", "\\nmid"],
    ["=", "\\neq"]
  ];
  var VISUAL_FONT_CLASSES = [
    [["mathcal"], "mathcal"],
    [["mathbb"], "mathbb"],
    [["mathbf", "textbf"], "mathbf"],
    [["boldsymbol"], "boldsymbol"],
    [["mathit", "textit"], "mathit"],
    [["mathfrak"], "mathfrak"],
    [["mathsf"], "mathsf"],
    [["mathtt"], "mathtt"]
  ];
  function convertUnicodeMathTextSafe(text) {
    if (!text) return "";
    if (KATEX_UNICODE_TO_TEX[text]) return KATEX_UNICODE_TO_TEX[text];
    let out = "";
    for (const ch of text) {
      if (KATEX_UNICODE_TO_TEX[ch]) {
        out = joinLatexTokens([out, KATEX_UNICODE_TO_TEX[ch]]);
        continue;
      }
      const cp = ch.codePointAt(0);
      let piece = ch;
      if (cp >= 119808 && cp <= 119833) piece = `\\mathbf{${String.fromCodePoint(65 + cp - 119808)}}`;
      else if (cp >= 119834 && cp <= 119859) piece = `\\mathbf{${String.fromCodePoint(97 + cp - 119834)}}`;
      else if (cp >= 120782 && cp <= 120791) piece = `\\mathbf{${String.fromCodePoint(48 + cp - 120782)}}`;
      else if (cp >= 119860 && cp <= 119885) piece = String.fromCodePoint(65 + cp - 119860);
      else if (cp === 8462) piece = "h";
      else if (cp >= 119886 && cp <= 119911) piece = String.fromCodePoint(97 + cp - 119886);
      else if (cp >= 119964 && cp <= 119989) piece = `\\mathcal{${String.fromCodePoint(65 + cp - 119964)}}`;
      else if (cp >= 120120 && cp <= 120144) piece = `\\mathbb{${String.fromCodePoint(65 + cp - 120120)}}`;
      else if (cp >= 120488 && cp <= 120512) piece = `\\boldsymbol{\\${GREEK_UPPER[cp - 120488]}}`;
      else if (cp >= 120514 && cp <= 120538) piece = `\\boldsymbol{\\${GREEK_LOWER[cp - 120514]}}`;
      else if (cp >= 120546 && cp <= 120570) piece = `\\${GREEK_UPPER[cp - 120546]}`;
      else if (cp >= 120572 && cp <= 120596) piece = `\\${GREEK_LOWER[cp - 120572]}`;
      out = joinLatexTokens([out, piece]);
    }
    return out;
  }
  function hasAnyClass(el, classNames) {
    const cls = el?.classList;
    return Boolean(cls && classNames.some((n) => cls.contains(n)));
  }
  function findOwnDescendant(container, predicate, stopClasses = STRUCTURAL_CONTAINERS) {
    if (!container?.children) return null;
    const stack = [...container.children].reverse();
    while (stack.length > 0) {
      const cur = stack.pop();
      if (!cur || cur.nodeType !== 1) continue;
      if (predicate(cur)) return cur;
      if (stopClasses && hasAnyClass(cur, stopClasses)) continue;
      const kids = cur.children || [];
      for (let i = kids.length - 1; i >= 0; i--) stack.push(kids[i]);
    }
    return null;
  }
  var findOwnVlist = (el) => findOwnDescendant(el, (n) => n.classList?.contains("vlist"));
  var findOwnVlistT = (el) => findOwnDescendant(el, (n) => n.classList?.contains("vlist-t"));
  var parseTopEm = (el) => {
    const m = (el?.getAttribute?.("style") || "").match(/top\s*:\s*(-?\d+(?:\.\d+)?)em/i);
    return m ? parseFloat(m[1]) : 0;
  };
  var isWhitespaceText = (node) => !node || node.nodeType === 3 && !/[^\s\u200B\u00A0]/.test(node.textContent || "");
  var nextMeaningfulIndex = (nodes, fromIdx) => {
    let i = fromIdx;
    while (i < nodes.length && (nodes[i].nodeType === 8 || isWhitespaceText(nodes[i]))) i++;
    return i;
  };
  function unwrapSoleMathChild(node) {
    if (!node || node.nodeType !== 1 || !hasAnyClass(node, ["base", "minner", "mord"])) return null;
    const meaningful = Array.from(node.childNodes || []).filter(
      (c) => c.nodeType !== 8 && !isWhitespaceText(c) && !(c.nodeType === 1 && hasAnyClass(c, ["strut", "pstrut", "vlist-s"]))
    );
    return meaningful.length === 1 && meaningful[0].nodeType === 1 ? meaningful[0] : null;
  }
  function unwrapByClass(node, classes) {
    if (!node || node.nodeType !== 1) return null;
    if (hasAnyClass(node, classes)) return node;
    const sole = unwrapSoleMathChild(node);
    return sole && hasAnyClass(sole, classes) ? sole : null;
  }
  function unwrapMtable(node) {
    if (!node || node.nodeType !== 1) return null;
    if (node.classList?.contains("mtable")) return node;
    const direct = node.querySelector?.(":scope > .mtable");
    if (direct) return direct;
    const sole = unwrapSoleMathChild(node);
    return sole ? unwrapMtable(sole) : null;
  }
  function detectMatrixEnv(openEl, closeEl) {
    const openTxt = (openEl?.textContent || "").replace(/[\s\u200B]/g, "");
    const closeTxt = (closeEl?.textContent || "").replace(/[\s\u200B]/g, "");
    const closeIsNull = !closeEl || Boolean(closeEl.classList?.contains("nulldelimiter")) || closeTxt === "" || closeTxt === ".";
    const hasDoubleBar = (s) => /[‖∥]/.test(s) || s === "||";
    if (/[{⎧⎨⎩]/.test(openTxt) && closeIsNull) return "cases";
    if (/[{⎧⎨⎩]/.test(openTxt) && /[}⎫⎬⎭]/.test(closeTxt)) return "Bmatrix";
    if (hasDoubleBar(openTxt) || hasDoubleBar(closeTxt)) return "Vmatrix";
    if (/[|∣]/.test(openTxt) && !hasDoubleBar(openTxt) || /[|∣]/.test(closeTxt) && !hasDoubleBar(closeTxt)) return "vmatrix";
    if (/[(⎛⎜⎝]/.test(openTxt) || /[)⎞⎟⎠]/.test(closeTxt)) return "pmatrix";
    if (/[\[⎡⎢⎣]/.test(openTxt) || /[\]⎤⎥⎦]/.test(closeTxt)) return "bmatrix";
    return "";
  }
  function formatMathOp(name, mathOps) {
    if (!/^[a-zA-Z]+$/.test(name) || name.length <= 1) return name;
    return mathOps?.has?.(name) || STANDARD_MATH_OPS.has(name) ? `\\${name}` : `\\operatorname{${name}}`;
  }
  function formatAccent(accRaw, baseTex) {
    const cmd = ACCENT_MAP.get((accRaw || "").replace(/\s+/g, "")) || "";
    return cmd && baseTex ? `\\${cmd}{${baseTex}}` : baseTex;
  }
  function formatRlapRelation(rawTxt) {
    const compact = (rawTxt || "").replace(/[\s\u200B]+/g, "");
    if (!compact || !compact.includes("̸") && !compact.includes("/")) return "";
    for (const [sym, cmd] of NEGATED_REL_MAP) if (compact.includes(sym)) return cmd;
    return "";
  }
  function hasAncestorWithClass(el, className) {
    let cur = el?.parentElement || (el?.parentNode?.nodeType === 1 ? el.parentNode : null);
    while (cur && cur.nodeType === 1) {
      if (cur.classList?.contains(className)) return true;
      cur = cur.parentElement || (cur.parentNode?.nodeType === 1 ? cur.parentNode : null);
    }
    return false;
  }
  function hasOtherVisibleContent(parent, excludeNode) {
    for (const node of Array.from(parent?.childNodes || [])) {
      if (node === excludeNode || node.nodeType === 8) continue;
      if (node.nodeType === 3 && /[^\s\u200B\u00A0]/.test(node.textContent || "")) return true;
      if (node.nodeType === 1) {
        if (["IMG", "VIDEO", "IFRAME", "INPUT", "HR"].includes(node.tagName.toUpperCase())) return true;
        if (/[^\s\u200B\u00A0]/.test(node.textContent || "")) return true;
      }
    }
    return false;
  }
  function katexHtmlToLatex(rootEl, mathOps = /* @__PURE__ */ new Set()) {
    if (!rootEl || rootEl.nodeType !== 1) return "";
    const katexHtml = rootEl.classList?.contains("katex-html") ? rootEl : rootEl.querySelector?.(".katex-html");
    if (!katexHtml) return "";
    const getVlistRows = (container, { keepEmpty = false } = {}) => {
      const vlist = findOwnVlist(container);
      if (!vlist) return [];
      const rows = [];
      for (const child of Array.from(vlist.children || [])) {
        if (child.tagName !== "SPAN") continue;
        if (hasAnyClass(child, SKIP_CLASSES)) continue;
        const trimmedTxt = (child.textContent || "").replace(/\u200B/g, "").trim();
        const isDecorOnly = Boolean(child.querySelector?.(ROW_DECORATION_SELECTOR)) && !trimmedTxt;
        if (isDecorOnly) continue;
        const tex = joinLatexTokens(Array.from(child.childNodes).map(walk));
        if (tex || keepEmpty) rows.push({ top: parseTopEm(child), tex, el: child });
      }
      rows.sort((a, b) => a.top - b.top);
      return rows;
    };
    const alignTableColumns = (colRows) => {
      const counts = colRows.map((r) => r.length);
      const sameCount = counts.every((c) => c === counts[0]);
      if (sameCount) {
        const rowCount = counts[0];
        const matrixRows = [];
        for (let r = 0; r < rowCount; r++) {
          matrixRows.push(colRows.map((cr) => (cr[r]?.tex || "").trim()).join(" & "));
        }
        return matrixRows;
      }
      const tops = [];
      for (const cr of colRows) {
        for (const row of cr) {
          if (!tops.some((t3) => Math.abs(t3 - row.top) < 0.3)) tops.push(row.top);
        }
      }
      tops.sort((a, b) => a - b);
      return tops.map((t3) => colRows.map((cr) => {
        const hit = cr.find((row) => Math.abs(row.top - t3) < 0.3);
        return (hit?.tex || "").trim();
      }).join(" & "));
    };
    const renderKatexTable = (mtableEl, forceEnv = "") => {
      const cols = Array.from(mtableEl.children || []).filter(
        (c) => c.tagName === "SPAN" && !c.classList?.contains("arraycolsep") && Boolean(findOwnVlist(c))
      );
      if (!cols.length) return "";
      const colRows = cols.map((col) => getVlistRows(col));
      const maxRows = Math.max(...colRows.map((r) => r.length));
      if (maxRows <= 0) return "";
      const matrixRows = alignTableColumns(colRows);
      const env = forceEnv || (matrixRows.length > 1 ? "aligned" : "");
      if (env) return `\\begin{${env}}${matrixRows.join(" \\\\ ")}\\end{${env}}`;
      return matrixRows[0] || "";
    };
    const walkChildren = (el, skipPredicate = null) => {
      const kids = Array.from(el.childNodes || []);
      const parts = [];
      for (let i = 0; i < kids.length; i++) {
        const ch = kids[i];
        if (skipPredicate && skipPredicate(ch)) continue;
        const openEl = ch.nodeType === 1 ? unwrapByClass(ch, ["mopen"]) : null;
        if (openEl) {
          const midIdx = nextMeaningfulIndex(kids, i + 1);
          const tbl = midIdx < kids.length ? unwrapMtable(kids[midIdx]) : null;
          if (tbl) {
            const closeIdx = nextMeaningfulIndex(kids, midIdx + 1);
            const candidateClose = closeIdx < kids.length ? unwrapByClass(kids[closeIdx], ["mclose", "nulldelimiter"]) : null;
            const env = detectMatrixEnv(openEl, candidateClose);
            if (env) {
              const matTex = renderKatexTable(tbl, env);
              if (matTex) {
                parts.push(matTex);
                i = candidateClose ? closeIdx : midIdx;
                continue;
              }
            }
          }
        }
        parts.push(walk(ch));
      }
      return joinLatexTokens(parts);
    };
    const walk = (node) => {
      if (!node) return "";
      if (node.nodeType === 3) {
        const t3 = (node.textContent || "").replace(/\u200B/g, "");
        if (!t3.trim()) return "";
        return convertUnicodeMathTextSafe(t3.trim());
      }
      if (node.nodeType !== 1) return "";
      const tag = node.tagName.toUpperCase();
      if (tag === "SVG" || tag === "STYLE" || tag === "SCRIPT") return "";
      const cls = node.classList;
      if (!cls || hasAnyClass(node, SKIP_CLASSES)) return "";
      if (cls.contains("mfrac")) {
        const rows = getVlistRows(node);
        if (rows.length >= 2) return `\\frac{${rows[0].tex}}{${rows[rows.length - 1].tex}}`;
        return walkChildren(node);
      }
      if (cls.contains("msupsub")) {
        const rows = getVlistRows(node);
        if (rows.length >= 2) return `_{${rows[rows.length - 1].tex}}^{${rows[0].tex}}`;
        if (rows.length === 1) {
          const ownVlistT = findOwnVlistT(node);
          const isSub = Boolean(ownVlistT && ownVlistT.classList?.contains("vlist-t2"));
          return isSub ? `_{${rows[0].tex}}` : `^{${rows[0].tex}}`;
        }
        return "";
      }
      if (cls.contains("mop") && cls.contains("op-limits")) {
        const rows = getVlistRows(node);
        if (rows.length >= 2) {
          let opIdx = rows.findIndex((r) => Boolean(findOwnDescendant(r.el, (el) => el.classList?.contains("op-symbol") || el.classList?.contains("mop"))));
          if (opIdx === -1) opIdx = Math.floor(rows.length / 2);
          const opTex = formatMathOp(rows[opIdx].tex, mathOps);
          const supParts = rows.slice(0, opIdx).map((r) => r.tex).filter(Boolean);
          const subParts = rows.slice(opIdx + 1).map((r) => r.tex).filter(Boolean);
          let res2 = opTex;
          if (subParts.length) res2 += `_{${subParts.join(" ")}}`;
          if (supParts.length) res2 += `^{${supParts.join(" ")}}`;
          return res2;
        }
      }
      if (cls.contains("accent")) {
        const rows = getVlistRows(node);
        if (rows.length >= 2) {
          const accRow = rows.find((r) => Boolean(findOwnDescendant(r.el, (el) => el.classList?.contains("accent-body")))) || rows[0];
          const baseRow = rows.find((r) => r !== accRow) || rows[rows.length - 1];
          const accTxt = (accRow.el.textContent || "").replace(/\u200B/g, "").trim();
          return formatAccent(accTxt, baseRow.tex);
        }
      }
      if (cls.contains("sqrt")) {
        const rootEl2 = node.querySelector?.(":scope > .root");
        const ownVlist = findOwnVlist(node);
        let body = "";
        if (ownVlist) {
          body = getVlistRows(node).map((r) => r.tex).filter(Boolean).join("");
        } else {
          body = walkChildren(node, (ch) => ch === rootEl2 || Boolean(ch.classList?.contains("root")));
        }
        const rootTex = rootEl2 ? walkChildren(rootEl2) : "";
        return rootTex ? `\\sqrt[${rootTex}]{${body}}` : `\\sqrt{${body}}`;
      }
      if (cls.contains("overline") || cls.contains("underline")) {
        const cmd = cls.contains("overline") ? "overline" : "underline";
        const ownVlist = findOwnVlist(node);
        const inner = ownVlist ? getVlistRows(node).map((r) => r.tex).filter(Boolean).join("") : walkChildren(node);
        return inner ? `\\${cmd}{${inner}}` : "";
      }
      if (cls.contains("overbrace") || cls.contains("underbrace")) {
        const isOver = cls.contains("overbrace");
        const cmd = isOver ? "overbrace" : "underbrace";
        const rows = getVlistRows(node);
        if (rows.length >= 2) {
          return isOver ? `\\overbrace{${rows[rows.length - 1].tex}}^{${rows[0].tex}}` : `\\underbrace{${rows[0].tex}}_{${rows[rows.length - 1].tex}}`;
        }
        const inner = rows.length === 1 ? rows[0].tex : walkChildren(node);
        return inner ? `\\${cmd}{${inner}}` : "";
      }
      if (cls.contains("cancel")) {
        const inner = walkChildren(node);
        return inner ? `\\cancel{${inner}}` : "";
      }
      if (cls.contains("boxpad") || cls.contains("fbox")) {
        const hasInnerBox = Boolean(findOwnDescendant(node, (el) => el.classList?.contains("fbox") || el.classList?.contains("boxpad")));
        if (hasInnerBox) return walkChildren(node);
        const inner = walkChildren(node);
        return inner ? `\\boxed{${inner}}` : "";
      }
      if (cls.contains("mtable")) {
        return renderKatexTable(node);
      }
      if (cls.contains("mrel") && node.querySelector?.(".rlap")) {
        const negated = formatRlapRelation(node.textContent);
        if (negated) return negated;
      }
      for (const [classes, cmd] of VISUAL_FONT_CLASSES) {
        if (hasAnyClass(node, classes)) {
          const inner = walkChildren(node);
          return inner ? `\\${cmd}{${inner}}` : "";
        }
      }
      if (cls.contains("mathrm") || cls.contains("text") || cls.contains("textrm")) {
        const hasNestedMath = Boolean(findOwnDescendant(node, (el) => hasAnyClass(el, STRUCTURAL_CONTAINERS), null));
        if (hasNestedMath) {
          const inner = walkChildren(node);
          return inner ? `\\text{${inner}}` : "";
        }
        const txt = (node.textContent || "").replace(/\u200B/g, "").trim();
        return txt ? `\\text{${txt}}` : "";
      }
      if (cls.contains("mspace")) return " ";
      const res = walkChildren(node);
      if (cls.contains("mop")) return formatMathOp(res, mathOps);
      return res;
    };
    return cleanExtractedTex(walk(katexHtml));
  }
  function wrapOrphanKatexBases(root) {
    if (!root || !root.querySelectorAll) return;
    const bases = Array.from(root.querySelectorAll("span.base"));
    const done = /* @__PURE__ */ new Set();
    for (const b of bases) {
      if (done.has(b) || !b.parentNode) continue;
      if (hasAncestorWithClass(b, "katex-html")) continue;
      if (!b.querySelector?.(MATH_CHILD_SELECTOR)) continue;
      const run = [b];
      let cursor = b.nextSibling;
      while (cursor) {
        if (cursor.nodeType === 8 || isWhitespaceText(cursor)) {
          cursor = cursor.nextSibling;
          continue;
        }
        if (cursor.nodeType === 1 && cursor.tagName === "SPAN" && cursor.classList?.contains("base") && cursor.querySelector?.(MATH_CHILD_SELECTOR)) {
          run.push(cursor);
          cursor = cursor.nextSibling;
          continue;
        }
        break;
      }
      const doc = b.ownerDocument;
      if (!doc?.createElement) continue;
      const outer = doc.createElement("span");
      outer.className = "katex";
      const inner = doc.createElement("span");
      inner.className = "katex-html";
      outer.appendChild(inner);
      b.parentNode.insertBefore(outer, b);
      for (const r of run) {
        inner.appendChild(r);
        done.add(r);
      }
      const par = outer.parentElement;
      if (par && DISPLAY_PARENT_TAGS.has(par.tagName) && /[^\s\u200B\u00A0]/.test(outer.textContent || "") && !hasOtherVisibleContent(par, outer)) {
        outer.className = "katex katex-display";
      }
    }
  }

  // src/content/clipping.js
  function createClippingModule(deps) {
    const {
      state: st,
      applyPageNotesVisibility,
      applyStyle,
      clearSelectedFormulaBox,
      completeOnboardingShortcutTry,
      createNote,
      dataURLToBlob: dataURLToBlob2,
      defaultNoteTitle,
      ensureHostAttached,
      ensureTourDemoNoteData,
      findFormulaElement,
      getDeepWebpageSelection,
      getShadowSelection: getShadowSelection2,
      isWebNoteFormulaOrFallbackImg,
      positionNote,
      renderNote,
      resolveHoveredTargetsAtPoint,
      saveNote,
      showToast: showToast2,
      updateBadge,
      updateSidebarList
    } = deps;
    function compressImageBlob(blob, maxWidth = 1200, quality = 0.85) {
      return new Promise((resolve, reject) => {
        if (blob.type === "image/gif") {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
          return;
        }
        const url = URL.createObjectURL(blob);
        const img = new Image();
        img.onload = () => {
          let canvas = null;
          try {
            let w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
            if (w > maxWidth) {
              h = Math.round(h * (maxWidth / w));
              w = maxWidth;
            }
            canvas = document.createElement("canvas");
            canvas.width = Math.max(1, w);
            canvas.height = Math.max(1, h);
            canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
            const outType = blob.type === "image/png" && blob.size < 25e4 ? "image/png" : "image/jpeg";
            const dataUrl = canvas.toDataURL(outType, quality);
            resolve(dataUrl);
          } catch (err) {
            reject(err);
          } finally {
            if (canvas) {
              canvas.width = 0;
              canvas.height = 0;
            }
            URL.revokeObjectURL(url);
          }
        };
        img.onerror = () => {
          URL.revokeObjectURL(url);
          reject(new Error("Image decode error"));
        };
        img.src = url;
      });
    }
    function extractImgUrl(im) {
      if (!im) return "";
      return im.currentSrc || im.getAttribute("src") || im.getAttribute("data-src") || im.getAttribute("data-original") || im.src || "";
    }
    function canvasCaptureLoadedImage(imgEl, maxWidth = 1e3, quality = 0.85) {
      let canvas = null;
      try {
        if (!imgEl || !imgEl.complete || !(imgEl.naturalWidth > 0)) return null;
        let w = imgEl.naturalWidth;
        let h = imgEl.naturalHeight;
        if (w > maxWidth) {
          h = Math.round(h * (maxWidth / w));
          w = maxWidth;
        }
        canvas = document.createElement("canvas");
        canvas.width = Math.max(1, w);
        canvas.height = Math.max(1, h);
        canvas.getContext("2d").drawImage(imgEl, 0, 0, canvas.width, canvas.height);
        return canvas.toDataURL("image/jpeg", quality);
      } catch (_) {
        return null;
      } finally {
        if (canvas) {
          canvas.width = 0;
          canvas.height = 0;
        }
      }
    }
    async function fetchImageAsCompressedDataUrl(url, imgEl = null) {
      if (!url) return null;
      if (url.startsWith("wn-asset://")) return url;
      if (url.startsWith("data:image/")) return await storeImageDataUrl(url);
      if (url.startsWith("blob:")) {
        try {
          const blob = await (await fetch(url)).blob();
          const compressed = await compressImageBlob(blob, 1e3, 0.85);
          return await storeImageDataUrl(compressed);
        } catch (_) {
          const localData = canvasCaptureLoadedImage(imgEl);
          return localData ? await storeImageDataUrl(localData) : url;
        }
      }
      return new Promise((resolve) => {
        chrome.runtime.sendMessage({ action: "FETCH_IMAGE_DATA", url }, async (res) => {
          if (chrome.runtime.lastError || !res || !res.dataUrl) {
            const localData = canvasCaptureLoadedImage(imgEl);
            resolve(localData ? await storeImageDataUrl(localData) : url);
            return;
          }
          try {
            const blob = dataURLToBlob2(res.dataUrl);
            const compressed = await compressImageBlob(blob, 1e3, 0.85);
            resolve(await storeImageDataUrl(compressed));
          } catch (_) {
            resolve(await storeImageDataUrl(res.dataUrl));
          }
        });
      });
    }
    const NON_FORMULA_TAGS = /* @__PURE__ */ new Set([
      "BODY",
      "HTML",
      "MAIN",
      "ARTICLE",
      "SECTION",
      "P",
      "UL",
      "OL",
      "LI",
      "TABLE",
      "THEAD",
      "TBODY",
      "TFOOT",
      "TR",
      "TD",
      "TH",
      "BLOCKQUOTE",
      "H1",
      "H2",
      "H3",
      "H4",
      "H5",
      "H6",
      "STRONG",
      "B",
      "EM",
      "I",
      "DEL",
      "S",
      "MARK",
      "A",
      "PRE",
      "CODE"
    ]);
    function isMathContainerEl(el) {
      if (!el || el.nodeType !== 1) return false;
      const tag = el.tagName.toUpperCase();
      if (NON_FORMULA_TAGS.has(tag)) return false;
      if (tag === "MATH" || tag === "MJX-CONTAINER") return true;
      const cls = typeof el.className === "string" ? el.className : el.getAttribute?.("class") || "";
      if (/\b(?:katex|katex-display|MathJax|MathJax_Display|mwe-math-element|math-inline|math-display|math-block|block-math|display-math|ztext-math)\b/i.test(cls)) {
        return true;
      }
      if (cls.includes("katex-html") && !el.parentElement?.querySelector?.(".katex-mathml, math, annotation")) {
        return true;
      }
      if ((tag === "SPAN" || tag === "DIV") && !el.querySelector?.("p, ul, ol, li, table, h1, h2, h3, h4, h5, h6, strong, b, em, i, a, blockquote, pre, code, br") && el.querySelector?.(".katex, .katex-html, .katex-display, math, mjx-container, .MathJax, .MathJax_Display, .mwe-math-element")) {
        const probe = el.cloneNode(true);
        probe.querySelectorAll(".katex, .katex-html, .katex-display, math, mjx-container, .MathJax, .MathJax_Display, .mwe-math-element").forEach((n) => n.remove());
        if (!probe.textContent.replace(/\u200B|\u00A0/g, "").trim()) {
          return true;
        }
      }
      return false;
    }
    function findEmbeddedLatexAttr(el, hasMathContext) {
      if (!el || el.nodeType !== 1 || !el.attributes) return null;
      const attrs = Array.from(el.attributes);
      const isMathAttrName = (n) => n.startsWith("data-") || n === "copy-text" || /^(?:tex|latex|formula|katex|math-source|source-tex)$/.test(n);
      for (const attr of attrs) {
        const name = attr.name.toLowerCase();
        if (!isMathAttrName(name) || !attr.value) continue;
        const parsed = stripTexDelimiters(attr.value);
        if (parsed.hadDelimiters && isPlausibleEmbeddedTex(attr.value, hasMathContext)) {
          return parsed;
        }
      }
      const technicalAttrRe = /(?:^data-(?:id|index|key|hash|uid|testid|track|spm|log|stat|type|role|state|status|mode|theme|lang|size|width|height|style|class|dir|pos|offset|line|col|node|token|block|inline)$|[-_](?:id|uid|key|index|hash|testid|type|role|state|status|mode|style|class)$)/i;
      const mathSemanticNameRe = /^data-(?:[a-z0-9-]*-)?(?:tex|latex|math|formula)(?:-[a-z0-9-]*)?$/i;
      if (!hasMathContext) {
        for (const attr of attrs) {
          const name = attr.name.toLowerCase();
          if (!mathSemanticNameRe.test(name) || technicalAttrRe.test(name) || !attr.value) continue;
          if (isPlausibleEmbeddedTex(attr.value, true)) {
            return stripTexDelimiters(attr.value);
          }
        }
        return null;
      }
      let best = null;
      let bestScore = 0;
      for (const attr of attrs) {
        const name = attr.name.toLowerCase();
        if (!isMathAttrName(name) || !attr.value || technicalAttrRe.test(name)) continue;
        if (!isPlausibleEmbeddedTex(attr.value, true)) continue;
        const parsed = stripTexDelimiters(attr.value);
        let score = 1;
        if (/[\\^_{}]/.test(parsed.tex)) score += 4;
        if (/[=+\-*/<>|∈∑∫∏√α-ωΑ-Ω⋆]/.test(parsed.tex)) score += 2;
        if (/(?:tex|math|formula|eqn|eq|src|source|raw|copy|text|val|content)/i.test(name)) score += 3;
        if (score > bestScore) {
          bestScore = score;
          best = parsed;
        }
      }
      return best;
    }
    function isFormulaBlockElement(el) {
      if (!el || el.nodeType !== 1) return false;
      const cls = typeof el.className === "string" ? el.className : el.getAttribute?.("class") || "";
      const disp = (el.getAttribute("display") || "").toLowerCase();
      if (/\b(?:katex-display|MathJax_Display|math-display|math-block|block-math|display-math|formula-block)\b/i.test(cls)) return true;
      if (disp === "true" || disp === "block") return true;
      if (el.tagName.toUpperCase() === "MJX-CONTAINER" && el.hasAttribute("display") && disp !== "false" && disp !== "inline") return true;
      if (el.querySelector?.('.katex-display, .MathJax_Display, mjx-container[display]:not([display="false"]), math[display="block"], .math-display, .math-block, .mwe-math-fallback-image-display')) return true;
      if (/\b(?:math-inline|inline-math|katex-inline)\b/i.test(cls)) return false;
      if (el.tagName.toUpperCase() === "DIV" && isMathContainerEl(el)) return true;
      return false;
    }
    const katexHtmlToLatex2 = (rootEl, mathOps = deps.MATH_OPS) => katexHtmlToLatex(rootEl, mathOps);
    function extractFormulaTexFromElement2(el) {
      if (!el || el.nodeType !== 1) return null;
      const tag = el.tagName.toUpperCase();
      if (NON_FORMULA_TAGS.has(tag)) return null;
      if (tag === "SCRIPT" && (el.getAttribute("type") || "").startsWith("math/tex")) {
        return extractMathJaxOrAltTex(el, false);
      }
      const hasMathContext = isMathContainerEl(el);
      const isBlock = isFormulaBlockElement(el);
      if (hasMathContext) {
        const ann = el.querySelector('annotation[encoding="application/x-tex"], annotation');
        if (ann && ann.textContent.trim()) {
          const parsed = stripTexDelimiters(ann.textContent);
          const cleaned = cleanExtractedTex(parsed.tex);
          if (cleaned) return { tex: cleaned, block: parsed.explicitBlock !== null ? parsed.explicitBlock : isBlock };
        }
      }
      const ownAttrTex = findEmbeddedLatexAttr(el, hasMathContext);
      if (ownAttrTex) {
        const cleaned = cleanExtractedTex(ownAttrTex.tex);
        if (cleaned) {
          return { tex: cleaned, block: ownAttrTex.explicitBlock !== null ? ownAttrTex.explicitBlock : isBlock };
        }
      }
      if (hasMathContext) {
        const subCandidates = el.querySelectorAll("span, div, mjx-container, math");
        for (const sub of Array.from(subCandidates)) {
          if (sub.querySelector?.("p, ul, ol, li, table, h1, h2, h3, h4, h5, h6")) continue;
          const subAttrTex = findEmbeddedLatexAttr(sub, isMathContainerEl(sub) || hasMathContext);
          if (subAttrTex) {
            const cleaned = cleanExtractedTex(subAttrTex.tex);
            if (cleaned) {
              return { tex: cleaned, block: subAttrTex.explicitBlock !== null ? subAttrTex.explicitBlock : isBlock };
            }
          }
        }
      }
      if (!hasMathContext) return null;
      const mjOrAlt = extractMathJaxOrAltTex(el, isBlock);
      if (mjOrAlt) return mjOrAlt;
      const mathEl = tag === "MATH" ? el : el.querySelector("math");
      if (mathEl) {
        const converted = cleanExtractedTex(mathmlToLatex(mathEl));
        if (converted) return { tex: converted, block: isBlock };
      }
      const katexHtmlFallback = katexHtmlToLatex2(el, deps.MATH_OPS);
      if (katexHtmlFallback) {
        return { tex: katexHtmlFallback, block: isBlock };
      }
      return null;
    }
    function extractMarkdownFromClipboardHtml(rawHtml, rawText = "") {
      if (!rawHtml || typeof rawHtml !== "string") return null;
      const isSelfHtml = /wn-lp-token|wn-math-inline|wn-math-block|wn-table-block/.test(rawHtml);
      if (isSelfHtml) return null;
      let baseUrl = "";
      const srcM = rawHtml.match(/SourceURL:([^\r\n]+)/i);
      if (srcM && srcM[1]) {
        try {
          baseUrl = new URL(srcM[1].trim()).href;
        } catch (_) {
        }
      }
      const hasTableDom = /<(?:table|thead|tbody|tfoot|tr|td|th)\b|role\s*=\s*(?:"|')(?:table|grid|treegrid|rowgroup|row)(?:"|')/i.test(rawHtml);
      const hasMathDom = /(<math\b|<mjx-container\b|<annotation\b|class=(?:"|')[^"']*\b(?:katex|katex-html|mwe-math-element|MathJax|math-inline|math-display|math-block|ztext-math)\b|class=(?:"|')[^"']*\b(?:mord|mrel|mbin|vlist-t)\b|type=(?:"|')math\/tex|data-[a-z0-9-]+=(?:"|')\s*(?:\$\$|\$[^$]|\\\[|\\\()|data-[a-z0-9-]*(?:tex|math|formula)[a-z0-9-]*=|copy-text=(?:"|')\s*(?:\\\(|\\\[|\$))/i.test(rawHtml);
      const hasRichSemanticDom = /<(?:h[1-6]|ul|ol|li|strong|b|em|i|del|s|mark|blockquote|pre|code|hr|a)\b/i.test(rawHtml);
      const hasPlainText = typeof rawText === "string" && rawText.trim().length > 0;
      if (!hasTableDom && hasPlainText && rawText.includes("	") && convertTsvToGfmTable(rawText)) return null;
      if (!hasTableDom && !hasMathDom && !hasRichSemanticDom && hasPlainText) return null;
      const hasStructuralMarkdown = typeof rawText === "string" && (/(?:^|\n)#{1,6} \S/.test(rawText) || /(?:^|\n)```/.test(rawText) || /\*\*[^*\n]+\*\*/.test(rawText) || hasGfmTableBlock(rawText));
      if (looksLikeRawMarkdownSource(rawText) && (!(hasMathDom && hasRichSemanticDom) || hasStructuralMarkdown)) return null;
      try {
        const doc = new DOMParser().parseFromString(wrapOrphanTableHtml(rawHtml), "text/html");
        if (!doc?.body) return null;
        wrapOrphanTableDomNodes(doc.body);
        wrapOrphanKatexBases(doc.body);
        if (hasTableDom && isTableOnlyClipboardBody(doc.body)) {
          const parsedTbl = parseHtmlTablesToMarkdown(rawHtml, baseUrl);
          if (parsedTbl?.oversized) return parsedTbl;
          if (parsedTbl?.gfm) return { md: parsedTbl.gfm, isTableOnly: true };
          return null;
        }
        const oversizedRef = {};
        const md = cleanDomMarkdownOutput(domNodeToMarkdown(doc.body, { baseUrl: baseUrl || location.href, oversizedRef }));
        if (oversizedRef.oversized) return oversizedRef.oversized;
        if (md && !hasGfmTableBlock(md) && rawText.includes("	") && convertTsvToGfmTable(rawText)) return null;
        if (md) return { md, isTableOnly: false };
      } catch (_) {
      }
      return null;
    }
    function domNodeToMarkdown(node, opts = {}) {
      if (!node) return "";
      const listDepth = opts.listDepth || 0;
      const inPre = !!opts.inPre;
      const baseUrl = opts.baseUrl || location.href;
      const oversizedRef = opts.oversizedRef || null;
      if (node.nodeType === 3) {
        if (inPre) return node.textContent;
        return node.textContent.replace(/\u00A0/g, " ").replace(/[\r\n\t]+/g, " ").replace(/ {2,}/g, " ");
      }
      if (node.nodeType !== 1) return "";
      const tag = node.tagName.toUpperCase();
      if (["STYLE", "NOSCRIPT", "IFRAME", "SVG", "BUTTON", "TEMPLATE", "TEXTAREA", "SELECT", "CANVAS"].includes(tag)) return "";
      if (node.hasAttribute("hidden")) return "";
      const inlineStyle = (node.getAttribute("style") || "").toLowerCase().replace(/\s+/g, "");
      if (/display:none|visibility:hidden/.test(inlineStyle)) return "";
      const rawCls = typeof node.className === "string" ? node.className : node.getAttribute("class") || "";
      if (/\b(?:sr-only|visually-hidden|visuallyhidden|screen-reader-text)\b/i.test(rawCls) || (node.getAttribute("role") || "").toLowerCase() === "toolbar") return "";
      if (tag === "SCRIPT" && !(node.getAttribute("type") || "").startsWith("math/tex")) return "";
      if (tag === "SCRIPT" && node.previousElementSibling && (node.previousElementSibling.classList?.contains("MathJax") || node.previousElementSibling.classList?.contains("MathJax_Display"))) return "";
      const formula = extractFormulaTexFromElement2(node);
      if (formula && formula.tex) {
        let isBlockFormula = formula.block;
        if (!isBlockFormula && !opts.inlineOnly && (/\\begin\{/.test(formula.tex) || formula.tex.length >= 16)) {
          const parentTag = node.parentElement?.tagName?.toUpperCase() || "";
          const isSeparator = (el) => el.nodeType === 1 && /line-?break/i.test(typeof el.className === "string" ? el.className : "") && !el.textContent.trim();
          const blockTags = /* @__PURE__ */ new Set(["DIV", "UL", "OL", "BLOCKQUOTE", "H1", "H2", "H3", "H4", "H5", "H6", "HR", "TABLE", "PRE", "P"]);
          const neighborIsBlock = (start, dir) => {
            let sib = start;
            while (sib && (isSeparator(sib) || sib.nodeType === 3 && !sib.textContent.trim())) {
              sib = dir < 0 ? sib.previousSibling : sib.nextSibling;
            }
            if (!sib) return true;
            if (sib.nodeType !== 1) return false;
            return blockTags.has(sib.tagName.toUpperCase()) || isMathContainerEl(sib);
          };
          if (["DIV", "BODY", "BLOCKQUOTE", "SECTION", "ARTICLE", "MAIN"].includes(parentTag) && neighborIsBlock(node.previousSibling, -1) && neighborIsBlock(node.nextSibling, 1)) {
            isBlockFormula = true;
          }
        }
        return isBlockFormula ? `
$$${formula.tex}$$
` : `$${formula.tex}$`;
      }
      if (node.getAttribute("aria-hidden") === "true" || isUiChromeNode(node)) return "";
      if (node.classList.contains("katex-html") && node.parentElement?.querySelector?.(".katex-mathml, math, annotation") || node.classList.contains("MathJax_Preview") || tag === "MJX-MATH" || tag === "MJX-ASSISTIVE-MML") return "";
      const childOpts = { listDepth, inPre, baseUrl, oversizedRef };
      const childrenMd = (customOpts = childOpts) => {
        const res = renderChildrenWithOrphanTables(node, domNodeToMarkdown, customOpts, oversizedRef);
        if (oversizedRef?.oversized && !opts.oversizedRef) notifyOversizedTable(oversizedRef.oversized.rows, oversizedRef.oversized.cols);
        return res;
      };
      if (tag === "BR") return "\n";
      if (tag === "DIV" && /line-?break/i.test(typeof node.className === "string" ? node.className : "") && !node.textContent.trim() && !node.children.length) return "\n";
      if (tag === "HR") return "\n---\n";
      if (tag === "IMG") {
        const alt = (node.getAttribute("alt") || "").trim();
        if (node.classList.contains("mwe-math-fallback-image-inline") || node.classList.contains("mwe-math-fallback-image-display")) {
          const tex = alt.replace(/^\{\\displaystyle\s*([\s\S]*)\}$/, "$1").trim();
          if (tex) return `$${tex}$`;
        }
        const src = node.getAttribute("src") || "";
        return src ? `
![${alt || "image"}](${src})
` : "";
      }
      if (tag === "STRONG" || tag === "B") {
        const inner = childrenMd();
        return node.parentElement?.closest?.("strong, b, h1, h2, h3, h4, h5, h6") ? inner : wrapInlineMarker(inner, "**", "**");
      }
      if (tag === "EM" || tag === "I") {
        const inner = childrenMd();
        return node.parentElement?.closest?.("em, i") ? inner : wrapInlineMarker(inner, "*", "*");
      }
      if (tag === "DEL" || tag === "S") return wrapInlineMarker(childrenMd(), "~~", "~~");
      if (tag === "MARK") return wrapInlineMarker(childrenMd(), "==", "==");
      if (tag === "CODE") {
        if (inPre || node.parentElement && node.parentElement.tagName === "PRE") {
          return childrenMd({ ...childOpts, inPre: true });
        }
        const txt = node.textContent.replace(/[\r\n]+/g, " ").trim();
        return txt ? `\`${txt}\`` : "";
      }
      if (tag === "PRE") {
        const codeEl = node.children.length === 1 && node.firstElementChild?.tagName === "CODE" ? node.firstElementChild : node.querySelector("code");
        const lang = extractCodeBlockLanguage(node, codeEl);
        const codeTxt = codeEl && node.children.length === 1 ? domNodeToMarkdown(codeEl, { ...childOpts, inPre: true }) : childrenMd({ ...childOpts, inPre: true });
        return formatFencedCodeBlock(lang, codeTxt);
      }
      if (!inPre) {
        const codeContainerMd = tryExtractCodeBlockContainer(node, (preNode, codeEl) => codeEl && preNode.children.length === 1 ? domNodeToMarkdown(codeEl, { ...childOpts, inPre: true }) : Array.from(preNode.childNodes || []).map((ch) => domNodeToMarkdown(ch, { ...childOpts, inPre: true })).join(""));
        if (codeContainerMd !== null) return codeContainerMd;
      }
      if (tag === "A") {
        const href = node.getAttribute("href") || "";
        const inner = childrenMd().trim();
        if (node.querySelector("img") || /^!\[/.test(inner)) return inner ? `
${inner}
` : "";
        return href && /^https?:\/\//i.test(href) && inner ? `[${inner}](${href})` : inner;
      }
      const cls = node.classList;
      const isCaptionOrNote = tag === "FIGCAPTION" || tag === "ASIDE" || node.getAttribute("role") === "note" || cls && (cls.contains("figcaption") || cls.contains("figure-caption") || cls.contains("caption") || cls.contains("sidenote") || cls.contains("marginnote") || cls.contains("column-margin"));
      if (isCaptionOrNote) {
        const inner = childrenMd().replace(/\s*\n\s*/g, " ").trim();
        return inner ? `
<small>${inner}</small>
` : "";
      }
      if (/^H[1-6]$/.test(tag)) {
        const inner = childrenMd().replace(/\s*\n+\s*/g, " ").trim();
        return inner ? `
${"#".repeat(Number(tag[1]))} ${inner}
` : "";
      }
      if (tag === "TABLE") {
        const codeFromTbl = tryExtractLineNumberCodeTable(node, (ch) => domNodeToMarkdown(ch, { ...childOpts, inPre: true }));
        if (codeFromTbl !== null) return codeFromTbl;
        const res = convertHtmlTableElementToGfm(node, baseUrl);
        if (res?.oversized) {
          if (oversizedRef) oversizedRef.oversized = res;
          else notifyOversizedTable(res.rows, res.cols);
          return "";
        }
        return res?.gfm ? `
${res.gfm}
` : "";
      }
      if (isAriaTableElement(node)) {
        const res = convertAriaTableElementToGfm(node, baseUrl);
        if (res?.oversized) {
          if (oversizedRef) oversizedRef.oversized = res;
          else notifyOversizedTable(res.rows, res.cols);
          return "";
        }
        return res?.gfm ? `
${res.gfm}
` : "";
      }
      if (tag === "BLOCKQUOTE") {
        const inner = childrenMd().trim();
        return inner ? "\n" + inner.split("\n").filter((l) => l.trim()).map((l) => `> ${l.trim()}`).join("\n") + "\n" : "";
      }
      const formatListItem = (li, prefix) => {
        const indentPrefix = "  ".repeat(Math.min(3, listDepth));
        const headParts = [];
        const nestedParts = [];
        const collectLiChild = (ch) => {
          if (ch.nodeType === 1) {
            const cTag = ch.tagName.toUpperCase();
            if (cTag === "UL" || cTag === "OL") {
              const sub = domNodeToMarkdown(ch, { ...childOpts, listDepth: listDepth + 1 }).replace(/^\n+|\n+$/g, "");
              if (sub) nestedParts.push(sub);
              return;
            }
            if ((cTag === "DIV" || cTag === "SECTION" || cTag === "ARTICLE") && ch.querySelector(":scope > ul, :scope > ol")) {
              Array.from(ch.childNodes).forEach(collectLiChild);
              return;
            }
          }
          headParts.push(domNodeToMarkdown(ch, childOpts));
        };
        Array.from(li.childNodes).forEach(collectLiChild);
        const headRaw = headParts.join("").replace(/\n{2,}/g, "\n").replace(/^\n+|\n+$/g, "");
        const rawHeadLines = headRaw ? headRaw.split("\n") : [];
        const headLines = [];
        let fenceState = null;
        for (const rawLine of rawHeadLines) {
          if (fenceState) {
            headLines.push(rawLine);
            if (isFenceClose(rawLine, fenceState.char, fenceState.len)) fenceState = null;
            continue;
          }
          const fo = matchFenceOpen(rawLine);
          if (fo) {
            fenceState = fo;
            headLines.push(rawLine.trim());
            continue;
          }
          const trimmedLine = rawLine.trim();
          if (trimmedLine) headLines.push(trimmedLine);
        }
        const ordinal = prefix.match(/^\s*(-?\d+)\.\s+$/)?.[1];
        if (ordinal && headLines.length > 0) {
          const repeatedMarker = headLines[0].match(new RegExp(`^${ordinal}\\.($|\\s+)(.*)$`));
          if (repeatedMarker) {
            headLines.shift();
            const contentAfterMarker = repeatedMarker[2].trim();
            if (contentAfterMarker) headLines.unshift(contentAfterMarker);
          }
        }
        let itemStr = "";
        if (headLines.length > 0) {
          itemStr = `${indentPrefix}${prefix}${headLines[0]}`;
          for (let i = 1; i < headLines.length; i++) {
            itemStr += `
${headLines[i]}`;
          }
        } else if (nestedParts.length > 0) {
          itemStr = `${indentPrefix}${prefix.trimEnd()}`;
        }
        if (nestedParts.length > 0) {
          itemStr = itemStr ? `${itemStr}
${nestedParts.join("\n")}` : nestedParts.join("\n");
        }
        return itemStr;
      };
      if (tag === "UL") {
        const items = Array.from(node.children).filter((c) => c.tagName === "LI").map((li) => formatListItem(li, "- ")).filter(Boolean);
        return items.length ? `
${items.join("\n")}
` : "";
      }
      if (tag === "OL") {
        const listItems = Array.from(node.children).filter((c) => c.tagName === "LI");
        const step = node.hasAttribute("reversed") ? -1 : 1;
        const parseInteger = (raw) => {
          if (raw == null || !/^[+-]?\d+$/.test(raw.trim())) return null;
          const value = Number(raw);
          return Number.isSafeInteger(value) ? value : null;
        };
        let nextNum = parseInteger(node.getAttribute("start")) ?? (step < 0 ? listItems.length : 1);
        const items = listItems.map((li) => {
          const itemNum = parseInteger(li.getAttribute("value")) ?? nextNum;
          nextNum = itemNum + step;
          return formatListItem(li, `${itemNum}. `);
        }).filter(Boolean);
        return items.length ? `
${items.join("\n")}
` : "";
      }
      if (tag === "LI") {
        const pTag = node.parentElement?.tagName;
        if (pTag !== "UL" && pTag !== "OL") {
          const formatted = formatListItem(node, "- ");
          return formatted ? `
${formatted}
` : "";
        }
        return formatListItem(node, "");
      }
      let out = childrenMd();
      if (inPre) {
        if (["P", "DIV", "SECTION", "ARTICLE", "LABEL"].includes(tag)) {
          if (!out) return "";
          const hasTrailNl = out.endsWith("\n") || node.nextSibling?.nodeType === 3 && node.nextSibling.textContent.startsWith("\n");
          return hasTrailNl ? out : `${out}
`;
        }
        return out;
      }
      if (tag === "SPAN" && !node.querySelector("p, div, h1, h2, h3, h4, h5, h6, ul, ol, li, table, blockquote, pre")) {
        const isBoldAttr = node.getAttribute("data-wn-bold") === "1" || /font-weight\s*:\s*(?:bold|[6-9]00)/.test(inlineStyle);
        const isItalicAttr = node.getAttribute("data-wn-italic") === "1" || /font-style\s*:\s*italic/.test(inlineStyle);
        if (isBoldAttr && !node.closest("strong, b, h1, h2, h3, h4, h5, h6")) out = wrapInlineMarker(out, "**", "**");
        if (isItalicAttr && !node.closest("em, i")) out = wrapInlineMarker(out, "*", "*");
      } else {
        if (node.getAttribute("data-wn-bold") === "1" && !node.closest("strong, b, h1, h2, h3, h4, h5, h6")) out = wrapInlineMarker(out, "**", "**");
        if (node.getAttribute("data-wn-italic") === "1" && !node.closest("em, i")) out = wrapInlineMarker(out, "*", "*");
      }
      if (["P", "DIV", "SECTION", "ARTICLE", "LABEL"].includes(tag)) {
        const cleaned = out.replace(/^[ \t]+|[ \t]+$/g, "");
        return cleaned ? `
${cleaned}
` : "";
      }
      return out;
    }
    function cloneSelectionWithComputedStyles(range) {
      const tagged = [];
      const isBoldWeight = (cs) => {
        const fwStr = cs?.fontWeight || "";
        return fwStr === "bold" || fwStr === "bolder" || parseInt(fwStr, 10) >= 600;
      };
      const root = range.commonAncestorContainer.nodeType === 1 ? range.commonAncestorContainer : range.commonAncestorContainer.parentElement;
      if (root) {
        [root, ...Array.from(root.querySelectorAll("*"))].forEach((el) => {
          if (!range.intersectsNode(el)) return;
          if (el.closest(".katex, mjx-container, .mwe-math-element, .MathJax, math, pre, code") || isMathContainerEl(el)) return;
          if (["STRONG", "B", "EM", "I", "H1", "H2", "H3", "H4", "H5", "H6", "BODY", "HTML", "TABLE", "THEAD", "TBODY", "TFOOT", "TR", "TH", "TD"].includes(el.tagName)) return;
          try {
            const cs = getComputedStyle(el);
            const parentCs = el.parentElement ? getComputedStyle(el.parentElement) : null;
            if (isBoldWeight(cs) && !(parentCs && isBoldWeight(parentCs)) && !el.closest("strong, b, h1, h2, h3, h4, h5, h6")) {
              el.setAttribute("data-wn-bold", "1");
              tagged.push([el, "data-wn-bold"]);
            }
            const parentFs = parentCs ? parentCs.fontStyle : "normal";
            if (cs.fontStyle === "italic" && parentFs !== "italic" && !el.closest("em, i")) {
              el.setAttribute("data-wn-italic", "1");
              tagged.push([el, "data-wn-italic"]);
            }
          } catch (_) {
          }
        });
      }
      const frag = range.cloneContents();
      tagged.forEach(([el, attr]) => el.removeAttribute(attr));
      return frag;
    }
    function getOrActivateTargetNote() {
      const cur = normUrl(location.href);
      const pageNotes = st.notes.filter((n) => normUrl(n.url) === cur);
      const pool = [...pageNotes, ...st.globalNotes];
      let target = pool.find((n) => n.id === st.activeNoteId) || pageNotes[pageNotes.length - 1] || st.globalNotes[st.globalNotes.length - 1];
      if (!target) {
        target = createNote({
          x: Math.max(20, (window.innerWidth || 900) - 340),
          y: 80,
          width: 320,
          height: 280,
          title: defaultNoteTitle(),
          content: "",
          focus: false
        });
      }
      st.activeNoteId = target.id;
      if (!st.shadow?.querySelector(`#note-${target.id}`)) {
        ensureHostAttached();
        if (!st.shadow?.querySelector(`#note-${target.id}`)) renderNote(target);
      }
      if (target.displayMode === "icon") {
        target.displayMode = "full";
        const el = st.shadow?.querySelector(`#note-${target.id}`);
        if (el) {
          applyStyle(el, target);
          positionNote(el, target);
        }
      }
      return target;
    }
    async function clipToActiveNote(msg = {}) {
      const now = Date.now();
      if (!msg.tourSample && !msg.fromContextMenu && now - st.lastClipTriggerAt < 350) return;
      st.lastClipTriggerAt = now;
      const host = document.querySelector("#webnote-shadow-host");
      const pageHasFocus = typeof document.hasFocus === "function" ? document.hasFocus() : true;
      const fromContextMenu = !!msg.fromContextMenu;
      const isOutsidePage = !pageHasFocus && !st.isPointerInPage;
      let clipMd = "";
      let fromClipboard = false;
      const convertRangeToMarkdown = async (range, rawText) => {
        const wrap = document.createElement("div");
        const ancestorEl = range.commonAncestorContainer.nodeType === 1 ? range.commonAncestorContainer : range.commonAncestorContainer.parentElement;
        const mathAncestor = findFormulaElement(ancestorEl);
        if (mathAncestor) {
          wrap.appendChild(mathAncestor.cloneNode(true));
        } else {
          wrap.appendChild(cloneSelectionWithComputedStyles(range));
          const startLi = ancestorEl?.closest?.("li");
          if (startLi && !wrap.querySelector("ul, ol, li")) {
            const li = document.createElement("li");
            while (wrap.firstChild) li.appendChild(wrap.firstChild);
            wrap.appendChild(li);
          }
        }
        wrapOrphanTableDomNodes(wrap);
        wrapOrphanKatexBases(wrap);
        const includedUrls = /* @__PURE__ */ new Set();
        for (const im of Array.from(wrap.querySelectorAll("img"))) {
          if (isWebNoteFormulaOrFallbackImg(im)) continue;
          const src = extractImgUrl(im);
          if (src) {
            try {
              const absUrl = new URL(src, location.href).href;
              includedUrls.add(absUrl);
              im.setAttribute("src", await fetchImageAsCompressedDataUrl(absUrl, im));
            } catch (_) {
            }
          }
        }
        const oversizedRef = {};
        const domMd = cleanDomMarkdownOutput(domNodeToMarkdown(wrap, { oversizedRef }));
        if (oversizedRef.oversized) return oversizedRef.oversized;
        let md = domMd ? normalizeClippedMarkdown(domMd, { fromDom: true }) : normalizeClippedMarkdown(rawText || "");
        if (md && typeof md === "object" && md.oversized) return md;
        if (msg.srcUrl && !includedUrls.has(msg.srcUrl)) {
          const imgData = await fetchImageAsCompressedDataUrl(msg.srcUrl);
          md = md ? `${md}

![image](${imgData})` : `![image](${imgData})`;
        }
        return md;
      };
      const extractPageClipTarget = async () => {
        let md = "";
        const liveSel = getDeepWebpageSelection();
        if (liveSel) {
          if (liveSel.range) {
            md = await convertRangeToMarkdown(liveSel.range, liveSel.text);
            if (md) {
              st.lastSelectionSnapshot = null;
              return md;
            }
          } else if (liveSel.text && liveSel.text.trim()) {
            st.lastSelectionSnapshot = null;
            return normalizeClippedMarkdown(liveSel.text);
          }
        }
        if (fromContextMenu) {
          if (msg.srcUrl) {
            const imgMd = `![image](${await fetchImageAsCompressedDataUrl(msg.srcUrl, st.lastImageTarget)})`;
            return msg.text && msg.text.trim() ? `${normalizeClippedMarkdown(msg.text)}

${imgMd}` : imgMd;
          }
          if (msg.text && msg.text.trim()) return normalizeClippedMarkdown(msg.text);
          if (st.lastFormulaTarget && document.contains(st.lastFormulaTarget)) {
            const f = extractFormulaTexFromElement2(st.lastFormulaTarget);
            if (f && f.tex) return f.block ? `$$${f.tex}$$` : `$${f.tex}$`;
          }
          if (st.lastImageTarget && document.contains(st.lastImageTarget)) {
            const rawSrc = extractImgUrl(st.lastImageTarget);
            if (rawSrc) {
              try {
                const absUrl = new URL(rawSrc, location.href).href;
                return `![image](${await fetchImageAsCompressedDataUrl(absUrl, st.lastImageTarget)})`;
              } catch (_) {
              }
            }
          }
          if (st.lastPageRange) {
            try {
              if (st.lastPageRange.startContainer?.isConnected && st.lastPageRange.endContainer?.isConnected) {
                const rMd = await convertRangeToMarkdown(st.lastPageRange, st.lastPageRange.toString());
                if (rMd) return rMd;
              }
            } catch (_) {
            }
          }
        }
        if (st.selectedFormulaEl && document.contains(st.selectedFormulaEl)) {
          const f = extractFormulaTexFromElement2(st.selectedFormulaEl);
          if (f && f.tex) {
            md = f.block ? `$$${f.tex}$$` : `$${f.tex}$`;
            clearSelectedFormulaBox();
            return md;
          }
        }
        const hovered = resolveHoveredTargetsAtPoint();
        if (hovered.formulaEl) {
          const f = extractFormulaTexFromElement2(hovered.formulaEl);
          if (f && f.tex) {
            return f.block ? `$$${f.tex}$$` : `$${f.tex}$`;
          }
        }
        if (hovered.imgEl) {
          const rawSrc = extractImgUrl(hovered.imgEl);
          if (rawSrc) {
            try {
              const absUrl = new URL(rawSrc, location.href).href;
              return `![image](${await fetchImageAsCompressedDataUrl(absUrl, hovered.imgEl)})`;
            } catch (_) {
            }
          }
        }
        if (!msg.tourSample && st.lastSelectionSnapshot && !st.lastSelectionSnapshot.consumed && st.lastSelectionSnapshot.t >= st.lastPageMouseDownAt && Date.now() - st.lastSelectionSnapshot.t < 15e3) {
          const snap = st.lastSelectionSnapshot;
          try {
            if (snap.range.startContainer.isConnected && snap.range.endContainer.isConnected && !(host && host.contains(snap.range.commonAncestorContainer))) {
              const snapMd = await convertRangeToMarkdown(snap.range, snap.text);
              if (snapMd) {
                snap.consumed = true;
                return snapMd;
              }
            }
          } catch (_) {
          }
        }
        return "";
      };
      const extractSubframeClipTarget = async () => {
        if (!msg.frameHtml && !msg.frameText) return "";
        let md = "";
        const includedUrls = /* @__PURE__ */ new Set();
        if (msg.frameHtml) {
          try {
            const frameBaseUrl = msg.frameUrl || location.href;
            const doc = new DOMParser().parseFromString(wrapOrphanTableHtml(msg.frameHtml), "text/html");
            if (doc?.body) {
              wrapOrphanTableDomNodes(doc.body);
              wrapOrphanKatexBases(doc.body);
              for (const im of Array.from(doc.body.querySelectorAll("img"))) {
                if (isWebNoteFormulaOrFallbackImg(im)) continue;
                const src = extractImgUrl(im);
                if (src) {
                  try {
                    const absUrl = new URL(src, frameBaseUrl).href;
                    includedUrls.add(absUrl);
                    im.setAttribute("src", await fetchImageAsCompressedDataUrl(absUrl));
                  } catch (_) {
                  }
                }
              }
              const oversizedRef = {};
              md = cleanDomMarkdownOutput(domNodeToMarkdown(doc.body, { baseUrl: frameBaseUrl, oversizedRef }));
              if (oversizedRef.oversized) return oversizedRef.oversized;
            }
          } catch (_) {
          }
        }
        md = md ? normalizeClippedMarkdown(md, { fromDom: true }) : normalizeClippedMarkdown(msg.frameText || "");
        if (md && typeof md === "object" && md.oversized) return md;
        if (msg.srcUrl && !includedUrls.has(msg.srcUrl)) {
          const imgData = await fetchImageAsCompressedDataUrl(msg.srcUrl);
          md = md ? `${md}

![image](${imgData})` : `![image](${imgData})`;
        }
        return md;
      };
      if (msg.frameHtml || msg.frameText) {
        const subRes = await extractSubframeClipTarget();
        if (subRes && typeof subRes === "object" && subRes.oversized) {
          notifyOversizedTable(subRes.rows, subRes.cols);
          return;
        }
        if (subRes) clipMd = subRes;
      }
      const resolveOffscreenPayload = async (off) => {
        if (!off) return "";
        if (off.imageDataUrl) {
          try {
            const blob = dataURLToBlob2(off.imageDataUrl);
            const compressed = await compressImageBlob(blob);
            const assetSrc = await storeImageDataUrl(compressed);
            return `![image](${assetSrc})`;
          } catch (_) {
            const assetSrc = await storeImageDataUrl(off.imageDataUrl);
            return `![image](${assetSrc})`;
          }
        }
        return resolveClipboardTextsToMarkdown(off.plain || "", off.html || "");
      };
      if (!clipMd && isOutsidePage && !fromContextMenu && !msg.tourSample) {
        const cbRes = msg.offscreenClipboard ? await resolveOffscreenPayload(msg.offscreenClipboard) : await readClipboardForNote();
        if (cbRes && typeof cbRes === "object" && cbRes.oversized) {
          notifyOversizedTable(cbRes.rows, cbRes.cols);
          return;
        }
        if (cbRes) {
          clipMd = cbRes;
          fromClipboard = true;
        } else {
          const pageRes = await extractPageClipTarget();
          if (pageRes && typeof pageRes === "object" && pageRes.oversized) {
            notifyOversizedTable(pageRes.rows, pageRes.cols);
            return;
          }
          clipMd = pageRes;
        }
      } else if (!clipMd) {
        const pageRes = await extractPageClipTarget();
        if (pageRes && typeof pageRes === "object" && pageRes.oversized) {
          notifyOversizedTable(pageRes.rows, pageRes.cols);
          return;
        }
        clipMd = pageRes;
        if (!clipMd && !msg.tourSample) {
          const cbRes = msg.offscreenClipboard ? await resolveOffscreenPayload(msg.offscreenClipboard) : await readClipboardForNote();
          if (cbRes && typeof cbRes === "object" && cbRes.oversized) {
            notifyOversizedTable(cbRes.rows, cbRes.cols);
            return;
          }
          if (cbRes) {
            clipMd = cbRes;
            fromClipboard = true;
          }
        }
      }
      const inTourStep9 = st.onboardingTourActive && st.onboardingTourState?.stepId === "shortcuts-clip";
      if (!clipMd && inTourStep9) {
        const shSel = getShadowSelection2();
        const shTxt = shSel && !shSel.isCollapsed ? shSel.toString().trim() : "";
        clipMd = shTxt || t2("clip.sampleInline");
      }
      if (!clipMd) {
        showToast2(t2("clip.noSelection"));
        return;
      }
      st.urlExclusionOverridden = true;
      if (st.pageNotesHidden) {
        st.pageNotesHidden = false;
      }
      applyPageNotesVisibility();
      const target = inTourStep9 ? ensureTourDemoNoteData(st.onboardingTourState) : getOrActivateTargetNote();
      const noteEl = st.shadow?.querySelector(`#note-${target.id}`);
      if (noteEl && noteEl._wnAppendMarkdown) {
        const ok = noteEl._wnAppendMarkdown(clipMd);
        if (ok === false) return;
      } else {
        target.content = target.content ? `${target.content}

${clipMd}` : clipMd;
        saveNote(target);
      }
      if (inTourStep9 && st.onboardingTourState?.tourDemoNoteId === target.id) {
        st.onboardingTourState.tourDemoBaseline = target.content || "";
      }
      updateSidebarList();
      updateBadge();
      showToast2(fromClipboard ? t2("clip.clippedFromClipboard", { title: target.title }) : t2("clip.clipped", { title: target.title }));
      if (inTourStep9) {
        completeOnboardingShortcutTry("clip", target);
      }
    }
    function readClipboardViaExecCommand() {
      const prevActive = st.shadow?.activeElement || null;
      const prevSel = getShadowSelection2();
      const prevRange = prevSel && prevSel.rangeCount > 0 ? prevSel.getRangeAt(0).cloneRange() : null;
      try {
        const ta = document.createElement("textarea");
        ta.setAttribute("aria-hidden", "true");
        ta.style.cssText = "position:fixed;top:-9999px;left:-9999px;width:1px;height:1px;opacity:0;pointer-events:none;";
        let plain = "";
        let html = "";
        const onPasteCapture = (ev) => {
          if (ev.clipboardData) {
            plain = ev.clipboardData.getData("text/plain") || "";
            html = ev.clipboardData.getData("text/html") || "";
          }
          ev.preventDefault();
          ev.stopPropagation();
          ev.stopImmediatePropagation();
        };
        ta.addEventListener("paste", onPasteCapture, true);
        document.body.appendChild(ta);
        ta.focus({ preventScroll: true });
        const ok = document.execCommand("paste");
        if (ok && !plain && ta.value) plain = ta.value;
        ta.removeEventListener("paste", onPasteCapture, true);
        ta.remove();
        return { plain, html };
      } catch (_) {
        return { plain: "", html: "" };
      } finally {
        if (prevActive && prevActive.isConnected && typeof prevActive.focus === "function") {
          try {
            prevActive.focus({ preventScroll: true });
          } catch (_) {
          }
        }
        if (prevRange) {
          try {
            const s = getShadowSelection2();
            if (s) {
              s.removeAllRanges();
              s.addRange(prevRange);
            }
          } catch (_) {
          }
        }
      }
    }
    async function requestOffscreenClipboard() {
      try {
        const res = await chrome.runtime.sendMessage({ action: "READ_CLIPBOARD_OFFSCREEN" });
        if (res && (res.plain || res.html || res.imageDataUrl)) return res;
      } catch (_) {
      }
      return null;
    }
    async function readRawClipboardPayload() {
      if (navigator.clipboard?.read) {
        try {
          const items = await navigator.clipboard.read();
          for (const item of items) {
            const imgType = item.types.find((t3) => t3.startsWith("image/"));
            if (imgType) {
              const blob = await item.getType(imgType);
              return { plain: "", html: "", imageFile: blob };
            }
          }
          let plain2 = "";
          let html2 = "";
          for (const item of items) {
            if (!plain2 && item.types.includes("text/plain")) {
              plain2 = await (await item.getType("text/plain")).text();
            }
            if (!html2 && item.types.includes("text/html")) {
              html2 = await (await item.getType("text/html")).text();
            }
          }
          if (plain2 || html2) return { plain: plain2, html: html2, imageFile: null };
        } catch (_) {
        }
      }
      if (navigator.clipboard?.readText) {
        try {
          const plain2 = await navigator.clipboard.readText();
          if (plain2) return { plain: plain2, html: "", imageFile: null };
        } catch (_) {
        }
      }
      const { plain, html } = readClipboardViaExecCommand();
      if (plain || html) return { plain, html, imageFile: null };
      const off = await requestOffscreenClipboard();
      if (off) {
        if (off.imageDataUrl) {
          try {
            return { plain: "", html: "", imageFile: dataURLToBlob2(off.imageDataUrl) };
          } catch (_) {
          }
        }
        return { plain: off.plain || "", html: off.html || "", imageFile: null };
      }
      return { plain: "", html: "", imageFile: null };
    }
    function normalizeClippedMarkdown(raw, { fromDom = false } = {}) {
      if (!raw || typeof raw !== "string") return "";
      if (!fromDom) {
        const tsv = convertTsvToGfmTable(raw);
        if (tsv?.oversized || typeof tsv === "string") return tsv;
      }
      const normalized = normalizeAiMarkdown2(raw).trim();
      const withEmbedded = convertEmbeddedTsvToGfmTables(normalized);
      return withEmbedded?.oversized || typeof withEmbedded === "string" ? withEmbedded : normalized;
    }
    function resolveClipboardTextsToMarkdown(plainTxt, htmlTxt) {
      const extracted = extractMarkdownFromClipboardHtml(htmlTxt, plainTxt);
      if (extracted?.oversized) return extracted;
      if (extracted?.md) return normalizeClippedMarkdown(extracted.md, { fromDom: true });
      return plainTxt && plainTxt.trim() ? normalizeClippedMarkdown(plainTxt) : "";
    }
    async function readClipboardForNote() {
      let clipMd = "";
      if (navigator.clipboard?.read) {
        try {
          const items = await navigator.clipboard.read();
          for (const item of items) {
            const imgType = item.types.find((t3) => t3.startsWith("image/"));
            if (imgType) {
              const blob = await item.getType(imgType);
              const dataUrl = await compressImageBlob(blob);
              const assetSrc = await storeImageDataUrl(dataUrl);
              return `![image](${assetSrc})`;
            }
          }
          let plainTxt = "";
          let htmlTxt = "";
          for (const item of items) {
            if (!plainTxt && item.types.includes("text/plain")) {
              plainTxt = await (await item.getType("text/plain")).text();
            }
            if (!htmlTxt && item.types.includes("text/html")) {
              htmlTxt = await (await item.getType("text/html")).text();
            }
          }
          const resolved = resolveClipboardTextsToMarkdown(plainTxt, htmlTxt);
          if (resolved && typeof resolved === "object" && resolved.oversized) return resolved;
          if (resolved) clipMd = resolved;
        } catch (_) {
        }
      }
      if (!clipMd && navigator.clipboard?.readText) {
        try {
          const txt = await navigator.clipboard.readText();
          const resolved = resolveClipboardTextsToMarkdown(txt, "");
          if (resolved && typeof resolved === "object" && resolved.oversized) return resolved;
          if (resolved) clipMd = resolved;
        } catch (_) {
        }
      }
      if (!clipMd) {
        const { plain, html } = readClipboardViaExecCommand();
        const resolved = resolveClipboardTextsToMarkdown(plain, html);
        if (resolved && typeof resolved === "object" && resolved.oversized) return resolved;
        if (resolved) clipMd = resolved;
      }
      if (!clipMd) {
        const off = await requestOffscreenClipboard();
        if (off) {
          if (off.imageDataUrl) {
            try {
              const blob = dataURLToBlob2(off.imageDataUrl);
              const dataUrl = await compressImageBlob(blob);
              const assetSrc = await storeImageDataUrl(dataUrl);
              return `![image](${assetSrc})`;
            } catch (_) {
              const assetSrc = await storeImageDataUrl(off.imageDataUrl);
              return `![image](${assetSrc})`;
            }
          }
          const resolved = resolveClipboardTextsToMarkdown(off.plain || "", off.html || "");
          if (resolved && typeof resolved === "object" && resolved.oversized) return resolved;
          if (resolved) clipMd = resolved;
        }
      }
      return clipMd;
    }
    async function clipFromClipboardToActiveNote(preferredNote = null, opts = {}) {
      const inTourStep9 = st.onboardingTourActive && st.onboardingTourState?.stepId === "shortcuts-clip";
      let clipMd = await readClipboardForNote();
      if (clipMd && typeof clipMd === "object" && clipMd.oversized) {
        notifyOversizedTable(clipMd.rows, clipMd.cols);
        return;
      }
      if (!clipMd && (inTourStep9 || opts.tourSample)) {
        clipMd = t2("clip.sampleAi");
      }
      if (!clipMd) {
        showToast2(t2("clip.clipboardEmpty"));
        return;
      }
      st.urlExclusionOverridden = true;
      if (st.pageNotesHidden) {
        st.pageNotesHidden = false;
      }
      applyPageNotesVisibility();
      if (preferredNote?.id) st.activeNoteId = preferredNote.id;
      const target = inTourStep9 ? ensureTourDemoNoteData(st.onboardingTourState) : getOrActivateTargetNote();
      const noteEl = st.shadow?.querySelector(`#note-${target.id}`);
      if (noteEl && noteEl._wnAppendMarkdown) {
        const ok = noteEl._wnAppendMarkdown(clipMd);
        if (ok === false) return;
      } else {
        target.content = target.content ? `${target.content}

${clipMd}` : clipMd;
        saveNote(target);
      }
      if (inTourStep9 && st.onboardingTourState?.tourDemoNoteId === target.id) {
        st.onboardingTourState.tourDemoBaseline = target.content || "";
      }
      updateSidebarList();
      updateBadge();
      showToast2(t2("clip.clippedFromClipboard", { title: target.title }));
      if (inTourStep9) {
        completeOnboardingShortcutTry("clip", target);
      }
    }
    return {
      compressImageBlob,
      extractImgUrl,
      canvasCaptureLoadedImage,
      fetchImageAsCompressedDataUrl,
      isMathContainerEl,
      findEmbeddedLatexAttr,
      isFormulaBlockElement,
      katexHtmlToLatex: katexHtmlToLatex2,
      extractFormulaTexFromElement: extractFormulaTexFromElement2,
      wrapOrphanKatexBases,
      extractMarkdownFromClipboardHtml,
      domNodeToMarkdown,
      cloneSelectionWithComputedStyles,
      getOrActivateTargetNote,
      clipToActiveNote,
      readClipboardViaExecCommand,
      requestOffscreenClipboard,
      readRawClipboardPayload,
      resolveClipboardTextsToMarkdown,
      readClipboardForNote,
      clipFromClipboardToActiveNote
    };
  }

  // src/content/highlighter.js
  var SKIP_HIGHLIGHT_TAGS = /* @__PURE__ */ new Set([
    "SCRIPT",
    "STYLE",
    "NOSCRIPT",
    "TEXTAREA",
    "INPUT",
    "OPTION",
    "SVG",
    "TSPAN",
    "MATH"
  ]);
  var highlightSeq = 0;
  function createHighlightId(now = Date.now()) {
    highlightSeq = (highlightSeq + 1) % 1e5;
    return `${now}-${highlightSeq.toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }
  function normalizeHighlightColor(rawColor) {
    const c = String(rawColor || "#facc15").trim();
    return c.length === 7 && c.startsWith("#") ? `${c}80` : c;
  }
  function makeHighlightEl(hl) {
    const span = document.createElement("span");
    span.className = "webnote-hl";
    if (typeof span.style?.setProperty === "function") {
      span.style.setProperty("background-color", hl.color, "important");
    } else if (span.style) {
      span.style.backgroundColor = hl.color;
    }
    if (span.dataset) span.dataset.wn = hl.id;
    else span.setAttribute?.("data-wn", hl.id);
    span.title = t2("highlight.tooltip");
    return span;
  }
  function isSkippableHighlightParent(parentEl) {
    if (!parentEl) return true;
    const tag = parentEl.tagName?.toUpperCase?.() || "";
    if (SKIP_HIGHLIGHT_TAGS.has(tag)) return true;
    if (parentEl.closest?.("#webnote-shadow-host, .webnote-hl, svg, math")) return true;
    if (parentEl.dataset?.wn) return true;
    return false;
  }
  function wrapTextSliceWithMark(textNode, start, end, hl) {
    if (!textNode || textNode.nodeType !== 3) return false;
    const len = (textNode.textContent || "").length;
    const s = Math.max(0, Math.min(start, len));
    const e = Math.max(s, Math.min(end, len));
    if (s >= e) return false;
    let target = textNode;
    if (e < target.textContent.length) target.splitText(e);
    if (s > 0) target = target.splitText(s);
    const mark = makeHighlightEl(hl);
    target.parentNode?.insertBefore(mark, target);
    mark.appendChild(target);
    return true;
  }
  function applyHighlightRange(range, hl) {
    if (!range || !hl) return 0;
    const segments = [];
    const root = range.commonAncestorContainer;
    if (!root) return 0;
    if (root.nodeType === 3) {
      const p = root.parentElement;
      if (!isSkippableHighlightParent(p)) {
        const s = range.startOffset;
        const e = range.endOffset;
        if (s < e && (root.textContent || "").slice(s, e).trim().length > 0) {
          segments.push({ node: root, start: s, end: e });
        }
      }
    } else {
      const doc = root.ownerDocument || document;
      const walker = doc.createTreeWalker(
        root,
        4,
        // NodeFilter.SHOW_TEXT
        {
          acceptNode: (n) => {
            if (!n.textContent) return 2;
            try {
              if (!range.intersectsNode(n)) return 2;
            } catch (_) {
              return 2;
            }
            if (isSkippableHighlightParent(n.parentElement)) return 2;
            return 1;
          }
        }
      );
      while (walker.nextNode()) {
        const n = walker.currentNode;
        let start = 0;
        let end = n.textContent.length;
        if (n === range.startContainer) {
          start = range.startOffset;
        } else if (typeof doc.createRange === "function" && typeof range.compareBoundaryPoints === "function") {
          try {
            const nodeR = doc.createRange();
            nodeR.selectNodeContents(n);
            const END_TO_START = typeof Range !== "undefined" && typeof Range.END_TO_START === "number" ? Range.END_TO_START : 3;
            const START_TO_END = typeof Range !== "undefined" && typeof Range.START_TO_END === "number" ? Range.START_TO_END : 1;
            if (range.compareBoundaryPoints(END_TO_START, nodeR) >= 0) continue;
            if (range.compareBoundaryPoints(START_TO_END, nodeR) <= 0) continue;
          } catch (_) {
          }
        }
        if (n === range.endContainer) {
          end = range.endOffset;
        }
        if (start < end && n.textContent.slice(start, end).length > 0) {
          segments.push({ node: n, start, end });
        }
      }
    }
    let wrapped = 0;
    for (let i = segments.length - 1; i >= 0; i--) {
      const seg = segments[i];
      try {
        if (wrapTextSliceWithMark(seg.node, seg.start, seg.end, hl)) wrapped += 1;
      } catch (_) {
      }
    }
    return wrapped;
  }
  function collapseWhitespaceWithMap(str) {
    let norm = "";
    const map = [];
    let inSpace = false;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (/\s/.test(ch)) {
        if (!inSpace && norm.length > 0) {
          norm += " ";
          map.push(i);
          inSpace = true;
        }
      } else {
        norm += ch;
        map.push(i);
        inSpace = false;
      }
    }
    if (norm.endsWith(" ")) {
      norm = norm.slice(0, -1);
      map.pop();
    }
    return { norm, map };
  }
  function findHighlightMatchSpan(fullText, hl) {
    if (!fullText || !hl?.text) return null;
    const target = hl.text;
    const findBest = (haystack, needle, preHint, postHint) => {
      if (!needle) return -1;
      let bestIdx = -1;
      let bestScore = -1;
      let from = 0;
      while (from <= haystack.length - needle.length) {
        const idx = haystack.indexOf(needle, from);
        if (idx === -1) break;
        let score = 0;
        if (preHint) {
          const candPre = haystack.slice(Math.max(0, idx - preHint.length), idx);
          if (candPre === preHint) score += 2;
          else if (candPre.endsWith(preHint.slice(-8))) score += 1;
        }
        if (postHint) {
          const candPost = haystack.slice(idx + needle.length, idx + needle.length + postHint.length);
          if (candPost === postHint) score += 2;
          else if (candPost.startsWith(postHint.slice(0, 8))) score += 1;
        }
        if (score > bestScore) {
          bestScore = score;
          bestIdx = idx;
        }
        from = idx + 1;
      }
      return bestIdx;
    };
    const exactIdx = findBest(fullText, target, hl.prefix || "", hl.suffix || "");
    if (exactIdx !== -1) {
      return { start: exactIdx, end: exactIdx + target.length };
    }
    const { norm: normFull, map } = collapseWhitespaceWithMap(fullText);
    const normNeedle = target.replace(/\s+/g, " ").trim();
    if (!normNeedle) return null;
    const normPre = (hl.prefix || "").replace(/\s+/g, " ").trim();
    const normPost = (hl.suffix || "").replace(/\s+/g, " ").trim();
    const normIdx = findBest(normFull, normNeedle, normPre, normPost);
    if (normIdx === -1) return null;
    const rawStart = map[normIdx];
    const rawEnd = map[normIdx + normNeedle.length - 1] + 1;
    return { start: rawStart, end: rawEnd };
  }
  function collectOpenShadowRoots(root, out = [], visited = /* @__PURE__ */ new Set()) {
    if (!root || visited.has(root)) return out;
    visited.add(root);
    if (typeof root.querySelectorAll !== "function") return out;
    let all;
    try {
      all = root.querySelectorAll("*");
    } catch (_) {
      return out;
    }
    for (const el of all) {
      if (!el || el.id === "webnote-shadow-host") continue;
      if (el.shadowRoot && !visited.has(el.shadowRoot)) {
        out.push(el.shadowRoot);
        collectOpenShadowRoots(el.shadowRoot, out, visited);
      }
    }
    return out;
  }
  function queryAllHighlightEls(selector = ".webnote-hl", root = typeof document !== "undefined" ? document : null) {
    if (!root || typeof root.querySelectorAll !== "function") return [];
    const results = [];
    const collectFrom = (r) => {
      try {
        r.querySelectorAll(selector).forEach((el) => results.push(el));
      } catch (_) {
      }
    };
    collectFrom(root);
    const shadows = collectOpenShadowRoots(root);
    for (const sr of shadows) collectFrom(sr);
    return results;
  }
  function hasHighlightInDom(id, root = typeof document !== "undefined" ? document : null) {
    if (!id || !root) return false;
    const sel = `.webnote-hl[data-wn="${id}"]`;
    if (root.querySelector?.(sel)) return true;
    const shadows = collectOpenShadowRoots(root);
    for (const sr of shadows) {
      if (sr.querySelector?.(sel)) return true;
    }
    return false;
  }
  function paintHighlightInRoot(hl, root, doc) {
    if (!root || !doc || typeof doc.createTreeWalker !== "function") return 0;
    const walker = doc.createTreeWalker(root, 4, {
      acceptNode: (n) => isSkippableHighlightParent(n.parentElement) ? 2 : 1
    });
    const nodes = [];
    let fullText = "";
    let node;
    while (node = walker.nextNode()) {
      nodes.push({ node, start: fullText.length, end: fullText.length + node.textContent.length });
      fullText += node.textContent;
    }
    const span = findHighlightMatchSpan(fullText, hl);
    if (!span) return 0;
    const matchNodes = nodes.filter((n) => n.end > span.start && n.start < span.end);
    let wrapped = 0;
    for (let i = matchNodes.length - 1; i >= 0; i--) {
      const nInfo = matchNodes[i];
      const nodeStart = Math.max(0, span.start - nInfo.start);
      const nodeEnd = Math.min(nInfo.node.textContent.length, span.end - nInfo.start);
      if (nodeStart >= nodeEnd) continue;
      try {
        if (wrapTextSliceWithMark(nInfo.node, nodeStart, nodeEnd, hl)) wrapped += 1;
      } catch (_) {
      }
    }
    return wrapped;
  }
  function paintHighlight(hl, root = document.body) {
    if (!root || !hl?.text) return 0;
    const doc = root.ownerDocument || document;
    if (hasHighlightInDom(hl.id, doc)) return 0;
    const wrappedLight = paintHighlightInRoot(hl, root, doc);
    if (wrappedLight > 0) return wrappedLight;
    const shadows = collectOpenShadowRoots(root);
    for (const sr of shadows) {
      const wrappedShadow = paintHighlightInRoot(hl, sr, doc);
      if (wrappedShadow > 0) return wrappedShadow;
    }
    return 0;
  }

  // src/content/scroll-anchor.js
  function getWindowScrollOffset(win = typeof window !== "undefined" ? window : null, doc = typeof document !== "undefined" ? document : null) {
    const x = win?.scrollX || doc?.documentElement?.scrollLeft || doc?.body?.scrollLeft || 0;
    const y = win?.scrollY || doc?.documentElement?.scrollTop || doc?.body?.scrollTop || 0;
    return { x, y };
  }
  function getParentAcrossShadow(node) {
    if (!node) return null;
    if (node.parentElement) return node.parentElement;
    const root = typeof node.getRootNode === "function" ? node.getRootNode() : null;
    if (root && root !== node && root.host) return root.host;
    return null;
  }
  function isDocumentWindowScrollable(doc = typeof document !== "undefined" ? document : null, win = typeof window !== "undefined" ? window : null) {
    if (!doc) return false;
    const vh = win?.innerHeight || doc.documentElement?.clientHeight || 0;
    if (vh <= 0) return false;
    const docH = Math.max(doc.documentElement?.scrollHeight || 0, doc.body?.scrollHeight || 0);
    return docH > vh + 24;
  }
  function isScrollableContainer(el, {
    allowUnoverflowed = false,
    doc = typeof document !== "undefined" ? document : null,
    win = typeof window !== "undefined" ? window : null
  } = {}) {
    if (!el || el.nodeType !== 1) return false;
    if (doc && (el === doc.documentElement || el === doc.body)) return false;
    if (el.id === "webnote-shadow-host") return false;
    const getCS = typeof getComputedStyle === "function" ? getComputedStyle : null;
    if (!getCS) return false;
    let cs;
    try {
      cs = getCS(el);
    } catch (_) {
      return false;
    }
    if (!cs) return false;
    const oy = cs.overflowY;
    const scrollYStyle = oy === "auto" || oy === "scroll" || oy === "overlay";
    if (!scrollYStyle) return false;
    const cw = el.clientWidth || 0;
    const ch = el.clientHeight || 0;
    if (cw < 260 || ch < 180) return false;
    if (isDocumentWindowScrollable(doc, win)) {
      const vw = win?.innerWidth || doc?.documentElement?.clientWidth || 0;
      if (vw > 0 && cw < Math.max(320, vw * 0.55)) return false;
    }
    const canScrollY = el.scrollHeight > ch + 2;
    if (canScrollY) return true;
    if (allowUnoverflowed && cw >= 320 && ch >= 200) {
      return true;
    }
    return false;
  }
  function isWebNoteHostNode(el) {
    return !!(el && (el.id === "webnote-shadow-host" || el.closest?.("#webnote-shadow-host")));
  }
  function collectCandidateElementsAtPoint(clientX, clientY, doc) {
    if (!doc || typeof doc.elementsFromPoint !== "function") return [];
    const raw = doc.elementsFromPoint(clientX, clientY) || [];
    const out = [];
    const seen = /* @__PURE__ */ new Set();
    const push = (el) => {
      if (!el || seen.has(el) || isWebNoteHostNode(el)) return;
      seen.add(el);
      out.push(el);
    };
    for (const el of raw) {
      if (!el || isWebNoteHostNode(el)) continue;
      push(el);
      let cur = el;
      let guard = 0;
      while (cur && cur.shadowRoot && guard++ < 4) {
        const inner = typeof cur.shadowRoot.elementsFromPoint === "function" ? cur.shadowRoot.elementsFromPoint(clientX, clientY) : [];
        let nextHost = null;
        for (const sEl of inner) {
          push(sEl);
          if (!nextHost && sEl !== cur && sEl.shadowRoot) nextHost = sEl;
        }
        cur = nextHost;
      }
    }
    return out;
  }
  function findScrollContainerAtPoint(clientX, clientY, doc = typeof document !== "undefined" ? document : null) {
    const candidates = collectCandidateElementsAtPoint(clientX, clientY, doc);
    if (!candidates.length) return null;
    for (const el of candidates) {
      let cur = el;
      let guard = 0;
      while (cur && cur !== doc.body && cur !== doc.documentElement && guard++ < 40) {
        if (isScrollableContainer(cur, { allowUnoverflowed: false, doc })) return cur;
        cur = getParentAcrossShadow(cur);
      }
    }
    for (const el of candidates) {
      let cur = el;
      let guard = 0;
      while (cur && cur !== doc.body && cur !== doc.documentElement && guard++ < 40) {
        if (isScrollableContainer(cur, { allowUnoverflowed: true, doc })) return cur;
        cur = getParentAcrossShadow(cur);
      }
    }
    return null;
  }
  function findScrollContainerForRect(rect, doc = typeof document !== "undefined" ? document : null) {
    if (!rect || !doc) return null;
    const cx = rect.left + Math.max(8, (rect.width || 0) / 2);
    const cy = rect.top + Math.max(8, (rect.height || 0) / 2);
    const points = [
      [cx, cy],
      [rect.left + 16, rect.top + 16],
      [rect.left + Math.max(16, (rect.width || 0) - 16), rect.top + 16],
      [rect.left + 16, rect.top + Math.max(16, (rect.height || 0) - 16)]
    ];
    for (const [px, py] of points) {
      const hit = findScrollContainerAtPoint(px, py, doc);
      if (hit) return hit;
    }
    return null;
  }
  function isLikelyDynamicId(id) {
    if (!id || typeof id !== "string") return true;
    if (/^\d/.test(id)) return true;
    if (id.includes(":")) return true;
    if (/^[a-z]{1,2}\d{3,}$/i.test(id)) return true;
    if (/[0-9a-f]{8}-[0-9a-f]{4}/i.test(id)) return true;
    return false;
  }
  function escapeCssIdent(str) {
    if (typeof CSS !== "undefined" && typeof CSS.escape === "function") return CSS.escape(str);
    return String(str).replace(/([^\w-])/g, "\\$1");
  }
  function isUniqueSelectorForEl(sel, el, doc) {
    if (!sel || !doc) return false;
    try {
      const matches = doc.querySelectorAll(sel);
      return matches.length === 1 && matches[0] === el;
    } catch (_) {
      return false;
    }
  }
  function getScrollContainerSelector(el, doc = typeof document !== "undefined" ? document : null) {
    if (!el || !doc || el === doc.body || el === doc.documentElement) return null;
    let target = el;
    const root = typeof target.getRootNode === "function" ? target.getRootNode() : null;
    if (root && root !== doc && root.host) return null;
    if (target.id && !isLikelyDynamicId(target.id)) {
      const sel = `#${escapeCssIdent(target.id)}`;
      if (isUniqueSelectorForEl(sel, target, doc)) return sel;
    }
    const testId = target.getAttribute?.("data-testid");
    if (testId) {
      const sel = `[data-testid="${escapeCssIdent(testId)}"]`;
      if (isUniqueSelectorForEl(sel, target, doc)) return sel;
    }
    const role = target.getAttribute?.("role");
    if (role === "main") {
      const sel = '[role="main"]';
      if (isUniqueSelectorForEl(sel, target, doc)) return sel;
    }
    if (target.tagName === "MAIN" && isUniqueSelectorForEl("main", target, doc)) {
      return "main";
    }
    const ariaLabel = target.getAttribute?.("aria-label");
    if (ariaLabel && ariaLabel.length <= 80 && !/[\r\n"\\]/.test(ariaLabel)) {
      const sel = `${target.tagName.toLowerCase()}[aria-label="${escapeCssIdent(ariaLabel)}"]`;
      if (isUniqueSelectorForEl(sel, target, doc)) return sel;
    }
    const parts = [];
    let cur = target;
    let guard = 0;
    while (cur && cur !== doc.body && cur !== doc.documentElement && guard++ < 20) {
      let seg = cur.tagName.toLowerCase();
      if (cur.id && !isLikelyDynamicId(cur.id)) {
        parts.unshift(`#${escapeCssIdent(cur.id)}`);
        const cand2 = parts.join(" > ");
        if (isUniqueSelectorForEl(cand2, target, doc)) return cand2;
        break;
      }
      const parent = cur.parentElement;
      if (parent) {
        const sameTag = Array.from(parent.children).filter((c) => c.tagName === cur.tagName);
        if (sameTag.length > 1) {
          seg += `:nth-of-type(${sameTag.indexOf(cur) + 1})`;
        }
      }
      parts.unshift(seg);
      const cand = parts.join(" > ");
      if (isUniqueSelectorForEl(cand, target, doc)) return cand;
      cur = parent;
    }
    if (parts.length) {
      const rooted = `body > ${parts.join(" > ")}`;
      if (isUniqueSelectorForEl(rooted, target, doc)) return rooted;
      const raw = parts.join(" > ");
      if (isUniqueSelectorForEl(raw, target, doc)) return raw;
    }
    return null;
  }
  function resolveScrollContainer(selStr, cache, doc = typeof document !== "undefined" ? document : null) {
    if (!selStr || selStr === "__window__" || !doc) return null;
    const cached = cache?.get?.(selStr);
    if (cached && cached.isConnected) return cached;
    try {
      const found = doc.querySelector(selStr);
      if (found) cache?.set?.(selStr, found);
      else cache?.delete?.(selStr);
      return found;
    } catch (_) {
      return null;
    }
  }
  function computePinnedAnchor(clientLeft, clientTop, container, win, doc) {
    if (container && container.isConnected && typeof container.getBoundingClientRect === "function") {
      const r = container.getBoundingClientRect();
      const sel = getScrollContainerSelector(container, doc);
      if (sel) {
        return {
          pageX: clientLeft - r.left + (container.scrollLeft || 0),
          pageY: clientTop - r.top + (container.scrollTop || 0),
          scrollSelector: sel
        };
      }
    }
    const { x: winX, y: winY } = getWindowScrollOffset(win, doc);
    return {
      pageX: clientLeft + winX,
      pageY: clientTop + winY,
      scrollSelector: null
    };
  }
  function computePinnedViewportPos(note, container, win, doc) {
    if (note?.scrollSelector) {
      if (container && container.isConnected && typeof container.getBoundingClientRect === "function") {
        const r = container.getBoundingClientRect();
        return {
          left: r.left - (container.scrollLeft || 0) + (note.pageX ?? 0),
          top: r.top - (container.scrollTop || 0) + (note.pageY ?? 0),
          unresolved: false
        };
      }
      return {
        left: note.x ?? 60,
        top: note.y ?? 120,
        unresolved: true
      };
    }
    const { x: winX, y: winY } = getWindowScrollOffset(win, doc);
    return {
      left: (note?.pageX ?? 0) - winX,
      top: (note?.pageY ?? 0) - winY,
      unresolved: false
    };
  }
  function computePinnedContainerClip(noteRect, containerRect) {
    if (!noteRect || !containerRect || containerRect.width <= 0 || containerRect.height <= 0) {
      return { clipPath: "", clippedOut: false };
    }
    const nLeft = noteRect.left;
    const nTop = noteRect.top;
    const nRight = noteRect.right ?? nLeft + (noteRect.width || 0);
    const nBottom = noteRect.bottom ?? nTop + (noteRect.height || 0);
    const cLeft = containerRect.left;
    const cTop = containerRect.top;
    const cRight = containerRect.right ?? cLeft + containerRect.width;
    const cBottom = containerRect.bottom ?? cTop + containerRect.height;
    if (nBottom <= cTop || nTop >= cBottom || nRight <= cLeft || nLeft >= cRight) {
      return { clipPath: "inset(100%)", clippedOut: true };
    }
    const topInset = Math.max(0, Math.round((cTop - nTop) * 10) / 10);
    const rightInset = Math.max(0, Math.round((nRight - cRight) * 10) / 10);
    const bottomInset = Math.max(0, Math.round((nBottom - cBottom) * 10) / 10);
    const leftInset = Math.max(0, Math.round((cLeft - nLeft) * 10) / 10);
    if (topInset === 0 && rightInset === 0 && bottomInset === 0 && leftInset === 0) {
      return { clipPath: "", clippedOut: false };
    }
    return {
      clipPath: `inset(${topInset}px ${rightInset}px ${bottomInset}px ${leftInset}px)`,
      clippedOut: false
    };
  }
  function formatCoord(n) {
    return Number.isInteger(n) ? String(n) : String(Math.round(n * 10) / 10);
  }
  function promoteDrawingIfCrossesContainer(drawing, container, win = typeof window !== "undefined" ? window : null, doc = typeof document !== "undefined" ? document : null, marginPx = 12) {
    if (!drawing || !drawing.scrollSelector || !container || !container.isConnected || typeof container.getBoundingClientRect !== "function") {
      return false;
    }
    const r = container.getBoundingClientRect();
    if (!r || r.width <= 0 || r.height <= 0) return false;
    const cRight = r.right ?? r.left + r.width;
    const cBottom = r.bottom ?? r.top + r.height;
    const baseVx = r.left - (container.scrollLeft || 0);
    const baseVy = r.top - (container.scrollTop || 0);
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    const includePt = (x, y) => {
      if (!Number.isFinite(x) || !Number.isFinite(y)) return;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    };
    if (drawing.type === "path" && typeof drawing.data === "string") {
      const re = /([ML])\s*(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g;
      let m;
      while ((m = re.exec(drawing.data)) !== null) {
        includePt(Number(m[2]), Number(m[3]));
      }
    } else if (drawing.type === "line" || drawing.type === "arrow") {
      includePt(Number(drawing.x1), Number(drawing.y1));
      includePt(Number(drawing.x2), Number(drawing.y2));
    } else if (drawing.type === "ellipse") {
      const cx = Number(drawing.cx);
      const cy = Number(drawing.cy);
      const rx = Number(drawing.rx);
      const ry = Number(drawing.ry);
      includePt(cx - rx, cy - ry);
      includePt(cx + rx, cy + ry);
    } else if (drawing.x !== void 0 && drawing.y !== void 0) {
      const x = Number(drawing.x);
      const y = Number(drawing.y);
      const w = Number(drawing.w) || 0;
      const h = Number(drawing.h) || 0;
      includePt(x, y);
      includePt(x + w, y + h);
    }
    if (!Number.isFinite(minX)) return false;
    const minVx = minX + baseVx;
    const maxVx = maxX + baseVx;
    const minVy = minY + baseVy;
    const maxVy = maxY + baseVy;
    const crosses = minVx < r.left - marginPx || maxVx > cRight + marginPx || minVy < r.top - marginPx || maxVy > cBottom + marginPx;
    if (!crosses) return false;
    const { x: winX, y: winY } = getWindowScrollOffset(win, doc);
    const dx = baseVx + winX;
    const dy = baseVy + winY;
    if (drawing.type === "path" && typeof drawing.data === "string") {
      drawing.data = drawing.data.replace(
        /([ML])\s*(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g,
        (_, cmd, xs, ys) => `${cmd} ${formatCoord(Number(xs) + dx)} ${formatCoord(Number(ys) + dy)}`
      );
    } else if (drawing.type === "line" || drawing.type === "arrow") {
      drawing.x1 = formatCoord(Number(drawing.x1) + dx);
      drawing.y1 = formatCoord(Number(drawing.y1) + dy);
      drawing.x2 = formatCoord(Number(drawing.x2) + dx);
      drawing.y2 = formatCoord(Number(drawing.y2) + dy);
    } else if (drawing.type === "ellipse") {
      drawing.cx = formatCoord(Number(drawing.cx) + dx);
      drawing.cy = formatCoord(Number(drawing.cy) + dy);
    } else if (drawing.x !== void 0 && drawing.y !== void 0) {
      drawing.x = formatCoord(Number(drawing.x) + dx);
      drawing.y = formatCoord(Number(drawing.y) + dy);
    }
    delete drawing.scrollSelector;
    return true;
  }

  // src/content/annotation-history.js
  var NON_TEXT_INPUT_TYPES = /* @__PURE__ */ new Set([
    "button",
    "submit",
    "reset",
    "checkbox",
    "radio",
    "file",
    "image",
    "range",
    "color"
  ]);
  var EDITABLE_ROLES = /* @__PURE__ */ new Set(["textbox", "searchbox", "combobox"]);
  var HOST_APP_TAGS = /* @__PURE__ */ new Set(["CANVAS", "IFRAME", "OBJECT", "EMBED"]);
  var HOST_APP_ROLES = /* @__PURE__ */ new Set(["application", "grid", "treegrid"]);
  var EDITABLE_CONTAINER_SELECTOR = [
    '[contenteditable="true"]',
    '[contenteditable=""]',
    '[contenteditable="plaintext-only"]',
    '[role="textbox"]',
    '[role="searchbox"]',
    ".cm-editor",
    ".monaco-editor",
    ".ace_editor",
    ".ProseMirror",
    ".ql-editor"
  ].join(", ");
  function getDeepActiveElement(doc = typeof document !== "undefined" ? document : null) {
    let active = doc?.activeElement || null;
    const seen = /* @__PURE__ */ new Set();
    while (active && active.shadowRoot && active.shadowRoot.activeElement && !seen.has(active)) {
      seen.add(active);
      active = active.shadowRoot.activeElement;
    }
    return active;
  }
  function isEditableNode(node) {
    if (!node || node.nodeType !== 1) return false;
    const tag = (node.tagName || "").toUpperCase();
    if (tag === "TEXTAREA" || tag === "SELECT") return true;
    if (tag === "INPUT") {
      const type = String(node.type || node.getAttribute?.("type") || "text").toLowerCase();
      return !NON_TEXT_INPUT_TYPES.has(type);
    }
    if (node.isContentEditable) return true;
    const ce = node.getAttribute?.("contenteditable");
    if (ce === "" || ce === "true" || ce === "plaintext-only") return true;
    const role = String(node.getAttribute?.("role") || "").toLowerCase();
    if (EDITABLE_ROLES.has(role)) return true;
    if (node.getAttribute?.("aria-multiline") === "true") return true;
    try {
      if (typeof node.closest === "function" && node.closest(EDITABLE_CONTAINER_SELECTOR)) {
        return true;
      }
    } catch (_) {
    }
    return false;
  }
  function isHostInteractiveAppNode(node) {
    if (!node || node.nodeType !== 1) return false;
    const tag = (node.tagName || "").toUpperCase();
    if (HOST_APP_TAGS.has(tag)) return true;
    const role = String(node.getAttribute?.("role") || "").toLowerCase();
    if (HOST_APP_ROLES.has(role)) return true;
    try {
      if (typeof node.closest === "function" && node.closest('[role="application"], [role="grid"], [role="treegrid"], canvas')) {
        return true;
      }
    } catch (_) {
    }
    return false;
  }
  function getUndoRedoIntent(e) {
    if (!e || e.isComposing || e.altKey || e.defaultPrevented) return null;
    if (!(e.ctrlKey || e.metaKey)) return null;
    const key = String(e.key || "").toLowerCase();
    if (key === "z" && !e.shiftKey) return "undo";
    if (key === "z" && e.shiftKey || key === "y" && !e.shiftKey) return "redo";
    return null;
  }
  function isInsideShadowHost(node, shadowHost) {
    if (!node || !shadowHost) return false;
    if (node === shadowHost) return true;
    try {
      if (typeof shadowHost.contains === "function" && shadowHost.contains(node)) return true;
      const root = typeof node.getRootNode === "function" ? node.getRootNode() : null;
      if (root && root.host === shadowHost) return true;
    } catch (_) {
    }
    return false;
  }
  function shouldHandleAnnotationShortcut(e, ctx = {}) {
    const intent = getUndoRedoIntent(e);
    if (!intent) return null;
    if (intent === "undo" && !ctx.canUndo) return null;
    if (intent === "redo" && !ctx.canRedo) return null;
    const path = typeof e.composedPath === "function" ? e.composedPath() : [e.target];
    const deepActive = getDeepActiveElement(ctx.doc);
    const candidates = [];
    for (const n of path) {
      if (n && n.nodeType === 1) candidates.push(n);
    }
    if (deepActive && deepActive.nodeType === 1 && !candidates.includes(deepActive)) {
      candidates.push(deepActive);
    }
    for (const node of candidates) {
      if (isEditableNode(node)) return null;
    }
    if (ctx.activeTool && ctx.activeTool !== "cursor" || ctx.selectedDrawingId) {
      return intent;
    }
    for (const node of candidates) {
      if (!isInsideShadowHost(node, ctx.shadowHost) && isHostInteractiveAppNode(node)) {
        return null;
      }
    }
    return ctx.isOwned ? intent : null;
  }
  function createAnnotationHistoryManager({ maxSteps = 50 } = {}) {
    const byUrl = /* @__PURE__ */ new Map();
    let ownedUrl = null;
    function ensureBucket(urlKey) {
      const key = String(urlKey || "");
      let bucket = byUrl.get(key);
      if (!bucket) {
        bucket = { undo: [], redo: [] };
        byUrl.set(key, bucket);
      }
      return bucket;
    }
    function serialize(pageDrawings, pageHighlights) {
      return JSON.stringify({
        drawings: Array.isArray(pageDrawings) ? pageDrawings : [],
        highlights: Array.isArray(pageHighlights) ? pageHighlights : []
      });
    }
    return {
      pushSnapshot(urlKey, pageDrawings, pageHighlights) {
        const key = String(urlKey || "");
        const bucket = ensureBucket(key);
        bucket.undo.push(serialize(pageDrawings, pageHighlights));
        if (bucket.undo.length > maxSteps) {
          bucket.undo.splice(0, bucket.undo.length - maxSteps);
        }
        bucket.redo = [];
        ownedUrl = key;
      },
      canUndo(urlKey) {
        const bucket = byUrl.get(String(urlKey || ""));
        return Boolean(bucket && bucket.undo.length > 0);
      },
      canRedo(urlKey) {
        const bucket = byUrl.get(String(urlKey || ""));
        return Boolean(bucket && bucket.redo.length > 0);
      },
      undo(urlKey, curDrawings, curHighlights) {
        const key = String(urlKey || "");
        const bucket = byUrl.get(key);
        if (!bucket || bucket.undo.length === 0) return null;
        bucket.redo.push(serialize(curDrawings, curHighlights));
        if (bucket.redo.length > maxSteps) {
          bucket.redo.splice(0, bucket.redo.length - maxSteps);
        }
        ownedUrl = key;
        return JSON.parse(bucket.undo.pop());
      },
      redo(urlKey, curDrawings, curHighlights) {
        const key = String(urlKey || "");
        const bucket = byUrl.get(key);
        if (!bucket || bucket.redo.length === 0) return null;
        bucket.undo.push(serialize(curDrawings, curHighlights));
        if (bucket.undo.length > maxSteps) {
          bucket.undo.splice(0, bucket.undo.length - maxSteps);
        }
        ownedUrl = key;
        return JSON.parse(bucket.redo.pop());
      },
      claimOwnership(urlKey) {
        ownedUrl = String(urlKey || "");
      },
      releaseOwnership() {
        ownedUrl = null;
      },
      isOwned(urlKey) {
        return ownedUrl !== null && ownedUrl === String(urlKey || "");
      }
    };
  }
  function createAnnotationUndoController({
    getCurrentUrl,
    getDrawings,
    setDrawings,
    getHighlights,
    setHighlights,
    normUrl: normUrl2,
    clearSelection,
    saveDrawings,
    renderDrawings,
    saveHighlights,
    queryAllHighlightEls: queryAllHighlightEls2,
    paintMissingPageHighlights,
    syncHighlightKeepAliveObserver,
    getActiveTool,
    getSelectedDrawingId,
    maxSteps = 50
  }) {
    const history = createAnnotationHistoryManager({ maxSteps });
    function getPageAnnotations(cur = getCurrentUrl()) {
      return {
        pageDrawings: getDrawings().filter((d) => normUrl2(d.url) === cur),
        pageHighlights: getHighlights().filter((h) => normUrl2(h.url) === cur)
      };
    }
    function saveSnapshot(preCaptured) {
      const cur = getCurrentUrl();
      const snap = preCaptured || getPageAnnotations(cur);
      history.pushSnapshot(cur, snap.pageDrawings, snap.pageHighlights);
    }
    function applySnapshot(cur, snap) {
      if (!snap) return;
      setDrawings(getDrawings().filter((d) => normUrl2(d.url) !== cur).concat(snap.drawings || []));
      clearSelection();
      saveDrawings();
      renderDrawings(true);
      const nextHls = snap.highlights || [];
      setHighlights(getHighlights().filter((h) => normUrl2(h.url) !== cur).concat(nextHls));
      saveHighlights();
      const nextIds = new Set(nextHls.map((h) => h.id));
      queryAllHighlightEls2(".webnote-hl").forEach((el) => {
        const id = el.dataset?.wn;
        if (!id || !nextIds.has(id)) {
          const parent = el.parentNode;
          if (!parent) return;
          while (el.firstChild) parent.insertBefore(el.firstChild, el);
          el.remove();
          parent.normalize();
        }
      });
      paintMissingPageHighlights();
      syncHighlightKeepAliveObserver();
    }
    function performUndo() {
      const cur = getCurrentUrl();
      const { pageDrawings, pageHighlights } = getPageAnnotations(cur);
      const prev = history.undo(cur, pageDrawings, pageHighlights);
      if (prev) applySnapshot(cur, prev);
    }
    function performRedo() {
      const cur = getCurrentUrl();
      const { pageDrawings, pageHighlights } = getPageAnnotations(cur);
      const next = history.redo(cur, pageDrawings, pageHighlights);
      if (next) applySnapshot(cur, next);
    }
    function handleKeydown(e) {
      const cur = getCurrentUrl();
      const host = document.querySelector("#webnote-shadow-host");
      const intent = shouldHandleAnnotationShortcut(e, {
        activeTool: getActiveTool(),
        selectedDrawingId: getSelectedDrawingId(),
        canUndo: history.canUndo(cur),
        canRedo: history.canRedo(cur),
        isOwned: history.isOwned(cur),
        shadowHost: host,
        doc: document
      });
      if (intent === "undo") {
        e.preventDefault();
        e.stopImmediatePropagation();
        performUndo();
        return true;
      }
      if (intent === "redo") {
        e.preventDefault();
        e.stopImmediatePropagation();
        performRedo();
        return true;
      }
      return false;
    }
    function bindHostOwnershipRelease(signal = null) {
      document.addEventListener("pointerdown", (e) => {
        if (getActiveTool() !== "cursor") return;
        const host = document.querySelector("#webnote-shadow-host");
        const path = e.composedPath ? e.composedPath() : [e.target];
        if (host && path.some((n) => n === host)) return;
        history.releaseOwnership();
      }, signal ? { capture: true, signal } : true);
    }
    return {
      getPageAnnotations,
      saveSnapshot,
      performUndo,
      performRedo,
      handleKeydown,
      bindHostOwnershipRelease,
      releaseOwnership: () => history.releaseOwnership()
    };
  }

  // src/content/storage-sync.js
  function createStorageSyncController({
    getShadow,
    getNotes,
    setNotes,
    getGlobalNotes,
    setGlobalNotes,
    getHighlights,
    setHighlights,
    getDrawings,
    setDrawings,
    getRules,
    setRules,
    getToolbarState,
    setToolbarState,
    getSidebarPrefs,
    getVideoSourcePrefs,
    setVideoSourcePrefs,
    getOnboardingTourActive,
    setOnboardingPending,
    setOnboardingDone,
    isToolbarDragging,
    isExtensionContextValid,
    cleanupOnContextInvalidated,
    destroyNoteElement,
    renderNote,
    applyPageNotesVisibility,
    applyToolbarStateToDOM,
    updateSidebarList,
    updateBadge,
    unwrapHighlights,
    restoreHighlights,
    renderDrawings,
    syncDemoNoteLocale,
    applyContentI18n
  }) {
    let storageQueue = Promise.resolve();
    function enqueueStorageWrite(task) {
      storageQueue = storageQueue.then(() => {
        if (!isExtensionContextValid()) {
          cleanupOnContextInvalidated();
          return;
        }
        return task();
      }).catch((err) => {
        if (/Extension context invalidated/i.test(String(err?.message || err || ""))) {
          cleanupOnContextInvalidated();
          return;
        }
        console.warn("[WebNote] Storage write error:", err);
      });
      return storageQueue;
    }
    function syncGlobalNotesFromStorage(newGlobals) {
      const prevById = new Map(getGlobalNotes().map((n) => [n.id, n]));
      const pendingUpdates = [];
      const nextGlobals = [];
      (newGlobals || []).forEach((raw) => {
        const migrated = migrateNote({ ...raw, scope: "global" });
        const existing = prevById.get(migrated.id);
        if (existing) {
          nextGlobals.push(existing);
          pendingUpdates.push({ existing, migrated });
        } else {
          nextGlobals.push(migrated);
          pendingUpdates.push({ existing: migrated, migrated, isNew: true });
        }
      });
      setGlobalNotes(nextGlobals);
      const shadow = getShadow();
      if (!shadow) {
        pendingUpdates.forEach(({ existing, migrated, isNew }) => {
          if (!isNew) Object.assign(existing, migrated);
        });
        return;
      }
      const activeIds = new Set(nextGlobals.map((n) => n.id));
      shadow.querySelectorAll('.webnote-sticky[data-scope="global"]').forEach((el) => {
        const id = el.id.replace("note-", "");
        if (!activeIds.has(id)) destroyNoteElement(el);
      });
      pendingUpdates.forEach(({ existing, migrated, isNew }) => {
        const el = shadow.querySelector(`#note-${existing.id}`);
        if (!el) {
          if (!isNew) Object.assign(existing, migrated);
          renderNote(existing);
          applyPageNotesVisibility();
        } else if (!el.contains(shadow.activeElement)) {
          if (el._wnSyncExternal) el._wnSyncExternal(migrated);
          else if (!isNew) Object.assign(existing, migrated);
        }
      });
      updateSidebarList();
      updateBadge();
    }
    function syncPageNotesFromStorage(newNotes) {
      const prevById = new Map(getNotes().map((n) => [n.id, n]));
      const pendingUpdates = [];
      const nextNotes = [];
      (newNotes || []).forEach((raw) => {
        const migrated = migrateNote({ ...raw, scope: raw.scope || "page" });
        const existing = prevById.get(migrated.id);
        if (existing) {
          nextNotes.push(existing);
          pendingUpdates.push({ existing, migrated });
        } else {
          nextNotes.push(migrated);
          pendingUpdates.push({ existing: migrated, migrated, isNew: true });
        }
      });
      setNotes(nextNotes);
      const shadow = getShadow();
      if (!shadow) {
        pendingUpdates.forEach(({ existing, migrated, isNew }) => {
          if (!isNew) Object.assign(existing, migrated);
        });
        return;
      }
      const cur = normUrl(location.href);
      const curIdSet = /* @__PURE__ */ new Set();
      pendingUpdates.forEach(({ existing, migrated, isNew }) => {
        if (normUrl(existing.url) !== cur) {
          if (!isNew) Object.assign(existing, migrated);
          return;
        }
        curIdSet.add(existing.id);
        const el = shadow.querySelector(`#note-${existing.id}`);
        if (!el) {
          if (!isNew) Object.assign(existing, migrated);
          renderNote(existing);
          applyPageNotesVisibility();
        } else if (!el.contains(shadow.activeElement)) {
          if (el._wnSyncExternal) el._wnSyncExternal(migrated);
          else if (!isNew) Object.assign(existing, migrated);
        }
      });
      shadow.querySelectorAll('.webnote-sticky[data-scope="page"]').forEach((el) => {
        const id = el.id.replace("note-", "");
        if (!curIdSet.has(id)) destroyNoteElement(el);
      });
      updateSidebarList();
      updateBadge();
    }
    function saveGlobalNotes() {
      return enqueueStorageWrite(() => {
        const snapshot = getGlobalNotes().map((n) => ({ ...n, scope: "global", pinned: false }));
        return chrome.storage.local.set({ global_notes: snapshot });
      });
    }
    function savePageNotes() {
      const cur = normUrl(location.href);
      return enqueueStorageWrite(async () => {
        const localPageNotes = getNotes().filter((n) => normUrl(n.url) === cur).map((n) => ({ ...n, scope: "page" }));
        const data = await chrome.storage.local.get("notes");
        const otherNotes = (data.notes || []).filter((n) => normUrl(n.url) !== cur);
        const merged = [...otherNotes, ...localPageNotes];
        await chrome.storage.local.set({ notes: merged });
      });
    }
    function saveNote(note) {
      return note && note.scope === "global" ? saveGlobalNotes() : savePageNotes();
    }
    function saveNotes() {
      return Promise.all([saveGlobalNotes(), savePageNotes()]);
    }
    function saveSidebarPrefs() {
      const { sidebarSort, sidebarGroup } = getSidebarPrefs();
      return enqueueStorageWrite(() => chrome.storage.local.set({ sidebarSort, sidebarGroup }));
    }
    function saveToolbarState() {
      const snapshot = { ...getToolbarState() };
      return enqueueStorageWrite(() => chrome.storage.local.set({ toolbarState: snapshot }));
    }
    function saveDrawings() {
      const cur = normUrl(location.href);
      const localDr = getDrawings().filter((d) => normUrl(d.url) === cur);
      return enqueueStorageWrite(async () => {
        const data = await chrome.storage.local.get("drawings");
        const others = (data.drawings || []).filter((d) => normUrl(d.url) !== cur);
        const merged = [...others, ...localDr];
        setDrawings(merged);
        await chrome.storage.local.set({ drawings: merged });
      });
    }
    function deleteNoteInstance(note) {
      if (!note) return;
      const wasGlobal = note.scope === "global";
      setNotes(getNotes().filter((n) => n.id !== note.id));
      setGlobalNotes(getGlobalNotes().filter((n) => n.id !== note.id));
      destroyNoteElement(getShadow()?.querySelector(`#note-${note.id}`));
      if (wasGlobal) saveGlobalNotes();
      else savePageNotes();
      updateSidebarList();
      updateBadge();
    }
    function bindStorageChangeListener() {
      if (!chrome?.storage?.onChanged) return;
      chrome.storage.onChanged.addListener((changes, area) => {
        if (!isExtensionContextValid()) {
          cleanupOnContextInvalidated();
          return;
        }
        if (area !== "local") return;
        if (changes.global_notes) {
          syncGlobalNotesFromStorage(changes.global_notes.newValue || []);
        }
        if (changes.notes) {
          syncPageNotesFromStorage(changes.notes.newValue || []);
        }
        if (changes.toolbarState && !isToolbarDragging()) {
          const next = changes.toolbarState.newValue;
          if (next && typeof next === "object") {
            setToolbarState({ x: null, y: 20, min: true, vert: false, hidden: false, ...next });
            applyToolbarStateToDOM(getShadow()?.querySelector("#webnote-drawbar"), { instant: true });
          }
        }
        if (changes.rules) {
          setRules(changes.rules.newValue || { hiddenUrls: [] });
          applyPageNotesVisibility();
          applyToolbarStateToDOM(getShadow()?.querySelector("#webnote-drawbar"), { instant: true });
        }
        if (changes.highlights) {
          const cur = normUrl(location.href);
          const prevJson = canonicalJson(getHighlights().filter((h) => normUrl(h.url) === cur));
          const nextHighlights = changes.highlights.newValue || [];
          setHighlights(nextHighlights);
          const nextJson = canonicalJson(nextHighlights.filter((h) => normUrl(h.url) === cur));
          if (nextJson !== prevJson) {
            unwrapHighlights();
            restoreHighlights();
          }
        }
        if (changes.drawings) {
          setDrawings(changes.drawings.newValue || []);
          renderDrawings();
        }
        if (changes.videoSourcePrefs) {
          setVideoSourcePrefs(
            changes.videoSourcePrefs.newValue && typeof changes.videoSourcePrefs.newValue === "object" ? changes.videoSourcePrefs.newValue : {}
          );
        }
        if (changes.onboardingPending) {
          setOnboardingPending(!!changes.onboardingPending.newValue);
        }
        if (changes.onboardingDone) {
          setOnboardingDone(!!changes.onboardingDone.newValue);
        }
        if (changes.uiLanguage) {
          const prevTitle = getTourDemoTitle(t2);
          const prevContent = getTourDemoContent(t2);
          setLocaleFromPref(changes.uiLanguage.newValue, chrome.i18n?.getUILanguage?.() || navigator?.language || "");
          if (getOnboardingTourActive()) syncDemoNoteLocale(prevTitle, prevContent);
          applyContentI18n();
        }
      });
    }
    return {
      enqueueStorageWrite,
      syncGlobalNotesFromStorage,
      syncPageNotesFromStorage,
      deleteNoteInstance,
      saveGlobalNotes,
      savePageNotes,
      saveNote,
      saveNotes,
      saveSidebarPrefs,
      saveToolbarState,
      saveDrawings,
      bindStorageChangeListener
    };
  }

  // src/content/drawing-renderer.js
  function createDrawingRenderer({
    getShadow,
    getDrawings,
    setDrawings,
    getActiveTool,
    getSelectedDrawingId,
    setSelectedDrawingId,
    isEraserDragging,
    makeClipId,
    saveDrawingSnapshot,
    getPageAnnotations,
    saveDrawings,
    syncDrawingScrollTransforms
  }) {
    let lastRenderedDrawingsKey = "";
    function updateArrowHead(headEl, d) {
      const x1 = parseFloat(d.x1);
      const y1 = parseFloat(d.y1);
      const x2 = parseFloat(d.x2);
      const y2 = parseFloat(d.y2);
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const L = 15;
      const alpha = 0.5;
      const h1x = x2 + L * Math.cos(angle + Math.PI - alpha);
      const h1y = y2 + L * Math.sin(angle + Math.PI - alpha);
      const h2x = x2 + L * Math.cos(angle + Math.PI + alpha);
      const h2y = y2 + L * Math.sin(angle + Math.PI + alpha);
      headEl.setAttribute("d", `M ${h1x} ${h1y} L ${x2} ${y2} L ${h2x} ${h2y}`);
    }
    function renderDrawings(force = false) {
      const svg = getShadow()?.querySelector("#webnote-drawing-board");
      if (!svg) return;
      const cur = normUrl(location.href);
      const drawings = getDrawings();
      const curDrawings = drawings.filter((d) => normUrl(d.url) === cur);
      const selectedDrawingId = getSelectedDrawingId();
      const nextKey = JSON.stringify({ cur, selectedDrawingId, curDrawings });
      if (!force && nextKey === lastRenderedDrawingsKey && (svg.childNodes.length > 0 || curDrawings.length === 0)) {
        return;
      }
      lastRenderedDrawingsKey = nextKey;
      svg.innerHTML = "";
      const svgNS = "http://www.w3.org/2000/svg";
      const defs = document.createElementNS(svgNS, "defs");
      svg.appendChild(defs);
      const groupMap = /* @__PURE__ */ new Map();
      const getGroupForDrawing = (d) => {
        const key = d.scrollSelector || "__window__";
        if (groupMap.has(key)) return groupMap.get(key);
        const g = document.createElementNS(svgNS, "g");
        g.setAttribute("class", "wn-draw-group");
        g.setAttribute("data-scroll-key", key);
        if (key !== "__window__") {
          const clipId = makeClipId(key);
          const cp = document.createElementNS(svgNS, "clipPath");
          cp.setAttribute("id", clipId);
          const cr = document.createElementNS(svgNS, "rect");
          cr.setAttribute("x", "0");
          cr.setAttribute("y", "0");
          cr.setAttribute("width", "0");
          cr.setAttribute("height", "0");
          cp.appendChild(cr);
          defs.appendChild(cp);
          const outer = document.createElementNS(svgNS, "g");
          outer.setAttribute("clip-path", `url(#${clipId})`);
          outer.appendChild(g);
          svg.appendChild(outer);
        } else {
          svg.appendChild(g);
        }
        groupMap.set(key, g);
        return g;
      };
      const activeTool = getActiveTool();
      curDrawings.forEach((d) => {
        const targetGroup = getGroupForDrawing(d);
        const tag = d.type === "arrow" ? "g" : d.type === "sticker" ? "text" : d.type === "blur" || d.type.startsWith("censor-") ? "foreignObject" : d.type;
        const el = document.createElementNS(svgNS, tag);
        if (d.type !== "sticker" && d.type !== "blur" && !d.type.startsWith("censor-")) {
          el.setAttribute("stroke", d.color);
          el.setAttribute("stroke-width", "4");
          el.setAttribute("fill", d.type === "path" ? "none" : "transparent");
        }
        el.style.pointerEvents = d.type === "rect" || d.type === "ellipse" || d.type === "path" || d.type === "line" || d.type === "arrow" ? "stroke" : "all";
        el.dataset.id = d.id;
        if (d.type === "path") {
          el.setAttribute("stroke-linecap", "round");
          el.setAttribute("stroke-linejoin", "round");
          el.setAttribute("d", d.data);
        } else if (d.type === "rect") {
          el.setAttribute("x", d.x);
          el.setAttribute("y", d.y);
          el.setAttribute("width", d.w);
          el.setAttribute("height", d.h);
        } else if (d.type === "blur" || d.type.startsWith("censor-")) {
          el.setAttribute("x", d.x);
          el.setAttribute("y", d.y);
          el.setAttribute("width", d.w);
          el.setAttribute("height", d.h);
          let html = "";
          if (d.type === "censor-glass" || d.type === "blur") {
            html = '<div style="width:100%; height:100%; backdrop-filter: blur(20px) saturate(160%); -webkit-backdrop-filter: blur(20px) saturate(160%); background-color: rgba(255, 255, 255, 0.15); border: 1.5px dashed rgba(99, 102, 241, 0.45); border-radius: 4px; pointer-events: none; box-shadow: 0 4px 30px rgba(0, 0, 0, 0.03);"></div>';
          } else if (d.type === "censor-solid") {
            html = '<div style="width:100%; height:100%; background: #0f172a; border: 1.5px dashed rgba(255, 255, 255, 0.3); border-radius: 4px; pointer-events: none;"></div>';
          }
          el.innerHTML = html;
        } else if (d.type === "ellipse") {
          el.setAttribute("cx", d.cx);
          el.setAttribute("cy", d.cy);
          el.setAttribute("rx", d.rx);
          el.setAttribute("ry", d.ry);
        } else if (d.type === "line") {
          el.setAttribute("stroke-linecap", "round");
          el.setAttribute("x1", d.x1);
          el.setAttribute("y1", d.y1);
          el.setAttribute("x2", d.x2);
          el.setAttribute("y2", d.y2);
        } else if (d.type === "sticker") {
          el.textContent = d.text;
          el.setAttribute("x", d.x);
          el.setAttribute("y", d.y);
          el.setAttribute("font-size", d.size || "36");
          el.setAttribute("text-anchor", "middle");
          el.setAttribute("dominant-baseline", "middle");
          el.style.userSelect = "none";
        } else if (d.type === "arrow") {
          const line = document.createElementNS(svgNS, "line");
          line.setAttribute("x1", d.x1);
          line.setAttribute("y1", d.y1);
          line.setAttribute("x2", d.x2);
          line.setAttribute("y2", d.y2);
          line.setAttribute("stroke-linecap", "round");
          const head = document.createElementNS(svgNS, "path");
          head.setAttribute("stroke-linecap", "round");
          head.setAttribute("stroke-linejoin", "round");
          head.setAttribute("fill", "none");
          updateArrowHead(head, d);
          el.appendChild(line);
          el.appendChild(head);
        }
        const eraseSelf = () => {
          saveDrawingSnapshot();
          setDrawings(getDrawings().filter((x) => x.id !== d.id));
          saveDrawings();
          el.remove();
        };
        el.addEventListener("mouseenter", () => {
          if (getActiveTool() === "eraser" && isEraserDragging()) {
            eraseSelf();
          }
        });
        el.addEventListener("mousedown", (e) => {
          const curTool = getActiveTool();
          if (curTool === "eraser") {
            e.stopPropagation();
            eraseSelf();
          } else if (curTool === "cursor") {
            e.stopPropagation();
            const sX = e.clientX;
            const sY = e.clientY;
            const initialD = JSON.parse(JSON.stringify(d));
            const preDragSnap = getPageAnnotations();
            let dragRecorded = false;
            const mv = (me) => {
              const dx = me.clientX - sX;
              const dy = me.clientY - sY;
              if (!dragRecorded && (dx !== 0 || dy !== 0)) {
                dragRecorded = true;
                saveDrawingSnapshot(preDragSnap);
              }
              if (d.type === "path") {
                const initParts = initialD.data.split(" ");
                const parts = initParts.slice();
                for (let i = 1; i < parts.length; i += 3) {
                  if (!isNaN(parts[i])) parts[i] = (parseFloat(initParts[i]) + dx).toFixed(1);
                  if (!isNaN(parts[i + 1])) parts[i + 1] = (parseFloat(initParts[i + 1]) + dy).toFixed(1);
                }
                d.data = parts.join(" ");
                el.setAttribute("d", d.data);
              } else if (d.type === "rect" || d.type === "blur" || d.type.startsWith("censor-")) {
                d.x = (parseFloat(initialD.x) + dx).toFixed(1);
                d.y = (parseFloat(initialD.y) + dy).toFixed(1);
                el.setAttribute("x", d.x);
                el.setAttribute("y", d.y);
              } else if (d.type === "ellipse") {
                d.cx = (parseFloat(initialD.cx) + dx).toFixed(1);
                d.cy = (parseFloat(initialD.cy) + dy).toFixed(1);
                el.setAttribute("cx", d.cx);
                el.setAttribute("cy", d.cy);
              } else if (d.type === "sticker") {
                d.x = (parseFloat(initialD.x) + dx).toFixed(1);
                d.y = (parseFloat(initialD.y) + dy).toFixed(1);
                el.setAttribute("x", d.x);
                el.setAttribute("y", d.y);
              } else if (d.type === "line" || d.type === "arrow") {
                d.x1 = (parseFloat(initialD.x1) + dx).toFixed(1);
                d.y1 = (parseFloat(initialD.y1) + dy).toFixed(1);
                d.x2 = (parseFloat(initialD.x2) + dx).toFixed(1);
                d.y2 = (parseFloat(initialD.y2) + dy).toFixed(1);
                if (d.type === "line") {
                  el.setAttribute("x1", d.x1);
                  el.setAttribute("y1", d.y1);
                  el.setAttribute("x2", d.x2);
                  el.setAttribute("y2", d.y2);
                } else {
                  el.childNodes[0].setAttribute("x1", d.x1);
                  el.childNodes[0].setAttribute("y1", d.y1);
                  el.childNodes[0].setAttribute("x2", d.x2);
                  el.childNodes[0].setAttribute("y2", d.y2);
                  updateArrowHead(el.childNodes[1], d);
                }
              }
            };
            const up = () => {
              saveDrawings();
              window.removeEventListener("mousemove", mv);
              window.removeEventListener("mouseup", up);
            };
            if (getSelectedDrawingId() !== d.id) {
              setSelectedDrawingId(d.id);
              renderDrawings();
            }
            window.addEventListener("mousemove", mv);
            window.addEventListener("mouseup", up);
          }
        });
        targetGroup.appendChild(el);
        if (activeTool === "cursor" && d.id === selectedDrawingId && (d.type === "rect" || d.type === "ellipse" || d.type === "blur" || d.type.startsWith("censor-"))) {
          const handle = document.createElementNS(svgNS, "circle");
          handle.setAttribute("fill", "#fff");
          handle.setAttribute("stroke", "#6366f1");
          handle.setAttribute("stroke-width", "2");
          handle.setAttribute("r", "6");
          handle.style.cursor = "nwse-resize";
          handle.style.pointerEvents = "all";
          const updateHandlePos = () => {
            if (d.type === "rect" || d.type === "blur" || d.type.startsWith("censor-")) {
              handle.setAttribute("cx", parseFloat(d.x) + parseFloat(d.w));
              handle.setAttribute("cy", parseFloat(d.y) + parseFloat(d.h));
            } else if (d.type === "ellipse") {
              handle.setAttribute("cx", parseFloat(d.cx) + parseFloat(d.rx));
              handle.setAttribute("cy", parseFloat(d.cy) + parseFloat(d.ry));
            }
          };
          updateHandlePos();
          handle.addEventListener("mousedown", (e) => {
            e.stopPropagation();
            const sX = e.clientX;
            const sY = e.clientY;
            const initialD = JSON.parse(JSON.stringify(d));
            const preResizeSnap = getPageAnnotations();
            let resizeRecorded = false;
            const mv = (me) => {
              const dx = me.clientX - sX;
              const dy = me.clientY - sY;
              if (!resizeRecorded && (dx !== 0 || dy !== 0)) {
                resizeRecorded = true;
                saveDrawingSnapshot(preResizeSnap);
              }
              if (d.type === "rect" || d.type === "blur" || d.type.startsWith("censor-")) {
                d.w = Math.max(10, parseFloat(initialD.w) + dx).toFixed(1);
                d.h = Math.max(10, parseFloat(initialD.h) + dy).toFixed(1);
                el.setAttribute("width", d.w);
                el.setAttribute("height", d.h);
              } else {
                d.rx = Math.max(5, parseFloat(initialD.rx) + dx).toFixed(1);
                d.ry = Math.max(5, parseFloat(initialD.ry) + dy).toFixed(1);
                el.setAttribute("rx", d.rx);
                el.setAttribute("ry", d.ry);
              }
              updateHandlePos();
            };
            const up = () => {
              saveDrawings();
              window.removeEventListener("mousemove", mv);
              window.removeEventListener("mouseup", up);
            };
            window.addEventListener("mousemove", mv);
            window.addEventListener("mouseup", up);
          });
          targetGroup.appendChild(handle);
        }
        if (activeTool === "cursor" && d.id === selectedDrawingId && d.type === "sticker") {
          const handle = document.createElementNS(svgNS, "circle");
          handle.setAttribute("fill", "#fff");
          handle.setAttribute("stroke", "#6366f1");
          handle.setAttribute("stroke-width", "2");
          handle.setAttribute("r", "6");
          handle.style.cursor = "nwse-resize";
          handle.style.pointerEvents = "all";
          const updateHandlePos = () => {
            handle.setAttribute("cx", parseFloat(d.x) + parseFloat(d.size || 36) / 2);
            handle.setAttribute("cy", parseFloat(d.y) + parseFloat(d.size || 36) / 2);
          };
          updateHandlePos();
          handle.addEventListener("mousedown", (e) => {
            e.stopPropagation();
            const sX = e.clientX;
            const initialSize = parseFloat(d.size || 36);
            const preStickerSnap = getPageAnnotations();
            let stickerRecorded = false;
            const mv = (me) => {
              const dx = me.clientX - sX;
              if (!stickerRecorded && dx !== 0) {
                stickerRecorded = true;
                saveDrawingSnapshot(preStickerSnap);
              }
              d.size = Math.max(16, Math.min(120, initialSize + dx * 2)).toFixed(1);
              el.setAttribute("font-size", d.size);
              updateHandlePos();
            };
            const up = () => {
              saveDrawings();
              window.removeEventListener("mousemove", mv);
              window.removeEventListener("mouseup", up);
            };
            window.addEventListener("mousemove", mv);
            window.addEventListener("mouseup", up);
          });
          targetGroup.appendChild(handle);
        }
        if (activeTool === "cursor" && d.id === selectedDrawingId && (d.type === "line" || d.type === "arrow")) {
          [1, 2].forEach((i) => {
            const h = document.createElementNS(svgNS, "circle");
            h.setAttribute("fill", "#fff");
            h.setAttribute("stroke", "#6366f1");
            h.setAttribute("stroke-width", "2");
            h.setAttribute("r", "6");
            h.style.cursor = "move";
            h.style.pointerEvents = "all";
            h.setAttribute("cx", d[`x${i}`]);
            h.setAttribute("cy", d[`y${i}`]);
            h.addEventListener("mousedown", (e) => {
              e.stopPropagation();
              const sX = e.clientX;
              const sY = e.clientY;
              const initValX = parseFloat(d[`x${i}`]);
              const initValY = parseFloat(d[`y${i}`]);
              const preEndSnap = getPageAnnotations();
              let endRecorded = false;
              const mv = (me) => {
                if (!endRecorded && (me.clientX !== sX || me.clientY !== sY)) {
                  endRecorded = true;
                  saveDrawingSnapshot(preEndSnap);
                }
                d[`x${i}`] = (initValX + (me.clientX - sX)).toFixed(1);
                d[`y${i}`] = (initValY + (me.clientY - sY)).toFixed(1);
                h.setAttribute("cx", d[`x${i}`]);
                h.setAttribute("cy", d[`y${i}`]);
                if (d.type === "line") {
                  el.setAttribute(`x${i}`, d[`x${i}`]);
                  el.setAttribute(`y${i}`, d[`y${i}`]);
                } else {
                  el.childNodes[0].setAttribute(`x${i}`, d[`x${i}`]);
                  el.childNodes[0].setAttribute(`y${i}`, d[`y${i}`]);
                  updateArrowHead(el.childNodes[1], d);
                }
              };
              const up = () => {
                saveDrawings();
                window.removeEventListener("mousemove", mv);
                window.removeEventListener("mouseup", up);
              };
              window.addEventListener("mousemove", mv);
              window.addEventListener("mouseup", up);
            });
            targetGroup.appendChild(h);
          });
        }
      });
      syncDrawingScrollTransforms();
    }
    return {
      renderDrawings,
      resetRenderCache: () => {
        lastRenderedDrawingsKey = "";
      }
    };
  }

  // src/content/drawing-toolbar.js
  function setupDrawingToolbar({
    svg,
    bar,
    shadow,
    lifecycleSignal,
    annotationHistory,
    getActiveTool,
    setActiveTool,
    setActiveColor,
    getSelectedDrawingId,
    setSelectedDrawingId,
    getToolbarState,
    setIsToolbarDragging,
    getDrawings,
    setDrawings,
    getHighlights,
    setHighlights,
    getOnboardingPending,
    getOnboardingDone,
    getOnboardingTourActive,
    startOnboardingTour,
    getDeepWebpageSelection,
    setLastPageRange,
    addHighlight,
    unwrapHighlights,
    saveHighlights,
    syncHighlightKeepAliveObserver,
    saveDrawingSnapshot,
    saveDrawings,
    renderDrawings,
    closeDropdowns,
    measureToolbarExpandedSize,
    getClampedToolbarCoords,
    saveToolbarState,
    toggleSidebar,
    bindLongPressPlus,
    createNote,
    performUndo,
    performRedo,
    startScreenshotMode
  }) {
    const tools = bar.querySelectorAll(".db-tool[data-tool]");
    const moreMenuBtn = bar.querySelector("#db-more-menu");
    const setTool = (toolName) => {
      setActiveTool(toolName);
      tools.forEach((b) => {
        if (b.dataset.tool === toolName) b.classList.add("active");
        else b.classList.remove("active");
      });
      if (moreMenuBtn) {
        moreMenuBtn.classList.toggle("active", toolName === "eraser" || toolName.startsWith("sticker-"));
      }
      const needsSurface = ["draw", "rect", "ellipse", "line", "eraser", "arrow", "blur"].includes(toolName) || toolName.startsWith("sticker-") || toolName.startsWith("censor-");
      svg.style.pointerEvents = needsSurface ? "all" : "none";
      svg.classList.toggle("wn-passthrough", !needsSurface);
      svg.style.userSelect = needsSurface ? "none" : "auto";
      svg.style.cursor = toolName === "cursor" ? "default" : toolName === "highlight" ? "text" : "crosshair";
    };
    let pendingHighlightSel = null;
    tools.forEach((btn) => {
      if (btn.dataset.tool === "highlight") {
        btn.addEventListener("mousedown", (e) => {
          e.preventDefault();
          const deep = getDeepWebpageSelection();
          pendingHighlightSel = deep && deep.text && deep.text.trim() ? { range: deep.range ? deep.range.cloneRange() : null, text: deep.text, selection: deep.selection } : null;
        });
      }
      btn.onclick = () => {
        const toolName = btn.dataset.tool;
        setTool(toolName);
        if (toolName === "highlight" && pendingHighlightSel) {
          const snap = pendingHighlightSel;
          pendingHighlightSel = null;
          setLastPageRange(snap.range);
          addHighlight(snap.text);
          try {
            snap.selection?.removeAllRanges();
          } catch (_) {
          }
        }
      };
    });
    window.addEventListener("keydown", (e) => {
      if (annotationHistory.handleKeydown(e)) return;
      const path = e.composedPath ? e.composedPath() : [e.target];
      if (path.some((n) => n && (n.tagName === "INPUT" || n.tagName === "TEXTAREA" || n.isContentEditable))) return;
      if (e.key === "Escape") {
        shadow?.querySelectorAll(".db-sub-menu").forEach((m) => m.classList.add("hidden"));
        closeDropdowns();
        if (getActiveTool() !== "cursor") {
          setTool("cursor");
        }
      }
      const selId = getSelectedDrawingId();
      if ((e.key === "Delete" || e.key === "Backspace") && selId) {
        e.preventDefault();
        saveDrawingSnapshot();
        setDrawings(getDrawings().filter((d) => d.id !== selId));
        setSelectedDrawingId(null);
        saveDrawings();
        renderDrawings();
      }
    }, { capture: true, signal: lifecycleSignal });
    const fullBar = bar.querySelector(".db-full");
    const minIcon = bar.querySelector(".db-min-icon");
    minIcon.onclick = () => {
      if (minIcon.dataset.dragged === "true") {
        minIcon.dataset.dragged = "false";
        return;
      }
      const toolbarState = getToolbarState();
      const { w, h } = measureToolbarExpandedSize(bar, toolbarState.vert);
      bar.style.width = "40px";
      bar.style.height = "40px";
      bar.classList.remove("minimized");
      void bar.offsetWidth;
      const vis = getClampedToolbarCoords(w, h);
      if (vis) {
        bar.style.left = `${vis.x}px`;
        bar.style.top = `${vis.y}px`;
        bar.style.right = "auto";
        bar.style.bottom = "auto";
        bar.style.transform = "none";
      }
      bar.style.width = `${w}px`;
      bar.style.height = `${h}px`;
      setTimeout(() => {
        if (!bar.classList.contains("minimized")) {
          bar.style.width = "";
          bar.style.height = "";
        }
      }, 600);
      toolbarState.min = false;
      saveToolbarState();
      if (getOnboardingPending() && !getOnboardingDone() && !getOnboardingTourActive()) {
        setTimeout(() => startOnboardingTour(), 360);
      }
    };
    bar.querySelector(".db-btn-clear").onclick = () => {
      if (confirm(t2("common.confirmClearDrawings"))) {
        const cur = normUrl(location.href);
        saveDrawingSnapshot();
        setDrawings(getDrawings().filter((d) => normUrl(d.url) !== cur));
        setHighlights(getHighlights().filter((h) => normUrl(h.url) !== cur));
        unwrapHighlights();
        saveHighlights();
        syncHighlightKeepAliveObserver();
        saveDrawings();
        renderDrawings(true);
      }
    };
    bar.querySelector(".db-btn-min").onclick = () => {
      if (getActiveTool() !== "cursor") setTool("cursor");
      bar.style.width = bar.offsetWidth + "px";
      bar.style.height = bar.offsetHeight + "px";
      void bar.offsetWidth;
      getToolbarState().min = true;
      bar.classList.add("minimized");
      bar.style.width = "40px";
      bar.style.height = "40px";
      const vis = getClampedToolbarCoords(40, 40);
      if (vis) {
        bar.style.left = `${vis.x}px`;
        bar.style.top = `${vis.y}px`;
      }
      saveToolbarState();
    };
    bar.querySelector(".db-toggle-dir").onclick = () => {
      const toolbarState = getToolbarState();
      const targetVert = !toolbarState.vert;
      const { w, h } = measureToolbarExpandedSize(bar, targetVert);
      toolbarState.vert = targetVert;
      bar.querySelector(".db-toggle-dir").innerHTML = toolbarState.vert ? ICONS.horiz : ICONS.vert;
      bar.classList.toggle("vertical", toolbarState.vert);
      bar.querySelector(".db-btn-min").innerHTML = toolbarState.vert ? ICONS.up : ICONS.left;
      const vis = getClampedToolbarCoords(w, h);
      if (vis) {
        bar.style.left = `${vis.x}px`;
        bar.style.top = `${vis.y}px`;
        bar.style.right = "auto";
        bar.style.bottom = "auto";
        bar.style.transform = "none";
      }
      saveToolbarState();
    };
    bar.querySelector(".db-btn-list").onclick = () => toggleSidebar();
    bindLongPressPlus(
      bar.querySelector(".db-btn-new"),
      () => createNote({ x: 60, y: 120, scope: "page" }),
      () => createNote({ x: 60, y: 120, scope: "global" })
    );
    bar.querySelector(".db-btn-undo").onclick = performUndo;
    bar.querySelector(".db-btn-redo").onclick = performRedo;
    bar.querySelector(".db-btn-screenshot").onclick = () => {
      startScreenshotMode();
    };
    bar.querySelector(".db-btn-close").onclick = () => {
      if (getActiveTool() !== "cursor") setTool("cursor");
      getToolbarState().hidden = true;
      saveToolbarState();
      bar.style.display = "none";
    };
    const shapeMenuBtn = bar.querySelector("#db-shape-menu");
    const shapePopup = bar.querySelector("#db-shape-popup");
    const colorMenuBtn = bar.querySelector("#db-color-menu");
    const colorPopup = bar.querySelector("#db-color-popup");
    const morePopup = bar.querySelector("#db-more-popup");
    const closeBarSubmenus = () => {
      if (shapePopup) shapePopup.classList.add("hidden");
      if (colorPopup) colorPopup.classList.add("hidden");
      if (morePopup) morePopup.classList.add("hidden");
    };
    const positionSubmenu = (popup) => {
      if (!popup) return;
      popup.classList.remove("open-up", "open-left", "align-right");
      const rect = bar.getBoundingClientRect();
      if (getToolbarState().vert) {
        if (rect.right > (window.innerWidth || 900) - 220) popup.classList.add("open-left");
      } else {
        if (rect.bottom > (window.innerHeight || 600) - 180) popup.classList.add("open-up");
        if (rect.right > (window.innerWidth || 900) - 200) popup.classList.add("align-right");
      }
    };
    if (shapeMenuBtn) shapeMenuBtn.onclick = (e) => {
      e.stopPropagation();
      const wasHidden = shapePopup.classList.contains("hidden");
      closeBarSubmenus();
      if (wasHidden) {
        positionSubmenu(shapePopup);
        shapePopup.classList.remove("hidden");
      }
      setTool(shapeMenuBtn.dataset.tool);
    };
    if (colorMenuBtn) colorMenuBtn.onclick = (e) => {
      e.stopPropagation();
      const wasHidden = colorPopup.classList.contains("hidden");
      closeBarSubmenus();
      if (wasHidden) {
        positionSubmenu(colorPopup);
        colorPopup.classList.remove("hidden");
      }
    };
    if (moreMenuBtn) moreMenuBtn.onclick = (e) => {
      e.stopPropagation();
      const wasHidden = morePopup.classList.contains("hidden");
      closeBarSubmenus();
      if (wasHidden) {
        positionSubmenu(morePopup);
        morePopup.classList.remove("hidden");
      }
    };
    shadow.addEventListener("click", closeBarSubmenus);
    bar.querySelectorAll("#db-shape-popup .db-tool").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        shapeMenuBtn.innerHTML = btn.innerHTML;
        shapeMenuBtn.dataset.tool = btn.dataset.tool;
        closeBarSubmenus();
      });
    });
    if (morePopup) {
      morePopup.addEventListener("click", (e) => e.stopPropagation());
      morePopup.querySelectorAll("[data-tool], .db-btn-clear, .db-toggle-dir, .db-btn-close").forEach((btn) => {
        btn.addEventListener("click", () => closeBarSubmenus());
      });
    }
    const setupDrag = (dragEl, isExpandedBar = false) => {
      if (!dragEl) return;
      let dragging = false;
      let pointerId = null;
      let sX = 0;
      let sY = 0;
      let oL = 0;
      let oT = 0;
      const finishDrag = () => {
        if (!dragging) return;
        const didDrag = dragEl.dataset.dragged === "true";
        dragging = false;
        setIsToolbarDragging(false);
        bar.classList.remove("db-dragging");
        if (pointerId !== null) {
          try {
            if (dragEl.hasPointerCapture?.(pointerId)) dragEl.releasePointerCapture(pointerId);
          } catch (_) {
          }
        }
        pointerId = null;
        if (didDrag) {
          bar.addEventListener("click", (ce) => ce.stopPropagation(), { once: true, capture: true });
          saveToolbarState();
        }
      };
      dragEl.addEventListener("pointerdown", (e) => {
        if (e.button !== 0 || !e.isPrimary) return;
        if (isExpandedBar && e.target.closest(".db-sub-menu, .db-btn-new")) return;
        const rect = bar.getBoundingClientRect();
        dragging = true;
        setIsToolbarDragging(true);
        pointerId = e.pointerId;
        sX = e.clientX;
        sY = e.clientY;
        oL = rect.left;
        oT = rect.top;
        dragEl.dataset.dragged = "false";
      });
      dragEl.addEventListener("pointermove", (e) => {
        if (!dragging || e.pointerId !== pointerId) return;
        if (typeof e.buttons === "number" && (e.buttons & 1) === 0) {
          finishDrag();
          return;
        }
        const dx = e.clientX - sX;
        const dy = e.clientY - sY;
        if (dragEl.dataset.dragged !== "true") {
          if (Math.abs(dx) <= 5 && Math.abs(dy) <= 5) return;
          dragEl.dataset.dragged = "true";
          bar.classList.add("db-dragging");
          bar.style.transform = "none";
          bar.style.right = "auto";
          bar.style.bottom = "auto";
          bar.style.left = `${oL}px`;
          bar.style.top = `${oT}px`;
          try {
            dragEl.setPointerCapture(pointerId);
          } catch (_) {
          }
        }
        const maxW = Math.max(0, (window.innerWidth || 900) - (bar.offsetWidth || 40));
        const maxH = Math.max(0, (window.innerHeight || 600) - (bar.offsetHeight || 40));
        const nx = Math.max(0, Math.min(oL + dx, maxW));
        const ny = Math.max(0, Math.min(oT + dy, maxH));
        bar.style.left = `${nx}px`;
        bar.style.top = `${ny}px`;
        const toolbarState = getToolbarState();
        toolbarState.x = nx;
        toolbarState.y = ny;
      });
      dragEl.addEventListener("pointerup", (e) => {
        if (e.pointerId === pointerId) finishDrag();
      });
      dragEl.addEventListener("pointercancel", finishDrag);
      dragEl.addEventListener("lostpointercapture", finishDrag);
      window.addEventListener("blur", finishDrag, { signal: lifecycleSignal });
    };
    setupDrag(fullBar, true);
    setupDrag(minIcon, false);
    bar.querySelectorAll(".db-color").forEach((sw) => {
      sw.onclick = (e) => {
        e.stopPropagation();
        const nextColor = sw.dataset.c;
        setActiveColor(nextColor);
        bar.querySelectorAll(".db-color").forEach((s) => {
          s.classList.toggle("active", s === sw);
        });
        const dot = colorMenuBtn?.querySelector(".db-color-dot");
        if (dot) dot.style.background = nextColor;
        closeBarSubmenus();
      };
    });
    let lastHlTriggerAt = 0;
    const tryHighlightCurrentWebpageSelection = () => {
      if (getActiveTool() !== "highlight") return false;
      const deep = getDeepWebpageSelection();
      if (!deep || !deep.range || !deep.text || !deep.text.trim()) return false;
      lastHlTriggerAt = Date.now();
      setLastPageRange(deep.range.cloneRange());
      addHighlight(deep.text);
      try {
        deep.selection?.removeAllRanges();
      } catch (_) {
      }
      return true;
    };
    const onHighlightPointerEnd = (e) => {
      if (getActiveTool() !== "highlight") return;
      const hostEl = document.querySelector("#webnote-shadow-host");
      if (hostEl && (e.target === hostEl || hostEl.contains(e.target) || e.composedPath?.().includes(hostEl))) return;
      if (Date.now() - lastHlTriggerAt < 50) return;
      if (!tryHighlightCurrentWebpageSelection()) {
        setTimeout(() => {
          if (!tryHighlightCurrentWebpageSelection()) {
            setTimeout(() => {
              tryHighlightCurrentWebpageSelection();
            }, 60);
          }
        }, 0);
      }
    };
    window.addEventListener("mouseup", onHighlightPointerEnd, { capture: true, signal: lifecycleSignal });
    window.addEventListener("pointerup", onHighlightPointerEnd, { capture: true, signal: lifecycleSignal });
    return { setTool };
  }

  // src/content/drawing-surface.js
  function setupDrawingSurface({
    svg,
    lifecycleSignal,
    getActiveTool,
    getActiveColor,
    getSelectedDrawingId,
    setSelectedDrawingId,
    isEraserDragging,
    setIsEraserDragging,
    getDrawings,
    scrollContainerCache,
    collectElementsAtPointDeep,
    removeHighlight,
    saveDrawingSnapshot,
    saveDrawings,
    renderDrawings
  }) {
    const findHighlightAtPoint = (clientX, clientY) => {
      const hits = collectElementsAtPointDeep(clientX, clientY);
      for (const el of hits) {
        const hlEl = el?.classList?.contains?.("webnote-hl") ? el : el?.closest?.(".webnote-hl");
        if (hlEl && hlEl.dataset?.wn) return hlEl;
      }
      return null;
    };
    let isDrawing = false;
    let currentShape = null;
    let activePreviewGroup = null;
    let activeScrollContainer = null;
    let activeScrollSelector = null;
    let startX = 0;
    let startY = 0;
    let pathData = "";
    const getPointInContainer = (ev, container) => {
      if (container && container.isConnected) {
        const r = container.getBoundingClientRect();
        return { x: ev.clientX - r.left + container.scrollLeft, y: ev.clientY - r.top + container.scrollTop };
      }
      const { x: winX, y: winY } = getWindowScrollOffset();
      return { x: ev.clientX + winX, y: ev.clientY + winY };
    };
    svg.addEventListener("mousedown", (e) => {
      const activeTool = getActiveTool();
      if (activeTool === "eraser") {
        setIsEraserDragging(true);
        svg.style.pointerEvents = "none";
        const hlEl = findHighlightAtPoint(e.clientX, e.clientY);
        svg.style.pointerEvents = "all";
        if (hlEl) {
          removeHighlight(hlEl.dataset.wn);
        }
        return;
      }
      if (activeTool === "cursor") {
        if (getSelectedDrawingId()) {
          setSelectedDrawingId(null);
          renderDrawings();
        }
        return;
      }
      const prevPe = svg.style.pointerEvents;
      svg.style.pointerEvents = "none";
      const hitContainer = findScrollContainerAtPoint(e.clientX, e.clientY);
      svg.style.pointerEvents = prevPe;
      const hitSelector = hitContainer ? getScrollContainerSelector(hitContainer) : null;
      if (hitContainer && hitSelector) {
        scrollContainerCache.set(hitSelector, hitContainer);
      }
      if (activeTool.startsWith("sticker-")) {
        const emojiMap = {
          "sticker-star": "⭐",
          "sticker-thumb": "👍",
          "sticker-heart": "❤️",
          "sticker-check": "✅",
          "sticker-cross": "❌",
          "sticker-warn": "⚠️",
          "sticker-idea": "💡",
          "sticker-rocket": "🚀"
        };
        const emoji = emojiMap[activeTool] || "⭐";
        saveDrawingSnapshot();
        const ptS = getPointInContainer(e, hitContainer);
        const d = {
          id: Date.now().toString(),
          url: normUrl(location.href),
          type: "sticker",
          text: emoji,
          x: ptS.x.toFixed(1),
          y: ptS.y.toFixed(1),
          size: 36,
          ...hitSelector ? { scrollSelector: hitSelector } : {}
        };
        getDrawings().push(d);
        saveDrawings();
        setSelectedDrawingId(d.id);
        renderDrawings();
        return;
      }
      if (!["draw", "rect", "ellipse", "line", "arrow", "blur"].includes(activeTool) && !activeTool.startsWith("censor-")) return;
      isDrawing = true;
      activeScrollContainer = hitContainer;
      activeScrollSelector = hitSelector;
      const pt0 = getPointInContainer(e, activeScrollContainer);
      startX = pt0.x;
      startY = pt0.y;
      const svgNS = "http://www.w3.org/2000/svg";
      activePreviewGroup = document.createElementNS(svgNS, "g");
      if (activeScrollContainer && activeScrollContainer.isConnected) {
        const r = activeScrollContainer.getBoundingClientRect();
        activePreviewGroup.setAttribute("transform", `translate(${r.left - activeScrollContainer.scrollLeft}, ${r.top - activeScrollContainer.scrollTop})`);
      } else {
        const { x: winX, y: winY } = getWindowScrollOffset();
        activePreviewGroup.setAttribute("transform", `translate(${-winX}, ${-winY})`);
      }
      svg.appendChild(activePreviewGroup);
      if (activeTool === "blur" || activeTool.startsWith("censor-")) {
        currentShape = document.createElementNS(svgNS, "rect");
        currentShape.setAttribute("stroke", "#6366f1");
        currentShape.setAttribute("stroke-width", "2");
        currentShape.setAttribute("stroke-dasharray", "4 4");
        currentShape.setAttribute("fill", "rgba(99, 102, 241, 0.1)");
      } else {
        currentShape = document.createElementNS(svgNS, activeTool === "draw" || activeTool === "line" || activeTool === "arrow" ? "path" : activeTool);
        currentShape.setAttribute("stroke", getActiveColor());
        currentShape.setAttribute("stroke-width", "4");
        currentShape.setAttribute("fill", activeTool === "draw" || activeTool === "line" || activeTool === "arrow" ? "none" : "transparent");
      }
      if (activeTool === "draw" || activeTool === "line" || activeTool === "arrow") {
        currentShape.setAttribute("stroke-linecap", "round");
        currentShape.setAttribute("stroke-linejoin", "round");
        pathData = `M ${startX} ${startY}`;
        if (activeTool === "line" || activeTool === "arrow") pathData += ` L ${startX} ${startY}`;
        currentShape.setAttribute("d", pathData);
      }
      activePreviewGroup.appendChild(currentShape);
    });
    svg.addEventListener("mousemove", (e) => {
      const activeTool = getActiveTool();
      if (activeTool === "eraser" && isEraserDragging()) {
        svg.style.pointerEvents = "none";
        const hlEl = findHighlightAtPoint(e.clientX, e.clientY);
        svg.style.pointerEvents = "all";
        if (hlEl) {
          removeHighlight(hlEl.dataset.wn);
        }
        return;
      }
      if (!isDrawing || !currentShape) return;
      const pt = getPointInContainer(e, activeScrollContainer);
      const cx = pt.x;
      const cy = pt.y;
      if (activeTool === "draw") {
        pathData += ` L ${cx} ${cy}`;
        currentShape.setAttribute("d", pathData);
      } else if (activeTool === "line" || activeTool === "arrow") {
        pathData = `M ${startX} ${startY} L ${cx} ${cy}`;
        if (activeTool === "arrow") {
          const angle = Math.atan2(cy - startY, cx - startX);
          const L = 15;
          const alpha = 0.5;
          const h1x = cx + L * Math.cos(angle + Math.PI - alpha);
          const h1y = cy + L * Math.sin(angle + Math.PI - alpha);
          const h2x = cx + L * Math.cos(angle + Math.PI + alpha);
          const h2y = cy + L * Math.sin(angle + Math.PI + alpha);
          pathData += ` M ${h1x} ${h1y} L ${cx} ${cy} L ${h2x} ${h2y}`;
        }
        currentShape.setAttribute("d", pathData);
      } else if (activeTool === "rect" || activeTool === "blur" || activeTool.startsWith("censor-")) {
        const x = Math.min(startX, cx);
        const y = Math.min(startY, cy);
        const w = Math.abs(cx - startX);
        const h = Math.abs(cy - startY);
        currentShape.setAttribute("x", x);
        currentShape.setAttribute("y", y);
        currentShape.setAttribute("width", w);
        currentShape.setAttribute("height", h);
      } else if (activeTool === "ellipse") {
        const rx = Math.abs(cx - startX) / 2;
        const ry = Math.abs(cy - startY) / 2;
        const cxCenter = Math.min(startX, cx) + rx;
        const cyCenter = Math.min(startY, cy) + ry;
        currentShape.setAttribute("cx", cxCenter);
        currentShape.setAttribute("cy", cyCenter);
        currentShape.setAttribute("rx", rx);
        currentShape.setAttribute("ry", ry);
      }
    });
    window.addEventListener("mouseup", () => {
      setIsEraserDragging(false);
      if (!isDrawing) return;
      isDrawing = false;
      const cleanupPreview = () => {
        if (activePreviewGroup) {
          activePreviewGroup.remove();
          activePreviewGroup = null;
        } else if (currentShape) {
          currentShape.remove();
        }
        currentShape = null;
        activeScrollContainer = null;
        activeScrollSelector = null;
      };
      if (!currentShape) {
        cleanupPreview();
        return;
      }
      const activeTool = getActiveTool();
      const d = {
        id: Date.now().toString(),
        url: normUrl(location.href),
        color: getActiveColor(),
        type: activeTool === "draw" ? "path" : activeTool,
        ...activeScrollSelector ? { scrollSelector: activeScrollSelector } : {}
      };
      if (activeTool === "draw") {
        if (!pathData.includes("L")) {
          cleanupPreview();
          return;
        }
        d.data = pathData;
      } else if (activeTool === "rect" || activeTool === "blur" || activeTool.startsWith("censor-")) {
        d.x = currentShape.getAttribute("x");
        d.y = currentShape.getAttribute("y");
        d.w = currentShape.getAttribute("width");
        d.h = currentShape.getAttribute("height");
        if (d.w < 5 && d.h < 5) {
          cleanupPreview();
          return;
        }
      } else if (activeTool === "ellipse") {
        d.cx = currentShape.getAttribute("cx");
        d.cy = currentShape.getAttribute("cy");
        d.rx = currentShape.getAttribute("rx");
        d.ry = currentShape.getAttribute("ry");
        if (d.rx < 5 && d.ry < 5) {
          cleanupPreview();
          return;
        }
      } else if (activeTool === "line" || activeTool === "arrow") {
        d.type = activeTool;
        const pts = pathData.split(" ");
        d.x1 = pts[1];
        d.y1 = pts[2];
        d.x2 = pts[4];
        d.y2 = pts[5];
        if (d.x1 === d.x2 && d.y1 === d.y2) {
          cleanupPreview();
          return;
        }
      }
      if (activeScrollContainer && d.scrollSelector) {
        promoteDrawingIfCrossesContainer(d, activeScrollContainer);
      }
      cleanupPreview();
      saveDrawingSnapshot();
      getDrawings().push(d);
      saveDrawings();
      renderDrawings();
    }, { signal: lifecycleSignal });
  }

  // src/content/editor/find-replace.js
  function createFindReplaceController({
    noteEl,
    nb,
    nbWrap,
    getShadowSelection: getShadowSelection2,
    pushHistory,
    persist,
    showToast: showToast2
  }) {
    const bar = noteEl.querySelector(".wn-findbar");
    if (!bar) return null;
    const findInp = bar.querySelector(".wn-find-inp");
    const repRow = bar.querySelector(".wn-replace-row");
    const repInp = bar.querySelector(".wn-rep-inp");
    const countEl = bar.querySelector(".wn-find-count");
    const prevBtn = bar.querySelector(".wn-find-prev");
    const nextBtn = bar.querySelector(".wn-find-next");
    const toggleRepBtn = bar.querySelector(".wn-find-toggle-rep");
    const closeBtn = bar.querySelector(".wn-find-close");
    const repOneBtn = bar.querySelector(".wn-rep-one");
    const repAllBtn = bar.querySelector(".wn-rep-all");
    let hlLayer = nbWrap ? nbWrap.querySelector(".wn-find-highlights") : null;
    if (nbWrap && !hlLayer) {
      hlLayer = document.createElement("div");
      hlLayer.className = "wn-find-highlights";
      hlLayer.setAttribute("aria-hidden", "true");
      nbWrap.prepend(hlLayer);
    }
    let matches = [];
    let currentIdx = -1;
    let multiSelected = /* @__PURE__ */ new Set();
    const clearHighlights = () => {
      if (hlLayer) hlLayer.innerHTML = "";
    };
    const collectMatches = (query) => {
      const out = [];
      if (!query) return out;
      const qLow = query.toLowerCase();
      const lines = Array.from(nb.children);
      for (const line of lines) {
        if (isAtomicBlock(line)) continue;
        const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT, null);
        let node;
        while (node = walker.nextNode()) {
          const parent = node.parentElement;
          if (!parent) continue;
          if (parent.closest(".wn-d-open, .wn-d-close, .wn-block-prefix, .wn-mathblk-preview, .wn-math-inline, .wn-math-block, .wn-comment-pill, .wn-todo-cb")) continue;
          const txt = node.textContent || "";
          if (!txt || txt === "​") continue;
          const low = txt.toLowerCase();
          let pos = 0;
          while (pos <= low.length - qLow.length) {
            const hit = low.indexOf(qLow, pos);
            if (hit === -1) break;
            const hitText = txt.slice(hit, hit + query.length);
            if (!hitText.includes("​")) {
              out.push({ node, start: hit, end: hit + query.length, line, tok: parent.closest(".wn-lp-token") });
            }
            pos = hit + Math.max(1, query.length);
          }
        }
      }
      return out;
    };
    const redraw = () => {
      clearHighlights();
      if (!hlLayer || bar.classList.contains("hidden") || !matches.length || !nbWrap) return;
      const wrapRect = nbWrap.getBoundingClientRect();
      const sTop = nbWrap.scrollTop;
      const sLeft = nbWrap.scrollLeft;
      const frag = document.createDocumentFragment();
      matches.forEach((m, idx) => {
        if (!m.node.isConnected) return;
        try {
          const r = document.createRange();
          r.setStart(m.node, m.start);
          r.setEnd(m.node, m.end);
          const rects = r.getClientRects();
          for (const rc of rects) {
            if (rc.width <= 0 || rc.height <= 0) continue;
            const box = document.createElement("div");
            box.className = "wn-find-hl";
            if (idx === currentIdx) box.classList.add("is-current");
            else if (multiSelected.has(idx)) box.classList.add("is-multi");
            box.style.top = `${rc.top - wrapRect.top + sTop}px`;
            box.style.left = `${rc.left - wrapRect.left + sLeft}px`;
            box.style.width = `${rc.width}px`;
            box.style.height = `${rc.height}px`;
            frag.appendChild(box);
          }
        } catch (_) {
        }
      });
      hlLayer.appendChild(frag);
    };
    const updateCountBadge = () => {
      if (!countEl) return;
      if (!findInp.value) {
        countEl.textContent = "0/0";
      } else if (multiSelected.size > 1) {
        countEl.textContent = t2("editor.findSelectedCount", { selected: multiSelected.size, total: matches.length });
      } else {
        countEl.textContent = matches.length ? `${currentIdx + 1}/${matches.length}` : "0/0";
      }
      if (repOneBtn) {
        repOneBtn.textContent = multiSelected.size > 1 ? t2("editor.findReplaceSelected", { count: multiSelected.size }) : t2("editor.findReplaceOne");
      }
    };
    const scrollToMatch = (m) => {
      if (!m || !nbWrap || !m.node.isConnected) return;
      try {
        const r = document.createRange();
        r.setStart(m.node, m.start);
        r.setEnd(m.node, m.end);
        const rc = r.getBoundingClientRect();
        const wr = nbWrap.getBoundingClientRect();
        if (rc.top < wr.top + 16) nbWrap.scrollTop -= wr.top - rc.top + 28;
        else if (rc.bottom > wr.bottom - 16) nbWrap.scrollTop += rc.bottom - wr.bottom + 28;
      } catch (_) {
      }
    };
    const selectMatchInEditor = (m) => {
      if (!m || !m.node.isConnected) return;
      const sel = getShadowSelection2();
      if (!sel) return;
      const r = document.createRange();
      r.setStart(m.node, m.start);
      r.setEnd(m.node, m.end);
      sel.removeAllRanges();
      sel.addRange(r);
    };
    const refresh = (keepSelection = false) => {
      const q = findInp.value || "";
      matches = collectMatches(q);
      if (!matches.length) {
        currentIdx = -1;
        multiSelected.clear();
      } else {
        if (!keepSelection || currentIdx < 0 || currentIdx >= matches.length) {
          currentIdx = 0;
          multiSelected.clear();
        }
      }
      updateCountBadge();
      redraw();
    };
    const syncTokenMdAfterEdit = (tok) => {
      if (!tok || !tok.isConnected) return;
      const kind = tok.getAttribute("data-kind");
      if (tok.classList.contains("is-src")) {
        const spec2 = kind ? TOKEN_SPEC[kind] : null;
        const body = tok.querySelector(".wn-tok-body");
        if (spec2 && body) {
          const inner = body.textContent.replace(/\u200B/g, "");
          if (!inner) {
            tok.remove();
            return;
          }
          tok.setAttribute("data-md", spec2.open + inner + spec2.close);
          if (kind === "mathblk") syncMathBlockLivePreview(tok);
        }
        return;
      }
      const txt = (tok.textContent || "").replace(/\u200B/g, "");
      if (!txt) {
        tok.remove();
        return;
      }
      const spec = kind ? TOKEN_SPEC[kind] : null;
      if (spec) {
        tok.setAttribute("data-md", spec.open + txt + spec.close);
      } else if (kind === "link") {
        const a = tok.querySelector("a");
        const href = a?.getAttribute("href") || "";
        if (href) tok.setAttribute("data-md", `[${txt}](${href})`);
      }
    };
    const replaceAtIndices = (indices, repText) => {
      if (!indices.length) return 0;
      pushHistory(true);
      const touchedTokens = /* @__PURE__ */ new Set();
      const sorted = [...indices].sort((a, b) => b - a);
      let count = 0;
      for (const idx of sorted) {
        const m = matches[idx];
        if (!m || !m.node.isConnected) continue;
        const old = m.node.textContent || "";
        m.node.textContent = old.slice(0, m.start) + repText + old.slice(m.end);
        if (m.tok) touchedTokens.add(m.tok);
        count++;
      }
      touchedTokens.forEach(syncTokenMdAfterEdit);
      if (count > 0) persist(true);
      return count;
    };
    const open = ({ showReplace = false, prefill = "", focusFind = true } = {}) => {
      bar.classList.remove("hidden");
      if (showReplace) repRow.classList.remove("hidden");
      if (prefill) findInp.value = prefill;
      refresh(false);
      if (matches.length && currentIdx >= 0) scrollToMatch(matches[currentIdx]);
      if (focusFind) {
        findInp.focus();
        findInp.select();
      }
    };
    const close = () => {
      bar.classList.add("hidden");
      multiSelected.clear();
      clearHighlights();
      nb.focus({ preventScroll: true });
    };
    const step = (dir) => {
      if (!matches.length) return;
      multiSelected.clear();
      currentIdx = (currentIdx + dir + matches.length) % matches.length;
      updateCountBadge();
      redraw();
      scrollToMatch(matches[currentIdx]);
    };
    const handleCtrlD = () => {
      const sel = getShadowSelection2();
      if (!sel || sel.rangeCount === 0) return false;
      const range = sel.getRangeAt(0);
      if (!nb.contains(range.startContainer)) return false;
      if (range.collapsed) {
        const sc = range.startContainer;
        if (sc.nodeType !== 3) return false;
        const txt = sc.textContent || "";
        const off = range.startOffset;
        let start = off;
        let end = off;
        const isWordCh = (c) => /[a-zA-Z0-9_\u4e00-\u9fff]/.test(c);
        while (start > 0 && isWordCh(txt[start - 1])) start--;
        while (end < txt.length && isWordCh(txt[end])) end++;
        if (start === end) return false;
        const nr = document.createRange();
        nr.setStart(sc, start);
        nr.setEnd(sc, end);
        sel.removeAllRanges();
        sel.addRange(nr);
        const word = nr.toString().replace(/\u200B/g, "");
        if (!word) return false;
        open({ showReplace: true, prefill: word, focusFind: false });
        const hitIdx = matches.findIndex((m) => m.node === sc && m.start === start && m.end === end);
        currentIdx = hitIdx >= 0 ? hitIdx : 0;
        multiSelected = new Set(matches.length ? [currentIdx] : []);
        updateCountBadge();
        redraw();
        return true;
      }
      const selText = range.toString().replace(/\u200B/g, "").trim();
      if (!selText || selText.includes("\n")) return false;
      if (bar.classList.contains("hidden") || findInp.value !== selText) {
        open({ showReplace: true, prefill: selText, focusFind: false });
        const hitIdx = matches.findIndex((m) => m.node === range.startContainer && m.start === range.startOffset);
        currentIdx = hitIdx >= 0 ? hitIdx : 0;
        multiSelected = new Set(matches.length ? [currentIdx] : []);
        updateCountBadge();
        redraw();
        return true;
      }
      if (!matches.length) return true;
      if (multiSelected.size === 0 && currentIdx >= 0) multiSelected.add(currentIdx);
      let nextIdx = -1;
      for (let stepOffset = 1; stepOffset <= matches.length; stepOffset++) {
        const cand = (Math.max(0, currentIdx) + stepOffset) % matches.length;
        if (!multiSelected.has(cand)) {
          nextIdx = cand;
          break;
        }
      }
      if (nextIdx >= 0) {
        currentIdx = nextIdx;
        multiSelected.add(nextIdx);
        selectMatchInEditor(matches[nextIdx]);
        scrollToMatch(matches[nextIdx]);
        updateCountBadge();
        redraw();
      } else {
        showToast2(t2("editor.findSelectAllToast", { count: multiSelected.size }));
      }
      return true;
    };
    bar.addEventListener("mousedown", (e) => {
      e.stopPropagation();
    });
    findInp.addEventListener("input", () => refresh(false));
    findInp.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      } else if (e.key === "Enter") {
        e.preventDefault();
        step(e.shiftKey ? -1 : 1);
      } else if ((e.ctrlKey || e.metaKey) && normalizeShortcutKey(e) === "h") {
        e.preventDefault();
        repRow.classList.remove("hidden");
        repInp.focus();
      }
    });
    repInp.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      } else if (e.key === "Enter") {
        e.preventDefault();
        repOneBtn.click();
      }
    });
    prevBtn.addEventListener("click", () => step(-1));
    nextBtn.addEventListener("click", () => step(1));
    toggleRepBtn.addEventListener("click", () => {
      repRow.classList.toggle("hidden");
      if (!repRow.classList.contains("hidden")) repInp.focus();
    });
    closeBtn.addEventListener("click", close);
    repOneBtn.addEventListener("click", () => {
      if (!matches.length) return;
      const targets = multiSelected.size > 1 ? Array.from(multiSelected) : currentIdx >= 0 ? [currentIdx] : [0];
      const replaced = replaceAtIndices(targets, repInp.value || "");
      multiSelected.clear();
      refresh(true);
      if (replaced > 1) showToast2(t2("editor.findReplacedCount", { count: replaced }));
    });
    repAllBtn.addEventListener("click", () => {
      if (!matches.length) return;
      const all = matches.map((_, i) => i);
      const replaced = replaceAtIndices(all, repInp.value || "");
      multiSelected.clear();
      refresh(false);
      if (replaced > 0) showToast2(t2("editor.findReplacedAllCount", { count: replaced }));
    });
    return {
      open,
      close,
      isOpen: () => !bar.classList.contains("hidden"),
      refresh: () => {
        if (!bar.classList.contains("hidden")) refresh(true);
      },
      redraw,
      handleCtrlD
    };
  }

  // src/content/editor/pointer-gestures.js
  function bindEditorPointerGestures(nb, ctx) {
    const {
      allSel,
      persist,
      pushHistory,
      focusTableCell,
      ensureTrailingEditableLine,
      recordCaretLine,
      copyTableBlockToClipboard,
      selectWholeTableBlock,
      cutWholeTableBlock,
      moveAtomicBlockVertically,
      clearAtomicSelections,
      closeRichContextMenu,
      openTableHandleMenu,
      moveTableColTo: moveTableColTo2,
      moveTableRowTo: moveTableRowTo2
    } = ctx;
    nb.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      allSel.clear();
      const tblBlockHandle = e.target.closest ? e.target.closest(".wn-tbl-block-handle") : null;
      if (tblBlockHandle) {
        e.preventDefault();
        e.stopPropagation();
        hideTableTooltip();
        const tblBlock = tblBlockHandle.closest(".wn-table-block");
        const tableEl = tblBlock?.querySelector("table.wn-tbl");
        if (!tblBlock || !tableEl) return;
        const wasSelected = tblBlock.classList.contains("is-selected");
        const ctxPayload = {
          nb,
          persist,
          pushHistory,
          focusTableCell,
          ensureTrailingEditableLine,
          recordCaretLine,
          copyTableBlockToClipboard,
          selectWholeTableBlock,
          cutWholeTableBlock,
          moveAtomicBlockVertically
        };
        const pid2 = e.pointerId;
        const startX2 = e.clientX;
        const startY2 = e.clientY;
        let dragging2 = false;
        let dropTarget2 = null;
        let dropPos2 = "after";
        const clearTblBlockDropIndicators = () => {
          nb.querySelectorAll(".wn-drop-before, .wn-drop-after").forEach((el) => {
            el.classList.remove("wn-drop-before", "wn-drop-after");
          });
        };
        const onMove2 = (me) => {
          if (me.pointerId !== pid2) return;
          if (typeof me.buttons === "number" && (me.buttons & 1) === 0) {
            onEnd2();
            return;
          }
          if (!dragging2) {
            if (Math.hypot(me.clientX - startX2, me.clientY - startY2) < 5) return;
            dragging2 = true;
            closeRichContextMenu();
            selectWholeTableBlock(tblBlock);
            tblBlockHandle.classList.add("is-dragging");
            tblBlock.classList.add("is-dragging");
          }
          clearTblBlockDropIndicators();
          dropTarget2 = null;
          const lines = Array.from(nb.children).filter((c) => c !== tblBlock);
          for (const ln of lines) {
            const r = ln.getBoundingClientRect();
            if (me.clientY <= r.bottom) {
              dropTarget2 = ln;
              dropPos2 = me.clientY < r.top + r.height / 2 ? "before" : "after";
              ln.classList.add(dropPos2 === "before" ? "wn-drop-before" : "wn-drop-after");
              break;
            }
          }
          if (!dropTarget2 && lines.length > 0) {
            dropTarget2 = lines[lines.length - 1];
            dropPos2 = "after";
            dropTarget2.classList.add("wn-drop-after");
          }
        };
        const onEnd2 = () => {
          window.removeEventListener("pointermove", onMove2, true);
          window.removeEventListener("pointerup", onEnd2, true);
          window.removeEventListener("pointercancel", onEnd2, true);
          clearTblBlockDropIndicators();
          tblBlock.classList.remove("is-dragging");
          clearTableSelectionHighlights();
          if (dragging2) {
            if (dropTarget2 && dropTarget2.parentNode === nb && dropTarget2 !== tblBlock) {
              pushHistory(true);
              if (dropPos2 === "before") dropTarget2.before(tblBlock);
              else dropTarget2.after(tblBlock);
              ensureTrailingEditableLine();
              selectWholeTableBlock(tblBlock);
              requestAnimationFrame(() => syncTableHandles(tblBlock));
              persist(true);
            } else {
              selectWholeTableBlock(tblBlock);
            }
          } else {
            selectWholeTableBlock(tblBlock);
            if (wasSelected) {
              const firstCell = tableEl.querySelector("th, td");
              if (firstCell) openTableHandleMenu("table", tblBlockHandle, firstCell, ctxPayload);
            }
          }
        };
        window.addEventListener("pointermove", onMove2, true);
        window.addEventListener("pointerup", onEnd2, true);
        window.addEventListener("pointercancel", onEnd2, true);
        return;
      }
      const tblColHandle = e.target.closest ? e.target.closest(".wn-tbl-col-handle") : null;
      const tblRowHandle = e.target.closest ? e.target.closest(".wn-tbl-row-handle") : null;
      if (tblColHandle || tblRowHandle) {
        e.preventDefault();
        e.stopPropagation();
        hideTableTooltip();
        const tblBlock = (tblColHandle || tblRowHandle).closest(".wn-table-block");
        const tableEl = tblBlock?.querySelector("table.wn-tbl");
        if (!tblBlock || !tableEl) return;
        const ctxPayload = {
          nb,
          persist,
          pushHistory,
          focusTableCell,
          ensureTrailingEditableLine,
          recordCaretLine,
          copyTableBlockToClipboard
        };
        const pid2 = e.pointerId;
        const startX2 = e.clientX;
        const startY2 = e.clientY;
        let dragging2 = false;
        if (tblColHandle) {
          const srcCol = Number(tblColHandle.dataset.colIdx);
          const colCount = tableEl.querySelectorAll("thead tr th").length;
          let targetCol = srcCol;
          const onMove2 = (me) => {
            if (me.pointerId !== pid2) return;
            if (typeof me.buttons === "number" && (me.buttons & 1) === 0) {
              onEnd2();
              return;
            }
            if (!dragging2) {
              if (Math.abs(me.clientX - startX2) < 5) return;
              dragging2 = true;
              closeRichContextMenu();
              tblColHandle.classList.add("is-dragging");
              tableEl.querySelectorAll("tr").forEach((tr) => tr.children[srcCol]?.classList.add("wn-col-dragging"));
            }
            const ths = Array.from(tableEl.querySelectorAll("thead tr th"));
            const tblRect = tableEl.getBoundingClientRect();
            let ins = colCount - 1;
            let dropX = tblRect.right;
            for (let i = 0; i < ths.length; i++) {
              const r = ths[i].getBoundingClientRect();
              const mid = r.left + r.width / 2;
              if (me.clientX < mid) {
                ins = i > srcCol ? i - 1 : i;
                dropX = r.left;
                break;
              }
              if (i === ths.length - 1) {
                ins = colCount - 1;
                dropX = r.right;
              }
            }
            targetCol = Math.max(0, Math.min(colCount - 1, ins));
            showTableDropLine("vertical", dropX, tblRect.top, tblRect.height);
          };
          const onEnd2 = () => {
            window.removeEventListener("pointermove", onMove2, true);
            window.removeEventListener("pointerup", onEnd2, true);
            window.removeEventListener("pointercancel", onEnd2, true);
            hideTableDropLine();
            clearTableSelectionHighlights();
            if (dragging2) {
              if (targetCol !== srcCol) moveTableColTo2(tblBlock, srcCol, targetCol, ctxPayload);
            } else {
              const thCell = tableEl.querySelectorAll("thead tr th")[srcCol];
              if (thCell) openTableHandleMenu("col", tblColHandle, thCell, ctxPayload);
            }
          };
          window.addEventListener("pointermove", onMove2, true);
          window.addEventListener("pointerup", onEnd2, true);
          window.addEventListener("pointercancel", onEnd2, true);
          return;
        }
        if (tblRowHandle) {
          const rowType = tblRowHandle.dataset.rowType;
          const srcRow = Number(tblRowHandle.dataset.rowIdx);
          const bodyRows = Array.from(tableEl.querySelectorAll("tbody tr"));
          let targetRow = srcRow;
          const onMove2 = (me) => {
            if (me.pointerId !== pid2 || rowType !== "body" || bodyRows.length < 2) return;
            if (typeof me.buttons === "number" && (me.buttons & 1) === 0) {
              onEnd2();
              return;
            }
            if (!dragging2) {
              if (Math.abs(me.clientY - startY2) < 5) return;
              dragging2 = true;
              closeRichContextMenu();
              tblRowHandle.classList.add("is-dragging");
              bodyRows[srcRow]?.classList.add("wn-row-dragging");
            }
            const tbodyRect = tableEl.querySelector("tbody")?.getBoundingClientRect() || tableEl.getBoundingClientRect();
            let ins = bodyRows.length - 1;
            let dropY = tbodyRect.bottom;
            for (let i = 0; i < bodyRows.length; i++) {
              const r = bodyRows[i].getBoundingClientRect();
              const mid = r.top + r.height / 2;
              if (me.clientY < mid) {
                ins = i > srcRow ? i - 1 : i;
                dropY = r.top;
                break;
              }
              if (i === bodyRows.length - 1) {
                ins = bodyRows.length - 1;
                dropY = r.bottom;
              }
            }
            targetRow = Math.max(0, Math.min(bodyRows.length - 1, ins));
            showTableDropLine("horizontal", tbodyRect.left, dropY, tbodyRect.width);
          };
          const onEnd2 = () => {
            window.removeEventListener("pointermove", onMove2, true);
            window.removeEventListener("pointerup", onEnd2, true);
            window.removeEventListener("pointercancel", onEnd2, true);
            hideTableDropLine();
            clearTableSelectionHighlights();
            if (dragging2 && rowType === "body") {
              if (targetRow !== srcRow) moveTableRowTo2(tblBlock, srcRow, targetRow, ctxPayload);
            } else {
              const rowTr = rowType === "head" ? tableEl.querySelector("thead tr") : bodyRows[srcRow];
              const firstCell = rowTr?.querySelector("th, td");
              if (firstCell) openTableHandleMenu("row", tblRowHandle, firstCell, ctxPayload);
            }
          };
          window.addEventListener("pointermove", onMove2, true);
          window.addEventListener("pointerup", onEnd2, true);
          window.addEventListener("pointercancel", onEnd2, true);
          return;
        }
      }
      const handle = e.target.closest ? e.target.closest(".wn-img-resize") : null;
      if (handle) {
        e.preventDefault();
        e.stopPropagation();
        const imgItem2 = handle.closest(".wn-img-item") || handle.closest(".wn-img-block");
        const frame2 = imgItem2?.querySelector(".wn-img-frame");
        if (!imgItem2 || !frame2) return;
        clearAtomicSelections();
        imgItem2.classList.add("is-selected");
        const startX2 = e.clientX;
        const startW = frame2.getBoundingClientRect().width;
        const maxW = Math.max(120, nb.clientWidth - 16);
        const pid2 = e.pointerId;
        let active = true;
        try {
          handle.setPointerCapture(pid2);
        } catch (_) {
        }
        const onMove2 = (me) => {
          if (!active || me.pointerId !== pid2) return;
          if (typeof me.buttons === "number" && (me.buttons & 1) === 0) {
            onEnd2();
            return;
          }
          const nw = Math.max(60, Math.min(maxW, Math.round(startW + (me.clientX - startX2))));
          frame2.style.width = `${nw}px`;
          imgItem2.setAttribute("data-width", String(nw));
          if (imgItem2.classList.contains("wn-img-item")) imgItem2.style.flex = "0 0 auto";
        };
        const onEnd2 = () => {
          if (!active) return;
          active = false;
          try {
            if (handle.hasPointerCapture?.(pid2)) handle.releasePointerCapture(pid2);
          } catch (_) {
          }
          window.removeEventListener("pointermove", onMove2, true);
          window.removeEventListener("pointerup", onEnd2, true);
          window.removeEventListener("pointercancel", onEnd2, true);
          persist(true);
        };
        window.addEventListener("pointermove", onMove2, true);
        window.addEventListener("pointerup", onEnd2, true);
        window.addEventListener("pointercancel", onEnd2, true);
        return;
      }
      if (e.target.closest && e.target.closest(".wn-img-btn")) return;
      const frame = e.target.closest ? e.target.closest(".wn-img-frame") : null;
      if (!frame) return;
      const imgItem = frame.closest(".wn-img-item") || frame.closest(".wn-img-block");
      const srcBlock = frame.closest(".wn-img-block");
      if (!imgItem || !srcBlock) return;
      const startX = e.clientX;
      const startY = e.clientY;
      const pid = e.pointerId;
      let dragging = false;
      let dropTarget = null;
      let dropTargetItem = null;
      let dropPos = "after";
      const clearDropIndicators = () => {
        nb.querySelectorAll(".wn-drop-before, .wn-drop-after, .wn-drop-left, .wn-drop-right").forEach((el) => {
          el.classList.remove("wn-drop-before", "wn-drop-after", "wn-drop-left", "wn-drop-right");
        });
      };
      const onMove = (me) => {
        if (me.pointerId !== pid) return;
        if (typeof me.buttons === "number" && (me.buttons & 1) === 0) {
          onEnd();
          return;
        }
        if (!dragging) {
          if (Math.hypot(me.clientX - startX, me.clientY - startY) < 6) return;
          dragging = true;
          imgItem.classList.add("is-dragging");
        }
        clearDropIndicators();
        dropTarget = null;
        dropTargetItem = null;
        const allItems = Array.from(nb.querySelectorAll(".wn-img-item")).filter((it) => it !== imgItem);
        for (const candidate of allItems) {
          const candFrame = candidate.querySelector(".wn-img-frame") || candidate;
          const r = candFrame.getBoundingClientRect();
          if (me.clientY >= r.top + r.height * 0.14 && me.clientY <= r.bottom - r.height * 0.14 && me.clientX >= r.left - 18 && me.clientX <= r.right + 18) {
            dropTargetItem = candidate;
            dropPos = me.clientX < r.left + r.width / 2 ? "left" : "right";
            candidate.classList.add(dropPos === "left" ? "wn-drop-left" : "wn-drop-right");
            return;
          }
        }
        const srcSiblingsCount = srcBlock.querySelectorAll(":scope > .wn-img-item").length;
        const lines = Array.from(nb.children).filter((c) => !(c === srcBlock && srcSiblingsCount <= 1));
        for (const ln of lines) {
          const r = ln.getBoundingClientRect();
          if (me.clientY <= r.bottom) {
            dropTarget = ln;
            dropPos = me.clientY < r.top + r.height / 2 ? "before" : "after";
            ln.classList.add(dropPos === "before" ? "wn-drop-before" : "wn-drop-after");
            break;
          }
        }
        if (!dropTarget && lines.length > 0) {
          dropTarget = lines[lines.length - 1];
          dropPos = "after";
          dropTarget.classList.add("wn-drop-after");
        }
      };
      const onEnd = () => {
        window.removeEventListener("pointermove", onMove, true);
        window.removeEventListener("pointerup", onEnd, true);
        window.removeEventListener("pointercancel", onEnd, true);
        clearDropIndicators();
        if (dragging) {
          imgItem.classList.remove("is-dragging");
          if (dropTargetItem && dropTargetItem.isConnected) {
            const destBlock = dropTargetItem.closest(".wn-img-block");
            if (destBlock) {
              pushHistory(true);
              if (dropPos === "left") dropTargetItem.before(imgItem);
              else dropTargetItem.after(imgItem);
              const halfMax = Math.max(120, Math.floor((nb.clientWidth - 24) * 0.55));
              destBlock.querySelectorAll(":scope > .wn-img-item").forEach((it) => {
                const wAttr = Number(it.getAttribute("data-width") || 0);
                if (wAttr > halfMax) {
                  it.removeAttribute("data-width");
                  it.style.flex = "";
                  const fr = it.querySelector(".wn-img-frame");
                  if (fr) fr.style.width = "";
                }
              });
              syncImageBlockLayout(destBlock);
              if (srcBlock !== destBlock) syncImageBlockLayout(srcBlock);
              ensureTrailingEditableLine();
              persist(true);
            }
          } else if (dropTarget && dropTarget.parentNode === nb) {
            pushHistory(true);
            const remaining = srcBlock.querySelectorAll(":scope > .wn-img-item").length;
            let movingEl = srcBlock;
            if (remaining > 1 && imgItem.classList.contains("wn-img-item")) {
              const newRow = document.createElement("div");
              newRow.className = "wn-line wn-img-block";
              newRow.setAttribute("data-block", "image");
              newRow.setAttribute("contenteditable", "false");
              newRow.setAttribute("tabindex", "-1");
              newRow.appendChild(imgItem);
              syncImageBlockLayout(newRow);
              syncImageBlockLayout(srcBlock);
              movingEl = newRow;
            }
            if (movingEl !== dropTarget) {
              if (dropPos === "before") dropTarget.before(movingEl);
              else dropTarget.after(movingEl);
            }
            ensureTrailingEditableLine();
            persist(true);
          }
        }
      };
      window.addEventListener("pointermove", onMove, true);
      window.addEventListener("pointerup", onEnd, true);
      window.addEventListener("pointercancel", onEnd, true);
    });
  }

  // src/content/editor/source-markers.js
  function parseListShortcut(text) {
    if (text === "- ") return { block: "ul", num: "" };
    const ordered = /^(\d+)\. $/.exec(text);
    return ordered ? { block: "ol", num: ordered[1] } : null;
  }
  function getFirstEditableContentNode(line) {
    let cur = line?.firstChild || null;
    while (cur) {
      if (cur.nodeType === 1) {
        const skip = cur.classList?.contains("wn-block-prefix") || cur.classList?.contains("wn-todo-cb") || cur.tagName === "BR";
        if (!skip) return cur;
      } else if (cur.nodeType === 3 && cur.textContent.replace(/\u200B/g, "").length > 0) {
        return cur;
      }
      cur = cur.nextSibling;
    }
    return null;
  }
  function deactivateInactiveLines(editor, activeLine = null) {
    editor.querySelectorAll(".wn-line").forEach((line) => {
      if (line === activeLine) return;
      if (line.classList.contains("is-active") || line.querySelector(":scope > .wn-block-prefix")) {
        line.classList.remove("is-active");
        syncBlockSourcePrefix(line, false);
      }
    });
  }
  function getLineText(line) {
    const text = line?.textContent || "";
    const prefix = line?.querySelector?.(":scope > .wn-block-prefix")?.textContent || "";
    return (prefix && text.startsWith(prefix) ? text.slice(prefix.length) : text).replace(/\u200B/g, "");
  }
  function selectionTouchesUneditableOrMultiLine(editor, range) {
    if (!range || range.collapsed) return false;
    const startElement = range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement;
    const endElement = range.endContainer.nodeType === 1 ? range.endContainer : range.endContainer.parentElement;
    const sTokBody = startElement?.closest?.(".wn-tok-body");
    const eTokBody = endElement?.closest?.(".wn-tok-body");
    if (sTokBody && sTokBody === eTokBody) return false;
    const sDelimiter = startElement?.closest?.(".wn-d-open, .wn-d-close");
    const eDelimiter = endElement?.closest?.(".wn-d-open, .wn-d-close");
    if (sDelimiter && sDelimiter === eDelimiter) return false;
    if (range.startContainer === editor || range.endContainer === editor) return true;
    const sLine = getLineOfNode(editor, range.startContainer);
    const eLine = getLineOfNode(editor, range.endContainer);
    if (!sLine || !eLine || sLine !== eLine) return true;
    if (isAtomicBlock(sLine)) return true;
    const uneditables = sLine.querySelectorAll('.wn-lp-token, .wn-todo-cb, [contenteditable="false"]');
    for (const el of uneditables) {
      try {
        if (range.intersectsNode(el)) return true;
      } catch (_) {
      }
    }
    return false;
  }
  function unwrapTodoLine(line, marker) {
    const todoText = line.querySelector(".wn-todo-text");
    const checkbox = line.querySelector(".wn-todo-cb");
    const fragment = document.createDocumentFragment();
    if (todoText) {
      while (todoText.firstChild) fragment.appendChild(todoText.firstChild);
      todoText.remove();
    }
    checkbox?.remove();
    if (marker?.parentNode === line) marker.after(fragment);
    line.setAttribute("data-block", "p");
    line.removeAttribute("data-checked");
    line.removeAttribute("data-indent");
    line.style.removeProperty("--indent");
  }
  function applyBlockPrefixEdit(line, marker) {
    const value = marker.textContent.replace(/\u200B/g, "");
    const currentBlock = line.getAttribute("data-block") || "p";
    const heading = value.match(/^(#{1,6}) $/);
    const quote = value === "> ";
    const unordered = value.match(/^(\s*)- $/);
    const ordered = value.match(/^(\s*)(\d+)\. $/);
    const todo = value.match(/^(\s*)- \[([ xX])\] $/);
    let nextBlock = null;
    let indent = 0;
    if (heading) nextBlock = `h${heading[1].length}`;
    else if (quote) nextBlock = "quote";
    else if (unordered) {
      nextBlock = "ul";
      indent = Math.min(3, Math.floor(unordered[1].replace(/\t/g, "  ").length / 2));
    } else if (ordered) {
      nextBlock = "ol";
      indent = Math.min(3, Math.floor(ordered[1].replace(/\t/g, "  ").length / 2));
    } else if (todo) nextBlock = "todo";
    if (!nextBlock) {
      if (currentBlock === "todo") unwrapTodoLine(line, marker);
      if (value) {
        const textNode = document.createTextNode(value);
        marker.replaceWith(textNode);
        const sel = hooks.getShadowSelection?.();
        if (sel) {
          const range = document.createRange();
          range.setStart(textNode, textNode.textContent.length);
          range.collapse(true);
          sel.removeAllRanges();
          sel.addRange(range);
        }
      } else marker.remove();
      line.setAttribute("data-block", "p");
      line.removeAttribute("data-ol-num");
      line.removeAttribute("data-indent");
      line.removeAttribute("data-checked");
      line.style.removeProperty("--indent");
      return;
    }
    if (currentBlock === "todo") unwrapTodoLine(line, marker);
    if (nextBlock === "todo") {
      let checkbox = line.querySelector(".wn-todo-cb");
      let body = line.querySelector(".wn-todo-text");
      if (!checkbox || !body) {
        checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "wn-todo-cb";
        checkbox.setAttribute("contenteditable", "false");
        body = document.createElement("span");
        body.className = "wn-todo-text";
        while (marker.nextSibling) body.appendChild(marker.nextSibling);
        marker.after(checkbox, body);
      }
      const checked = todo[2].toLowerCase() === "x";
      line.setAttribute("data-checked", String(checked));
      checkbox.checked = checked;
      if (checked) checkbox.setAttribute("checked", "checked");
      else checkbox.removeAttribute("checked");
    }
    line.setAttribute("data-block", nextBlock);
    if (nextBlock === "ol") line.setAttribute("data-ol-num", ordered[2]);
    else line.removeAttribute("data-ol-num");
    if (nextBlock === "ul" || nextBlock === "ol" || nextBlock === "todo") {
      line.setAttribute("data-indent", String(nextBlock === "todo" ? Math.min(3, Math.floor(todo[1].replace(/\t/g, "  ").length / 2)) : indent));
      line.style.setProperty("--indent", line.getAttribute("data-indent"));
    } else {
      line.removeAttribute("data-indent");
      line.removeAttribute("data-checked");
      line.style.removeProperty("--indent");
    }
    if (/^h[1-6]$/.test(nextBlock)) {
      marker.setAttribute("data-prefix", value);
    } else {
      marker.remove();
      const caretRoot = nextBlock === "todo" ? line.querySelector(".wn-todo-text") || line : line;
      placeCaretInside(caretRoot, false);
    }
  }
  function syncOrApplyBlockPrefix(line, eventTarget, rangeNode, syncPrefix) {
    const marker = eventTarget?.closest?.(".wn-block-prefix") || rangeNode?.closest?.(".wn-block-prefix");
    if (marker && line.contains(marker)) {
      applyBlockPrefixEdit(line, marker);
      return true;
    }
    if (!line.querySelector(":scope > .wn-block-prefix")) syncPrefix(line, true);
    return false;
  }
  function handleInlineDelimiterEdit(token, eventTarget, rangeNode, spec, options) {
    const delimiter = eventTarget?.closest?.(".wn-d-open, .wn-d-close") || rangeNode?.closest?.(".wn-d-open, .wn-d-close");
    if (!delimiter || !spec) return false;
    const expected = delimiter.classList.contains("wn-d-open") ? spec.open : spec.close;
    if (delimiter.textContent === expected) return false;
    materializeEditedInlineToken(token, delimiter, options);
    return true;
  }
  function materializeEditedInlineToken(token, delimiter, { getShadowSelection: getShadowSelection2, persist }) {
    const open = token.querySelector(".wn-d-open")?.textContent || "";
    const close = token.querySelector(".wn-d-close")?.textContent || "";
    const body = (token.querySelector(".wn-tok-body")?.textContent || "").replace(/\u200B/g, "");
    if (!delimiter.textContent) {
      unwrapInlineToken(token, delimiter.classList.contains("wn-d-open"), persist);
      return;
    }
    const raw = open + body + close;
    const textNode = document.createTextNode(raw || "​");
    token.replaceWith(textNode);
    const sel = getShadowSelection2();
    if (sel) {
      const offset = delimiter.classList.contains("wn-d-open") ? open.length : raw.length;
      const range = document.createRange();
      range.setStart(textNode, Math.min(offset, textNode.textContent.length));
      range.collapse(true);
      sel.removeAllRanges();
      sel.addRange(range);
    }
    persist(true);
  }

  // src/content/editor/caret-history.js
  function createEditorCaretHistory({
    nb,
    note,
    allSel,
    getShadowSelection: getShadowSelection2,
    ensureTrailingEditableLine,
    wireAllCodeBlocks,
    cleanupZombieTokens,
    saveNote,
    updateSidebarList
  }) {
    const historyUndo = [{ md: note.content || "", caret: { lineIdx: 0, offset: 0, atEnd: true } }];
    const historyRedo = [];
    let histTimer = null;
    let lastHistCommitTs = 0;
    let lastCaretLineIdx = -1;
    let lastCaretPos = null;
    function captureCaretPosition() {
      const sel = getShadowSelection2();
      if (!sel || sel.rangeCount === 0) {
        return { lineIdx: Math.max(0, lastCaretLineIdx), offset: 0, atEnd: true };
      }
      const range = sel.getRangeAt(0);
      const line = getLineOfNode(nb, range.startContainer);
      if (!line) return { lineIdx: Math.max(0, lastCaretLineIdx), offset: 0, atEnd: true };
      const lineIdx = Array.prototype.indexOf.call(nb.children, line);
      const root = line.getAttribute("data-block") === "todo" ? line.querySelector(".wn-todo-text") || line : line;
      try {
        const sourcePrefix = line.querySelector(":scope > .wn-block-prefix");
        if (sourcePrefix?.contains(range.startContainer)) {
          return { lineIdx: Math.max(0, lineIdx), offset: 0, atEnd: false };
        }
        const pre = document.createRange();
        pre.selectNodeContents(root);
        if (sourcePrefix && root === line) pre.setStartAfter(sourcePrefix);
        pre.setEnd(range.startContainer, range.startOffset);
        const offset = pre.toString().replace(/\u200B/g, "").length;
        return { lineIdx: Math.max(0, lineIdx), offset, atEnd: false };
      } catch (_) {
        return { lineIdx: Math.max(0, lineIdx), offset: 0, atEnd: true };
      }
    }
    function recordCaretLine(lineEl, opts = null) {
      if (!lineEl || lineEl.parentNode !== nb) return;
      const idx = Array.prototype.indexOf.call(nb.children, lineEl);
      if (idx < 0) return;
      deactivateInactiveLines(nb, lineEl);
      lineEl.classList.add("is-active");
      lastCaretLineIdx = idx;
      syncBlockSourcePrefix(lineEl, true);
      if (opts && typeof opts.offset === "number") {
        lastCaretPos = { lineIdx: idx, offset: Math.max(0, opts.offset), atEnd: !!opts.atEnd };
      } else {
        lastCaretPos = { lineIdx: idx, offset: 0, atEnd: opts ? !!opts.atEnd : true };
      }
    }
    function restoreCaretPosition(caret) {
      if (!nb.children.length) return;
      const idx = Math.max(0, Math.min(caret?.lineIdx ?? nb.children.length - 1, nb.children.length - 1));
      const line = nb.children[idx];
      if (!line || isAtomicBlock(line)) {
        const fallback = nb.lastElementChild;
        if (fallback && !isAtomicBlock(fallback)) placeCaretInside(fallback, true);
        return;
      }
      deactivateInactiveLines(nb, line);
      line.classList.add("is-active");
      recordCaretLine(line);
      const root = line.getAttribute("data-block") === "todo" ? line.querySelector(".wn-todo-text") || line : line;
      const sourcePrefix = line.querySelector(":scope > .wn-block-prefix");
      if (!caret || caret.atEnd) {
        placeCaretInside(root, true);
        return;
      }
      const sel = getShadowSelection2();
      if (!sel) return;
      const target = Math.max(0, caret.offset || 0);
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
      let acc = 0;
      let node;
      while (node = walker.nextNode()) {
        if (node.parentElement?.closest?.(".wn-block-prefix")) continue;
        const txt = node.textContent || "";
        let cleanLen = 0;
        for (let i = 0; i < txt.length; i++) {
          if (txt[i] !== "​") cleanLen++;
        }
        if (acc + cleanLen >= target) {
          let need = target - acc;
          let domOff = 0;
          while (domOff < txt.length && need > 0) {
            if (txt[domOff] !== "​") need--;
            domOff++;
          }
          const r = document.createRange();
          r.setStart(node, domOff);
          r.collapse(true);
          sel.removeAllRanges();
          sel.addRange(r);
          return;
        }
        acc += cleanLen;
      }
      if (sourcePrefix && root === line && target === 0) {
        const r = document.createRange();
        r.setStartAfter(sourcePrefix);
        r.collapse(true);
        sel.removeAllRanges();
        sel.addRange(r);
        return;
      }
      placeCaretInside(root, true);
    }
    function syncLastCaretFromSelection() {
      const sel = getShadowSelection2();
      if (!sel || sel.rangeCount === 0) return false;
      const range = sel.getRangeAt(0);
      if (!nb.contains(range.startContainer) && nb !== range.startContainer) return false;
      const line = getLineOfNode(nb, range.startContainer);
      if (!line || line.parentNode !== nb) return false;
      const lineIdx = Array.prototype.indexOf.call(nb.children, line);
      if (lineIdx < 0) return false;
      lastCaretLineIdx = lineIdx;
      if (isAtomicBlock(line)) {
        lastCaretPos = { lineIdx, offset: 0, atEnd: true };
        return true;
      }
      const root = line.getAttribute("data-block") === "todo" ? line.querySelector(".wn-todo-text") || line : line;
      try {
        const sourcePrefix = root === line ? line.querySelector(":scope > .wn-block-prefix") : null;
        if (sourcePrefix?.contains(range.startContainer)) {
          lastCaretPos = { lineIdx, offset: 0, atEnd: false };
          return true;
        }
        const pre = document.createRange();
        pre.selectNodeContents(root);
        if (sourcePrefix) pre.setStartAfter(sourcePrefix);
        pre.setEnd(range.startContainer, range.startOffset);
        const offset = pre.toString().replace(/\u200B/g, "").length;
        const totalLen = (root.textContent || "").replace(/\u200B/g, "").length - (sourcePrefix?.textContent.length || 0);
        lastCaretPos = { lineIdx, offset, atEnd: offset >= totalLen };
        return true;
      } catch (_) {
        lastCaretPos = { lineIdx, offset: 0, atEnd: true };
        return true;
      }
    }
    function buildRangeAtCaretPos(lineEl, caretPos) {
      const root = lineEl.getAttribute("data-block") === "todo" ? lineEl.querySelector(".wn-todo-text") || lineEl : lineEl;
      const sourcePrefix = root === lineEl ? lineEl.querySelector(":scope > .wn-block-prefix") : null;
      const r = document.createRange();
      if (!caretPos || caretPos.atEnd) {
        r.selectNodeContents(root);
        r.collapse(false);
        return { range: r, root };
      }
      const target = Math.max(0, caretPos.offset || 0);
      if (target === 0) {
        if (sourcePrefix) r.setStartAfter(sourcePrefix);
        else {
          r.selectNodeContents(root);
          r.collapse(true);
        }
        return { range: r, root };
      }
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
      let acc = 0;
      let node;
      while (node = walker.nextNode()) {
        if (node.parentElement?.closest?.(".wn-block-prefix")) continue;
        const txt = node.textContent || "";
        let cleanLen = 0;
        for (let i = 0; i < txt.length; i++) {
          if (txt[i] !== "​") cleanLen++;
        }
        if (acc + cleanLen >= target) {
          const collapsedTok = node.parentElement?.closest?.(".wn-lp-token:not(.is-src)");
          if (collapsedTok && root.contains(collapsedTok)) {
            if (target <= acc) r.setStartBefore(collapsedTok);
            else r.setStartAfter(collapsedTok);
            r.collapse(true);
            return { range: r, root };
          }
          let need = target - acc;
          let domOff = 0;
          while (domOff < txt.length && need > 0) {
            if (txt[domOff] !== "​") need--;
            domOff++;
          }
          r.setStart(node, domOff);
          r.collapse(true);
          return { range: r, root };
        }
        acc += cleanLen;
      }
      r.selectNodeContents(root);
      r.collapse(false);
      return { range: r, root };
    }
    function pushHistory(immediate = false) {
      const md = serializeEditorToMarkdown(nb);
      const caret = captureCaretPosition();
      const commit = () => {
        const top = historyUndo[historyUndo.length - 1];
        if (!top || top.md !== md) {
          historyUndo.push({ md, caret });
          if (historyUndo.length > 80) historyUndo.shift();
          historyRedo.length = 0;
          lastHistCommitTs = Date.now();
        }
      };
      if (immediate) {
        clearTimeout(histTimer);
        commit();
      } else {
        clearTimeout(histTimer);
        if (Date.now() - lastHistCommitTs > 700) commit();
        else histTimer = setTimeout(commit, 180);
      }
    }
    function restoreFromMarkdown(entry) {
      allSel.clear();
      const md = typeof entry === "string" ? entry : entry?.md || "";
      const caret = typeof entry === "object" ? entry?.caret : null;
      nb.innerHTML = "";
      const blocks = md ? createBlockElementsFromMarkdown(md) : [createLineElement("")];
      if (blocks.length === 0) nb.appendChild(createLineElement(""));
      else blocks.forEach((el) => nb.appendChild(el));
      ensureTrailingEditableLine();
      wireAllCodeBlocks();
      renumberOrderedLists(nb);
      note.content = md;
      saveNote(note);
      updateSidebarList();
      cleanupZombieTokens(nb);
      restoreCaretPosition(caret);
    }
    function undoNote() {
      clearTimeout(histTimer);
      const cur = serializeEditorToMarkdown(nb);
      const top = historyUndo[historyUndo.length - 1];
      if (!top || top.md !== cur) {
        historyUndo.push({ md: cur, caret: captureCaretPosition() });
      }
      if (historyUndo.length <= 1) return false;
      const popped = historyUndo.pop();
      historyRedo.push(popped);
      restoreFromMarkdown(historyUndo[historyUndo.length - 1]);
      return true;
    }
    function redoNote() {
      if (historyRedo.length === 0) return false;
      const next = historyRedo.pop();
      historyUndo.push(next);
      restoreFromMarkdown(next);
      return true;
    }
    function persist(immediateHist = false) {
      wireAllCodeBlocks();
      const md = serializeEditorToMarkdown(nb);
      note.content = md;
      saveNote(note);
      updateSidebarList();
      pushHistory(immediateHist);
    }
    return {
      captureCaretPosition,
      restoreCaretPosition,
      recordCaretLine,
      syncLastCaretFromSelection,
      buildRangeAtCaretPos,
      pushHistory,
      restoreFromMarkdown,
      undoNote,
      redoNote,
      persist,
      getLastCaretLineIdx: () => lastCaretLineIdx,
      getLastCaretPos: () => lastCaretPos,
      setLastCaret(idx, pos) {
        lastCaretLineIdx = idx;
        lastCaretPos = pos;
      },
      dispose() {
        clearTimeout(histTimer);
        histTimer = null;
      }
    };
  }

  // src/content/editor/input-triggers.js
  function createInputTriggerHandler({
    nb,
    getShadowSelection: getShadowSelection2,
    recordCaretLine,
    syncLastCaretFromSelection,
    pushHistory,
    persist,
    ensureTrailingEditableLine,
    wireCodeBlockCallbacks
  }) {
    return function handleBlockAndInlineTriggers(inputEvent) {
      const sel = getShadowSelection2();
      if (!sel || sel.rangeCount === 0 || !sel.isCollapsed) return;
      const range = sel.getRangeAt(0);
      const line = getLineOfNode(nb, range.startContainer);
      if (!line) return;
      deactivateInactiveLines(nb, line);
      line.classList.add("is-active");
      if (!syncLastCaretFromSelection()) recordCaretLine(line);
      const rangeNode = range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement;
      const eventTarget = inputEvent?.target;
      if (syncOrApplyBlockPrefix(line, eventTarget, rangeNode, syncBlockSourcePrefix)) return;
      const activeTok = eventTarget?.closest?.(".wn-lp-token.is-src") || rangeNode?.closest?.(".wn-lp-token.is-src");
      if (activeTok) {
        const kind = activeTok.getAttribute("data-kind");
        const spec = kind ? TOKEN_SPEC[kind] : null;
        const body = activeTok.querySelector(".wn-tok-body");
        if (spec && body) {
          if (handleInlineDelimiterEdit(activeTok, eventTarget, rangeNode, spec, { getShadowSelection: getShadowSelection2, persist })) return;
          const inner = body.textContent.replace(/\u200B/g, "");
          if (kind === "math" && (inner === "￥" || inner === "$")) {
            activeTok.setAttribute("data-kind", "mathblk");
            activeTok.setAttribute("data-md", "$$$$");
            const dOpen = activeTok.querySelector(".wn-d-open");
            const dClose = activeTok.querySelector(".wn-d-close");
            if (dOpen) dOpen.textContent = "$$";
            if (dClose) dClose.textContent = "$$";
            body.textContent = "​";
            syncMathBlockLivePreview(activeTok);
            placeCaretInside(body, true);
            return;
          }
          if ((kind === "math" || kind === "mathblk") && inner.length > 1 && inner.endsWith("￥") && !inner.endsWith("\\￥")) {
            const cleanInner = inner.slice(0, -1);
            body.textContent = cleanInner;
            activeTok.setAttribute("data-md", spec.open + cleanInner + spec.close);
            exitActiveToken(activeTok, nb, () => persist(true));
            return;
          }
          activeTok.setAttribute("data-md", spec.open + inner + spec.close);
          if (kind === "mathblk") syncMathBlockLivePreview(activeTok);
        }
        return;
      }
      normalizeAdjacentTextNodes(line);
      const rNow = sel.getRangeAt(0);
      const node = rNow.startContainer;
      if (node.nodeType !== 3) return;
      const offset = rNow.startOffset;
      const textBefore = node.textContent.slice(0, offset).replace(/\u00A0/g, " ").replace(/\u200B/g, "");
      const curBlock = line.getAttribute("data-block") || "p";
      const atContentStart = node === getFirstEditableContentNode(line);
      if (curBlock === "ul" && atContentStart) {
        const todoM = textBefore.match(/^\[([ xX]?)\] $/);
        if (todoM) {
          const rest = node.textContent.slice(offset);
          const checkedMark = todoM[1] && todoM[1].toLowerCase() === "x" ? "x" : " ";
          const todoEl = createLineElement(`- [${checkedMark}] ${rest}`);
          todoEl.classList.add("is-active");
          line.replaceWith(todoEl);
          recordCaretLine(todoEl, { offset: 0, atEnd: false });
          placeCaretInside(todoEl.querySelector(".wn-todo-text"), false);
          pushHistory(true);
          return;
        }
      }
      const listShortcut = atContentStart ? parseListShortcut(textBefore) : null;
      if (listShortcut && ["p", "ul", "ol"].includes(curBlock)) {
        const rest = node.textContent.slice(offset);
        const { block: targetBlock, num } = listShortcut;
        line.setAttribute("data-block", targetBlock);
        if (curBlock === "p") {
          line.setAttribute("data-indent", "0");
          line.style.setProperty("--indent", "0");
        }
        if (targetBlock === "ol") line.setAttribute("data-ol-num", num);
        else line.removeAttribute("data-ol-num");
        syncBlockSourcePrefix(line, false);
        const hasSiblingContent = Array.from(line.childNodes).some((child) => {
          if (child === node) return false;
          if (child.nodeType === 3) return child.textContent.replace(/\u200B/g, "").length > 0;
          return child.nodeType === 1 && child.tagName !== "BR";
        });
        if (!rest && !hasSiblingContent) {
          line.innerHTML = "<br>";
          placeCaretInside(line, false);
        } else {
          node.textContent = rest;
          const nr = document.createRange();
          nr.setStart(node, 0);
          nr.collapse(true);
          sel.removeAllRanges();
          sel.addRange(nr);
        }
        recordCaretLine(line, { offset: 0, atEnd: false });
        pushHistory(true);
        return;
      }
      if (curBlock === "p" && atContentStart) {
        const rest = node.textContent.slice(offset);
        let newBlock = null, olNum = null, todoChecked = " ";
        const codeTrig = textBefore.endsWith(" ") || textBefore.endsWith("　") ? matchFenceOpen(textBefore.slice(0, -1)) : null;
        if (codeTrig) {
          const codeEl = createCodeBlockElement({ lang: codeTrig.lang, code: "", autoFocus: true });
          line.replaceWith(codeEl);
          wireCodeBlockCallbacks(codeEl);
          ensureTrailingEditableLine();
          pushHistory(true);
          persist(true);
          return;
        }
        const hTrig = textBefore.match(/^(#{1,6}) $/);
        if (hTrig) newBlock = `h${hTrig[1].length}`;
        else if (textBefore === "---") {
          const hrEl = createLineElement("---");
          const nextP = createLineElement("");
          line.replaceWith(hrEl);
          hrEl.after(nextP);
          placeCaretInside(nextP, false);
          pushHistory(true);
          return;
        } else if (/^> $/.test(textBefore)) newBlock = "quote";
        else {
          const todoM = textBefore.match(/^(?:- )?\[([ xX]?)\] $/);
          if (todoM) {
            newBlock = "todo";
            todoChecked = todoM[1] && todoM[1].toLowerCase() === "x" ? "x" : " ";
          }
        }
        if (newBlock) {
          if (newBlock === "todo") {
            const todoEl = createLineElement(`- [${todoChecked}] ${rest}`);
            todoEl.classList.add("is-active");
            line.replaceWith(todoEl);
            placeCaretInside(todoEl.querySelector(".wn-todo-text"), false);
          } else {
            line.setAttribute("data-block", newBlock);
            if (newBlock === "ul" || newBlock === "ol") {
              line.setAttribute("data-indent", "0");
              line.style.setProperty("--indent", "0");
            }
            if (olNum) line.setAttribute("data-ol-num", olNum);
            if (/^h[1-6]$/.test(newBlock)) {
              if (!rest && line.childNodes.length === 1) {
                const bodyNode = document.createTextNode("​");
                node.replaceWith(bodyNode);
                line.appendChild(document.createElement("br"));
                syncBlockSourcePrefix(line, true);
                const nr = document.createRange();
                nr.setStart(bodyNode, 1);
                nr.collapse(true);
                sel.removeAllRanges();
                sel.addRange(nr);
              } else {
                node.textContent = rest;
                syncBlockSourcePrefix(line, true);
                const nr = document.createRange();
                nr.setStart(node, 0);
                nr.collapse(true);
                sel.removeAllRanges();
                sel.addRange(nr);
              }
            } else {
              node.textContent = rest;
              if (!rest && line.childNodes.length === 1) {
                line.innerHTML = "<br>";
                placeCaretInside(line, false);
              } else {
                const nr = document.createRange();
                nr.setStart(node, 0);
                nr.collapse(true);
                sel.removeAllRanges();
                sel.addRange(nr);
              }
            }
          }
          pushHistory(true);
          return;
        }
      }
      const tail = node.textContent.slice(offset);
      const pairTriggers = [
        { pat: /\*\*[ \u3000]$/, kind: "bold", len: 3 },
        { pat: /(?:\$\$|￥￥)[ \u3000]$/, kind: "mathblk", len: 3 },
        { pat: /~~[ \u3000]$/, kind: "strike", len: 3 },
        { pat: /==[ \u3000]$/, kind: "highlight", len: 3 },
        { pat: /%%[ \u3000]$/, kind: "comment", len: 3 },
        { pat: /`[ \u3000]$/, kind: "code", len: 2 },
        { pat: /(?:^|[^$￥])[$￥][ \u3000]$/, kind: "math", len: 2 },
        { pat: /(?:^|[^*])\*[ \u3000]$/, kind: "italic", len: 2 }
      ];
      for (const trig of pairTriggers) {
        if (trig.pat.test(textBefore)) {
          const beforeSpace = textBefore.slice(0, textBefore.length - 1);
          const alreadyComplete = /(\*\*[^*\n]+\*\*|`[^`\n]+`|\$\$[^$\n]+\$\$|\$[^$\n]+\$|~~[^~\n]+~~|==[^=\n]+==)$/.test(beforeSpace);
          if (alreadyComplete) break;
          const headBefore = textBefore.slice(0, textBefore.length - trig.len);
          const tok = createActiveEditableToken(trig.kind, "");
          const frag = document.createDocumentFragment();
          if (headBefore) frag.appendChild(document.createTextNode(headBefore));
          frag.appendChild(tok);
          if (tail) frag.appendChild(document.createTextNode(tail));
          node.parentNode.replaceChild(frag, node);
          placeCaretInside(tok.querySelector(".wn-tok-body"), true);
          return;
        }
      }
      const re = /(\$\$[^$\n]+\$\$|\$[^$\n]+\$|\[[^\]\n]+\]\(https?:\/\/[^)\s]+\)|\*\*[^*\n]+\*\*|~~[^~\n]+~~|==[^=\n]+==|`[^`\n]+`|%%[^%\n]+%%|(?:^|[^*])\*[^*\n]+\*)$/;
      const m = textBefore.match(re);
      if (m) {
        let tokStr = m[1];
        let startIdx = textBefore.length - tokStr.length;
        if (tokStr.length > 1 && !"*$~=`%[".includes(tokStr[0])) {
          tokStr = tokStr.slice(1);
          startIdx += 1;
        }
        const head = node.textContent.slice(0, startIdx);
        const frag = document.createDocumentFragment();
        if (head) frag.appendChild(document.createTextNode(head));
        const tokEl = createRenderedToken(tokStr);
        frag.appendChild(tokEl);
        const exitNode = document.createTextNode("​" + tail);
        frag.appendChild(exitNode);
        node.parentNode.replaceChild(frag, node);
        const nr = document.createRange();
        nr.setStart(exitNode, 1);
        nr.collapse(true);
        sel.removeAllRanges();
        sel.addRange(nr);
      }
    };
  }

  // src/content/editor/clipboard-copy.js
  function createClipboardCopyController({
    noteEl,
    nb,
    st,
    allSel,
    clearAllNoteCtx,
    getShadowSelection: getShadowSelection2,
    fetchImageAsCompressedDataUrl,
    showToast: showToast2,
    pushHistory,
    persist,
    ensureTrailingEditableLine,
    deleteNonCollapsedSelectionSafely: deleteNonCollapsedSelectionSafely2
  }) {
    async function copyImageBlockToClipboard(imgTarget) {
      const item = imgTarget?.classList?.contains("wn-img-item") ? imgTarget : imgTarget?.querySelector?.(".wn-img-item") || imgTarget;
      const src = item?.getAttribute("data-src") || item?.querySelector("img")?.src || "";
      if (!src) return;
      const md = item?.classList?.contains("wn-img-item") ? serializeImageItemMarkdown(item, true) : `![${item.getAttribute("data-width") ? (item.getAttribute("data-alt") || "image") + "|" + item.getAttribute("data-width") : item.getAttribute("data-alt") || "image"}](${src})`;
      try {
        const dataUrl = isAssetUri(src) ? await resolveAssetToDataUrl(src) : src.startsWith("data:image/") ? src : await fetchImageAsCompressedDataUrl(src);
        const pngBlob = await new Promise((resolve, reject) => {
          const im = new Image();
          im.crossOrigin = "anonymous";
          im.onload = () => {
            let c = null;
            try {
              c = document.createElement("canvas");
              c.width = im.naturalWidth || im.width || 1;
              c.height = im.naturalHeight || im.height || 1;
              c.getContext("2d").drawImage(im, 0, 0);
              c.toBlob((b) => {
                if (c) {
                  c.width = 0;
                  c.height = 0;
                }
                if (b) resolve(b);
                else reject(new Error("toBlob failed"));
              }, "image/png");
            } catch (err) {
              if (c) {
                c.width = 0;
                c.height = 0;
              }
              reject(err);
            }
          };
          im.onerror = reject;
          im.src = dataUrl;
        });
        if (navigator.clipboard?.write && typeof ClipboardItem !== "undefined") {
          await navigator.clipboard.write([
            new ClipboardItem({
              "image/png": pngBlob,
              "text/plain": new Blob([md], { type: "text/plain" })
            })
          ]);
          showToast2(t2("editor.copyImg"));
          return;
        }
      } catch (_) {
      }
      const ok = await writePlainTextToClipboard(md, { shadowRoot: st.shadow });
      showToast2(t2(ok ? "editor.copyImgLink" : "editor.copyImgFail"));
    }
    async function copyTableBlockToClipboard(tblBlock, { silent = false } = {}) {
      if (!tblBlock) return;
      const md = serializeTableBlockToMarkdown(tblBlock);
      const html = serializeTableBlockToHtml(tblBlock);
      try {
        if (navigator.clipboard?.write && typeof ClipboardItem !== "undefined") {
          await navigator.clipboard.write([
            new ClipboardItem({
              "text/plain": new Blob([md], { type: "text/plain" }),
              "text/html": new Blob([html], { type: "text/html" })
            })
          ]);
          if (!silent) showToast2(t2("editor.copyTable"));
          return;
        }
      } catch (_) {
      }
      const ok = await writePlainTextToClipboard(md, { shadowRoot: st.shadow, html });
      if (ok) {
        if (!silent) showToast2(t2("editor.copyTableMd"));
      } else {
        showToast2(t2("editor.copyTableFail"));
      }
    }
    const getCopyTarget = (e, targetRange = null, targetCell = null) => {
      const sel = getShadowSelection2();
      const range = targetRange && nb.contains(targetRange.commonAncestorContainer) ? targetRange : sel && sel.rangeCount > 0 && !sel.isCollapsed && nb.contains(sel.getRangeAt(0).commonAncestorContainer) ? sel.getRangeAt(0) : null;
      const activeCell = targetCell || (e?.target?.closest ? e.target.closest(".wn-tbl th, .wn-tbl td") : null);
      return {
        range,
        payload: resolveEditorCopyPayload(nb, {
          allSel,
          activeCell,
          range,
          serializeTableBlockToMarkdown,
          serializeTableBlockToHtml,
          serializeImageItemMarkdown
        })
      };
    };
    const applyCutDeletion = (payload, range, activeCell) => {
      if (payload.kind === "all") {
        allSel.clearAllContent(clearAllNoteCtx);
        return;
      }
      if (payload.kind === "cell" && activeCell && range) {
        pushHistory(true);
        range.deleteContents();
        if (!activeCell.textContent.replace(/\u200B/g, "")) activeCell.innerHTML = "<br>";
        activeCell.dataset.md = activeCell.textContent.replace(/\u200B/g, "").trim();
        persist(true);
      } else if (payload.kind === "image") {
        pushHistory(true);
        const item = payload.targetItem;
        const parentBlock = item.closest(".wn-img-block") || item;
        const nextFocus = parentBlock.nextElementSibling || parentBlock.previousElementSibling;
        if (item.classList.contains("wn-img-item")) {
          item.remove();
          syncImageBlockLayout(parentBlock);
        } else item.remove();
        if (!nb.firstElementChild) nb.appendChild(createLineElement(""));
        if (!parentBlock.isConnected && nextFocus && !isAtomicBlock(nextFocus)) placeCaretInside(nextFocus, false);
        persist(true);
      } else if (payload.kind === "table") {
        pushHistory(true);
        const nextFocus = payload.tblBlock.nextElementSibling || payload.tblBlock.previousElementSibling;
        payload.tblBlock.remove();
        const targetEl = nextFocus && nextFocus.parentNode === nb && !isAtomicBlock(nextFocus) ? nextFocus : ensureTrailingEditableLine();
        if (targetEl && !isAtomicBlock(targetEl)) placeCaretInside(targetEl, false);
        persist(true);
      } else if (payload.kind === "range" && range) {
        if (selectionTouchesUneditableOrMultiLine(nb, range)) deleteNonCollapsedSelectionSafely2(range);
        else {
          pushHistory(true);
          range.deleteContents();
          ensureTrailingEditableLine();
          persist(true);
        }
      }
    };
    const writeCopyPayloadAsync = async (payload) => {
      if (!payload) return false;
      if (payload.kind === "image") {
        await copyImageBlockToClipboard(payload.targetItem);
        return true;
      }
      if (payload.kind === "table") {
        await copyTableBlockToClipboard(payload.tblBlock);
        return true;
      }
      return writePlainTextToClipboard(payload.md, { shadowRoot: st.shadow, html: payload.html || "" });
    };
    function bindCopyCutListeners() {
      noteEl._wnCopySelection = async ({ targetRange = null, targetCell = null } = {}) => {
        const { payload } = getCopyTarget(null, targetRange, targetCell);
        return writeCopyPayloadAsync(payload);
      };
      noteEl._wnCutSelection = async ({ targetRange = null, targetCell = null } = {}) => {
        const activeCell = targetCell || (st.shadow?.activeElement?.closest ? st.shadow.activeElement.closest(".wn-tbl th, .wn-tbl td") : null);
        const { range, payload } = getCopyTarget(null, targetRange, activeCell);
        if (!payload) return false;
        const ok = await writeCopyPayloadAsync(payload);
        if (ok) applyCutDeletion(payload, range, activeCell);
        return ok;
      };
      nb.addEventListener("copy", (e) => {
        e.stopPropagation();
        if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) {
          st.lastShadowCopySeq += 1;
          return;
        }
        const { payload } = getCopyTarget(e);
        if (!payload) return;
        e.preventDefault();
        st.lastShadowCopySeq += 1;
        if (e.clipboardData) {
          e.clipboardData.setData("text/plain", payload.md);
          if (payload.html) e.clipboardData.setData("text/html", payload.html);
        }
        if (payload.kind === "image") copyImageBlockToClipboard(payload.targetItem);
        else if (payload.kind === "table") {
          copyTableBlockToClipboard(payload.tblBlock, { silent: true });
          showToast2(t2("editor.copyTable"));
        }
      });
      nb.addEventListener("cut", (e) => {
        e.stopPropagation();
        if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) {
          st.lastShadowCutSeq += 1;
          return;
        }
        const activeCell = e.target?.closest ? e.target.closest(".wn-tbl th, .wn-tbl td") : null;
        const { range, payload } = getCopyTarget(e, null, activeCell);
        if (!payload) return;
        e.preventDefault();
        st.lastShadowCutSeq += 1;
        if (e.clipboardData) {
          e.clipboardData.setData("text/plain", payload.md);
          if (payload.html) e.clipboardData.setData("text/html", payload.html);
        }
        if (payload.kind === "image") copyImageBlockToClipboard(payload.targetItem);
        else if (payload.kind === "table") {
          copyTableBlockToClipboard(payload.tblBlock, { silent: true });
          showToast2(t2("editor.cutTable"));
        }
        applyCutDeletion(payload, range, activeCell);
      });
    }
    return {
      copyImageBlockToClipboard,
      copyTableBlockToClipboard,
      bindCopyCutListeners
    };
  }

  // src/content/editor/paste-normalize.js
  function normalizeStandaloneImages(rawMd) {
    const lines = String(rawMd || "").split("\n");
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
        if (!prevWasBlank) out.push("");
        prevWasBlank = true;
        continue;
      }
      prevWasBlank = false;
      if (parseImageRowLine(trimmed) || !trimmed.includes("![")) {
        out.push(line);
        continue;
      }
      const splitLines = trimmed.replace(/(!\[[^\]]*\]\((?:https?:\/\/|data:image\/|blob:|wn-asset:\/\/)[^)\s]+\))/g, "\n$1\n").split("\n");
      for (const s of splitLines) {
        if (!s) {
          if (!prevWasBlank) out.push("");
          prevWasBlank = true;
        } else {
          out.push(s);
          prevWasBlank = false;
        }
      }
    }
    while (out.length > 0 && out[0] === "") out.shift();
    while (out.length > 0 && out[out.length - 1] === "") out.pop();
    return out.join("\n");
  }
  function normalizeClipboardMarkdownPayload({ rawText, extractedMd, plainOnly }) {
    let normalized = plainOnly ? rawText.replace(/\r\n?/g, "\n") : normalizeAiMarkdown2(rawText);
    if (!plainOnly) {
      let convertedPureTsv = false;
      if (!extractedMd && !hasGfmTableBlock(normalized)) {
        const tsvTable = convertTsvToGfmTable(rawText);
        if (tsvTable?.oversized) {
          return { oversized: true, rows: tsvTable.rows, cols: tsvTable.cols };
        }
        if (typeof tsvTable === "string") {
          normalized = tsvTable;
          convertedPureTsv = true;
        }
      }
      if (!convertedPureTsv && normalized.includes("	")) {
        const embeddedTsv = convertEmbeddedTsvToGfmTables(normalized);
        if (embeddedTsv?.oversized) {
          return { oversized: true, rows: embeddedTsv.rows, cols: embeddedTsv.cols };
        }
        if (typeof embeddedTsv === "string") normalized = embeddedTsv;
      }
    }
    if (!plainOnly && normalized.includes("![")) {
      normalized = normalizeStandaloneImages(normalized);
    }
    return { normalized };
  }

  // src/content/editor/paste-ops.js
  function createPasteHandler({
    nb,
    st,
    allSel,
    clearAllNoteCtx,
    getShadowSelection: getShadowSelection2,
    compressImageBlob,
    extractMarkdownFromClipboardHtml,
    fetchImageAsCompressedDataUrl,
    showToast: showToast2,
    pushHistory,
    persist,
    ensureTrailingEditableLine,
    clearAtomicSelections,
    recordCaretLine,
    syncLastCaretFromSelection,
    focusTableCell,
    focusEditableLineAfter,
    deleteNonCollapsedSelectionSafely: deleteNonCollapsedSelectionSafely2,
    handleBlockAndInlineTriggers
  }) {
    return function applyPastePayloadToEditor({ plain = "", html = "", imageFile = null } = {}, { plainOnly = false, targetRange = null, targetCell = null, targetLine = null } = {}) {
      const hasPastePayload = !!(imageFile && !plainOnly) || typeof plain === "string" && plain.length > 0 || !plainOnly && typeof html === "string" && html.length > 0;
      if (allSel.isActive() && hasPastePayload) {
        allSel.clearAllContent(clearAllNoteCtx, { skipHistory: false, skipPersist: true });
        targetRange = null;
        targetCell = null;
        targetLine = null;
      }
      const resolveTargetRange = () => {
        const selNow = getShadowSelection2();
        if (targetRange && nb.contains(targetRange.commonAncestorContainer)) {
          if (selNow) {
            try {
              selNow.removeAllRanges();
              selNow.addRange(targetRange);
            } catch (_) {
            }
          }
          return targetRange;
        }
        if (selNow && selNow.rangeCount > 0 && nb.contains(selNow.getRangeAt(0).commonAncestorContainer)) {
          return selNow.getRangeAt(0);
        }
        if (targetLine && targetLine.parentNode === nb && !isAtomicBlock(targetLine)) {
          const tgt = targetLine.getAttribute("data-block") === "todo" ? targetLine.querySelector(".wn-todo-text") || targetLine : targetLine;
          placeCaretInside(tgt, true);
          const s2 = getShadowSelection2();
          return s2 && s2.rangeCount > 0 ? s2.getRangeAt(0) : null;
        }
        return null;
      };
      const resolveSelectedAtomicLine = () => {
        const selEl = nb.querySelector(".wn-table-block.is-selected, .wn-img-block.is-selected") || nb.querySelector(".wn-img-item.is-selected")?.closest(".wn-img-block");
        return selEl && selEl.parentNode === nb ? selEl : null;
      };
      const insertImageAfterLine = (curLineSnap, dataUrlPromise) => {
        dataUrlPromise.then((dataUrl) => storeImageDataUrl(dataUrl)).then((assetSrc) => {
          pushHistory(true);
          const imgLine = createLineElement(`![image](${assetSrc})`);
          const afterLine = createLineElement("");
          if (curLineSnap && curLineSnap.parentNode === nb) {
            const isCurEmpty = !isAtomicBlock(curLineSnap) && !getLineText(curLineSnap).trim() && !curLineSnap.querySelector("img");
            if (isCurEmpty) {
              curLineSnap.replaceWith(imgLine);
              imgLine.after(afterLine);
            } else {
              curLineSnap.after(imgLine);
              imgLine.after(afterLine);
            }
          } else {
            nb.appendChild(imgLine);
            nb.appendChild(afterLine);
          }
          placeCaretInside(afterLine, false);
          recordCaretLine(afterLine, { offset: 0, atEnd: false });
          persist(true);
        }).catch(() => showToast2(t2("editor.imgProcessFail")));
      };
      if (imageFile && !plainOnly) {
        const rSnap = resolveTargetRange();
        const curLineSnap = rSnap && nb.contains(rSnap.startContainer) ? getLineOfNode(nb, rSnap.startContainer) : targetLine && targetLine.parentNode === nb ? targetLine : resolveSelectedAtomicLine();
        clearAtomicSelections();
        insertImageAfterLine(curLineSnap, compressImageBlob(imageFile));
        return true;
      }
      const rawHtml = plainOnly ? "" : html || "";
      let rawText = plain || "";
      const extracted = plainOnly ? null : extractMarkdownFromClipboardHtml(rawHtml, rawText);
      if (extracted?.oversized) {
        notifyOversizedTable(extracted.rows, extracted.cols);
        return true;
      }
      if (extracted?.md) {
        rawText = extracted.md;
      }
      if (typeof rawText === "string" && rawText.length > 0) {
        const normRes = normalizeClipboardMarkdownPayload({
          rawText,
          extractedMd: extracted?.md,
          plainOnly
        });
        if (normRes.oversized) {
          notifyOversizedTable(normRes.rows, normRes.cols);
          return true;
        }
        const normalized = normRes.normalized;
        const activeCell = targetCell && targetCell.isConnected ? targetCell : st.shadow?.activeElement?.closest ? st.shadow.activeElement.closest(".wn-tbl th, .wn-tbl td") : null;
        if (activeCell && nb.contains(activeCell)) {
          const pastedBlocks2 = plainOnly ? null : createBlockElementsFromMarkdown(normalized, { enforceLimit: true });
          if (!plainOnly && !pastedBlocks2) return true;
          pushHistory(true);
          const isFullTablePaste = !plainOnly && pastedBlocks2 && pastedBlocks2.length >= 1 && pastedBlocks2.some((b) => b.getAttribute?.("data-block") === "table");
          if (isFullTablePaste) {
            const curTbl = activeCell.closest(".wn-table-block");
            if (curTbl) {
              let anchor = curTbl;
              pastedBlocks2.forEach((el) => {
                anchor.after(el);
                anchor = el;
              });
              ensureTrailingEditableLine();
              const newTbl = pastedBlocks2.find((b) => b.getAttribute?.("data-block") === "table");
              const firstCell = newTbl?.querySelector("th, td");
              if (firstCell) focusTableCell(firstCell, false);
              persist(true);
              return true;
            }
          }
          const cellMd = escapeTableCellMd(normalized);
          const selCell = getShadowSelection2();
          const cellRange = targetRange && activeCell.contains(targetRange.commonAncestorContainer) ? targetRange : selCell && selCell.rangeCount > 0 && activeCell.contains(selCell.getRangeAt(0).commonAncestorContainer) ? selCell.getRangeAt(0) : null;
          if (cellRange && selCell) {
            if (!cellRange.collapsed) cellRange.deleteContents();
            const tn = document.createTextNode(cellMd.replace(/<br>/gi, "\n"));
            cellRange.insertNode(tn);
            const nr = document.createRange();
            nr.setStartAfter(tn);
            nr.collapse(true);
            selCell.removeAllRanges();
            selCell.addRange(nr);
          } else {
            activeCell.textContent = activeCell.textContent.replace(/\u200B/g, "") + cellMd.replace(/<br>/gi, "\n");
            placeCaretInside(activeCell, true);
          }
          activeCell.dataset.md = readTableCellMd(activeCell);
          persist(true);
          return true;
        }
        nb.focus({ preventScroll: true });
        const selAtomicLine = resolveSelectedAtomicLine();
        let range = resolveTargetRange();
        const sel = getShadowSelection2();
        if (range && range.collapsed && range.startContainer === nb) {
          const childEl = nb.children[Math.min(range.startOffset, Math.max(0, nb.children.length - 1))];
          if (childEl && !isAtomicBlock(childEl)) {
            const tgt = childEl.getAttribute("data-block") === "todo" ? childEl.querySelector(".wn-todo-text") || childEl : childEl;
            placeCaretInside(tgt, false);
            range = sel && sel.rangeCount > 0 ? sel.getRangeAt(0) : null;
          } else {
            range = null;
          }
        }
        const activeMathTok = range ? (range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement)?.closest?.('.wn-lp-token.is-src[data-kind="mathblk"], .wn-lp-token.is-src[data-kind="math"]') : null;
        if (activeMathTok) {
          pushHistory(true);
          if (range && !range.collapsed) range.deleteContents();
          const mathBody = activeMathTok.querySelector(".wn-tok-body");
          const mathKind = activeMathTok.getAttribute("data-kind");
          if (mathBody) {
            let pasteTex = normalized.trim();
            if (pasteTex.startsWith("$$") && pasteTex.endsWith("$$") && pasteTex.length >= 4) {
              pasteTex = pasteTex.slice(2, -2).trim();
            } else if (pasteTex.startsWith("$") && pasteTex.endsWith("$") && pasteTex.length >= 2) {
              pasteTex = pasteTex.slice(1, -1).trim();
            }
            pasteTex = pasteTex.replace(/\n+/g, " ");
            const tn = document.createTextNode(pasteTex);
            range.insertNode(tn);
            const nr = document.createRange();
            nr.setStartAfter(tn);
            nr.collapse(true);
            sel.removeAllRanges();
            sel.addRange(nr);
            const cleanInner = mathBody.textContent.replace(/\u200B/g, "");
            const spec = TOKEN_SPEC[mathKind];
            activeMathTok.setAttribute("data-md", spec.open + cleanInner + spec.close);
            if (mathKind === "mathblk") syncMathBlockLivePreview(activeMathTok);
            persist(true);
            return true;
          }
        }
        if (!normalized.includes("\n")) {
          pushHistory(true);
          clearAtomicSelections();
          if (range && !range.collapsed && selectionTouchesUneditableOrMultiLine(nb, range)) {
            deleteNonCollapsedSelectionSafely2(range, { skipHistory: true, skipPersist: true });
            const s2 = getShadowSelection2();
            range = s2 && s2.rangeCount > 0 ? s2.getRangeAt(0) : null;
          } else if (range && !range.collapsed) {
            range.deleteContents();
          }
          let curLine2 = range && nb.contains(range.startContainer) ? getLineOfNode(nb, range.startContainer) : targetLine && targetLine.parentNode === nb ? targetLine : selAtomicLine;
          if (curLine2 && isAtomicBlock(curLine2)) {
            curLine2 = focusEditableLineAfter(curLine2);
            range = sel && sel.rangeCount > 0 ? sel.getRangeAt(0) : null;
          }
          const isCurEmptyP = curLine2 && (curLine2.getAttribute("data-block") || "p") === "p" && !getLineText(curLine2).trim() && !curLine2.querySelector("img");
          const isBlockMd = !plainOnly && (/^(?:#{1,6} |> |- \[([ xX])\] |- |\d+\. |---$|<small>)/.test(normalized.trim()) || !!parseImageRowLine(normalized.trim()));
          if (isCurEmptyP && isBlockMd) {
            const newEl = createLineElement(normalized);
            newEl.classList.add("is-active");
            curLine2.replaceWith(newEl);
            recordCaretLine(newEl);
            if (newEl.getAttribute("data-block") === "image") {
              const afterLine = createLineElement("");
              newEl.after(afterLine);
              placeCaretInside(afterLine, false);
            } else {
              const target = newEl.getAttribute("data-block") === "todo" ? newEl.querySelector(".wn-todo-text") || newEl : newEl;
              placeCaretInside(target, true);
            }
            persist(true);
            return true;
          }
          if (range && nb.contains(range.startContainer) && curLine2 && !isAtomicBlock(curLine2)) {
            const hasInlineMd = !plainOnly && new RegExp(INLINE_TOKEN_RE.source).test(normalized);
            if (hasInlineMd) {
              const frag = renderInlineTextToNodes(normalized);
              const exitNode = document.createTextNode("​");
              frag.appendChild(exitNode);
              range.insertNode(frag);
              const nr = document.createRange();
              nr.setStart(exitNode, 1);
              nr.collapse(true);
              sel.removeAllRanges();
              sel.addRange(nr);
            } else {
              const textNode = document.createTextNode(normalized);
              range.insertNode(textNode);
              const nr = document.createRange();
              nr.setStartAfter(textNode);
              nr.collapse(true);
              sel.removeAllRanges();
              sel.addRange(nr);
              if (!plainOnly) handleBlockAndInlineTriggers(null);
            }
          } else {
            const lastLine = nb.lastElementChild;
            if (lastLine && !isAtomicBlock(lastLine) && !isBlockMd) {
              const target = lastLine.getAttribute("data-block") === "todo" ? lastLine.querySelector(".wn-todo-text") || lastLine : lastLine;
              if (target.childNodes.length === 1 && target.firstChild.nodeName === "BR") target.innerHTML = "";
              target.appendChild(plainOnly ? document.createTextNode(normalized) : renderInlineTextToNodes(normalized));
              placeCaretInside(target, true);
            } else {
              const newLine = plainOnly ? createLineElement("") : createLineElement(normalized);
              if (plainOnly) {
                newLine.innerHTML = "";
                newLine.appendChild(document.createTextNode(normalized));
              }
              nb.appendChild(newLine);
              if (newLine.getAttribute("data-block") === "image") {
                const afterLine = createLineElement("");
                newLine.after(afterLine);
                placeCaretInside(afterLine, false);
              } else {
                placeCaretInside(newLine.getAttribute("data-block") === "todo" ? newLine.querySelector(".wn-todo-text") || newLine : newLine, true);
              }
            }
          }
          syncLastCaretFromSelection();
          persist(true);
          return true;
        }
        const pastedBlocks = plainOnly ? normalized.split("\n").map((ln) => {
          const p = createLineElement("");
          if (ln) {
            p.innerHTML = "";
            p.appendChild(document.createTextNode(ln));
          }
          return p;
        }) : createBlockElementsFromMarkdown(normalized, { enforceLimit: true });
        if (!pastedBlocks) return true;
        pushHistory(true);
        clearAtomicSelections();
        if (range && !range.collapsed && selectionTouchesUneditableOrMultiLine(nb, range)) {
          deleteNonCollapsedSelectionSafely2(range, { skipHistory: true, skipPersist: true });
          const selAfterDel = getShadowSelection2();
          range = selAfterDel && selAfterDel.rangeCount > 0 ? selAfterDel.getRangeAt(0) : null;
        } else if (range && !range.collapsed) {
          range.deleteContents();
        }
        const hasStructuredPaste = !plainOnly && pastedBlocks.some((b) => isAtomicBlock(b));
        const pasteLines = normalized.split("\n");
        const curLine = range && nb.contains(range.startContainer) ? getLineOfNode(nb, range.startContainer) : targetLine && targetLine.parentNode === nb ? targetLine : selAtomicLine;
        if (curLine && !isAtomicBlock(curLine) && !hasStructuredPaste && range && nb.contains(range.startContainer)) {
          const blk = curLine.getAttribute("data-block") || "p";
          const contentRoot = blk === "todo" ? curLine.querySelector(".wn-todo-text") || curLine : curLine;
          const tailR = document.createRange();
          tailR.selectNodeContents(contentRoot);
          tailR.setStart(range.endContainer, range.endOffset);
          const tailFrag = tailR.extractContents();
          const hasTail = !!(tailFrag.textContent.replace(/\u200B/g, "") || tailFrag.querySelector?.("*"));
          const headEmpty = !contentRoot.textContent.replace(/\u200B/g, "") && !contentRoot.querySelector("img");
          let prevEl;
          if (blk === "p" && headEmpty && !plainOnly) {
            prevEl = createLineElement(pasteLines[0]);
            curLine.replaceWith(prevEl);
          } else {
            if (pasteLines[0]) {
              const brOnly = contentRoot.childNodes.length === 1 && contentRoot.firstChild.nodeName === "BR";
              if (brOnly) contentRoot.innerHTML = "";
              contentRoot.appendChild(plainOnly ? document.createTextNode(pasteLines[0]) : renderInlineTextToNodes(pasteLines[0]));
            } else if (headEmpty) {
              contentRoot.innerHTML = "<br>";
            }
            prevEl = curLine;
          }
          for (let i = 1; i < pasteLines.length; i++) {
            let nl;
            if (plainOnly) {
              nl = createLineElement("");
              if (pasteLines[i]) {
                nl.innerHTML = "";
                nl.appendChild(document.createTextNode(pasteLines[i]));
              }
            } else {
              nl = createLineElement(pasteLines[i]);
            }
            prevEl.after(nl);
            prevEl = nl;
          }
          const lastTarget = prevEl.getAttribute("data-block") === "todo" ? prevEl.querySelector(".wn-todo-text") || prevEl : prevEl;
          deactivateInactiveLines(nb, prevEl);
          prevEl.classList.add("is-active");
          recordCaretLine(prevEl);
          if (hasTail && !isAtomicBlock(prevEl)) {
            if (lastTarget.childNodes.length === 1 && lastTarget.firstChild.nodeName === "BR") {
              lastTarget.innerHTML = "";
            }
            const marker = document.createTextNode("​");
            lastTarget.appendChild(marker);
            lastTarget.appendChild(tailFrag);
            const nr = document.createRange();
            nr.setStart(marker, 1);
            nr.collapse(true);
            sel.removeAllRanges();
            sel.addRange(nr);
          } else if (!isAtomicBlock(prevEl)) {
            placeCaretInside(lastTarget, true);
          }
          ensureTrailingEditableLine();
          syncLastCaretFromSelection();
        } else {
          let lastEl = null;
          const curEmpty = curLine && !isAtomicBlock(curLine) && !getLineText(curLine).trim() && !curLine.querySelector("img");
          pastedBlocks.forEach((el, idx) => {
            if (idx === 0 && curEmpty) {
              curLine.replaceWith(el);
            } else if (curLine && curLine.parentNode === nb) {
              (lastEl || curLine).after(el);
            } else if (lastEl && lastEl.parentNode === nb) {
              lastEl.after(el);
            } else {
              nb.appendChild(el);
            }
            lastEl = el;
          });
          const tailEl = ensureTrailingEditableLine();
          if (lastEl && !isAtomicBlock(lastEl)) {
            placeCaretInside(lastEl.getAttribute("data-block") === "todo" ? lastEl.querySelector(".wn-todo-text") || lastEl : lastEl, true);
          } else if (lastEl && lastEl.getAttribute("data-block") === "table") {
            const firstCell = lastEl.querySelector("th, td");
            if (firstCell) focusTableCell(firstCell, false);
            else placeCaretInside(tailEl, false);
          } else {
            placeCaretInside(tailEl, false);
          }
          syncLastCaretFromSelection();
        }
        persist(true);
        return true;
      }
      if (!plainOnly && rawHtml && rawHtml.includes("<img")) {
        try {
          const doc = new DOMParser().parseFromString(rawHtml, "text/html");
          const img = doc?.querySelector?.("img[src]");
          if (img && img.getAttribute("src")) {
            const src = img.getAttribute("src");
            const rSnap = resolveTargetRange();
            const curLineSnap = rSnap && nb.contains(rSnap.startContainer) ? getLineOfNode(nb, rSnap.startContainer) : targetLine && targetLine.parentNode === nb ? targetLine : resolveSelectedAtomicLine();
            clearAtomicSelections();
            const dataUrlPromise = src.startsWith("data:image/") ? Promise.resolve(src) : fetchImageAsCompressedDataUrl(src);
            insertImageAfterLine(curLineSnap, dataUrlPromise);
            return true;
          }
        } catch (_) {
        }
      }
      return false;
    };
  }

  // src/content/editor/keyboard-atomic.js
  function handleAtomicBlockKeydown(e, {
    nb,
    st,
    mod,
    kLow,
    isImeEvent,
    getShadowSelection: getShadowSelection2,
    selectAllEditorContents,
    pushHistory,
    persist,
    ensureTrailingEditableLine,
    clearAtomicSelections,
    recordCaretLine,
    focusTableCell,
    addTableRow,
    selectWholeTableBlock,
    cutWholeTableBlock,
    moveAtomicBlockVertically,
    focusEditableLineAfter,
    focusEditableLineBefore,
    copyImageBlockToClipboard,
    copyTableBlockToClipboard,
    showToast: showToast2
  }) {
    const activeCell = e.target?.closest ? e.target.closest(".wn-tbl th, .wn-tbl td") : null;
    if (activeCell && !isImeEvent(e)) {
      const tblBlock = activeCell.closest(".wn-table-block");
      if (e.key === "Tab") {
        e.preventDefault();
        e.stopPropagation();
        const allCells = Array.from(tblBlock.querySelectorAll("th, td"));
        const ci = allCells.indexOf(activeCell);
        if (e.shiftKey) {
          if (ci > 0) focusTableCell(allCells[ci - 1], true);
          else focusEditableLineBefore(tblBlock);
        } else {
          if (ci >= 0 && ci + 1 < allCells.length) focusTableCell(allCells[ci + 1], true);
          else {
            pushHistory(true);
            addTableRow(tblBlock, 0);
            persist(true);
          }
        }
        return true;
      }
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        e.stopPropagation();
        const tr = activeCell.closest("tr");
        const colIdx = tr ? Array.prototype.indexOf.call(tr.children, activeCell) : 0;
        const allRows = Array.from(tblBlock.querySelectorAll("tr"));
        const rIdx = allRows.indexOf(tr);
        if (rIdx >= 0 && rIdx + 1 < allRows.length) {
          const nextCell = allRows[rIdx + 1].children[Math.max(0, colIdx)];
          if (nextCell) focusTableCell(nextCell, true);
        } else {
          pushHistory(true);
          addTableRow(tblBlock, Math.max(0, colIdx));
          persist(true);
        }
        return true;
      }
      if (mod && !e.altKey && !e.shiftKey && kLow === "a") {
        e.preventDefault();
        e.stopPropagation();
        const cellClean = activeCell.textContent.replace(/\u200B/g, "");
        const cSel = getShadowSelection2();
        const cRange = cSel && cSel.rangeCount > 0 && activeCell.contains(cSel.getRangeAt(0).commonAncestorContainer) ? cSel.getRangeAt(0) : null;
        const selClean = cRange ? cRange.toString().replace(/\u200B/g, "") : "";
        if (!cellClean || cRange && !cRange.collapsed && selClean.length >= cellClean.length) {
          selectWholeTableBlock(tblBlock);
        } else if (cSel) {
          const rAll = document.createRange();
          rAll.selectNodeContents(activeCell);
          cSel.removeAllRanges();
          cSel.addRange(rAll);
        }
        return true;
      }
      if (e.altKey && !mod && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
        e.preventDefault();
        e.stopPropagation();
        moveAtomicBlockVertically(tblBlock, e.key === "ArrowUp" ? -1 : 1, { keepActiveCell: activeCell });
        return true;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        selectWholeTableBlock(tblBlock);
        return true;
      }
      return true;
    }
    const selTbl = nb.querySelector(".wn-table-block.is-selected");
    if (selTbl) {
      if (mod && !e.altKey && !e.shiftKey && kLow === "a") {
        e.preventDefault();
        e.stopPropagation();
        selectAllEditorContents();
        return true;
      }
      if (e.altKey && !mod && !e.isComposing && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
        e.preventDefault();
        e.stopPropagation();
        if (e.shiftKey) {
          const dupBlocks = createBlockElementsFromMarkdown(serializeTableBlockToMarkdown(selTbl));
          const dupTbl = dupBlocks?.find((b) => b.getAttribute?.("data-block") === "table");
          if (dupTbl) {
            pushHistory(true);
            if (e.key === "ArrowUp") selTbl.before(dupTbl);
            else selTbl.after(dupTbl);
            ensureTrailingEditableLine();
            selectWholeTableBlock(dupTbl);
            requestAnimationFrame(() => syncTableHandles(dupTbl));
            persist(true);
          }
        } else {
          moveAtomicBlockVertically(selTbl, e.key === "ArrowUp" ? -1 : 1, { keepSelected: true });
        }
        return true;
      }
      if (mod && !e.altKey && kLow === "c") {
        e.preventDefault();
        e.stopPropagation();
        st.lastShadowCopySeq += 1;
        copyTableBlockToClipboard(selTbl);
        return true;
      }
      if (mod && !e.altKey && kLow === "x") {
        e.preventDefault();
        e.stopPropagation();
        st.lastShadowCutSeq += 1;
        cutWholeTableBlock(selTbl);
        return true;
      }
      if (e.key === "Backspace" || e.key === "Delete") {
        e.preventDefault();
        pushHistory(true);
        const target = selTbl.previousElementSibling || selTbl.nextElementSibling;
        selTbl.remove();
        const fallback = ensureTrailingEditableLine();
        const focusEl = target && target.parentNode === nb && !isAtomicBlock(target) ? target : fallback;
        if (focusEl && !isAtomicBlock(focusEl)) {
          recordCaretLine(focusEl);
          placeCaretInside(focusEl, true);
        }
        persist(true);
        return true;
      }
      if (!mod && !e.altKey && (e.key === "Enter" || e.key === "ArrowDown" || e.key === "ArrowRight")) {
        e.preventDefault();
        if (e.key === "Enter") {
          const firstCell = selTbl.querySelector("th, td");
          if (firstCell) {
            focusTableCell(firstCell, false);
            return true;
          }
        }
        focusEditableLineAfter(selTbl);
        return true;
      }
      if (!mod && !e.altKey && (e.key === "ArrowUp" || e.key === "ArrowLeft")) {
        e.preventDefault();
        focusEditableLineBefore(selTbl);
        return true;
      }
      if (e.key === "Escape") {
        selTbl.classList.remove("is-selected");
        return true;
      }
      if (!mod && !e.altKey && !e.isComposing && e.key.length === 1) {
        focusEditableLineAfter(selTbl);
      }
    }
    const selImg = nb.querySelector(".wn-img-item.is-selected") || nb.querySelector(".wn-img-block.is-selected");
    if (selImg) {
      if (mod && !e.altKey && !e.shiftKey && kLow === "a") {
        e.preventDefault();
        e.stopPropagation();
        selectAllEditorContents();
        return true;
      }
      const selItem = selImg.classList.contains("wn-img-item") ? selImg : selImg.querySelector(".wn-img-item") || selImg;
      const selBlock = selItem.closest(".wn-img-block") || selImg;
      if (e.altKey && !mod && !e.shiftKey && !isImeEvent(e) && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
        e.preventDefault();
        e.stopPropagation();
        moveAtomicBlockVertically(selBlock, e.key === "ArrowUp" ? -1 : 1, { keepSelected: selItem });
        return true;
      }
      if (mod && !e.altKey && kLow === "c") {
        e.preventDefault();
        e.stopPropagation();
        st.lastShadowCopySeq += 1;
        copyImageBlockToClipboard(selItem);
        return true;
      }
      if (mod && !e.altKey && kLow === "x") {
        e.preventDefault();
        e.stopPropagation();
        st.lastShadowCutSeq += 1;
        pushHistory(true);
        copyImageBlockToClipboard(selItem);
        const target = selBlock.nextElementSibling || selBlock.previousElementSibling;
        if (selItem.classList.contains("wn-img-item")) {
          selItem.remove();
          syncImageBlockLayout(selBlock);
        } else {
          selImg.remove();
        }
        const fallback = ensureTrailingEditableLine();
        const focusEl = target && target.parentNode === nb ? target : fallback;
        if (!selBlock.isConnected && focusEl && focusEl.getAttribute("data-block") !== "image") {
          recordCaretLine(focusEl);
          placeCaretInside(focusEl.getAttribute("data-block") === "todo" ? focusEl.querySelector(".wn-todo-text") || focusEl : focusEl, false);
        }
        persist(true);
        showToast2(t2("editor.cutImg"));
        return true;
      }
      if (e.key === "Backspace" || e.key === "Delete") {
        e.preventDefault();
        pushHistory(true);
        const target = selBlock.previousElementSibling || selBlock.nextElementSibling;
        if (selItem.classList.contains("wn-img-item")) {
          selItem.remove();
          syncImageBlockLayout(selBlock);
        } else {
          selImg.remove();
        }
        const fallback = ensureTrailingEditableLine();
        const focusEl = target && target.parentNode === nb ? target : fallback;
        if (!selBlock.isConnected && focusEl) {
          recordCaretLine(focusEl);
          if (focusEl.getAttribute("data-block") !== "image") placeCaretInside(focusEl, true);
        }
        persist(true);
        return true;
      }
      if (e.key === "Enter" || e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault();
        focusEditableLineAfter(selBlock);
        if (e.key === "Enter") persist(true);
        return true;
      }
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        focusEditableLineBefore(selBlock);
        return true;
      }
      if (e.key === "Escape") {
        selImg.classList.remove("is-selected");
        return true;
      }
      if (!mod && !e.altKey && !e.isComposing && e.key.length === 1) {
        focusEditableLineAfter(selBlock);
      }
    }
    const selAtomicOther = nb.querySelector('.wn-code-block.is-selected, .wn-line[data-block="hr"].is-selected');
    if (selAtomicOther) {
      const isCode = selAtomicOther.getAttribute("data-block") === "code";
      if (mod && !e.altKey && !e.shiftKey && kLow === "a") {
        e.preventDefault();
        e.stopPropagation();
        selectAllEditorContents();
        return true;
      }
      if (mod && !e.altKey && kLow === "c") {
        e.preventDefault();
        e.stopPropagation();
        st.lastShadowCopySeq += 1;
        writePlainTextToClipboard(serializeLineToMarkdown(selAtomicOther), { shadowRoot: st.shadow });
        return true;
      }
      if (mod && !e.altKey && kLow === "x") {
        e.preventDefault();
        e.stopPropagation();
        st.lastShadowCutSeq += 1;
        writePlainTextToClipboard(serializeLineToMarkdown(selAtomicOther), { shadowRoot: st.shadow });
        pushHistory(true);
        const nxt = selAtomicOther.nextElementSibling || selAtomicOther.previousElementSibling;
        selAtomicOther.remove();
        const fb = nxt && nxt.parentNode === nb && !isAtomicBlock(nxt) ? nxt : ensureTrailingEditableLine();
        if (fb && !isAtomicBlock(fb)) {
          recordCaretLine(fb);
          placeCaretInside(fb, false);
        }
        persist(true);
        return true;
      }
      if (e.altKey && !mod && !e.shiftKey && !isImeEvent(e) && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
        e.preventDefault();
        e.stopPropagation();
        moveAtomicBlockVertically(selAtomicOther, e.key === "ArrowUp" ? -1 : 1, { keepSelected: true });
        return true;
      }
      if (e.key === "Backspace" || e.key === "Delete") {
        e.preventDefault();
        pushHistory(true);
        const nxt = selAtomicOther.previousElementSibling || selAtomicOther.nextElementSibling;
        selAtomicOther.remove();
        const fb = nxt && nxt.parentNode === nb && !isAtomicBlock(nxt) ? nxt : ensureTrailingEditableLine();
        if (fb && !isAtomicBlock(fb)) {
          recordCaretLine(fb);
          placeCaretInside(fb, true);
        }
        persist(true);
        return true;
      }
      if (e.key === "Enter") {
        e.preventDefault();
        if (isCode) {
          clearAtomicSelections();
          selAtomicOther._wnFocusInput?.();
        } else focusEditableLineAfter(selAtomicOther);
        return true;
      }
      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault();
        focusEditableLineAfter(selAtomicOther);
        return true;
      }
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        focusEditableLineBefore(selAtomicOther);
        return true;
      }
      if (e.key === "Escape") {
        selAtomicOther.classList.remove("is-selected");
        focusEditableLineAfter(selAtomicOther);
        return true;
      }
      if (!mod && !e.altKey && !isImeEvent(e) && e.key.length === 1) focusEditableLineAfter(selAtomicOther);
    }
    return false;
  }

  // src/content/editor/keyboard-shortcuts.js
  function createShortcutsAndTokenKeydownHandler({
    nb,
    allSel,
    clearAllNoteCtx,
    getShadowSelection: getShadowSelection2,
    getFindApi,
    selectAllEditorContents,
    clearSelectionInEditor,
    toggleInlineToken,
    setLineBlockType,
    pushHistory,
    persist,
    ensureTrailingEditableLine,
    recordCaretLine,
    syncLastCaretFromSelection,
    captureCaretPosition,
    restoreCaretPosition,
    cleanupZombieTokens,
    deleteNonCollapsedSelectionSafely: deleteNonCollapsedSelectionSafely2
  }) {
    let pendingCloseChars = null;
    function consumePendingCloseChar(e, mod) {
      if (pendingCloseChars && !e.isComposing) {
        const matchesPending = e.key === pendingCloseChars.ch || pendingCloseChars.ch === "$" && e.key === "￥";
        if (!mod && !e.altKey && Date.now() - pendingCloseChars.ts < 800 && matchesPending && pendingCloseChars.remaining > 0) {
          e.preventDefault();
          pendingCloseChars.remaining -= 1;
          if (pendingCloseChars.remaining <= 0) pendingCloseChars = null;
          return true;
        }
        if (e.key !== "Shift" && e.key !== "Control" && e.key !== "Meta" && e.key !== "Alt") {
          pendingCloseChars = null;
        }
      }
      return false;
    }
    function handleShortcutsAndTokenKeydown(e, { mod, kLow, sel, range }) {
      const findApi = getFindApi?.();
      if (mod && !e.altKey) {
        if (kLow === "a" && !e.shiftKey) {
          e.preventDefault();
          e.stopPropagation();
          selectAllEditorContents();
          return { handled: true };
        }
        if (kLow === "f") {
          e.preventDefault();
          e.stopPropagation();
          allSel.clear();
          const pre = range && !range.collapsed ? range.toString().replace(/\u200B/g, "").split("\n")[0].trim() : "";
          findApi?.open({ showReplace: false, prefill: pre });
          return { handled: true };
        }
        if (kLow === "h" && !e.shiftKey) {
          e.preventDefault();
          e.stopPropagation();
          allSel.clear();
          const pre = range && !range.collapsed ? range.toString().replace(/\u200B/g, "").split("\n")[0].trim() : "";
          findApi?.open({ showReplace: true, prefill: pre });
          return { handled: true };
        }
        if (kLow === "d" && !e.shiftKey) {
          e.preventDefault();
          e.stopPropagation();
          allSel.clear();
          findApi?.handleCtrlD();
          return { handled: true };
        }
        if (e.key === "\\" || e.code === "Backslash") {
          e.preventDefault();
          e.stopPropagation();
          const rClear = allSel.isActive() ? (() => {
            const r = document.createRange();
            r.selectNodeContents(nb);
            return r;
          })() : null;
          clearSelectionInEditor(nb, persist, rClear, pushHistory);
          allSel.clear();
          return { handled: true };
        }
        if (kLow === "k" && e.shiftKey) {
          if (allSel.isActive()) {
            e.preventDefault();
            e.stopPropagation();
            allSel.clearAllContent(clearAllNoteCtx);
            return { handled: true };
          }
          const curLine = range ? getLineOfNode(nb, range.startContainer) : null;
          if (curLine) {
            e.preventDefault();
            e.stopPropagation();
            pushHistory(true);
            if (nb.children.length <= 1) {
              const fresh = createLineElement("");
              curLine.replaceWith(fresh);
              placeCaretInside(fresh, false);
            } else {
              const nextFocus = curLine.nextElementSibling || curLine.previousElementSibling;
              curLine.remove();
              if (nextFocus && !isAtomicBlock(nextFocus)) {
                placeCaretInside(nextFocus.getAttribute("data-block") === "todo" ? nextFocus.querySelector(".wn-todo-text") || nextFocus : nextFocus, false);
              } else {
                const tail = ensureTrailingEditableLine();
                placeCaretInside(tail, false);
              }
            }
            persist(true);
            return { handled: true };
          }
        }
        if (e.key === "Enter" && !e.shiftKey && range) {
          allSel.clear();
          const curLine = getLineOfNode(nb, range.startContainer);
          if (curLine) {
            e.preventDefault();
            e.stopPropagation();
            const curTok = (range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement)?.closest?.(".wn-lp-token.is-src");
            if (curTok) collapseTokenEl(curTok);
            pushHistory(true);
            const blank = createLineElement("");
            curLine.after(blank);
            deactivateInactiveLines(nb, blank);
            blank.classList.add("is-active");
            recordCaretLine(blank, { offset: 0, atEnd: false });
            placeCaretInside(blank, false);
            persist(true);
            return { handled: true };
          }
        }
        const fmtKind = kLow === "b" ? "bold" : kLow === "i" ? "italic" : kLow === "e" ? "code" : kLow === "m" ? "math" : kLow === "s" && e.shiftKey ? "strike" : kLow === "h" && e.shiftKey ? "highlight" : null;
        if (fmtKind) {
          e.preventDefault();
          if (allSel.isActive()) {
            if (nb.children.length !== 1 || isAtomicBlock(nb.firstElementChild)) return { handled: true };
            const sr = document.createRange();
            sr.selectNodeContents(nb.firstElementChild);
            sel?.removeAllRanges();
            sel?.addRange(sr);
            allSel.clear();
          }
          toggleInlineToken(nb, fmtKind, persist, null, pushHistory);
          return { handled: true };
        }
        if (["1", "2", "3", "0"].includes(kLow)) {
          if (allSel.isActive() && (nb.children.length > 1 || isAtomicBlock(nb.firstElementChild))) {
            e.preventDefault();
            return { handled: true };
          }
          const line = allSel.isActive() ? nb.firstElementChild : range ? getLineOfNode(nb, range.startContainer) : null;
          if (line && !isAtomicBlock(line)) {
            e.preventDefault();
            allSel.clear();
            setLineBlockType(nb, line, kLow === "0" ? "p" : `h${kLow}`, persist, pushHistory);
            return { handled: true };
          }
        }
      }
      if (!range) return { handled: true };
      if (!e.isComposing && (e.key === "Backspace" || e.key === "Delete")) {
        const startNode = range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement;
        const endNode = range.endContainer.nodeType === 1 ? range.endContainer : range.endContainer.parentElement;
        const startDelimiter = startNode?.closest?.(".wn-d-open, .wn-d-close");
        const endDelimiter = endNode?.closest?.(".wn-d-open, .wn-d-close");
        if (startDelimiter && startDelimiter === endDelimiter) {
          const token = startDelimiter.closest(".wn-lp-token.is-src");
          if (token) {
            e.preventDefault();
            e.stopPropagation();
            pushHistory(true);
            unwrapInlineToken(token, startDelimiter.classList.contains("wn-d-open"), persist);
            return { handled: true };
          }
        }
        const startPrefix = startNode?.closest?.(".wn-block-prefix");
        const endPrefix = endNode?.closest?.(".wn-block-prefix");
        if (startPrefix && startPrefix === endPrefix && !range.collapsed && range.toString() === startPrefix.textContent) {
          const line = getLineOfNode(nb, startPrefix);
          if (line) {
            e.preventDefault();
            e.stopPropagation();
            pushHistory(true);
            startPrefix.textContent = "";
            applyBlockPrefixEdit(line, startPrefix);
            persist(true);
            return { handled: true };
          }
        }
      }
      if (e.altKey && !mod && !e.isComposing && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
        const curLine = getLineOfNode(nb, range.startContainer);
        if (curLine) {
          const curTok = (range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement)?.closest?.(".wn-lp-token.is-src");
          if (curTok) collapseTokenEl(curTok);
          const caretSnap = captureCaretPosition();
          if (e.shiftKey) {
            if (!isAtomicBlock(curLine)) {
              e.preventDefault();
              e.stopPropagation();
              allSel.clear();
              pushHistory(true);
              const dup = createLineElement(serializeLineToMarkdown(curLine));
              if (e.key === "ArrowUp") curLine.before(dup);
              else curLine.after(dup);
              renumberOrderedLists(nb);
              const newIdx = Array.prototype.indexOf.call(nb.children, dup);
              restoreCaretPosition({ lineIdx: newIdx, offset: caretSnap.offset, atEnd: caretSnap.atEnd });
              persist(true);
              return { handled: true };
            }
          } else {
            const sib = e.key === "ArrowUp" ? curLine.previousElementSibling : curLine.nextElementSibling;
            if (sib) {
              e.preventDefault();
              e.stopPropagation();
              allSel.clear();
              pushHistory(true);
              if (e.key === "ArrowUp") sib.before(curLine);
              else sib.after(curLine);
              renumberOrderedLists(nb);
              const newIdx = Array.prototype.indexOf.call(nb.children, curLine);
              restoreCaretPosition({ lineIdx: newIdx, offset: caretSnap.offset, atEnd: caretSnap.atEnd });
              persist(true);
              return { handled: true };
            }
          }
        }
      }
      if ((e.key === "Backspace" || e.key === "Delete") && !range.collapsed && !e.isComposing) {
        const sTokBody = (range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement)?.closest?.(".wn-tok-body");
        const eTokBody = (range.endContainer.nodeType === 1 ? range.endContainer : range.endContainer.parentElement)?.closest?.(".wn-tok-body");
        if (sTokBody && sTokBody === eTokBody) {
          const tok = sTokBody.closest(".wn-lp-token.is-src");
          const kind = tok?.getAttribute("data-kind");
          const spec = kind ? TOKEN_SPEC[kind] : null;
          if (tok && spec) {
            e.preventDefault();
            pushHistory(true);
            range.deleteContents();
            const remainingClean = sTokBody.textContent.replace(/\u200B/g, "");
            if (!remainingClean) {
              sTokBody.textContent = "​";
              tok.setAttribute("data-md", spec.open + spec.close);
              placeCaretInside(sTokBody, true);
            } else {
              tok.setAttribute("data-md", spec.open + remainingClean + spec.close);
              const nr = document.createRange();
              nr.setStart(range.startContainer, Math.min(range.startOffset, range.startContainer.textContent?.length ?? range.startContainer.childNodes.length));
              nr.collapse(true);
              sel.removeAllRanges();
              sel.addRange(nr);
            }
            if (kind === "mathblk") syncMathBlockLivePreview(tok);
            persist(true);
            return { handled: true };
          }
        }
        if (selectionTouchesUneditableOrMultiLine(nb, range)) {
          e.preventDefault();
          deleteNonCollapsedSelectionSafely2(range);
          return { handled: true };
        }
      }
      if (!mod && !e.altKey && !e.isComposing && !range.collapsed && e.key.length === 1 && selectionTouchesUneditableOrMultiLine(nb, range)) {
        deleteNonCollapsedSelectionSafely2(range);
        sel = getShadowSelection2();
        range = sel && sel.rangeCount > 0 ? sel.getRangeAt(0) : null;
        if (!range) return { handled: true };
      }
      const activeTok = (range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement)?.closest?.(".wn-lp-token.is-src");
      if (activeTok && !e.isComposing) {
        const kind = activeTok.getAttribute("data-kind");
        const spec = kind ? TOKEN_SPEC[kind] : null;
        const body = activeTok.querySelector(".wn-tok-body");
        if (!body) {
          if (e.key === "Backspace" || e.key === "Delete") {
            e.preventDefault();
            cleanupZombieTokens(nb);
            persist(true);
            return { handled: true };
          }
        } else if (spec && range.collapsed) {
          const innerClean = body.textContent.replace(/\u200B/g, "");
          const activeTokNode = range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement;
          const activeDelimiter = activeTokNode?.closest?.(".wn-d-open, .wn-d-close");
          if (activeDelimiter) {
            if (e.key === "Enter") e.preventDefault();
            return { handled: true };
          }
          const headR = document.createRange();
          headR.selectNodeContents(body);
          headR.setEnd(range.startContainer, range.startOffset);
          const atStart = headR.toString().replace(/\u200B/g, "").length === 0;
          const tailR = document.createRange();
          tailR.selectNodeContents(body);
          tailR.setStart(range.endContainer, range.endOffset);
          const atEnd = tailR.toString().replace(/\u200B/g, "").length === 0;
          if (innerClean.length === 1 && (e.key === "Backspace" && !atStart || e.key === "Delete" && !atEnd)) {
            e.preventDefault();
            pushHistory(true);
            body.textContent = "​";
            activeTok.setAttribute("data-md", spec.open + spec.close);
            if (kind === "mathblk") syncMathBlockLivePreview(activeTok);
            placeCaretInside(body, true);
            persist(true);
            return { handled: true };
          }
          if (kind === "math" && (e.key === "$" || e.key === "￥") && !mod && !e.altKey && innerClean.length === 0) {
            e.preventDefault();
            activeTok.setAttribute("data-kind", "mathblk");
            activeTok.setAttribute("data-md", "$$$$");
            const dOpen = activeTok.querySelector(".wn-d-open");
            const dClose = activeTok.querySelector(".wn-d-close");
            if (dOpen) dOpen.textContent = "$$";
            if (dClose) dClose.textContent = "$$";
            syncMathBlockLivePreview(activeTok);
            placeCaretInside(body, true);
            return { handled: true };
          }
          if ((e.key === "Backspace" || e.key === "Delete") && innerClean.length === 0) {
            e.preventDefault();
            if (kind === "mathblk") {
              activeTok.setAttribute("data-kind", "math");
              activeTok.setAttribute("data-md", "$$");
              const dOpen = activeTok.querySelector(".wn-d-open");
              const dClose = activeTok.querySelector(".wn-d-close");
              if (dOpen) dOpen.textContent = "$";
              if (dClose) dClose.textContent = "$";
              syncMathBlockLivePreview(activeTok);
              placeCaretInside(body, true);
              return { handled: true };
            }
            const curLine = getLineOfNode(nb, activeTok);
            const prev = activeTok.previousSibling;
            const next = activeTok.nextSibling;
            activeTok.remove();
            if (prev && prev.nodeType === 3) {
              const nr = document.createRange();
              nr.setStart(prev, prev.textContent.length);
              nr.collapse(true);
              sel.removeAllRanges();
              sel.addRange(nr);
            } else if (next && next.nodeType === 3) {
              const nr = document.createRange();
              nr.setStart(next, 0);
              nr.collapse(true);
              sel.removeAllRanges();
              sel.addRange(nr);
            } else if (curLine) {
              if (!getLineText(curLine) && !curLine.querySelector("img, .wn-lp-token")) {
                curLine.innerHTML = "<br>";
              }
              placeCaretInside(curLine, false);
            }
            persist(true);
            return { handled: true };
          }
          if (innerClean.length > 0 && (e.key === "Backspace" && atStart || e.key === "Delete" && atEnd)) {
            e.preventDefault();
            pushHistory(true);
            unwrapInlineToken(activeTok, e.key === "Backspace", persist);
            return { handled: true };
          }
          if (kind === "mathblk" && e.key === "Enter" && e.shiftKey) {
            e.preventDefault();
            const brNode = document.createTextNode(" \\\\ ");
            range.insertNode(brNode);
            const nr = document.createRange();
            nr.setStartAfter(brNode);
            nr.collapse(true);
            sel.removeAllRanges();
            sel.addRange(nr);
            activeTok.setAttribute("data-md", "$$" + body.textContent.replace(/\u200B/g, "") + "$$");
            syncMathBlockLivePreview(activeTok);
            persist(true);
            return { handled: true };
          }
          if (kind === "mathblk" && e.key === "Enter" && !e.shiftKey && innerClean.length > 0) {
            e.preventDefault();
            const curLine = getLineOfNode(nb, activeTok);
            collapseTokenEl(activeTok);
            if (curLine) {
              const nextLine = createLineElement("");
              curLine.after(nextLine);
              deactivateInactiveLines(nb, nextLine);
              nextLine.classList.add("is-active");
              recordCaretLine(nextLine);
              placeCaretInside(nextLine, false);
            }
            persist(true);
            return { handled: true };
          }
          if (e.key === "ArrowLeft" && atStart) {
            e.preventDefault();
            const dOpen = activeTok.querySelector(".wn-d-open");
            if (dOpen) placeCaretInside(dOpen, true);
            else exitActiveTokenLeft(activeTok, nb, () => persist(true));
            return { handled: true };
          }
          if (e.key === "Tab" && !e.shiftKey) {
            e.preventDefault();
            if (tryJumpOverClosingPair(range, sel, body)) {
              syncLastCaretFromSelection();
              return { handled: true };
            }
            exitActiveToken(activeTok, nb, () => persist(true));
            return { handled: true };
          }
          const closeCh = spec.close[0];
          const closeMatchesKey = e.key === closeCh || closeCh === "$" && e.key === "￥";
          const exitedByCloseChar = closeMatchesKey && atEnd && innerClean.length > 0 && !mod && !e.altKey;
          if (e.key === "ArrowRight" && atEnd) {
            e.preventDefault();
            const dClose = activeTok.querySelector(".wn-d-close");
            if (dClose) placeCaretInside(dClose, false);
            else exitActiveToken(activeTok, nb, () => persist(true));
            return { handled: true };
          }
          if (exitedByCloseChar) {
            e.preventDefault();
            exitActiveToken(activeTok, nb, () => persist(true));
            if (exitedByCloseChar && spec.close.length > 1) {
              pendingCloseChars = { ch: closeCh, remaining: spec.close.length - 1, ts: Date.now() };
            }
            return { handled: true };
          }
        }
      }
      return { handled: false, sel, range, activeTok };
    }
    return { consumePendingCloseChar, handleShortcutsAndTokenKeydown };
  }

  // src/content/editor/keyboard-delete.js
  function getMeaningfulBoundaryChild(root, fromEnd = false) {
    if (!root) return null;
    let cur = fromEnd ? root.lastChild : root.firstChild;
    while (cur) {
      if (cur.nodeType === 3) {
        if (cur.textContent.replace(/\u200B/g, "").length > 0) return cur;
      } else if (cur.nodeType === 1) {
        if (cur.tagName !== "BR") return cur;
      }
      cur = fromEnd ? cur.previousSibling : cur.nextSibling;
    }
    return null;
  }
  function createDeleteKeyHandler({
    nb,
    getShadowSelection: getShadowSelection2,
    pushHistory,
    persist,
    clearAtomicSelections,
    cleanupZombieTokens,
    handleBlockAndInlineTriggers
  }) {
    function runNativeOrManualDelete(isBackward, range) {
      const sel = getShadowSelection2();
      const beforeHtml = nb.innerHTML;
      try {
        document.execCommand(isBackward ? "delete" : "forwardDelete");
      } catch (_) {
      }
      cleanupZombieTokens(nb);
      if (nb.innerHTML !== beforeHtml) return true;
      if (!range || !sel) return false;
      const curLine = getLineOfNode(nb, range.startContainer);
      if (!curLine || isAtomicBlock(curLine)) return false;
      if (!range.collapsed) {
        pushHistory(true);
        range.deleteContents();
        if (!getLineText(curLine) && !curLine.querySelector("img, .wn-lp-token")) {
          curLine.innerHTML = "<br>";
          placeCaretInside(curLine, false);
        }
        persist(true);
        return true;
      }
      if (range.startContainer.nodeType === 3) {
        const tn = range.startContainer;
        const txt = tn.textContent || "";
        const off = range.startOffset;
        if (isBackward && off > 0) {
          const delLen = off >= 2 && txt.charCodeAt(off - 1) >= 56320 && txt.charCodeAt(off - 1) <= 57343 ? 2 : 1;
          pushHistory(true);
          tn.textContent = txt.slice(0, off - delLen) + txt.slice(off);
          const nr = document.createRange();
          nr.setStart(tn, off - delLen);
          nr.collapse(true);
          sel.removeAllRanges();
          sel.addRange(nr);
          if (!getLineText(curLine) && !curLine.querySelector("img, .wn-lp-token")) {
            curLine.innerHTML = "<br>";
            placeCaretInside(curLine, false);
          } else {
            handleBlockAndInlineTriggers(null);
          }
          persist(true);
          return true;
        }
        if (!isBackward && off < txt.length) {
          const delLen = off + 1 < txt.length && txt.charCodeAt(off) >= 55296 && txt.charCodeAt(off) <= 56319 ? 2 : 1;
          pushHistory(true);
          tn.textContent = txt.slice(0, off) + txt.slice(off + delLen);
          const nr = document.createRange();
          nr.setStart(tn, off);
          nr.collapse(true);
          sel.removeAllRanges();
          sel.addRange(nr);
          if (!getLineText(curLine) && !curLine.querySelector("img, .wn-lp-token")) {
            curLine.innerHTML = "<br>";
            placeCaretInside(curLine, false);
          } else {
            handleBlockAndInlineTriggers(null);
          }
          persist(true);
          return true;
        }
      }
      return false;
    }
    function handleCollapsedDeleteKeydown(e, { sel, range, line, blk, activeTok }) {
      if (!activeTok && e.key === "Backspace" && range.collapsed) {
        if (range.startContainer.nodeType === 1) {
          const elNode = range.startContainer;
          const off = range.startOffset;
          if (off > 0) {
            let prevChild = elNode.childNodes[off - 1];
            while (prevChild && prevChild.nodeType === 3 && /^\u200B*$/.test(prevChild.textContent)) {
              const p = prevChild.previousSibling;
              prevChild.remove();
              prevChild = p;
            }
            if (prevChild && prevChild.nodeType === 1 && prevChild.classList?.contains("wn-lp-token")) {
              e.preventDefault();
              const expanded = expandTokenEl(prevChild);
              placeCaretInside(expanded.querySelector(".wn-tok-body") || expanded, true);
              return true;
            }
            if (prevChild && prevChild.nodeType === 3 && prevChild.textContent.length > 0) {
              const nr = document.createRange();
              nr.setStart(prevChild, prevChild.textContent.length);
              nr.collapse(true);
              sel.removeAllRanges();
              sel.addRange(nr);
            }
          }
        }
        const curRange = sel.rangeCount > 0 ? sel.getRangeAt(0) : range;
        if (curRange.startContainer.nodeType === 3) {
          const tn = curRange.startContainer;
          const off = curRange.startOffset;
          const before = tn.textContent.slice(0, off);
          if (before.length > 0 && /^\u200B+$/.test(before)) {
            tn.textContent = tn.textContent.slice(off);
            const prevSib = tn.previousSibling;
            if (prevSib && prevSib.nodeType === 1 && prevSib.classList?.contains("wn-lp-token")) {
              e.preventDefault();
              if (tn.textContent === "") tn.remove();
              const expanded = expandTokenEl(prevSib);
              placeCaretInside(expanded.querySelector(".wn-tok-body") || expanded, true);
              return true;
            } else if (prevSib && prevSib.nodeType === 3 && prevSib.textContent.length > 0) {
              if (tn.textContent === "") tn.remove();
              const nr = document.createRange();
              nr.setStart(prevSib, prevSib.textContent.length);
              nr.collapse(true);
              sel.removeAllRanges();
              sel.addRange(nr);
            } else {
              const nr = document.createRange();
              nr.setStart(tn, 0);
              nr.collapse(true);
              sel.removeAllRanges();
              sel.addRange(nr);
            }
          } else if (before.endsWith("​")) {
            const mZ = before.match(/\u200B+$/);
            const zLen = mZ ? mZ[0].length : 0;
            if (zLen > 0) {
              tn.textContent = tn.textContent.slice(0, off - zLen) + tn.textContent.slice(off);
              const nr = document.createRange();
              nr.setStart(tn, off - zLen);
              nr.collapse(true);
              sel.removeAllRanges();
              sel.addRange(nr);
            }
          } else if (off === 0 && tn.previousSibling && tn.previousSibling.nodeType === 1 && tn.previousSibling.classList?.contains("wn-lp-token")) {
            e.preventDefault();
            const expanded = expandTokenEl(tn.previousSibling);
            placeCaretInside(expanded.querySelector(".wn-tok-body") || expanded, true);
            return true;
          }
        }
        const checkR = sel.rangeCount > 0 ? sel.getRangeAt(0) : curRange;
        if (blk === "p") {
          const preLineR = document.createRange();
          preLineR.selectNodeContents(line);
          preLineR.setEnd(checkR.startContainer, checkR.startOffset);
          if (preLineR.toString().replace(/\u200B/g, "").length === 0) {
            const prevLine = line.previousElementSibling;
            if (prevLine) {
              if (isAtomicBlock(prevLine)) {
                e.preventDefault();
                if (prevLine.getAttribute("data-block") === "hr") {
                  pushHistory(true);
                  prevLine.remove();
                  persist(true);
                  return true;
                }
                const isCurEmpty = !getLineText(line).trim() && !line.querySelector("img, .wn-lp-token");
                if (isCurEmpty && nb.children.length > 1) {
                  pushHistory(true);
                  line.remove();
                  persist(true);
                }
                clearAtomicSelections();
                const targetSel = prevLine.getAttribute("data-block") === "image" ? prevLine.querySelector(".wn-img-item") || prevLine : prevLine;
                targetSel.classList.add("is-selected");
                sel.removeAllRanges();
                return true;
              }
              const prevRoot = prevLine.getAttribute("data-block") === "todo" ? prevLine.querySelector(".wn-todo-text") || prevLine : prevLine;
              const prevLast = getMeaningfulBoundaryChild(prevRoot, true);
              if (prevLast && prevLast.nodeType === 1 && prevLast.classList?.contains("wn-lp-token")) {
                e.preventDefault();
                pushHistory(true);
                const marker = document.createTextNode("​");
                prevRoot.appendChild(marker);
                while (line.firstChild) {
                  if (line.firstChild.nodeName === "BR" && !line.firstChild.nextSibling) {
                    line.firstChild.remove();
                    break;
                  }
                  prevRoot.appendChild(line.firstChild);
                }
                line.remove();
                const nr = document.createRange();
                nr.setStart(marker, 1);
                nr.collapse(true);
                sel.removeAllRanges();
                sel.addRange(nr);
                persist(true);
                return true;
              }
            }
          }
        }
      }
      if (!activeTok && e.key === "Delete" && range.collapsed) {
        const targetRoot = blk === "todo" ? line.querySelector(".wn-todo-text") || line : line;
        if (range.startContainer.nodeType === 3) {
          const tn = range.startContainer;
          const off = range.startOffset;
          const after = tn.textContent.slice(off);
          if (after.length > 0 && /^\u200B+$/.test(after)) {
            tn.textContent = tn.textContent.slice(0, off);
            const nextSib = tn.nextSibling;
            if (nextSib && nextSib.nodeType === 1 && nextSib.classList?.contains("wn-lp-token")) {
              e.preventDefault();
              if (tn.textContent === "") tn.remove();
              const expanded = expandTokenEl(nextSib);
              placeCaretInside(expanded.querySelector(".wn-tok-body") || expanded, false);
              return true;
            }
          } else if (after.startsWith("​")) {
            const mZ = after.match(/^\u200B+/);
            const zLen = mZ ? mZ[0].length : 0;
            if (zLen > 0) {
              tn.textContent = tn.textContent.slice(0, off) + tn.textContent.slice(off + zLen);
              const nr = document.createRange();
              nr.setStart(tn, off);
              nr.collapse(true);
              sel.removeAllRanges();
              sel.addRange(nr);
            }
          } else if (off === tn.textContent.length && tn.nextSibling && tn.nextSibling.nodeType === 1 && tn.nextSibling.classList?.contains("wn-lp-token")) {
            e.preventDefault();
            const expanded = expandTokenEl(tn.nextSibling);
            placeCaretInside(expanded.querySelector(".wn-tok-body") || expanded, false);
            return true;
          }
        } else if (range.startContainer.nodeType === 1) {
          const elNode = range.startContainer;
          const off = range.startOffset;
          let nextChild = elNode.childNodes[off];
          while (nextChild && nextChild.nodeType === 3 && /^\u200B*$/.test(nextChild.textContent)) {
            const n = nextChild.nextSibling;
            nextChild.remove();
            nextChild = n;
          }
          if (nextChild && nextChild.nodeType === 1 && nextChild.classList?.contains("wn-lp-token")) {
            e.preventDefault();
            const expanded = expandTokenEl(nextChild);
            placeCaretInside(expanded.querySelector(".wn-tok-body") || expanded, false);
            return true;
          }
        }
        const curDelR = sel.rangeCount > 0 ? sel.getRangeAt(0) : range;
        const postLineR = document.createRange();
        postLineR.selectNodeContents(targetRoot);
        postLineR.setStart(curDelR.startContainer, curDelR.startOffset);
        if (postLineR.toString().replace(/\u200B/g, "").length === 0) {
          const nextLine = line.nextElementSibling;
          if (nextLine) {
            if (isAtomicBlock(nextLine)) {
              e.preventDefault();
              if (nextLine.getAttribute("data-block") === "hr") {
                pushHistory(true);
                nextLine.remove();
                persist(true);
                return true;
              }
              const isCurEmpty = !getLineText(targetRoot).trim() && !targetRoot.querySelector("img, .wn-lp-token");
              if (isCurEmpty && nb.children.length > 1) {
                pushHistory(true);
                line.remove();
                persist(true);
              }
              clearAtomicSelections();
              const targetSel = nextLine.getAttribute("data-block") === "image" ? nextLine.querySelector(".wn-img-item") || nextLine : nextLine;
              targetSel.classList.add("is-selected");
              sel.removeAllRanges();
              return true;
            }
            const nextRoot = nextLine.getAttribute("data-block") === "todo" ? nextLine.querySelector(".wn-todo-text") || nextLine : nextLine;
            const nextFirst = getMeaningfulBoundaryChild(nextRoot, false);
            if (nextFirst && nextFirst.nodeType === 1 && nextFirst.classList?.contains("wn-lp-token")) {
              e.preventDefault();
              pushHistory(true);
              if (targetRoot.childNodes.length === 1 && targetRoot.firstChild.nodeName === "BR") targetRoot.innerHTML = "";
              const marker = document.createTextNode("​");
              targetRoot.appendChild(marker);
              while (nextRoot.firstChild) {
                if (nextRoot.firstChild.nodeName === "BR" && !nextRoot.firstChild.nextSibling) {
                  nextRoot.firstChild.remove();
                  break;
                }
                targetRoot.appendChild(nextRoot.firstChild);
              }
              nextLine.remove();
              const nr = document.createRange();
              nr.setStart(marker, 1);
              nr.collapse(true);
              sel.removeAllRanges();
              sel.addRange(nr);
              persist(true);
              return true;
            }
          }
        }
      }
      const rangeNodeForBlock = range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement;
      const inBlockPrefix = !!rangeNodeForBlock?.closest?.(".wn-block-prefix");
      if (e.key === "Backspace" && range.collapsed && blk !== "p" && !inBlockPrefix) {
        const targetRoot = blk === "todo" ? line.querySelector(".wn-todo-text") || line : line;
        const preR = document.createRange();
        preR.selectNodeContents(targetRoot);
        const sourcePrefix = line.querySelector(":scope > .wn-block-prefix");
        if (sourcePrefix && targetRoot === line) preR.setStartAfter(sourcePrefix);
        preR.setEnd(range.startContainer, range.startOffset);
        if (preR.toString().replace(/\u200B/g, "").length === 0) {
          e.preventDefault();
          const ind = Number(line.getAttribute("data-indent") || 0);
          if ((blk === "ul" || blk === "ol" || blk === "todo") && ind > 0) {
            line.setAttribute("data-indent", String(ind - 1));
            line.style.setProperty("--indent", String(ind - 1));
            renumberOrderedLists(nb);
            syncBlockSourcePrefix(line, true);
          } else if (blk === "todo") {
            const txt = serializeInlineNodes(targetRoot);
            const pLine = createLineElement(txt);
            pLine.classList.add("is-active");
            line.replaceWith(pLine);
            placeCaretInside(pLine, false);
          } else {
            line.setAttribute("data-block", "p");
            line.removeAttribute("data-ol-num");
            line.removeAttribute("data-indent");
            line.style.removeProperty("--indent");
            syncBlockSourcePrefix(line, false);
            placeCaretInside(line, false);
            renumberOrderedLists(nb);
          }
          persist();
          return true;
        }
      }
      return false;
    }
    return { handleCollapsedDeleteKeydown, runNativeOrManualDelete };
  }

  // src/content/editor/keyboard-line.js
  function handleLineNavigationKeydown(e, {
    nb,
    sel,
    range,
    line,
    blk,
    clearAtomicSelections,
    syncLastCaretFromSelection,
    persist
  }) {
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !e.shiftKey && range.collapsed) {
      const sibling = e.key === "ArrowDown" ? line.nextElementSibling : line.previousElementSibling;
      if (sibling && isAtomicBlock(sibling)) {
        e.preventDefault();
        clearAtomicSelections();
        if (sibling.getAttribute("data-block") === "code") {
          sibling._wnFocusInput?.();
          return true;
        }
        const targetSel = sibling.getAttribute("data-block") === "image" ? sibling.querySelector(".wn-img-item") || sibling : sibling;
        targetSel.classList.add("is-selected");
        sel.removeAllRanges();
        return true;
      }
    }
    if (e.key === "Tab") {
      e.preventDefault();
      if (!e.shiftKey && tryJumpOverClosingPair(range, sel, line)) {
        syncLastCaretFromSelection();
        return true;
      }
      if (blk === "ul" || blk === "ol" || blk === "todo") {
        let ind = Number(line.getAttribute("data-indent") || 0);
        ind = e.shiftKey ? Math.max(0, ind - 1) : Math.min(3, ind + 1);
        line.setAttribute("data-indent", String(ind));
        line.style.setProperty("--indent", String(ind));
        if (blk === "ol" || blk === "ul" || blk === "todo") renumberOrderedLists(nb);
        syncBlockSourcePrefix(line, true);
        persist(true);
        return true;
      }
      if (!e.shiftKey) {
        if (!range.collapsed) range.deleteContents();
        const tabNode = document.createTextNode("  ");
        range.insertNode(tabNode);
        const nr = document.createRange();
        nr.setStartAfter(tabNode);
        nr.collapse(true);
        sel.removeAllRanges();
        sel.addRange(nr);
        persist(true);
      } else if (range.collapsed && range.startContainer.nodeType === 3) {
        const tn = range.startContainer;
        const off = range.startOffset;
        const before = tn.textContent.slice(0, off);
        const rm = before.endsWith("  ") ? 2 : before.endsWith(" ") ? 1 : 0;
        if (rm > 0) {
          tn.textContent = tn.textContent.slice(0, off - rm) + tn.textContent.slice(off);
          const nr = document.createRange();
          nr.setStart(tn, off - rm);
          nr.collapse(true);
          sel.removeAllRanges();
          sel.addRange(nr);
          persist(true);
        }
      }
      return true;
    }
    return false;
  }
  function handleEnterKeydown(e, {
    nb,
    range,
    line,
    blk,
    activeTok,
    pushHistory,
    persist,
    ensureTrailingEditableLine,
    wireCodeBlockCallbacks,
    focusTableCell,
    recordCaretLine
  }) {
    if (e.key !== "Enter" || e.shiftKey) return false;
    e.preventDefault();
    if (activeTok) collapseTokenEl(activeTok);
    const lineText = getLineText(blk === "todo" ? line.querySelector(".wn-todo-text") || line : line).trim();
    const codeEnterM = blk === "p" ? matchFenceOpen(lineText) : null;
    if (codeEnterM) {
      pushHistory(true);
      const codeEl = createCodeBlockElement({ lang: codeEnterM.lang, code: "", autoFocus: true });
      line.replaceWith(codeEl);
      wireCodeBlockCallbacks(codeEl);
      ensureTrailingEditableLine();
      persist(true);
      return true;
    }
    if (blk === "p" && isTableSeparatorLine(lineText)) {
      const prevLine = line.previousElementSibling;
      if (prevLine && (prevLine.getAttribute("data-block") || "p") === "p") {
        const prevMd = serializeLineToMarkdown(prevLine);
        if (prevMd.includes("|")) {
          pushHistory(true);
          const headers = splitTableRow(prevMd);
          const aligns = splitTableRow(lineText).map(parseTableAlign);
          const tblEl = createTableBlockElement({ headers, aligns, rows: [headers.map(() => "")] });
          prevLine.replaceWith(tblEl);
          line.remove();
          ensureTrailingEditableLine();
          const firstTd = tblEl.querySelector("tbody td") || tblEl.querySelector("th");
          if (firstTd) focusTableCell(firstTd, false);
          persist(true);
          return true;
        }
      }
    }
    if (!lineText && ["ul", "ol", "quote", "todo"].includes(blk)) {
      const ind = Number(line.getAttribute("data-indent") || 0);
      if ((blk === "ul" || blk === "ol" || blk === "todo") && ind > 0) {
        line.setAttribute("data-indent", String(ind - 1));
        line.style.setProperty("--indent", String(ind - 1));
        renumberOrderedLists(nb);
        syncBlockSourcePrefix(line, true);
      } else {
        const pLine = createLineElement("");
        pLine.classList.add("is-active");
        line.replaceWith(pLine);
        placeCaretInside(pLine, false);
        renumberOrderedLists(nb);
      }
      persist();
      return true;
    }
    const contentRoot = blk === "todo" ? line.querySelector(".wn-todo-text") || line : line;
    const tailR = document.createRange();
    tailR.selectNodeContents(contentRoot);
    tailR.setStart(range.endContainer, range.endOffset);
    const tailFrag = tailR.extractContents();
    if (!contentRoot.textContent.replace(/\u200B/g, "") && !contentRoot.querySelector("img")) {
      contentRoot.innerHTML = "<br>";
    }
    let nextLine;
    if (blk === "ul") {
      nextLine = createLineElement("- ");
      const ind = line.getAttribute("data-indent") || "0";
      nextLine.setAttribute("data-indent", ind);
      nextLine.style.setProperty("--indent", ind);
    } else if (blk === "ol") {
      const nextNum = Number(line.getAttribute("data-ol-num") || "1") + 1;
      nextLine = createLineElement(`${nextNum}. `);
      const ind = line.getAttribute("data-indent") || "0";
      nextLine.setAttribute("data-indent", ind);
      nextLine.style.setProperty("--indent", ind);
    } else if (blk === "todo") {
      nextLine = createLineElement("- [ ] ");
      const ind = line.getAttribute("data-indent") || "0";
      nextLine.setAttribute("data-indent", ind);
      nextLine.style.setProperty("--indent", ind);
    } else if (blk === "quote") {
      nextLine = createLineElement("> ");
    } else {
      nextLine = createLineElement("");
    }
    const nextTarget = nextLine.getAttribute("data-block") === "todo" ? nextLine.querySelector(".wn-todo-text") : nextLine;
    if (tailFrag.textContent.replace(/\u200B/g, "") || tailFrag.querySelector?.("*")) {
      nextTarget.innerHTML = "";
      nextTarget.appendChild(tailFrag);
    }
    deactivateInactiveLines(nb, nextLine);
    nextLine.classList.add("is-active");
    line.after(nextLine);
    if (blk === "ol" || blk === "ul" || blk === "todo") renumberOrderedLists(nb);
    placeCaretInside(nextTarget, false);
    recordCaretLine(nextLine, { offset: 0, atEnd: false });
    requestAnimationFrame(() => {
      const wrap = nb.closest(".nb-wrap");
      if (!wrap) return;
      const lr = nextLine.getBoundingClientRect();
      const wr = wrap.getBoundingClientRect();
      if (lr.bottom > wr.bottom - 14) {
        wrap.scrollTop += lr.bottom - wr.bottom + 24;
      } else if (lr.top < wr.top + 8) {
        wrap.scrollTop -= wr.top - lr.top + 16;
      }
    });
    persist(true);
    return true;
  }

  // src/content/editor/append-markdown.js
  function createAppendMarkdownHandler({
    nb,
    pushHistory,
    persist,
    ensureTrailingEditableLine,
    recordCaretLine,
    buildRangeAtCaretPos,
    getLastCaretLineIdx,
    getLastCaretPos,
    setLastCaret
  }) {
    return function appendMarkdown(mdSnippet) {
      const clean = (mdSnippet || "").trim();
      if (!clean) return false;
      const newLines = createBlockElementsFromMarkdown(clean, { enforceLimit: true });
      if (!newLines || newLines.length === 0) return false;
      pushHistory(true);
      let lastInserted = null;
      const isOnlyEmpty = nb.children.length === 1 && !isAtomicBlock(nb.firstChild) && !nb.firstChild.textContent.replace(/\u200B/g, "").trim() && !nb.firstChild.querySelector("img");
      const lastCaretPos = getLastCaretPos();
      const refIdx = lastCaretPos && typeof lastCaretPos.lineIdx === "number" ? lastCaretPos.lineIdx : getLastCaretLineIdx();
      if (isOnlyEmpty) {
        nb.innerHTML = "";
        newLines.forEach((el) => nb.appendChild(el));
        lastInserted = newLines[newLines.length - 1];
        ensureTrailingEditableLine();
        recordCaretLine(lastInserted, { atEnd: true });
      } else if (refIdx >= 0 && refIdx < nb.children.length) {
        const refLine = nb.children[refIdx];
        const refEmpty = !isAtomicBlock(refLine) && !refLine.textContent.replace(/\u200B/g, "").trim() && !refLine.querySelector("img");
        if (refEmpty) {
          const frag = document.createDocumentFragment();
          newLines.forEach((el) => frag.appendChild(el));
          refLine.replaceWith(frag);
          lastInserted = newLines[newLines.length - 1];
          ensureTrailingEditableLine();
          recordCaretLine(lastInserted, { atEnd: true });
        } else if (isAtomicBlock(refLine)) {
          let anchor = refLine;
          newLines.forEach((el) => {
            anchor.after(el);
            anchor = el;
          });
          lastInserted = newLines[newLines.length - 1];
          ensureTrailingEditableLine();
          recordCaretLine(lastInserted, { atEnd: true });
        } else {
          const isSingleInline = !clean.includes("\n") && newLines.length === 1 && !isAtomicBlock(newLines[0]) && (newLines[0].getAttribute("data-block") || "p") === "p" && !newLines[0].querySelector('.wn-lp-token[data-kind="mathblk"]');
          const { range, root } = buildRangeAtCaretPos(refLine, lastCaretPos);
          if (isSingleInline) {
            if (root.childNodes.length === 1 && root.firstChild.nodeName === "BR") {
              root.innerHTML = "";
              range.selectNodeContents(root);
              range.collapse(true);
            }
            const pre = document.createRange();
            pre.selectNodeContents(root);
            pre.setEnd(range.startContainer, range.startOffset);
            const beforeLen = pre.toString().replace(/\u200B/g, "").length;
            const frag = renderInlineTextToNodes(clean);
            const insertedLen = (frag.textContent || "").replace(/\u200B/g, "").length;
            range.insertNode(frag);
            const totalLen = (root.textContent || "").replace(/\u200B/g, "").length;
            const nextOffset = Math.min(totalLen, beforeLen + insertedLen);
            lastInserted = refLine;
            ensureTrailingEditableLine();
            const curIdx = Array.prototype.indexOf.call(nb.children, refLine);
            setLastCaret(curIdx, { lineIdx: curIdx, offset: nextOffset, atEnd: nextOffset >= totalLen });
          } else {
            const tailR = document.createRange();
            tailR.selectNodeContents(root);
            tailR.setStart(range.startContainer, range.startOffset);
            const tailFrag = tailR.extractContents();
            const hasHead = !!(root.textContent.replace(/\u200B/g, "") || root.querySelector("img, .wn-lp-token"));
            const hasTail = !!(tailFrag.textContent.replace(/\u200B/g, "") || tailFrag.querySelector?.("*"));
            if (!hasHead && hasTail) {
              if (root.childNodes.length === 1 && root.firstChild.nodeName === "BR") root.innerHTML = "";
              root.appendChild(tailFrag);
              newLines.forEach((el) => refLine.before(el));
              lastInserted = newLines[newLines.length - 1];
              ensureTrailingEditableLine();
              recordCaretLine(lastInserted, { atEnd: true });
            } else if (hasHead && hasTail) {
              let anchor = refLine;
              newLines.forEach((el) => {
                anchor.after(el);
                anchor = el;
              });
              lastInserted = newLines[newLines.length - 1];
              if (!isAtomicBlock(lastInserted) && (lastInserted.getAttribute("data-block") || "p") === "p" && !lastInserted.querySelector('.wn-lp-token[data-kind="mathblk"]')) {
                const liTarget = lastInserted;
                const beforeTailLen = (liTarget.textContent || "").replace(/\u200B/g, "").length;
                liTarget.appendChild(tailFrag);
                ensureTrailingEditableLine();
                const liIdx = Array.prototype.indexOf.call(nb.children, lastInserted);
                setLastCaret(liIdx, { lineIdx: liIdx, offset: beforeTailLen, atEnd: false });
              } else {
                const tailLine = createLineElement("");
                tailLine.innerHTML = "";
                tailLine.appendChild(tailFrag);
                lastInserted.after(tailLine);
                ensureTrailingEditableLine();
                recordCaretLine(lastInserted, { atEnd: true });
              }
            } else {
              if (!hasHead && !hasTail) {
                const frag = document.createDocumentFragment();
                newLines.forEach((el) => frag.appendChild(el));
                refLine.replaceWith(frag);
              } else {
                let anchor = refLine;
                newLines.forEach((el) => {
                  anchor.after(el);
                  anchor = el;
                });
              }
              lastInserted = newLines[newLines.length - 1];
              ensureTrailingEditableLine();
              recordCaretLine(lastInserted, { atEnd: true });
            }
          }
        }
      } else {
        newLines.forEach((el) => nb.appendChild(el));
        lastInserted = newLines[newLines.length - 1];
        ensureTrailingEditableLine();
        recordCaretLine(lastInserted, { atEnd: true });
      }
      requestAnimationFrame(() => {
        const wrap = nb.closest(".nb-wrap");
        if (!wrap || !lastInserted) return;
        const lr = lastInserted.getBoundingClientRect();
        const wr = wrap.getBoundingClientRect();
        if (lr.bottom > wr.bottom - 12) wrap.scrollTop += lr.bottom - wr.bottom + 24;
        else if (lr.top < wr.top + 8) wrap.scrollTop -= wr.top - lr.top + 16;
      });
      persist(true);
      return true;
    };
  }

  // src/content/editor/mount-editor.js
  function createEditorMounter(deps) {
    const {
      state: st,
      clearSelectionInEditor,
      closeRichContextMenu,
      compressImageBlob,
      extractMarkdownFromClipboardHtml,
      fetchImageAsCompressedDataUrl,
      getShadowSelection: getShadowSelection2,
      handleTimestampLinkClick,
      insertPlainTextIntoControl,
      isSameVideoPageUrl,
      moveTableColTo: moveTableColTo2,
      moveTableRowTo: moveTableRowTo2,
      openRichContextMenu,
      openTableHandleMenu,
      readRawClipboardPayload,
      saveNote,
      setLineBlockType,
      showToast: showToast2,
      toggleInlineToken,
      updateSidebarList
    } = deps;
    function mountStandardMarkdownEditor(noteEl, nb, note) {
      const editorAbort = new AbortController();
      const editorSignal = editorAbort.signal;
      let wrapRo = null;
      let isComposing = false;
      let awaitCompositionTrailingInput = false;
      let isPointerDragging = false;
      let syncLock = false;
      let findApi = null;
      const isImeEvent = (e) => !(e?.ctrlKey || e?.metaKey) && !!(isComposing || e?.isComposing || e?.keyCode === 229 || e?.key === "Process");
      const allSel = createAllNoteSelectionState(nb, getShadowSelection2);
      function ensureTrailingEditableLine() {
        const last = nb.lastElementChild;
        if (!last || isAtomicBlock(last)) {
          const pLine = createLineElement("");
          nb.appendChild(pLine);
          return pLine;
        }
        return last;
      }
      function clearAtomicSelections() {
        nb.querySelectorAll('.wn-img-item.is-selected, .wn-img-block.is-selected, .wn-table-block.is-selected, .wn-code-block.is-selected, .wn-line[data-block="hr"].is-selected').forEach((b) => b.classList.remove("is-selected"));
      }
      function selectAllEditorContents() {
        clearAtomicSelections();
        nb.querySelectorAll(".wn-lp-token.is-src").forEach(collapseTokenEl);
        nb.querySelectorAll(".wn-line.is-active").forEach((l) => {
          l.classList.remove("is-active");
          syncBlockSourcePrefix(l, false);
        });
        nb.focus({ preventScroll: true });
        allSel.activate();
      }
      function cleanupZombieTokens(root = nb) {
        if (!root) return false;
        let fixed = false;
        root.querySelectorAll(".wn-lp-token.is-src").forEach((tok) => {
          if (!tok.querySelector(".wn-tok-body")) {
            const line = getLineOfNode(nb, tok);
            const prev = tok.previousSibling;
            const next = tok.nextSibling;
            tok.remove();
            fixed = true;
            if (line && !getLineText(line) && !line.querySelector("img, .wn-lp-token")) {
              line.innerHTML = "<br>";
              placeCaretInside(line, false);
            } else if (prev && prev.nodeType === 3) {
              const sel = getShadowSelection2();
              if (sel) {
                const nr = document.createRange();
                nr.setStart(prev, prev.textContent.length);
                nr.collapse(true);
                sel.removeAllRanges();
                sel.addRange(nr);
              }
            } else if (next && next.nodeType === 3) {
              const sel = getShadowSelection2();
              if (sel) {
                const nr = document.createRange();
                nr.setStart(next, 0);
                nr.collapse(true);
                sel.removeAllRanges();
                sel.addRange(nr);
              }
            }
          }
        });
        return fixed;
      }
      const wireAllCodeBlocks = () => {
        nb.querySelectorAll('.wn-code-block[data-block="code"]').forEach(wireCodeBlockCallbacks);
      };
      const caretHistory = createEditorCaretHistory({
        nb,
        note,
        allSel,
        getShadowSelection: getShadowSelection2,
        ensureTrailingEditableLine,
        wireAllCodeBlocks,
        cleanupZombieTokens,
        saveNote,
        updateSidebarList
      });
      const {
        captureCaretPosition,
        restoreCaretPosition,
        recordCaretLine,
        syncLastCaretFromSelection,
        buildRangeAtCaretPos,
        pushHistory,
        undoNote,
        redoNote,
        persist,
        getLastCaretLineIdx,
        getLastCaretPos,
        setLastCaret
      } = caretHistory;
      const clearAllNoteCtx = { pushHistory, persist, ensureTrailingEditableLine, syncLastCaretFromSelection };
      const deleteNonCollapsedSelectionSafely2 = (range, opts) => deleteNonCollapsedSelectionSafely(nb, range, {
        pushHistory,
        persist,
        getShadowSelection: getShadowSelection2,
        ensureTrailingEditableLine,
        syncLastCaretFromSelection
      }, opts);
      const clipboardCopy = createClipboardCopyController({
        noteEl,
        nb,
        st,
        allSel,
        clearAllNoteCtx,
        getShadowSelection: getShadowSelection2,
        fetchImageAsCompressedDataUrl,
        showToast: showToast2,
        pushHistory,
        persist,
        ensureTrailingEditableLine,
        deleteNonCollapsedSelectionSafely: deleteNonCollapsedSelectionSafely2
      });
      const { copyImageBlockToClipboard, copyTableBlockToClipboard, bindCopyCutListeners } = clipboardCopy;
      function selectWholeTableBlock(tblBlock) {
        if (!tblBlock) return;
        const activeInTbl = st.shadow?.activeElement;
        if (activeInTbl && tblBlock.contains(activeInTbl) && typeof activeInTbl.blur === "function") {
          activeInTbl.blur();
        }
        clearAtomicSelections();
        try {
          getShadowSelection2()?.removeAllRanges();
        } catch (_) {
        }
        tblBlock.classList.add("is-selected");
        recordCaretLine(tblBlock, { atEnd: true });
        nb.focus({ preventScroll: true });
      }
      function cutWholeTableBlock(tblBlock) {
        if (!tblBlock || tblBlock.parentNode !== nb) return;
        pushHistory(true);
        copyTableBlockToClipboard(tblBlock, { silent: true });
        const target = tblBlock.nextElementSibling || tblBlock.previousElementSibling;
        tblBlock.remove();
        const fallback = ensureTrailingEditableLine();
        const focusEl = target && target.parentNode === nb && !isAtomicBlock(target) ? target : fallback;
        if (focusEl && !isAtomicBlock(focusEl)) {
          recordCaretLine(focusEl);
          placeCaretInside(focusEl.getAttribute("data-block") === "todo" ? focusEl.querySelector(".wn-todo-text") || focusEl : focusEl, false);
        }
        persist(true);
        showToast2(t2("editor.cutTable"));
      }
      function moveAtomicBlockVertically(blockEl, dir, { keepSelected = false, keepActiveCell = null } = {}) {
        if (!blockEl || blockEl.parentNode !== nb) return false;
        const sib = dir < 0 ? blockEl.previousElementSibling : blockEl.nextElementSibling;
        if (!sib) return false;
        if (dir > 0 && !sib.nextElementSibling && !isAtomicBlock(sib) && (sib.getAttribute("data-block") || "p") === "p" && !getLineText(sib).trim() && !sib.querySelector("img")) {
          return false;
        }
        pushHistory(true);
        if (dir < 0) sib.before(blockEl);
        else sib.after(blockEl);
        ensureTrailingEditableLine();
        renumberOrderedLists(nb);
        if (blockEl.getAttribute("data-block") === "table") {
          requestAnimationFrame(() => syncTableHandles(blockEl));
        }
        if (keepActiveCell && keepActiveCell.isConnected) {
          recordCaretLine(blockEl);
          keepActiveCell.focus({ preventScroll: true });
        } else if (keepSelected) {
          if (blockEl.getAttribute("data-block") === "table") selectWholeTableBlock(blockEl);
          else {
            clearAtomicSelections();
            try {
              getShadowSelection2()?.removeAllRanges();
            } catch (_) {
            }
            (keepSelected?.nodeType === 1 ? keepSelected : blockEl).classList.add("is-selected");
            recordCaretLine(blockEl, { atEnd: true });
            nb.focus({ preventScroll: true });
          }
        }
        persist(true);
        return true;
      }
      function focusEditableLineAfter(refEl) {
        clearAtomicSelections();
        let next = refEl?.nextElementSibling;
        if (!next || isAtomicBlock(next)) {
          next = createLineElement("");
          if (refEl && refEl.parentNode === nb) refEl.after(next);
          else nb.appendChild(next);
        }
        deactivateInactiveLines(nb, next);
        next.classList.add("is-active");
        recordCaretLine(next);
        nb.focus();
        const target = next.getAttribute("data-block") === "todo" ? next.querySelector(".wn-todo-text") || next : next;
        placeCaretInside(target, false);
        return next;
      }
      function focusEditableLineBefore(refEl) {
        clearAtomicSelections();
        let prev = refEl?.previousElementSibling;
        if (!prev || isAtomicBlock(prev)) {
          prev = createLineElement("");
          if (refEl && refEl.parentNode === nb) refEl.before(prev);
          else nb.prepend(prev);
        }
        deactivateInactiveLines(nb, prev);
        prev.classList.add("is-active");
        recordCaretLine(prev);
        nb.focus();
        const target = prev.getAttribute("data-block") === "todo" ? prev.querySelector(".wn-todo-text") || prev : prev;
        placeCaretInside(target, true);
        return prev;
      }
      function wireCodeBlockCallbacks(codeEl) {
        if (!codeEl || codeEl._wnWired) return;
        codeEl._wnWired = true;
        codeEl._wnOnChange = () => persist();
        codeEl._wnExitAfter = () => focusEditableLineAfter(codeEl);
        codeEl._wnExitBefore = () => focusEditableLineBefore(codeEl);
        codeEl._wnSelectAllNote = () => selectAllEditorContents();
        codeEl._wnDeleteToParagraph = () => {
          pushHistory(true);
          const pLine = createLineElement("");
          pLine.classList.add("is-active");
          codeEl.replaceWith(pLine);
          nb.focus({ preventScroll: true });
          placeCaretInside(pLine, false);
          persist(true);
        };
        codeEl._wnMoveVertically = (dir) => {
          moveAtomicBlockVertically(codeEl, dir);
          codeEl._wnFocusInput?.();
        };
      }
      function populateFromMarkdown(md) {
        nb.innerHTML = "";
        if (!md) {
          nb.appendChild(createLineElement(""));
          return;
        }
        const blocks = createBlockElementsFromMarkdown(md);
        if (blocks.length === 0) {
          nb.appendChild(createLineElement(""));
          return;
        }
        blocks.forEach((el) => nb.appendChild(el));
        ensureTrailingEditableLine();
        wireAllCodeBlocks();
        renumberOrderedLists(nb);
      }
      function updateActiveLineAndTokens() {
        if (syncLock || isComposing || isPointerDragging || allSel.syncOnSelectionChange()) return;
        const sel = getShadowSelection2();
        if (!sel || sel.rangeCount === 0) {
          deactivateInactiveLines(nb);
          nb.querySelectorAll(".wn-lp-token.is-src").forEach(collapseTokenEl);
          return;
        }
        const range = sel.getRangeAt(0);
        if (!nb.contains(range.commonAncestorContainer) && nb !== range.commonAncestorContainer) {
          deactivateInactiveLines(nb);
          nb.querySelectorAll(".wn-lp-token.is-src").forEach(collapseTokenEl);
          return;
        }
        syncLock = true;
        try {
          const curLine = getLineOfNode(nb, range.startContainer);
          deactivateInactiveLines(nb, curLine);
          if (curLine) {
            curLine.classList.add("is-active");
            syncBlockSourcePrefix(curLine, true);
          }
          if (!syncLastCaretFromSelection() && curLine) recordCaretLine(curLine);
          if (curLine && curLine.getAttribute("data-block") === "table") {
            nb.querySelectorAll(".wn-lp-token.is-src").forEach(collapseTokenEl);
            return;
          }
          const tokens = Array.from(nb.querySelectorAll(".wn-lp-token"));
          tokens.forEach((tok) => {
            const active = tok.contains(range.startContainer) || tok.contains(range.endContainer) || !range.collapsed && range.intersectsNode(tok);
            if (range.collapsed && active && !tok.classList.contains("is-src")) {
              const expanded = expandTokenEl(tok);
              const body = expanded.querySelector(".wn-tok-body") || expanded;
              placeCaretInside(body, true);
            } else if (!active && tok.classList.contains("is-src")) {
              collapseTokenEl(tok);
            }
          });
        } finally {
          syncLock = false;
        }
      }
      function makeEditableTableCell(tagName, align = "left", mdVal = "") {
        const cell = document.createElement(tagName);
        cell.setAttribute("contenteditable", "true");
        cell.setAttribute("spellcheck", "false");
        cell.setAttribute("data-align", align || "left");
        renderTableCellContent(cell, mdVal);
        return cell;
      }
      function focusTableCell(cell, atEnd = true) {
        if (!cell) return;
        clearAtomicSelections();
        const tblBlock = cell.closest(".wn-table-block");
        if (tblBlock) recordCaretLine(tblBlock);
        cell.focus();
        placeCaretInside(cell, atEnd);
      }
      function addTableRow(tblBlock, focusCol = 0) {
        const hCells = tblBlock.querySelectorAll("thead tr th");
        const colCount = Math.max(1, hCells.length);
        const aligns = getTableAlignsArray(tblBlock, colCount);
        const tbody = tblBlock.querySelector("tbody");
        if (!tbody) return null;
        const tr = document.createElement("tr");
        for (let i = 0; i < colCount; i++) {
          tr.appendChild(makeEditableTableCell("td", aligns[i], ""));
        }
        tbody.appendChild(tr);
        requestAnimationFrame(() => syncTableHandles(tblBlock));
        const target = tr.children[Math.max(0, Math.min(focusCol, colCount - 1))];
        if (target) focusTableCell(target, false);
        return tr;
      }
      function addTableCol(tblBlock) {
        const hTr = tblBlock.querySelector("thead tr");
        if (!hTr) return;
        const colCount = hTr.children.length;
        const aligns = getTableAlignsArray(tblBlock, colCount);
        aligns.push("left");
        tblBlock.setAttribute("data-aligns", JSON.stringify(aligns));
        const newTh = makeEditableTableCell("th", "left", "");
        hTr.appendChild(newTh);
        tblBlock.querySelectorAll("tbody tr").forEach((tr) => {
          tr.appendChild(makeEditableTableCell("td", "left", ""));
        });
        requestAnimationFrame(() => syncTableHandles(tblBlock));
        focusTableCell(newTh, true);
      }
      const handleBlockAndInlineTriggers = createInputTriggerHandler({
        nb,
        getShadowSelection: getShadowSelection2,
        recordCaretLine,
        syncLastCaretFromSelection,
        pushHistory,
        persist,
        ensureTrailingEditableLine,
        wireCodeBlockCallbacks
      });
      const { consumePendingCloseChar, handleShortcutsAndTokenKeydown } = createShortcutsAndTokenKeydownHandler({
        nb,
        allSel,
        clearAllNoteCtx,
        getShadowSelection: getShadowSelection2,
        getFindApi: () => findApi,
        selectAllEditorContents,
        clearSelectionInEditor,
        toggleInlineToken,
        setLineBlockType,
        pushHistory,
        persist,
        ensureTrailingEditableLine,
        recordCaretLine,
        syncLastCaretFromSelection,
        captureCaretPosition,
        restoreCaretPosition,
        cleanupZombieTokens,
        deleteNonCollapsedSelectionSafely: deleteNonCollapsedSelectionSafely2
      });
      const { handleCollapsedDeleteKeydown, runNativeOrManualDelete } = createDeleteKeyHandler({
        nb,
        getShadowSelection: getShadowSelection2,
        pushHistory,
        persist,
        clearAtomicSelections,
        cleanupZombieTokens,
        handleBlockAndInlineTriggers
      });
      const applyPastePayloadToEditor = createPasteHandler({
        nb,
        st,
        allSel,
        clearAllNoteCtx,
        getShadowSelection: getShadowSelection2,
        compressImageBlob,
        extractMarkdownFromClipboardHtml,
        fetchImageAsCompressedDataUrl,
        showToast: showToast2,
        pushHistory,
        persist,
        ensureTrailingEditableLine,
        clearAtomicSelections,
        recordCaretLine,
        syncLastCaretFromSelection,
        focusTableCell,
        focusEditableLineAfter,
        deleteNonCollapsedSelectionSafely: deleteNonCollapsedSelectionSafely2,
        handleBlockAndInlineTriggers
      });
      noteEl._wnSelectAll = () => selectAllEditorContents();
      noteEl._wnIsAllSelected = () => allSel.isActive();
      bindCopyCutListeners();
      const nbWrap = nb.closest(".nb-wrap");
      if (nbWrap) {
        const syncScrollPad = () => {
          const h = nbWrap.clientHeight;
          if (h > 0) {
            nb.style.setProperty("--wn-scroll-pad", `${Math.max(80, Math.round(h * 0.72))}px`);
          }
          if (findApi) findApi.redraw();
        };
        syncScrollPad();
        if (typeof ResizeObserver !== "undefined") {
          wrapRo = new ResizeObserver(syncScrollPad);
          wrapRo.observe(nbWrap);
        }
        nbWrap.addEventListener("scroll", () => {
          if (findApi) findApi.redraw();
        }, { passive: true });
        nbWrap.addEventListener("wheel", (e) => {
          e.stopPropagation();
          if (e.defaultPrevented && Math.abs(e.deltaY) > 0) {
            const mult = e.deltaMode === 1 ? 28 : e.deltaMode === 2 ? nbWrap.clientHeight : 1;
            nbWrap.scrollTop += e.deltaY * mult;
          }
        }, { passive: true });
        nbWrap.addEventListener("mousedown", (e) => {
          if (e.button !== 0) {
            if (e.button === 2 && allSel.isActive()) e.preventDefault();
            return;
          }
          const wr = nbWrap.getBoundingClientRect();
          if (e.clientX >= wr.left + nbWrap.clientWidth) return;
          if (e.target !== nbWrap && e.target !== nb) return;
          const last = nb.lastElementChild;
          const lastRect = last ? last.getBoundingClientRect() : null;
          if (!lastRect || e.clientY >= lastRect.bottom - 2) {
            e.preventDefault();
            clearAtomicSelections();
            const tail = ensureTrailingEditableLine();
            deactivateInactiveLines(nb, tail);
            tail.classList.add("is-active");
            recordCaretLine(tail, { atEnd: true });
            nb.focus({ preventScroll: true });
            const target = tail.getAttribute("data-block") === "todo" ? tail.querySelector(".wn-todo-text") || tail : tail;
            placeCaretInside(target, true);
          }
        });
      }
      findApi = createFindReplaceController({
        noteEl,
        nb,
        nbWrap,
        getShadowSelection: getShadowSelection2,
        pushHistory,
        persist,
        showToast: showToast2
      });
      nb.addEventListener("mouseover", (e) => {
        const addColBar = e.target.closest ? e.target.closest(".wn-tbl-add-col-bar") : null;
        if (addColBar) {
          showTableTooltip(addColBar, t2("table.addColRight"));
          return;
        }
        const addRowBar = e.target.closest ? e.target.closest(".wn-tbl-add-row-bar") : null;
        if (addRowBar) showTableTooltip(addRowBar, t2("table.addRowBelow"));
      });
      nb.addEventListener("mouseout", (e) => {
        const bar = e.target.closest ? e.target.closest(".wn-tbl-add-col-bar, .wn-tbl-add-row-bar") : null;
        if (bar && (!e.relatedTarget || !bar.contains(e.relatedTarget))) {
          hideTableTooltip();
        }
      });
      bindEditorPointerGestures(nb, {
        allSel,
        persist,
        pushHistory,
        focusTableCell,
        ensureTrailingEditableLine,
        recordCaretLine,
        copyTableBlockToClipboard,
        selectWholeTableBlock,
        cutWholeTableBlock,
        moveAtomicBlockVertically,
        clearAtomicSelections,
        closeRichContextMenu,
        openTableHandleMenu,
        moveTableColTo: moveTableColTo2,
        moveTableRowTo: moveTableRowTo2
      });
      nb.addEventListener("mousedown", (e) => {
        isComposing = false;
        if (e.button !== 0) {
          if (e.button === 2) {
            const s = getShadowSelection2();
            if (allSel.isActive() || s && s.rangeCount > 0 && !s.isCollapsed && nb.contains(s.getRangeAt(0).commonAncestorContainer)) {
              e.preventDefault();
            }
          }
          return;
        }
        if (e.target.closest && e.target.closest(".wn-img-resize")) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        const mathPreview = e.target.closest ? e.target.closest(".wn-mathblk-preview") : null;
        if (mathPreview) {
          e.preventDefault();
          e.stopPropagation();
          const parentTok = mathPreview.closest(".wn-lp-token.is-src");
          const tokBody = parentTok?.querySelector(".wn-tok-body");
          if (tokBody) {
            nb.focus();
            placeCaretInside(tokBody, true);
          }
          return;
        }
        const tsLinkTop = e.target.closest ? e.target.closest("a.wn-link.wn-ts-link") : null;
        if (tsLinkTop) {
          if (e.button === 0 && handleTimestampLinkClick(tsLinkTop)) {
            e.preventDefault();
            e.stopPropagation();
            return;
          }
          if (tsLinkTop.classList.contains("wn-img-ts")) {
            e.stopPropagation();
            return;
          }
        }
        const imgBtn = e.target.closest ? e.target.closest(".wn-img-btn") : null;
        if (imgBtn) {
          e.preventDefault();
          e.stopPropagation();
          const imgItem = imgBtn.closest(".wn-img-item") || imgBtn.closest(".wn-img-block");
          const imgBlock2 = imgBtn.closest(".wn-img-block");
          if (!imgItem) return;
          if (imgBtn.classList.contains("copy")) {
            copyImageBlockToClipboard(imgItem);
          } else if (imgBtn.classList.contains("del")) {
            pushHistory(true);
            const nextFocus = imgBlock2 ? imgBlock2.nextElementSibling || imgBlock2.previousElementSibling : null;
            if (imgItem.classList.contains("wn-img-item") && imgBlock2) {
              imgItem.remove();
              syncImageBlockLayout(imgBlock2);
            } else {
              imgItem.remove();
            }
            if (!nb.firstElementChild) nb.appendChild(createLineElement(""));
            if ((!imgBlock2 || !imgBlock2.isConnected) && nextFocus) {
              recordCaretLine(nextFocus);
              if (nextFocus.getAttribute("data-block") !== "image") placeCaretInside(nextFocus, false);
            }
            persist(true);
          } else if (imgBtn.classList.contains("reset")) {
            imgItem.removeAttribute("data-width");
            imgItem.style.flex = "";
            const frame = imgItem.querySelector(".wn-img-frame");
            if (frame) frame.style.width = "";
            persist(true);
          }
          return;
        }
        const addColBar = e.target.closest ? e.target.closest(".wn-tbl-add-col-bar") : null;
        if (addColBar) {
          e.preventDefault();
          e.stopPropagation();
          hideTableTooltip();
          const tblBlock2 = addColBar.closest(".wn-table-block");
          if (tblBlock2) {
            pushHistory(true);
            addTableCol(tblBlock2);
            persist(true);
          }
          return;
        }
        const addRowBar = e.target.closest ? e.target.closest(".wn-tbl-add-row-bar") : null;
        if (addRowBar) {
          e.preventDefault();
          e.stopPropagation();
          hideTableTooltip();
          const tblBlock2 = addRowBar.closest(".wn-table-block");
          if (tblBlock2) {
            pushHistory(true);
            addTableRow(tblBlock2, 0);
            persist(true);
          }
          return;
        }
        if (e.target.closest && e.target.closest(".wn-tbl-block-handle, .wn-tbl-col-handle, .wn-tbl-row-handle")) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        const tblCellClick = e.target.closest ? e.target.closest(".wn-tbl th, .wn-tbl td") : null;
        if (tblCellClick) {
          clearAtomicSelections();
          const tblBlock2 = tblCellClick.closest(".wn-table-block");
          if (tblBlock2) recordCaretLine(tblBlock2);
          return;
        }
        const tblBlock = e.target.closest ? e.target.closest(".wn-table-block") : null;
        if (tblBlock) {
          e.preventDefault();
          e.stopPropagation();
          selectWholeTableBlock(tblBlock);
          return;
        }
        const imgBlock = e.target.closest ? e.target.closest(".wn-img-block") : null;
        if (imgBlock) {
          e.preventDefault();
          e.stopPropagation();
          const clickedFrame = e.target.closest ? e.target.closest(".wn-img-frame") : null;
          if (!clickedFrame) {
            focusEditableLineAfter(imgBlock);
            return;
          }
          const clickedItem = clickedFrame.closest(".wn-img-item") || imgBlock;
          clearAtomicSelections();
          clickedItem.classList.add("is-selected");
          recordCaretLine(imgBlock, { atEnd: true });
          nb.focus();
          return;
        }
        clearAtomicSelections();
        const tsLink = e.target.closest ? e.target.closest("a.wn-link.wn-ts-link") : null;
        if (tsLink && e.button === 0 && handleTimestampLinkClick(tsLink)) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        const link = e.target.closest ? e.target.closest("a.wn-link") : null;
        if (link && (e.ctrlKey || e.metaKey)) return;
        const clickedLine = e.target?.closest ? e.target.closest(".wn-line") : null;
        if (clickedLine && !isAtomicBlock(clickedLine)) {
          recordCaretLine(clickedLine);
        }
        isPointerDragging = true;
        const tok = e.target.closest ? e.target.closest(".wn-lp-token") : null;
        if (tok && !tok.classList.contains("is-src")) {
          e.preventDefault();
          nb.focus();
          const expanded = expandTokenEl(tok);
          const body = expanded.querySelector(".wn-tok-body") || expanded;
          placeCaretInside(body, true);
          syncLastCaretFromSelection();
          isPointerDragging = false;
        }
      });
      const resetPointerDrag = () => {
        if (isPointerDragging) {
          isPointerDragging = false;
          setTimeout(() => {
            updateActiveLineAndTokens();
            syncLastCaretFromSelection();
          }, 0);
        }
      };
      document.addEventListener("mouseup", resetPointerDrag, { signal: editorSignal });
      document.addEventListener("pointercancel", resetPointerDrag, { signal: editorSignal });
      window.addEventListener("blur", () => {
        isPointerDragging = false;
        isComposing = false;
        awaitCompositionTrailingInput = false;
      }, { signal: editorSignal });
      nb.addEventListener("keyup", (e) => {
        if (e.key !== "Escape") e.stopPropagation();
        if (!isComposing) syncLastCaretFromSelection();
      });
      nb.addEventListener("keypress", (e) => {
        e.stopPropagation();
      });
      document.addEventListener("selectionchange", () => {
        if (st.shadow?.activeElement === nb || nb.contains(getShadowSelection2()?.anchorNode)) {
          updateActiveLineAndTokens();
        }
      }, { signal: editorSignal });
      nb.addEventListener("click", (e) => {
        const tsLink = e.target.closest ? e.target.closest("a.wn-link.wn-ts-link") : null;
        if (tsLink && isSameVideoPageUrl(tsLink.getAttribute("href") || "")) {
          e.preventDefault();
          e.stopPropagation();
        }
      });
      nb.addEventListener("focusin", (e) => {
        const cell = e.target?.closest ? e.target.closest(".wn-tbl th, .wn-tbl td") : null;
        if (!cell) return;
        nb.querySelectorAll(".wn-img-block.is-selected, .wn-table-block.is-selected").forEach((b) => b.classList.remove("is-selected"));
        const tblBlock = cell.closest(".wn-table-block");
        if (tblBlock) recordCaretLine(tblBlock);
        cell.classList.add("is-editing");
        const md = cell.dataset.md || "";
        const hasRenderedMarkup = cell.querySelector(".wn-lp-token, strong, b, em, i, code, s, del, mark, .wn-math-inline, .wn-link");
        if (hasRenderedMarkup) {
          cell.innerHTML = "";
          const segs = md.split(/<br\s*\/?>/i);
          segs.forEach((seg, idx) => {
            if (idx > 0) cell.appendChild(document.createElement("br"));
            if (seg) cell.appendChild(document.createTextNode(seg));
          });
          placeCaretInside(cell, true);
        }
      });
      nb.addEventListener("focusout", (e) => {
        const cell = e.target?.closest ? e.target.closest(".wn-tbl th, .wn-tbl td") : null;
        if (!cell) return;
        cell.classList.remove("is-editing");
        const clone = cell.cloneNode(true);
        clone.querySelectorAll("br").forEach((br) => br.replaceWith("\n"));
        const md = escapeTableCellMd(clone.textContent);
        renderTableCellContent(cell, md);
        persist();
      });
      nb.addEventListener("compositionstart", () => {
        if (allSel.isActive()) allSel.clearAllContent(clearAllNoteCtx);
        isComposing = true;
        awaitCompositionTrailingInput = false;
      });
      nb.addEventListener("compositionend", (e) => {
        isComposing = false;
        awaitCompositionTrailingInput = true;
        const cell = e.target?.closest ? e.target.closest(".wn-tbl th, .wn-tbl td") : null;
        if (cell) {
          cell.dataset.md = readTableCellMd(cell);
          persist();
          return;
        }
        handleBlockAndInlineTriggers(null);
        persist();
      });
      nb.addEventListener("input", (e) => {
        allSel.clear();
        if (isComposing) return;
        const isTrailingCompositionInput = e?.inputType === "insertCompositionText" || e?.inputType === "insertFromComposition";
        if (awaitCompositionTrailingInput && isTrailingCompositionInput) {
          awaitCompositionTrailingInput = false;
          persist();
          if (findApi) findApi.refresh();
          return;
        }
        awaitCompositionTrailingInput = false;
        cleanupZombieTokens(nb);
        const cell = e.target?.closest ? e.target.closest(".wn-tbl th, .wn-tbl td") : null;
        if (cell) {
          cell.dataset.md = readTableCellMd(cell);
          const data2 = e?.data || "";
          const isWordBoundary2 = /[\s.,!?;:，。！？；：、]/.test(data2);
          persist(isWordBoundary2);
          return;
        }
        handleBlockAndInlineTriggers(e);
        if (findApi) findApi.refresh();
        const data = e?.data || "";
        const isWordBoundary = /[\s.,!?;:，。！？；：、]/.test(data);
        persist(isWordBoundary);
      });
      nb.addEventListener("change", (e) => {
        if (e.target && e.target.classList.contains("wn-todo-cb")) {
          const cb = e.target;
          const line = cb.closest(".wn-line");
          if (cb.checked) {
            cb.setAttribute("checked", "checked");
            if (line) line.setAttribute("data-checked", "true");
          } else {
            cb.removeAttribute("checked");
            if (line) line.setAttribute("data-checked", "false");
          }
          persist(true);
        }
      });
      nb.addEventListener("keydown", (e) => {
        const hostPrevented = e.defaultPrevented;
        if (e.key !== "Escape") e.stopPropagation();
        isPointerDragging = false;
        if (isImeEvent(e)) return;
        cleanupZombieTokens(nb);
        const mod = e.ctrlKey || e.metaKey;
        const kLow = normalizeShortcutKey(e);
        if (allSel.isActive()) {
          if (mod && !e.altKey && !e.shiftKey && kLow === "a") {
            e.preventDefault();
            e.stopPropagation();
            selectAllEditorContents();
            return;
          }
          if (mod && !e.altKey && !e.shiftKey && (kLow === "c" || kLow === "x")) {
            const curSel = getShadowSelection2();
            const hasNativeRange = !hostPrevented && !!(curSel && curSel.rangeCount > 0 && !curSel.isCollapsed && nb.contains(curSel.getRangeAt(0).commonAncestorContainer));
            if (hasNativeRange) return;
            e.preventDefault();
            e.stopPropagation();
            if (kLow === "c") {
              st.lastShadowCopySeq += 1;
              noteEl._wnCopySelection();
            } else {
              st.lastShadowCutSeq += 1;
              noteEl._wnCutSelection();
            }
            return;
          }
          if (!mod && !e.altKey && !e.isComposing && (e.key === "Backspace" || e.key === "Delete" || e.key === "Enter")) {
            e.preventDefault();
            allSel.clearAllContent(clearAllNoteCtx);
            return;
          }
          if (!mod && !e.altKey && !e.isComposing && e.key.length === 1) allSel.clearAllContent(clearAllNoteCtx);
          else if (e.key === "Escape" || e.key === "Tab" || e.key.startsWith("Arrow") || e.key === "Home" || e.key === "End" || e.key === "PageUp" || e.key === "PageDown") allSel.clear();
        }
        if (consumePendingCloseChar(e, mod)) return;
        if (mod && !e.altKey && kLow === "z") {
          e.preventDefault();
          e.stopPropagation();
          if (e.shiftKey) redoNote();
          else undoNote();
          return;
        }
        if (mod && !e.altKey && kLow === "y") {
          e.preventDefault();
          e.stopPropagation();
          redoNote();
          return;
        }
        if (handleAtomicBlockKeydown(e, {
          nb,
          st,
          mod,
          kLow,
          isImeEvent,
          getShadowSelection: getShadowSelection2,
          selectAllEditorContents,
          pushHistory,
          persist,
          ensureTrailingEditableLine,
          clearAtomicSelections,
          recordCaretLine,
          focusTableCell,
          addTableRow,
          selectWholeTableBlock,
          cutWholeTableBlock,
          moveAtomicBlockVertically,
          focusEditableLineAfter,
          focusEditableLineBefore,
          copyImageBlockToClipboard,
          copyTableBlockToClipboard,
          showToast: showToast2
        })) return;
        if (hostPrevented && mod && !e.altKey && !e.shiftKey && (kLow === "c" || kLow === "x") && !(e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA"))) {
          if (kLow === "x") {
            st.lastShadowCutSeq += 1;
            noteEl._wnCutSelection();
          } else {
            st.lastShadowCopySeq += 1;
            noteEl._wnCopySelection();
          }
          return;
        }
        let sel = getShadowSelection2();
        let range = sel && sel.rangeCount > 0 ? sel.getRangeAt(0) : null;
        if (!range && (e.key === "Backspace" || e.key === "Delete") && !e.isComposing && nb.children.length > 0) {
          const lastIdx = getLastCaretLineIdx();
          const recIdx = Math.max(0, Math.min(lastIdx >= 0 ? lastIdx : nb.children.length - 1, nb.children.length - 1));
          const recLine = nb.children[recIdx];
          if (recLine && !isAtomicBlock(recLine)) {
            const recTarget = recLine.getAttribute("data-block") === "todo" ? recLine.querySelector(".wn-todo-text") || recLine : recLine;
            placeCaretInside(recTarget, e.key === "Backspace");
            sel = getShadowSelection2();
            range = sel && sel.rangeCount > 0 ? sel.getRangeAt(0) : null;
          }
        }
        const tokenRes = handleShortcutsAndTokenKeydown(e, { mod, kLow, sel, range });
        if (tokenRes.handled) return;
        sel = tokenRes.sel;
        range = tokenRes.range;
        const activeTok = tokenRes.activeTok;
        const line = getLineOfNode(nb, range.startContainer);
        if (!line || e.isComposing) return;
        const blk = line.getAttribute("data-block") || "p";
        if (handleLineNavigationKeydown(e, {
          nb,
          sel,
          range,
          line,
          blk,
          clearAtomicSelections,
          syncLastCaretFromSelection,
          persist
        })) return;
        if (handleCollapsedDeleteKeydown(e, { sel, range, line, blk, activeTok })) return;
        if (handleEnterKeydown(e, {
          nb,
          range,
          line,
          blk,
          activeTok,
          pushHistory,
          persist,
          ensureTrailingEditableLine,
          wireCodeBlockCallbacks,
          focusTableCell,
          recordCaretLine
        })) return;
        if (hostPrevented && !e.isComposing && (e.key === "Backspace" || e.key === "Delete")) {
          e.preventDefault();
          runNativeOrManualDelete(e.key === "Backspace", range);
        }
      });
      nb.addEventListener("paste", (e) => {
        e.stopPropagation();
        const target = e.target;
        if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) {
          if (e.defaultPrevented && !target.readOnly && !target.disabled) {
            const plain = e.clipboardData?.getData("text/plain") || "";
            if (plain) insertPlainTextIntoControl(target, plain);
          }
          return;
        }
        const dt = e.clipboardData;
        if (!dt) return;
        const items = Array.from(dt.items || []);
        const imgItem = items.find((it) => it.type && it.type.startsWith("image/"));
        const imageFile = imgItem ? imgItem.getAsFile() : null;
        const rawHtml = dt.getData("text/html") || "";
        const rawText = dt.getData("text/plain") || "";
        const activeCell = e.target?.closest ? e.target.closest(".wn-tbl th, .wn-tbl td") : null;
        const handled = applyPastePayloadToEditor(
          { plain: rawText, html: rawHtml, imageFile },
          { plainOnly: false, targetCell: activeCell }
        );
        if (handled) e.preventDefault();
      });
      noteEl._wnPasteFromClipboard = async ({ plainOnly = false, targetRange = null, targetCell = null, targetLine = null } = {}) => {
        const payload = await readRawClipboardPayload();
        if (!payload.plain && !payload.html && !payload.imageFile) {
          showToast2(t2("editor.clipboardEmpty"));
          return false;
        }
        return applyPastePayloadToEditor(payload, { plainOnly, targetRange, targetCell, targetLine });
      };
      nb.addEventListener("blur", () => {
        isComposing = false;
        isPointerDragging = false;
        syncLastCaretFromSelection();
        setTimeout(() => {
          const menu = st.shadow?.querySelector("#wn-ctx-menu");
          if (menu && !menu.classList.contains("hidden")) return;
          if (st.shadow?.activeElement === nb || nb.contains(st.shadow?.activeElement)) return;
          allSel.clear();
          deactivateInactiveLines(nb);
          nb.querySelectorAll(".wn-lp-token.is-src").forEach(collapseTokenEl);
          if (serializeEditorToMarkdown(nb) !== (note.content || "")) {
            persist();
          }
        }, 60);
      });
      nb.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        e.stopPropagation();
        st.activeNoteId = note.id;
        const sel = getShadowSelection2();
        const savedRange = sel && sel.rangeCount > 0 ? sel.getRangeAt(0).cloneRange() : null;
        const clickedTblBlock = e.target?.closest ? e.target.closest(".wn-table-block") : null;
        const cellEl = (e.target?.closest ? e.target.closest(".wn-tbl th, .wn-tbl td") : null) || (clickedTblBlock ? clickedTblBlock.querySelector("th, td") : null);
        const codeInput = e.target?.closest ? e.target.closest(".wn-code-input, .wn-code-lang") : null;
        const lineEl = e.target?.closest ? e.target.closest(".wn-line") : savedRange ? getLineOfNode(nb, savedRange.startContainer) : null;
        openRichContextMenu(e.clientX, e.clientY, {
          nb,
          savedRange,
          persist,
          pushHistory,
          noteEl,
          note,
          cellEl,
          codeInput,
          lineEl,
          focusTableCell,
          ensureTrailingEditableLine,
          recordCaretLine,
          copyTableBlockToClipboard,
          selectWholeTableBlock,
          cutWholeTableBlock,
          moveAtomicBlockVertically,
          wireCodeBlockCallbacks
        });
      });
      noteEl._wnAppendMarkdown = createAppendMarkdownHandler({
        nb,
        pushHistory,
        persist,
        ensureTrailingEditableLine,
        recordCaretLine,
        buildRangeAtCaretPos,
        getLastCaretLineIdx,
        getLastCaretPos,
        setLastCaret
      });
      noteEl._wnDestroy = () => {
        editorAbort.abort();
        caretHistory.dispose();
        if (wrapRo) {
          try {
            wrapRo.disconnect();
          } catch (_) {
          }
          wrapRo = null;
        }
        nb.querySelectorAll(".wn-table-block").forEach((tbl) => {
          try {
            tbl._wnTblRO?.disconnect?.();
          } catch (_) {
          }
          tbl._wnTblRO = null;
        });
      };
      noteEl._wnReloadContent = (md) => {
        if (serializeEditorToMarkdown(nb) !== (md || "")) populateFromMarkdown(md || "");
      };
      populateFromMarkdown(note.content || "");
    }
    return { mountStandardMarkdownEditor };
  }

  // src/content/index.js
  (() => {
    "use strict";
    globalThis.__WN_T = t2;
    hooks.showToast = (...a) => showToast2(...a);
    hooks.getShadowSelection = () => getShadowSelection2();
    hooks.extractFormulaTexFromElement = (...a) => extractFormulaTexFromElement2(...a);
    hooks.domNodeToMarkdown = (...a) => domNodeToMarkdown(...a);
    hooks.parseHtmlTablesToMarkdown = parseHtmlTablesToMarkdown;
    Object.defineProperty(state, "shadow", {
      get() {
        return shadow;
      },
      set(v) {
        shadow = v;
      },
      configurable: true
    });
    if (window.hasWebNoteInjected) return;
    window.hasWebNoteInjected = true;
    const isRestrictedPdfDoc = isRestrictedPdfDocumentMeta({
      contentType: document.contentType,
      bodyChildCount: document.body?.children?.length || 0,
      firstChildTag: document.body?.firstElementChild?.tagName || "",
      firstChildType: document.body?.firstElementChild?.getAttribute?.("type") || ""
    });
    if (isRestrictedPdfDoc) {
      chrome.runtime?.onMessage?.addListener?.((_msg, _sender, reply) => {
        reply({ ok: false, restricted: true });
      });
      return;
    }
    let notes = [];
    let globalNotes = [];
    let highlights = [];
    let rules = { hiddenUrls: [] };
    let shadow = null;
    let activeNoteId = null;
    let currentHoveredImg = null;
    let lastImageTarget = null;
    let currentHoveredFormula = null;
    let lastFormulaTarget = null;
    let selectedFormulaEl = null;
    let formulaDragCandidate = null;
    let isPointerInPage = false;
    let boundCommands = {};
    let lastClipTriggerAt = 0;
    let lockedVideoState = null;
    let videoSourcePrefs = {};
    let lastMousePos = null;
    let sidebarSort = "date-desc";
    let sidebarGroup = "none";
    let drawings = [];
    let activeTool = "cursor";
    let activeColor = "#ef4444";
    let selectedDrawingId = null;
    let toolbarState = { x: null, y: 20, min: true, vert: false, hidden: false };
    let onboardingPending = false;
    let onboardingDone = true;
    function insertPlainTextIntoControl(ctrl, rawText) {
      if (!ctrl || ctrl.readOnly || ctrl.disabled || typeof rawText !== "string" || !rawText) return false;
      const isSingleLine = ctrl.tagName === "INPUT";
      const txt = isSingleLine ? rawText.replace(/[\r\n]+/g, " ") : rawText.replace(/\r\n/g, "\n");
      if (!txt) return false;
      const val = ctrl.value || "";
      const start = typeof ctrl.selectionStart === "number" ? ctrl.selectionStart : val.length;
      const end = typeof ctrl.selectionEnd === "number" ? ctrl.selectionEnd : start;
      ctrl.value = val.slice(0, start) + txt + val.slice(end);
      const caret = start + txt.length;
      try {
        ctrl.selectionStart = caret;
        ctrl.selectionEnd = caret;
      } catch (_) {
      }
      ctrl.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertFromPaste", data: txt }));
      return true;
    }
    function bindShadowClipboardShield(sh) {
      if (!sh || sh._wnClipShieldBound) return;
      sh._wnClipShieldBound = true;
      sh.addEventListener("paste", () => {
        state.lastShadowPasteSeq += 1;
      }, true);
      sh.addEventListener("paste", (e) => {
        e.stopPropagation();
        const t3 = e.target;
        if (e.defaultPrevented && t3 && (t3.tagName === "INPUT" || t3.tagName === "TEXTAREA") && !t3.readOnly && !t3.disabled) {
          const plain = e.clipboardData?.getData("text/plain") || "";
          if (plain) insertPlainTextIntoControl(t3, plain);
        }
      });
      sh.addEventListener("copy", (e) => {
        if (!e.defaultPrevented && (e.target?.tagName === "INPUT" || e.target?.tagName === "TEXTAREA")) state.lastShadowCopySeq += 1;
        e.stopPropagation();
      });
      sh.addEventListener("cut", (e) => {
        if (!e.defaultPrevented && (e.target?.tagName === "INPUT" || e.target?.tagName === "TEXTAREA")) state.lastShadowCutSeq += 1;
        e.stopPropagation();
      });
    }
    let onboardingTourActive = false;
    let onboardingTourState = null;
    let initDone = false;
    let initPromise = null;
    let hostObserver = null;
    let urlExclusionOverridden = false;
    let isToolbarDragging = false;
    let lastNormUrl = "";
    const WN_INSTANCE_ID2 = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const lifecycleAbort = new AbortController();
    const lifecycleSignal = lifecycleAbort.signal;
    let contextInvalidated = false;
    const isExtensionContextValid = () => !contextInvalidated && !!chrome?.runtime?.id;
    let hostCssReady = false;
    let cachedContentCssText = null;
    let scrollSyncRaf = null;
    const scrollContainerCache = /* @__PURE__ */ new Map();
    let isEraserDragging = false;
    const annotationHistory = createAnnotationUndoController({
      getCurrentUrl: () => normUrl(location.href),
      getDrawings: () => drawings,
      setDrawings: (v) => {
        drawings = v;
      },
      getHighlights: () => highlights,
      setHighlights: (v) => {
        highlights = v;
      },
      normUrl,
      clearSelection: () => {
        selectedDrawingId = null;
      },
      saveDrawings: () => saveDrawings(),
      renderDrawings: (f) => renderDrawings(f),
      saveHighlights: () => saveHighlights(),
      queryAllHighlightEls,
      paintMissingPageHighlights: () => paintMissingPageHighlights(),
      syncHighlightKeepAliveObserver: () => syncHighlightKeepAliveObserver(),
      getActiveTool: () => activeTool,
      getSelectedDrawingId: () => selectedDrawingId
    });
    const getPageAnnotations = () => annotationHistory.getPageAnnotations();
    const saveDrawingSnapshot = (pre) => annotationHistory.saveSnapshot(pre);
    const performUndo = () => annotationHistory.performUndo();
    const performRedo = () => annotationHistory.performRedo();
    annotationHistory.bindHostOwnershipRelease(lifecycleSignal);
    document.addEventListener("pointermove", (e) => {
      lastMousePos = { x: e.clientX, y: e.clientY };
      const host = document.querySelector("#webnote-shadow-host");
      isPointerInPage = !(host && (e.target === host || host.contains(e.target)));
    }, { passive: true, capture: true, signal: lifecycleSignal });
    let activeHlColor = "#fef08a";
    function isUrlExcluded() {
      const list = rules?.hiddenUrls || [];
      const href = location.href.toLowerCase();
      return list.some((r) => {
        const kw = (r || "").trim().toLowerCase();
        return kw && href.includes(kw);
      });
    }
    async function refreshBoundCommands() {
      try {
        chrome.runtime.sendMessage({ action: "GET_BOUND_COMMANDS" }, (res) => {
          if (!chrome.runtime.lastError && res?.commands) {
            boundCommands = res.commands;
          }
        });
      } catch (_) {
      }
    }
    function getSidebarSortLabel(sortKey) {
      if (sortKey === "date-asc") return t2("sidebar.sortDateAsc");
      if (sortKey === "alpha") return t2("sidebar.sortAlpha");
      return t2("sidebar.sortDateDesc");
    }
    function hasVideoSource() {
      if (lockedVideoState?.el?.isConnected || document.querySelector("video")) return true;
      const nodes = document.querySelectorAll("*");
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        if (node.id !== "webnote-shadow-host" && node.shadowRoot?.querySelector?.("video")) return true;
      }
      return false;
    }
    function applyContentI18n() {
      if (!shadow) return;
      const setAttr = (root, sel, attr, key) => {
        const node = root?.querySelector(sel);
        if (node) node.setAttribute(attr, t2(key));
      };
      const setText = (root, sel, key) => {
        const node = root?.querySelector(sel);
        if (node) node.textContent = t2(key);
      };
      const bar = shadow.querySelector("#webnote-drawbar");
      if (bar) {
        const barTitles = [
          [".db-min-icon", "drawbar.openTitle"],
          ['[data-tool="cursor"]', "drawbar.cursor"],
          ['[data-tool="highlight"]', "drawbar.highlight"],
          ['[data-tool="draw"]', "drawbar.draw"],
          ["#db-shape-menu", "drawbar.shapeMenu"],
          ['[data-tool="rect"]', "drawbar.rect"],
          ['[data-tool="ellipse"]', "drawbar.ellipse"],
          ['[data-tool="line"]', "drawbar.line"],
          ['[data-tool="arrow"]', "drawbar.arrow"],
          ['[data-tool="censor-glass"]', "drawbar.censorGlass"],
          ['[data-tool="censor-solid"]', "drawbar.censorSolid"],
          ["#db-color-menu", "drawbar.colorMenu"],
          [".db-btn-new", "drawbar.newNote"],
          [".db-btn-list", "drawbar.list"],
          [".db-btn-screenshot", "drawbar.screenshot"],
          ["#db-more-menu", "drawbar.more"],
          [".db-btn-undo", "drawbar.undo"],
          [".db-btn-redo", "drawbar.redo"],
          ['[data-tool="eraser"]', "drawbar.eraser"],
          [".db-btn-clear", "drawbar.clear"],
          [".db-toggle-dir", "drawbar.toggleDir"],
          [".db-btn-close", "drawbar.hide"],
          [".db-btn-min", "drawbar.min"],
          ['[data-tool="sticker-star"]', "drawbar.stickerStar"],
          ['[data-tool="sticker-thumb"]', "drawbar.stickerThumb"],
          ['[data-tool="sticker-heart"]', "drawbar.stickerHeart"],
          ['[data-tool="sticker-check"]', "drawbar.stickerCheck"],
          ['[data-tool="sticker-cross"]', "drawbar.stickerCross"],
          ['[data-tool="sticker-warn"]', "drawbar.stickerWarn"],
          ['[data-tool="sticker-idea"]', "drawbar.stickerIdea"],
          ['[data-tool="sticker-rocket"]', "drawbar.stickerRocket"]
        ];
        for (const [sel, key] of barTitles) setAttr(bar, sel, "title", key);
      }
      const qc = shadow.querySelector("#webnote-quick-capsule");
      if (qc) {
        setAttr(qc, "#wn-qc-add", "title", "capsule.addTitle");
        setAttr(qc, "#wn-qc-add", "aria-label", "capsule.addAria");
        if (qc._syncEye) qc._syncEye();
        setAttr(qc, "#wn-qc-set", "title", "capsule.settingsTitle");
        setAttr(qc, "#wn-qc-set", "aria-label", "capsule.settingsAria");
      }
      const sb = shadow.querySelector("#webnote-sidebar");
      if (sb) {
        setAttr(sb, ".sb-search", "placeholder", "sidebar.searchPlaceholder");
        setAttr(sb, ".sb-refresh", "title", "sidebar.refresh");
        setAttr(sb, ".sb-close", "title", "sidebar.close");
        setText(sb, '.sb-tab[data-group="none"]', "sidebar.tabAll");
        setText(sb, '.sb-tab[data-group="tags"]', "sidebar.tabTags");
        setText(sb, '.sb-tab[data-group="month"]', "sidebar.tabMonth");
        const sortBtn = sb.querySelector(".sb-sort-toggle");
        if (sortBtn) {
          sortBtn.title = t2("sidebar.sortTitle");
          sortBtn.textContent = getSidebarSortLabel(sidebarSort);
        }
        updateSidebarList(sb.querySelector(".sb-search")?.value || "");
      }
      const fBox = shadow.querySelector("#wn-formula-sel-box");
      if (fBox) {
        setText(fBox, '[data-act="clip"]', "formula.clipBtn");
        setText(fBox, '[data-act="copy"]', "formula.copyBtn");
      }
      const pool = [...notes, ...globalNotes];
      shadow.querySelectorAll(".webnote-sticky").forEach((noteEl) => {
        const nid = noteEl.id.replace(/^note-/, "");
        const note = pool.find((n) => n.id === nid);
        const pb = noteEl.querySelector(".p-btn");
        if (pb && note) pb.title = note.pinned ? t2("note.unpin") : t2("note.pin");
        setAttr(noteEl, ".t-inp", "placeholder", "note.titlePlaceholder");
        setAttr(noteEl, ".t-inp", "title", "note.titleHint");
        setAttr(noteEl, ".tg-btn", "title", "note.tags");
        setAttr(noteEl, ".c-btn", "title", "note.palette");
        setText(noteEl, ".op-label", "note.opacity");
        noteEl.querySelectorAll(".ns").forEach((sw, idx) => {
          const c = NOTE_COLORS[idx];
          if (c) sw.title = c.labelKey ? t2(c.labelKey) : c.label;
        });
        setAttr(noteEl, ".cp-btn", "title", "note.compact");
        setAttr(noteEl, ".ex-btn", "title", "note.focus");
        setAttr(noteEl, ".dl-btn", "title", "note.delete");
        setAttr(noteEl, ".focus-drag-strip", "title", "note.dragStrip");
        setAttr(noteEl, ".focus-exit-btn", "title", "note.focusExit");
        setAttr(noteEl, ".wn-find-inp", "placeholder", "note.findPlaceholder");
        setAttr(noteEl, ".wn-find-inp", "aria-label", "note.findAria");
        setAttr(noteEl, ".wn-find-prev", "title", "note.findPrev");
        setAttr(noteEl, ".wn-find-next", "title", "note.findNext");
        setAttr(noteEl, ".wn-find-toggle-rep", "title", "note.findToggleReplace");
        setAttr(noteEl, ".wn-find-close", "title", "note.findClose");
        setAttr(noteEl, ".wn-rep-inp", "placeholder", "note.replacePlaceholder");
        setAttr(noteEl, ".wn-rep-inp", "aria-label", "note.replaceAria");
        setAttr(noteEl, ".wn-rep-one", "title", "note.replaceOneTitle");
        setText(noteEl, ".wn-rep-one", "note.replaceOne");
        setAttr(noteEl, ".wn-rep-all", "title", "note.replaceAllTitle");
        setText(noteEl, ".wn-rep-all", "note.replaceAll");
        setAttr(noteEl, ".tag-inp", "placeholder", "note.tagsPlaceholder");
        const fi = noteEl.querySelector(".note-float-icon");
        if (fi && note) fi.setAttribute("data-title", note.title || t2("note.untitled"));
      });
      if (onboardingTourActive) renderOnboardingStep();
    }
    async function init() {
      try {
        const data = await chrome.storage.local.get(["notes", "global_notes", "highlights", "rules", "sidebarSort", "sidebarGroup", "drawings", "toolbarState", "onboardingPending", "onboardingDone", "videoSourcePrefs", "uiLanguage"]);
        setLocaleFromPref(data.uiLanguage, chrome.i18n?.getUILanguage?.() || navigator?.language || "");
        refreshBoundCommands();
        videoSourcePrefs = data.videoSourcePrefs && typeof data.videoSourcePrefs === "object" ? data.videoSourcePrefs : {};
        onboardingPending = !!data.onboardingPending;
        onboardingDone = data.onboardingDone !== void 0 ? !!data.onboardingDone : !data.onboardingPending;
        notes = (data.notes || []).map((n) => migrateNote({ ...n, scope: n.scope || "page" }));
        globalNotes = (data.global_notes || []).map((n) => migrateNote({ ...n, scope: "global" }));
        highlights = data.highlights || [];
        rules = data.rules || { hiddenUrls: [] };
        sidebarSort = data.sidebarSort || "date-desc";
        sidebarGroup = data.sidebarGroup || "none";
        drawings = data.drawings || [];
        toolbarState = {
          x: null,
          y: 20,
          min: true,
          vert: false,
          hidden: false,
          ...data.toolbarState && typeof data.toolbarState === "object" ? data.toolbarState : {}
        };
        lastNormUrl = normUrl(location.href);
        injectUI();
        renderPageNotes();
        applyPageNotesVisibility();
        restoreHighlights();
        renderDrawings();
        updateBadge();
        window.addEventListener("scroll", scheduleScrollSync, { passive: true, signal: lifecycleSignal });
        document.addEventListener("scroll", scheduleScrollSync, { capture: true, passive: true, signal: lifecycleSignal });
        window.addEventListener("resize", handleWindowResize, { passive: true, signal: lifecycleSignal });
        initNavigationWatchers();
        updatePinnedPositions();
        initDone = true;
        applyPendingUrlTimestampSeek();
        console.log(`[WebNote] v${chrome.runtime.getManifest().version} ready`);
      } catch (e) {
        window.hasWebNoteInjected = false;
        console.error("[WebNote] init failed", e);
      }
    }
    function handleWindowResize() {
      if (!shadow) return;
      const bar = shadow.querySelector("#webnote-drawbar");
      if (bar && !isToolbarDragging) applyToolbarStateToDOM(bar, { instant: true });
      const cur = normUrl(location.href);
      notes.filter((n) => normUrl(n.url) === cur && !n.pinned).forEach((n) => {
        const el = shadow.querySelector(`#note-${n.id}`);
        if (el) positionNote(el, n);
      });
      globalNotes.forEach((n) => {
        const el = shadow.querySelector(`#note-${n.id}`);
        if (el) positionNote(el, n);
      });
    }
    function makeClipId(scrollKey) {
      let h = 0;
      for (let i = 0; i < scrollKey.length; i++) {
        h = (h << 5) - h + scrollKey.charCodeAt(i) | 0;
      }
      return `wn-clip-${Math.abs(h).toString(36)}`;
    }
    function syncDrawingScrollTransforms() {
      const svg = shadow?.querySelector("#webnote-drawing-board");
      if (!svg) return;
      const { x: winX, y: winY } = getWindowScrollOffset();
      svg.style.transform = "";
      const groups = svg.querySelectorAll("g.wn-draw-group");
      groups.forEach((g) => {
        const key = g.getAttribute("data-scroll-key") || "__window__";
        if (key === "__window__") {
          g.style.display = "";
          g.setAttribute("transform", `translate(${-winX}, ${-winY})`);
          return;
        }
        const container = resolveScrollContainer(key, scrollContainerCache);
        if (!container) {
          g.style.display = "none";
          return;
        }
        g.style.display = "";
        const r = container.getBoundingClientRect();
        g.setAttribute("transform", `translate(${r.left - container.scrollLeft}, ${r.top - container.scrollTop})`);
        const clipRect = svg.querySelector(`#${makeClipId(key)} rect`);
        if (clipRect) {
          clipRect.setAttribute("x", String(r.left));
          clipRect.setAttribute("y", String(r.top));
          clipRect.setAttribute("width", String(Math.max(0, r.width)));
          clipRect.setAttribute("height", String(Math.max(0, r.height)));
        }
      });
    }
    function scheduleScrollSync() {
      if (scrollSyncRaf !== null) return;
      scrollSyncRaf = requestAnimationFrame(() => {
        scrollSyncRaf = null;
        updatePinnedPositions();
      });
    }
    function anchorNoteToScrollContainer(el, note) {
      const clientLeft = parseFloat(el.style.left) || 0;
      const clientTop = parseFloat(el.style.top) || 0;
      const rect = el.getBoundingClientRect();
      const container = findScrollContainerForRect({
        left: clientLeft,
        top: clientTop,
        width: rect.width || note.width || 320,
        height: rect.height || note.height || 250
      });
      const anchor = computePinnedAnchor(clientLeft, clientTop, container);
      note.pageX = anchor.pageX;
      note.pageY = anchor.pageY;
      note.x = clientLeft;
      note.y = clientTop;
      if (anchor.scrollSelector) {
        note.scrollSelector = anchor.scrollSelector;
        if (container) scrollContainerCache.set(anchor.scrollSelector, container);
      } else {
        delete note.scrollSelector;
      }
    }
    function applyPinnedContainerClip(el, note, pos, container) {
      if (!el) return;
      if (!note?.pinned || !note?.scrollSelector || !container || !container.isConnected || pos?.unresolved) {
        el.style.clipPath = "";
        el.style.pointerEvents = "all";
        return;
      }
      const w = el.offsetWidth || (note.displayMode === "icon" ? 40 : note.width || 320);
      const h = el.offsetHeight || (note.displayMode === "icon" ? 40 : note.height || 250);
      const clip = computePinnedContainerClip(
        { left: pos.left, top: pos.top, right: pos.left + w, bottom: pos.top + h, width: w, height: h },
        container.getBoundingClientRect()
      );
      el.style.clipPath = clip.clipPath;
      el.style.pointerEvents = clip.clippedOut ? "none" : "all";
    }
    function updatePinnedPositions() {
      if (!shadow) return;
      const cur = normUrl(location.href);
      notes.filter((n) => n.scope !== "global" && normUrl(n.url) === cur && n.pinned).forEach((note) => {
        const el = shadow.querySelector(`#note-${note.id}`);
        if (!el) return;
        const container = note.scrollSelector ? resolveScrollContainer(note.scrollSelector, scrollContainerCache) : null;
        const pos = computePinnedViewportPos(note, container);
        el.style.left = `${pos.left}px`;
        el.style.top = `${pos.top}px`;
        applyPinnedContainerClip(el, note, pos, container);
      });
      syncDrawingScrollTransforms();
    }
    function bindLongPressPlus(btn, onShortPress, onLongPress) {
      if (!btn || btn._wnLongPressBound) return;
      btn._wnLongPressBound = true;
      const ring = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      ring.setAttribute("class", "wn-lp-ring");
      ring.setAttribute("viewBox", "0 0 40 40");
      ring.innerHTML = '<circle class="wn-lp-track" cx="20" cy="20" r="18"/><circle class="wn-lp-prog" cx="20" cy="20" r="18"/>';
      btn.appendChild(ring);
      let timer = null;
      let holding = false;
      let suppressClick = false;
      const cancel = () => {
        clearTimeout(timer);
        timer = null;
        holding = false;
        btn.classList.remove("wn-charging");
      };
      btn.addEventListener("pointerdown", (e) => {
        if (e.button !== 0 || !e.isPrimary) return;
        suppressClick = false;
        holding = true;
        btn.classList.remove("wn-lp-pop");
        void btn.offsetWidth;
        btn.classList.add("wn-charging");
        timer = setTimeout(() => {
          if (!holding) return;
          holding = false;
          suppressClick = true;
          btn.classList.remove("wn-charging");
          btn.classList.add("wn-lp-pop");
          setTimeout(() => btn.classList.remove("wn-lp-pop"), 260);
          onLongPress();
        }, 450);
      });
      btn.addEventListener("pointerup", () => {
        if (holding) cancel();
      });
      btn.addEventListener("pointerleave", cancel);
      btn.addEventListener("pointercancel", cancel);
      btn.addEventListener("click", (e) => {
        if (suppressClick) {
          e.preventDefault();
          e.stopImmediatePropagation();
          suppressClick = false;
          return;
        }
        onShortPress(e);
      });
    }
    const HOST_CSS_BASE = "position:fixed;top:0;left:0;right:0;bottom:0;width:100vw;height:100vh;z-index:2147483647;pointer-events:none;overflow:visible;display:block;transform:none;filter:none;margin:0;padding:0;border:0;";
    const HOST_CSS_HIDDEN = HOST_CSS_BASE + "visibility:hidden;opacity:0;";
    const HOST_CSS_VISIBLE = HOST_CSS_BASE + "visibility:visible;opacity:1;";
    function revealHost(host) {
      if (hostCssReady) return;
      hostCssReady = true;
      const targetHost = host || document.querySelector("#webnote-shadow-host");
      if (targetHost) {
        targetHost.classList.remove("wn-css-pending");
        targetHost.style.cssText = HOST_CSS_VISIBLE;
      }
      if (shadow) {
        shadow.querySelectorAll(".wn-css-pending").forEach((el) => el.classList.remove("wn-css-pending"));
      }
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (!shadow) return;
          shadow.querySelectorAll(".wn-no-anim").forEach((el) => el.classList.remove("wn-no-anim"));
        });
      });
    }
    function loadContentCssIntoShadow(targetShadow, host) {
      if (!isExtensionContextValid()) {
        cleanupOnContextInvalidated();
        return;
      }
      const version = chrome.runtime.getManifest?.().version || "1.0.0";
      const cssUrl = `${chrome.runtime.getURL("content.css")}?v=${encodeURIComponent(version)}&b=${encodeURIComponent(WN_INSTANCE_ID2)}`;
      if (cachedContentCssText) {
        const st = document.createElement("style");
        st.setAttribute("data-wn-main-css", "1");
        st.textContent = cachedContentCssText;
        targetShadow.appendChild(st);
        revealHost(host);
        return;
      }
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = cssUrl;
      let settled = false;
      const onDone = () => {
        if (settled) return;
        settled = true;
        if (!isExtensionContextValid()) {
          cleanupOnContextInvalidated();
          return;
        }
        try {
          const sheet = link.sheet;
          if (sheet && sheet.cssRules) {
            cachedContentCssText = Array.from(sheet.cssRules).map((r) => r.cssText).join("\n");
          }
        } catch (_) {
        }
        revealHost(host);
      };
      link.onload = onDone;
      link.onerror = onDone;
      setTimeout(onDone, 3e3);
      targetShadow.appendChild(link);
    }
    function ensureHostObserver() {
      if (hostObserver || !document.documentElement) return;
      hostObserver = new MutationObserver(() => {
        if (!isExtensionContextValid()) {
          cleanupOnContextInvalidated();
          return;
        }
        const mountParent = document.documentElement || document.body;
        if (!mountParent) return;
        const host = document.querySelector("#webnote-shadow-host");
        if (host && !host.isConnected) {
          mountParent.appendChild(host);
        } else if (!host && initDone) {
          ensureHostAttached();
        }
      });
      hostObserver.observe(document.documentElement, { childList: true });
    }
    function ensureHostAttached() {
      if (!isExtensionContextValid()) {
        cleanupOnContextInvalidated();
        return;
      }
      const mountParent = document.documentElement || document.body;
      if (!mountParent) return;
      const host = document.querySelector("#webnote-shadow-host");
      if (!host || host.dataset.wnInstance !== WN_INSTANCE_ID2 || !shadow || !shadow.querySelector("#webnote-drawbar")) {
        injectUI();
        renderPageNotes();
        applyPageNotesVisibility();
        renderDrawings(true);
        updatePinnedPositions();
        return;
      }
      if (!host.isConnected || host.parentNode !== mountParent) {
        mountParent.appendChild(host);
      }
      host.style.cssText = hostCssReady ? HOST_CSS_VISIBLE : HOST_CSS_HIDDEN;
      updatePinnedPositions();
    }
    function getClampedToolbarCoords(targetW, targetH) {
      if (typeof toolbarState.x !== "number" || typeof toolbarState.y !== "number" || isNaN(toolbarState.x) || isNaN(toolbarState.y)) {
        return null;
      }
      const maxW = Math.max(0, (window.innerWidth || 900) - targetW);
      const maxH = Math.max(0, (window.innerHeight || 600) - targetH);
      return {
        x: Math.max(0, Math.min(toolbarState.x, maxW)),
        y: Math.max(0, Math.min(toolbarState.y, maxH))
      };
    }
    function measureToolbarExpandedSize(bar, vertOverride) {
      if (!shadow || !bar) return { w: 300, h: 42 };
      const isVert = typeof vertOverride === "boolean" ? vertOverride : !!toolbarState.vert;
      const ghost = bar.cloneNode(true);
      ghost.style.visibility = "hidden";
      ghost.style.position = "absolute";
      ghost.style.pointerEvents = "none";
      ghost.style.width = "max-content";
      ghost.style.height = "auto";
      ghost.style.display = "flex";
      ghost.classList.remove("minimized");
      ghost.classList.toggle("vertical", isVert);
      shadow.appendChild(ghost);
      void ghost.offsetWidth;
      const w = isVert ? Math.max(ghost.offsetWidth, 42) : Math.max(ghost.offsetWidth, 300);
      const h = isVert ? Math.max(ghost.offsetHeight, 300) : Math.max(ghost.offsetHeight, 42);
      shadow.removeChild(ghost);
      return { w, h };
    }
    function applyToolbarStateToDOM(bar, opts = {}) {
      if (!bar) return;
      const instant = !!opts.instant;
      if (instant) bar.classList.add("wn-no-anim");
      const releaseNoAnim = () => {
        if (instant && hostCssReady) {
          void bar.offsetWidth;
          requestAnimationFrame(() => {
            requestAnimationFrame(() => bar.classList.remove("wn-no-anim"));
          });
        }
      };
      const shouldHide = !!toolbarState.hidden || isUrlExcluded() && !urlExclusionOverridden;
      bar.classList.toggle("vertical", !!toolbarState.vert);
      bar.classList.toggle("minimized", !!toolbarState.min);
      const dirBtn = bar.querySelector(".db-toggle-dir");
      if (dirBtn) dirBtn.innerHTML = toolbarState.vert ? ICONS.horiz : ICONS.vert;
      const minBtn = bar.querySelector(".db-btn-min");
      if (minBtn) minBtn.innerHTML = toolbarState.vert ? ICONS.up : ICONS.left;
      if (toolbarState.min && activeTool !== "cursor") {
        activeTool = "cursor";
        bar.querySelectorAll(".db-tool[data-tool]").forEach((b) => b.classList.toggle("active", b.dataset.tool === "cursor"));
        const svg = shadow?.querySelector("#webnote-drawing-board");
        if (svg) {
          svg.style.pointerEvents = "none";
          svg.classList.add("wn-passthrough");
        }
      }
      bar.style.display = shouldHide ? "none" : "flex";
      if (shouldHide) {
        releaseNoAnim();
        return;
      }
      let targetW = 40;
      let targetH = 40;
      if (!toolbarState.min) {
        const rect = bar.getBoundingClientRect();
        if (rect.width > 60 && rect.height > 30) {
          targetW = rect.width;
          targetH = rect.height;
        } else {
          const sz = measureToolbarExpandedSize(bar, !!toolbarState.vert);
          targetW = sz.w;
          targetH = sz.h;
        }
      } else {
        bar.style.width = "";
        bar.style.height = "";
      }
      const coords = getClampedToolbarCoords(targetW, targetH);
      if (coords) {
        bar.style.left = `${coords.x}px`;
        bar.style.top = `${coords.y}px`;
        bar.style.right = "auto";
        bar.style.bottom = "auto";
        bar.style.transform = "none";
      } else {
        bar.style.left = "";
        bar.style.top = "";
        bar.style.right = "";
        bar.style.bottom = "";
        bar.style.transform = "";
      }
      releaseNoAnim();
    }
    function injectUI() {
      if (!isExtensionContextValid()) {
        cleanupOnContextInvalidated();
        return;
      }
      const mountParent = document.documentElement || document.body;
      if (!mountParent) return;
      let ex = document.querySelector("#webnote-shadow-host");
      if (ex && ex.dataset.wnInstance !== WN_INSTANCE_ID2) {
        ex.remove();
        ex = null;
      }
      let host;
      if (ex) {
        host = ex;
        host.style.cssText = hostCssReady ? HOST_CSS_VISIBLE : HOST_CSS_HIDDEN;
        if (host.parentNode !== mountParent) mountParent.appendChild(host);
        shadow = ex.shadowRoot || ex.attachShadow({ mode: "open" });
      } else {
        host = document.createElement("div");
        host.id = "webnote-shadow-host";
        host.dataset.wnInstance = WN_INSTANCE_ID2;
        host.style.cssText = hostCssReady ? HOST_CSS_VISIBLE : HOST_CSS_HIDDEN;
        mountParent.appendChild(host);
        shadow = host.attachShadow({ mode: "open" });
      }
      bindShadowClipboardShield(shadow);
      ensureHostObserver();
      if (shadow.querySelector("#webnote-drawbar")) {
        applyToolbarStateToDOM(shadow.querySelector("#webnote-drawbar"), { instant: true });
        return;
      }
      if (!hostCssReady) {
        host.classList.add("wn-css-pending");
      }
      loadContentCssIntoShadow(shadow, host);
      const baseStyle = document.createElement("style");
      baseStyle.textContent = `
    :host(.wn-css-pending) .webnote-sticky,
    :host(.wn-css-pending) .nc-dp,
    :host(.wn-css-pending) .wn-ctx-menu,
    :host(.wn-css-pending) #webnote-quick-capsule,
    :host(.wn-css-pending) .webnote-sidebar,
    :host(.wn-css-pending) .webnote-drawbar {
      visibility: hidden !important;
      opacity: 0 !important;
      pointer-events: none !important;
    }
    .webnote-drawbar.wn-no-anim,
    .webnote-sticky.wn-no-anim {
      transition: none !important;
      animation: none !important;
    }
    .hidden:not(.webnote-sidebar),
    .webnote-sticky.wn-page-hidden,
    #webnote-drawing-board.wn-page-hidden {
      display: none !important;
    }
    .webnote-sidebar {
      position: fixed;
      top: 10px;
      right: 10px;
      bottom: 10px;
      width: 332px;
      z-index: 2147483645;
      box-sizing: border-box;
      transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .webnote-sidebar.hidden {
      transform: translateX(calc(100% + 24px));
    }
    .webnote-sidebar:not(.hidden) {
      transform: translateX(0);
    }
    .webnote-drawbar {
      position: fixed;
      z-index: 2147483647;
      box-sizing: border-box;
      display: flex;
      align-items: center;
    }
    .webnote-drawbar.minimized {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      overflow: hidden;
      padding: 0;
      background: rgba(255, 255, 255, 0.96);
    }
    .webnote-drawbar.minimized .db-full {
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
    }
    .webnote-drawbar.minimized .db-min-icon {
      opacity: 1;
      pointer-events: all;
      display: flex;
    }
    .webnote-drawbar:not(.minimized) .db-min-icon {
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
    }
  `;
      shadow.appendChild(baseStyle);
      const svgNS = "http://www.w3.org/2000/svg";
      const svgOverlay = document.createElementNS(svgNS, "svg");
      svgOverlay.id = "webnote-drawing-board";
      svgOverlay.style.cssText = "position:absolute;top:0;left:0;width:100vw;height:100vh;overflow:visible;pointer-events:none;z-index:100;";
      shadow.appendChild(svgOverlay);
      const drawBar = document.createElement("div");
      drawBar.id = "webnote-drawbar";
      drawBar.className = `webnote-drawbar wn-no-anim ${toolbarState.vert ? "vertical" : ""} ${toolbarState.min ? "minimized" : ""}`;
      drawBar.style.pointerEvents = "all";
      drawBar.innerHTML = `
    <div class="db-min-icon" title="${escapeHtml(t2("drawbar.openTitle"))}">${ICONS.highlighter}</div>
    <div class="db-full">
      <button class="db-tool active" data-tool="cursor" title="${escapeHtml(t2("drawbar.cursor"))}">${ICONS.cursor}</button>
      <button class="db-tool" data-tool="highlight" title="${escapeHtml(t2("drawbar.highlight"))}">${ICONS.highlighter}</button>
      <button class="db-tool" data-tool="draw" title="${escapeHtml(t2("drawbar.draw"))}">${ICONS.pen}</button>
      <div class="db-group-wrap">
        <button class="db-tool has-submenu" id="db-shape-menu" data-tool="rect" title="${escapeHtml(t2("drawbar.shapeMenu"))}">${ICONS.rect}</button>
        <div class="db-sub-menu hidden" id="db-shape-popup">
          <button class="db-tool" data-tool="rect" title="${escapeHtml(t2("drawbar.rect"))}">${ICONS.rect}</button>
          <button class="db-tool" data-tool="ellipse" title="${escapeHtml(t2("drawbar.ellipse"))}">${ICONS.circle}</button>
          <button class="db-tool" data-tool="line" title="${escapeHtml(t2("drawbar.line"))}">${ICONS.line}</button>
          <button class="db-tool" data-tool="arrow" title="${escapeHtml(t2("drawbar.arrow"))}">${ICONS.arrow}</button>
          <div class="db-shape-sep"></div>
          <button class="db-tool" data-tool="censor-glass" title="${escapeHtml(t2("drawbar.censorGlass"))}">${ICONS.censorGlass}</button>
          <button class="db-tool" data-tool="censor-solid" title="${escapeHtml(t2("drawbar.censorSolid"))}">${ICONS.censorSolid}</button>
        </div>
      </div>
      <div class="db-group-wrap">
        <button class="db-tool has-submenu" id="db-color-menu" title="${escapeHtml(t2("drawbar.colorMenu"))}"><span class="db-color-dot" style="background:${activeColor};"></span></button>
        <div class="db-sub-menu db-colors hidden" id="db-color-popup">
          <div class="db-color active" data-c="#ef4444" style="background:#ef4444;"></div>
          <div class="db-color" data-c="#3b82f6" style="background:#3b82f6;"></div>
          <div class="db-color" data-c="#22c55e" style="background:#22c55e;"></div>
          <div class="db-color" data-c="#eab308" style="background:#eab308;"></div>
          <div class="db-color" data-c="#1e293b" style="background:#1e293b;"></div>
        </div>
      </div>
      <div class="db-sep"></div>
      <button class="db-tool db-btn-new" title="${escapeHtml(t2("drawbar.newNote"))}">${ICONS.plus}</button>
      <button class="db-tool db-btn-list" title="${escapeHtml(t2("drawbar.list"))}">${ICONS.list}</button>
      <div class="db-sep"></div>
      <button class="db-tool db-btn-screenshot" title="${escapeHtml(t2("drawbar.screenshot"))}">${ICONS.camera}</button>
      <div class="db-group-wrap">
        <button class="db-tool has-submenu" id="db-more-menu" title="${escapeHtml(t2("drawbar.more"))}">${ICONS.more}</button>
        <div class="db-sub-menu db-more-menu hidden" id="db-more-popup">
          <div class="db-more-row">
            <button class="db-tool db-btn-undo" title="${escapeHtml(t2("drawbar.undo"))}">${ICONS.undo}</button>
            <button class="db-tool db-btn-redo" title="${escapeHtml(t2("drawbar.redo"))}">${ICONS.redo}</button>
            <button class="db-tool" data-tool="eraser" title="${escapeHtml(t2("drawbar.eraser"))}">${ICONS.eraser}</button>
            <button class="db-tool db-btn-clear" title="${escapeHtml(t2("drawbar.clear"))}">${ICONS.trash}</button>
            <button class="db-tool db-toggle-dir" title="${escapeHtml(t2("drawbar.toggleDir"))}">${toolbarState.vert ? ICONS.horiz : ICONS.vert}</button>
            <button class="db-tool db-btn-close" title="${escapeHtml(t2("drawbar.hide"))}">${ICONS.close}</button>
          </div>
          <div class="db-more-sep"></div>
          <div class="db-sticker-grid" id="db-sticker-popup">
            <button class="db-tool db-sticker-btn" data-tool="sticker-star" title="${escapeHtml(t2("drawbar.stickerStar"))}">⭐</button>
            <button class="db-tool db-sticker-btn" data-tool="sticker-thumb" title="${escapeHtml(t2("drawbar.stickerThumb"))}">👍</button>
            <button class="db-tool db-sticker-btn" data-tool="sticker-heart" title="${escapeHtml(t2("drawbar.stickerHeart"))}">❤️</button>
            <button class="db-tool db-sticker-btn" data-tool="sticker-check" title="${escapeHtml(t2("drawbar.stickerCheck"))}">✅</button>
            <button class="db-tool db-sticker-btn" data-tool="sticker-cross" title="${escapeHtml(t2("drawbar.stickerCross"))}">❌</button>
            <button class="db-tool db-sticker-btn" data-tool="sticker-warn" title="${escapeHtml(t2("drawbar.stickerWarn"))}">⚠️</button>
            <button class="db-tool db-sticker-btn" data-tool="sticker-idea" title="${escapeHtml(t2("drawbar.stickerIdea"))}">💡</button>
            <button class="db-tool db-sticker-btn" data-tool="sticker-rocket" title="${escapeHtml(t2("drawbar.stickerRocket"))}">🚀</button>
          </div>
        </div>
      </div>
      <button class="db-tool db-btn-min" title="${escapeHtml(t2("drawbar.min"))}">${toolbarState.vert ? ICONS.up : ICONS.left}</button>
    </div>
  `;
      applyToolbarStateToDOM(drawBar, { instant: true });
      shadow.appendChild(drawBar);
      const qc = document.createElement("div");
      qc.id = "webnote-quick-capsule";
      qc.className = "wn-quick-capsule hidden";
      const QC_EYE_OPEN = `<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>`;
      const QC_EYE_CLOSED = `<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c6.5 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3.5 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/>`;
      qc.innerHTML = `
    <button class="wn-qc-btn primary" id="wn-qc-add" title="${escapeHtml(t2("capsule.addTitle"))}" aria-label="${escapeHtml(t2("capsule.addAria"))}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
    </button>
    <button class="wn-qc-btn" id="wn-qc-eye" title="${escapeHtml(t2("capsule.eyeHideTitle"))}" aria-label="${escapeHtml(t2("capsule.eyeAria"))}">
      <svg id="wn-qc-eye-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${QC_EYE_OPEN}</svg>
    </button>
    <button class="wn-qc-btn" id="wn-qc-set" title="${escapeHtml(t2("capsule.settingsTitle"))}" aria-label="${escapeHtml(t2("capsule.settingsAria"))}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>
    </button>`;
      shadow.appendChild(qc);
      const syncCapsuleEye = () => {
        const btn = qc.querySelector("#wn-qc-eye");
        const svgEl = qc.querySelector("#wn-qc-eye-svg");
        if (svgEl) svgEl.innerHTML = pageNotesHidden ? QC_EYE_CLOSED : QC_EYE_OPEN;
        if (btn) {
          btn.classList.toggle("is-hidden-state", pageNotesHidden);
          btn.title = pageNotesHidden ? t2("capsule.eyeShowTitle") : t2("capsule.eyeHideTitle");
          btn.setAttribute("aria-label", t2("capsule.eyeAria"));
        }
      };
      qc._syncEye = syncCapsuleEye;
      qc.addEventListener("click", (e) => e.stopPropagation());
      bindLongPressPlus(
        qc.querySelector("#wn-qc-add"),
        () => {
          urlExclusionOverridden = true;
          if (pageNotesHidden) {
            pageNotesHidden = false;
          }
          applyPageNotesVisibility();
          syncCapsuleEye();
          const created = createNote({ x: Math.max(40, (window.innerWidth || 900) - 370), y: 76, scope: "page" });
          if (onboardingTourActive && onboardingTourState?.stepId === "create-page") {
            advanceOnboardingTourFromAction("create-page", created);
          } else {
            qc.classList.add("hidden");
          }
        },
        () => {
          urlExclusionOverridden = true;
          if (pageNotesHidden) {
            pageNotesHidden = false;
          }
          applyPageNotesVisibility();
          syncCapsuleEye();
          const created = createNote({ x: Math.max(40, (window.innerWidth || 900) - 370), y: 76, scope: "global" });
          if (onboardingTourActive && onboardingTourState?.stepId === "create-global") {
            advanceOnboardingTourFromAction("create-global", created);
          } else {
            qc.classList.add("hidden");
          }
        }
      );
      qc.querySelector("#wn-qc-eye").onclick = () => {
        pageNotesHidden = !pageNotesHidden;
        if (!pageNotesHidden && isUrlExcluded()) urlExclusionOverridden = true;
        applyPageNotesVisibility();
        syncCapsuleEye();
      };
      qc.querySelector("#wn-qc-set").onclick = () => {
        const goSettingsHash = onboardingTourActive ? "#settings" : "";
        if (onboardingTourActive) endOnboardingTour({ markDone: true, keepDemoNote: false });
        qc.classList.add("hidden");
        try {
          chrome.runtime.sendMessage(goSettingsHash ? { action: "OPEN_SETTINGS", hash: goSettingsHash } : { action: "OPEN_SETTINGS" });
        } catch (_) {
        }
      };
      document.addEventListener("mousedown", (e) => {
        if (!qc.classList.contains("hidden") && !onboardingTourActive) {
          const path = e.composedPath ? e.composedPath() : [];
          if (!path.includes(qc)) qc.classList.add("hidden");
        }
      }, { signal: lifecycleSignal });
      const sb = document.createElement("div");
      sb.id = "webnote-sidebar";
      sb.className = "webnote-sidebar hidden";
      sb.style.pointerEvents = "all";
      const SORT_ORDER = ["date-desc", "date-asc", "alpha"];
      if (!SORT_ORDER.includes(sidebarSort)) sidebarSort = "date-desc";
      sb.innerHTML = `
    <div class="sb-top-row">
      <input class="sb-search" placeholder="${escapeHtml(t2("sidebar.searchPlaceholder"))}" type="text">
      <button class="icon-btn sb-refresh" title="${escapeHtml(t2("sidebar.refresh"))}">${ICONS.refresh}</button>
      <button class="icon-btn sb-close" title="${escapeHtml(t2("sidebar.close"))}">${ICONS.close}</button>
    </div>
    <div class="sb-filter-bar">
      <div class="sb-tabs">
        <button class="sb-tab ${sidebarGroup === "none" ? "active" : ""}" data-group="none">${escapeHtml(t2("sidebar.tabAll"))}</button>
        <button class="sb-tab ${sidebarGroup === "tags" ? "active" : ""}" data-group="tags">${escapeHtml(t2("sidebar.tabTags"))}</button>
        <button class="sb-tab ${sidebarGroup === "month" ? "active" : ""}" data-group="month">${escapeHtml(t2("sidebar.tabMonth"))}</button>
      </div>
      <button class="sb-sort-toggle" title="${escapeHtml(t2("sidebar.sortTitle"))}">${escapeHtml(getSidebarSortLabel(sidebarSort))}</button>
    </div>
    <div class="sb-notes"></div>`;
      shadow.appendChild(sb);
      sb.querySelector(".sb-refresh").onclick = () => updateSidebarList(sb.querySelector(".sb-search").value);
      sb.querySelector(".sb-close").onclick = toggleSidebar;
      sb.querySelector(".sb-search").oninput = (e) => updateSidebarList(e.target.value);
      sb.querySelectorAll(".sb-tab").forEach((tab) => {
        tab.onclick = () => {
          sidebarGroup = tab.dataset.group;
          sb.querySelectorAll(".sb-tab").forEach((t3) => t3.classList.toggle("active", t3 === tab));
          saveSidebarPrefs();
          updateSidebarList(sb.querySelector(".sb-search").value);
        };
      });
      sb.querySelector(".sb-sort-toggle").onclick = (e) => {
        const idx = SORT_ORDER.indexOf(sidebarSort);
        sidebarSort = SORT_ORDER[(idx + 1) % SORT_ORDER.length];
        e.currentTarget.textContent = getSidebarSortLabel(sidebarSort);
        saveSidebarPrefs();
        updateSidebarList(sb.querySelector(".sb-search").value);
      };
      setupDrawingBoard(svgOverlay, drawBar);
    }
    function defaultNoteTitle() {
      try {
        const h = (location.hostname || "").replace(/^www\./i, "");
        return h || t2("note.defaultTitle");
      } catch (_) {
        return t2("note.defaultTitle");
      }
    }
    function computeCascadePosition(baseX, baseY, width, height) {
      const cur = normUrl(location.href);
      const occupied = [...globalNotes, ...notes.filter((n) => normUrl(n.url) === cur)].map((n) => {
        if (n.scope !== "global" && n.pinned) {
          const container = n.scrollSelector ? resolveScrollContainer(n.scrollSelector, scrollContainerCache) : null;
          const pos = computePinnedViewportPos(n, container);
          return { x: pos.left, y: pos.top };
        }
        return { x: n.x ?? 60, y: n.y ?? 120 };
      });
      return computeCascadeCoords(baseX, baseY, width, height, occupied, {
        width: window.innerWidth || 800,
        height: window.innerHeight || 600
      });
    }
    function createNote(opts = {}) {
      const isGlobal = opts.scope === "global";
      const width = opts.width || 320;
      const height = opts.height || 250;
      const rawX = opts.x ?? 60;
      const rawY = opts.y ?? 120;
      const { x: vx, y: vy } = opts.exactPos ? {
        x: Math.max(16, Math.min(rawX, (window.innerWidth || 800) - width - 16)),
        y: Math.max(16, Math.min(rawY, (window.innerHeight || 600) - height - 16))
      } : computeCascadePosition(rawX, rawY, width, height);
      const note = {
        id: Date.now().toString(),
        scope: isGlobal ? "global" : "page",
        url: isGlobal ? "global://" : normUrl(location.href),
        title: opts.title || (isGlobal ? t2("note.globalTitle") : defaultNoteTitle()),
        content: opts.content || "",
        tags: opts.tags || [],
        x: vx,
        y: vy,
        pageX: vx + scrollX,
        pageY: vy + scrollY,
        width,
        height,
        displayMode: opts.displayMode || "full",
        color: opts.color || null,
        opacity: typeof opts.opacity === "number" ? opts.opacity : 0.76,
        pinned: false
      };
      activeNoteId = note.id;
      if (isGlobal) globalNotes.push(note);
      else notes.push(note);
      saveNote(note);
      renderNote(note);
      updateSidebarList();
      updateBadge();
      if (opts.focus !== false) {
        setTimeout(() => {
          const nb = shadow?.querySelector(`#note-${note.id} .nb`);
          if (nb) nb.focus();
        }, 30);
      }
      return note;
    }
    function revealAllPageNotesOnAction() {
      urlExclusionOverridden = true;
      if (pageNotesHidden) pageNotesHidden = false;
      applyPageNotesVisibility();
      const qc = shadow?.querySelector("#webnote-quick-capsule");
      if (qc?._syncEye) qc._syncEye();
    }
    function createStandardPageNoteAtLastTarget(text = "", scope = "page") {
      revealAllPageNotesOnAction();
      const t3 = lastTarget || document.body || document.documentElement;
      const r = t3.getBoundingClientRect ? t3.getBoundingClientRect() : { left: 60, top: 80 };
      return createNote({
        x: Math.max(40, (r.left || 40) + 10),
        y: Math.max(60, (r.top || 60) + 10),
        content: text || "",
        scope: scope === "global" ? "global" : "page"
      });
    }
    function createFocusNoteAtCursor(opts = {}) {
      revealAllPageNotesOnAction();
      const width = 320;
      const height = 240;
      const pos = opts && typeof opts.x === "number" && typeof opts.y === "number" ? { x: opts.x, y: opts.y } : lastMousePos ? { x: lastMousePos.x - 16, y: lastMousePos.y - 16 } : null;
      const x = pos ? pos.x : Math.round(((window.innerWidth || 900) - width) / 2);
      const y = pos ? pos.y : Math.round(((window.innerHeight || 600) - height) / 2);
      const created = createNote({
        x,
        y,
        width,
        height,
        exactPos: true,
        scope: "page",
        displayMode: "focus",
        focus: true
      });
      if (onboardingTourActive && onboardingTourState?.stepId === "shortcuts-clip") {
        completeOnboardingShortcutTry("focus", created);
      }
      return created;
    }
    function renderNote(note) {
      if (!shadow || shadow.querySelector(`#note-${note.id}`)) return;
      const el = document.createElement("div");
      el.id = `note-${note.id}`;
      el.className = "webnote-sticky wn-no-anim";
      el.setAttribute("data-scope", note.scope === "global" ? "global" : "page");
      el.style.pointerEvents = "all";
      el.innerHTML = noteHTML(note);
      shadow.appendChild(el);
      applyStyle(el, note);
      positionNote(el, note);
      bindEvents(el, note);
      if (pageNotesHidden || isUrlExcluded() && !urlExclusionOverridden) {
        el.classList.add("wn-page-hidden");
      }
      if (hostCssReady) {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => el.classList.remove("wn-no-anim"));
        });
      }
    }
    function noteHTML(note) {
      const nc = NOTE_COLORS.map(
        (c) => `<div class="sw ns" data-c="${c.v ?? ""}" style="background:${c.bg};${c.v === null ? "border:1.5px solid #cbd5e1;" : ""}" title="${escapeHtml(c.labelKey ? t2(c.labelKey) : c.label)}"></div>`
      ).join("");
      const chips = note.tags.map((tg) => {
        const safe = escapeHtml(tg);
        return `<span class="tag-chip">${safe}<button class="tag-rm" data-t="${safe}">×</button></span>`;
      }).join("");
      const scopeControl = note.scope === "global" ? "" : `<button class="icon-btn p-btn ${note.pinned ? "pinned" : ""}" title="${escapeHtml(note.pinned ? t2("note.unpin") : t2("note.pin"))}">${note.pinned ? ICONS.pinned : ICONS.pin}</button>`;
      return `
  <div class="nh">
    <div class="nh-l">
      ${scopeControl}
      <input class="t-inp" value="${note.title.replace(/"/g, "&quot;")}" placeholder="${escapeHtml(t2("note.titlePlaceholder"))}" title="${escapeHtml(t2("note.titleHint"))}" readonly>
    </div>
    <div class="nh-r">
      <button class="icon-btn tg-btn" title="${escapeHtml(t2("note.tags"))}">${ICONS.tags}</button>
      <div class="dp-wrap">
        <button class="icon-btn c-btn" title="${escapeHtml(t2("note.palette"))}">${ICONS.palette}</button>
        <div class="dp nc-dp hidden">
          <div class="op-row">
            <span class="op-label">${escapeHtml(t2("note.opacity"))}</span>
            <input type="range" class="op-slider" min="0" max="100" value="${Math.round((note.opacity ?? 0.76) * 100)}">
            <span class="op-val">${Math.round((note.opacity ?? 0.76) * 100)}%</span>
          </div>
          <div class="nc-swatches">${nc}</div>
        </div>
      </div>
      <button class="icon-btn cp-btn" title="${escapeHtml(t2("note.compact"))}">${ICONS.compact}</button>
      <button class="icon-btn ex-btn" title="${escapeHtml(t2("note.focus"))}">${ICONS.expand}</button>
      <button class="icon-btn dl-btn" title="${escapeHtml(t2("note.delete"))}">${ICONS.trash}</button>
    </div>
  </div>
  <div class="focus-drag-strip" title="${escapeHtml(t2("note.dragStrip"))}"></div>
  <button class="focus-exit-btn" title="${escapeHtml(t2("note.focusExit"))}">${ICONS.focusExit}</button>
  <div class="wn-findbar hidden" contenteditable="false">
    <div class="wn-find-row">
      <input type="text" class="wn-find-inp" placeholder="${escapeHtml(t2("note.findPlaceholder"))}" aria-label="${escapeHtml(t2("note.findAria"))}">
      <span class="wn-find-count">0/0</span>
      <button type="button" class="wn-find-btn wn-find-prev" title="${escapeHtml(t2("note.findPrev"))}">↑</button>
      <button type="button" class="wn-find-btn wn-find-next" title="${escapeHtml(t2("note.findNext"))}">↓</button>
      <button type="button" class="wn-find-btn wn-find-toggle-rep" title="${escapeHtml(t2("note.findToggleReplace"))}">⇄</button>
      <button type="button" class="wn-find-btn wn-find-close" title="${escapeHtml(t2("note.findClose"))}">×</button>
    </div>
    <div class="wn-replace-row hidden">
      <input type="text" class="wn-rep-inp" placeholder="${escapeHtml(t2("note.replacePlaceholder"))}" aria-label="${escapeHtml(t2("note.replaceAria"))}">
      <button type="button" class="wn-find-act wn-rep-one" title="${escapeHtml(t2("note.replaceOneTitle"))}">${escapeHtml(t2("note.replaceOne"))}</button>
      <button type="button" class="wn-find-act wn-rep-all" title="${escapeHtml(t2("note.replaceAllTitle"))}">${escapeHtml(t2("note.replaceAll"))}</button>
    </div>
  </div>
  <div class="nb-wrap">
    <div class="nb wn-lp-editor" contenteditable="true" spellcheck="false" data-placeholder=""></div>
  </div>
  <div class="tags-row hidden">
    <div class="tags-chips">${chips}</div>
    <input class="tag-inp" placeholder="${escapeHtml(t2("note.tagsPlaceholder"))}" type="text">
  </div>
  <div class="rz"></div>
  <div class="note-float-icon" data-title="${escapeHtml(note.title || t2("note.untitled"))}">${ICONS.note}</div>`;
    }
    function hexToGlassRgba(hex, alpha = 0.76) {
      const num = typeof alpha === "number" && !isNaN(alpha) ? alpha : 0.76;
      const a = Math.max(0, Math.min(1, num));
      if (!hex || !hex.startsWith("#") || hex.length !== 7) return `rgba(255, 255, 255, ${a})`;
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      return `rgba(${r}, ${g}, ${b}, ${a})`;
    }
    function applyStyle(el, note) {
      const op = typeof note.opacity === "number" && !isNaN(note.opacity) ? Math.max(0, Math.min(1, note.opacity)) : 0.76;
      const keepHidden = el.classList.contains("wn-page-hidden");
      const keepNoAnim = el.classList.contains("wn-no-anim");
      el.className = [
        "webnote-sticky",
        `m-${note.displayMode}`,
        note.pinned ? "pinned" : "",
        keepHidden ? "wn-page-hidden" : "",
        keepNoAnim ? "wn-no-anim" : ""
      ].filter(Boolean).join(" ");
      el.style.background = hexToGlassRgba(note.color, op);
      if (op <= 0.01) {
        el.style.backdropFilter = "none";
        el.style.webkitBackdropFilter = "none";
        el.style.boxShadow = "0 4px 16px rgba(15, 23, 42, 0.08)";
      } else {
        const blurPx = Math.round(op * 22);
        el.style.backdropFilter = `blur(${blurPx}px) saturate(185%)`;
        el.style.webkitBackdropFilter = `blur(${blurPx}px) saturate(185%)`;
        el.style.boxShadow = "";
      }
      el.style.setProperty("--note-accent-bg", hexToGlassRgba(note.color, Math.max(0.25, Math.min(0.95, op + 0.14))));
      el.style.setProperty("--note-accent-border", note.color ? hexToGlassRgba(note.color, 0.95) : "rgba(148, 163, 184, 0.34)");
      const floatIcon = el.querySelector(".note-float-icon");
      if (floatIcon) floatIcon.setAttribute("data-title", note.title || t2("note.untitled"));
    }
    function positionNote(el, note) {
      if (note.scope !== "global" && note.pinned) {
        const container = note.scrollSelector ? resolveScrollContainer(note.scrollSelector, scrollContainerCache) : null;
        const pos = computePinnedViewportPos(note, container);
        el.style.left = `${pos.left}px`;
        el.style.top = `${pos.top}px`;
        applyPinnedContainerClip(el, note, pos, container);
      } else {
        const maxX = Math.max(0, (window.innerWidth || 900) - 80);
        const maxY = Math.max(0, (window.innerHeight || 600) - 60);
        const safeX = Math.max(0, Math.min(note.x ?? 60, maxX));
        const safeY = Math.max(0, Math.min(note.y ?? 120, maxY));
        el.style.left = `${safeX}px`;
        el.style.top = `${safeY}px`;
        el.style.clipPath = "";
        el.style.pointerEvents = "all";
      }
      if (note.displayMode === "full" || note.displayMode === "focus") {
        const minW = note.displayMode === "focus" ? 150 : 200;
        const w = typeof note.width === "number" && isFinite(note.width) ? Math.max(minW, note.width) : 320;
        const h = typeof note.height === "number" && isFinite(note.height) ? Math.max(120, note.height) : 250;
        el.style.width = `${w}px`;
        el.style.height = `${h}px`;
      } else {
        el.style.width = "";
        el.style.height = "";
      }
    }
    function bindEvents(el, note) {
      const q = (s) => el.querySelector(s);
      const qa = (s) => el.querySelectorAll(s);
      const titleInp = q(".t-inp");
      let titleBackup = note.title || "";
      let renameBound = false;
      const onRenameOutsidePointer = (e) => {
        if (titleInp.readOnly || !el.isConnected) {
          detachRenameListeners();
          return;
        }
        const path = typeof e.composedPath === "function" ? e.composedPath() : [];
        if (path.includes(titleInp) || e.target === titleInp) return;
        commitTitleRename();
      };
      const onRenameWindowBlur = () => {
        if (titleInp.readOnly || !el.isConnected) {
          detachRenameListeners();
          return;
        }
        commitTitleRename();
      };
      const onRenameVisibility = () => {
        if (document.visibilityState === "hidden") onRenameWindowBlur();
      };
      const detachRenameListeners = () => {
        if (!renameBound) return;
        renameBound = false;
        window.removeEventListener("blur", onRenameWindowBlur);
        document.removeEventListener("visibilitychange", onRenameVisibility);
        document.removeEventListener("pointerdown", onRenameOutsidePointer, true);
      };
      const attachRenameListeners = () => {
        if (renameBound) return;
        renameBound = true;
        window.addEventListener("blur", onRenameWindowBlur);
        document.addEventListener("visibilitychange", onRenameVisibility);
        document.addEventListener("pointerdown", onRenameOutsidePointer, true);
      };
      const commitTitleRename = () => {
        detachRenameListeners();
        if (titleInp.readOnly) return;
        try {
          titleInp.setSelectionRange(0, 0);
          window.getSelection()?.removeAllRanges();
        } catch (_) {
        }
        titleInp.readOnly = true;
        titleInp.classList.remove("is-renaming");
        const clean = titleInp.value.trim() || (note.scope === "global" ? t2("note.globalTitle") : defaultNoteTitle());
        titleInp.value = clean;
        note.title = clean;
        const fi = q(".note-float-icon");
        if (fi) fi.setAttribute("data-title", clean);
        saveNote(note);
        updateSidebarList();
      };
      titleInp.addEventListener("mousedown", (e) => {
        if (titleInp.readOnly) {
          e.preventDefault();
        }
      });
      titleInp.addEventListener("focus", () => {
        if (titleInp.readOnly) titleInp.blur();
      });
      const startTitleRename = ({ selectAll = false } = {}) => {
        if (note.displayMode === "focus") return;
        titleBackup = titleInp.value;
        titleInp.readOnly = false;
        titleInp.classList.add("is-renaming");
        attachRenameListeners();
        titleInp.focus();
        if (selectAll) {
          try {
            titleInp.select();
          } catch (_) {
          }
        } else {
          const endPos = titleInp.value.length;
          try {
            titleInp.setSelectionRange(endPos, endPos);
          } catch (_) {
          }
        }
      };
      el._wnStartTitleRename = startTitleRename;
      titleInp.addEventListener("dblclick", (e) => {
        e.stopPropagation();
        startTitleRename({ selectAll: false });
      });
      titleInp.addEventListener("keydown", (e) => {
        if (e.key !== "Escape") e.stopPropagation();
        if (titleInp.readOnly) return;
        if (e.key === "Enter") {
          e.preventDefault();
          titleInp.blur();
          commitTitleRename();
        } else if (e.key === "Escape") {
          titleInp.value = titleBackup;
          note.title = titleBackup;
          titleInp.blur();
          commitTitleRename();
        }
      });
      titleInp.addEventListener("keyup", (e) => {
        if (e.key !== "Escape") e.stopPropagation();
      });
      titleInp.addEventListener("keypress", (e) => {
        e.stopPropagation();
      });
      titleInp.addEventListener("blur", commitTitleRename);
      titleInp.oninput = (e) => {
        if (titleInp.readOnly) return;
        note.title = e.target.value;
        const fi = q(".note-float-icon");
        if (fi) fi.setAttribute("data-title", note.title || t2("note.untitled"));
        saveNote(note);
      };
      const opSlider = q(".op-slider");
      const opVal = q(".op-val");
      if (opSlider) {
        q(".nc-dp").addEventListener("click", (e) => e.stopPropagation());
        opSlider.oninput = (e) => {
          e.stopPropagation();
          const pct = parseInt(opSlider.value, 10);
          note.opacity = Math.max(0, Math.min(1, pct / 100));
          if (opVal) opVal.textContent = `${pct}%`;
          applyStyle(el, note);
          saveNote(note);
          if (onboardingTourActive && onboardingTourState?.stepId === "note-opacity") {
            notifyOnboardingOpacityChange(pct);
          }
        };
      }
      el.addEventListener("mousedown", () => {
        activeNoteId = note.id;
      });
      const nb = q(".nb");
      mountStandardMarkdownEditor(el, nb, note);
      q(".c-btn").onclick = (e) => {
        e.stopPropagation();
        const dp = q(".nc-dp");
        const wasHidden = dp.classList.contains("hidden");
        closeDropdowns();
        if (wasHidden) openNotePaletteDropdown2(el);
      };
      qa(".ns").forEach((sw) => sw.onclick = (e) => {
        e.stopPropagation();
        note.color = sw.dataset.c || null;
        applyStyle(el, note);
        if (onboardingTourActive && onboardingTourState?.stepId === "note-opacity") {
          notifyOnboardingPaletteInteraction(t2("note.paletteSwitched", { color: sw.title || t2("note.paperColorDefault") }));
        } else {
          q(".nc-dp").classList.add("hidden");
        }
        saveNote(note);
      });
      q(".tg-btn").onclick = (e) => {
        e.stopPropagation();
        q(".tags-row").classList.toggle("hidden");
      };
      const tagInp = q(".tag-inp");
      tagInp.onkeydown = (e) => {
        if (e.key !== "Escape") e.stopPropagation();
        if ((e.key === "Enter" || e.key === ",") && tagInp.value.trim()) {
          e.preventDefault();
          const t3 = tagInp.value.trim().replace(/^#/, "");
          if (t3 && !note.tags.includes(t3)) {
            note.tags.push(t3);
            saveNote(note);
            renderTags(el, note);
          }
          tagInp.value = "";
        }
      };
      tagInp.addEventListener("keyup", (e) => {
        if (e.key !== "Escape") e.stopPropagation();
      });
      tagInp.addEventListener("keypress", (e) => {
        e.stopPropagation();
      });
      bindTagRemove(el, note);
      q(".cp-btn").onclick = () => {
        if (note.displayMode === "icon") {
          note.displayMode = "full";
        } else {
          note.displayMode = "icon";
        }
        applyStyle(el, note);
        positionNote(el, note);
        saveNote(note);
      };
      q(".note-float-icon").onclick = (e) => {
        if (note.displayMode === "icon") {
          e.stopPropagation();
          note.displayMode = "full";
          applyStyle(el, note);
          positionNote(el, note);
          saveNote(note);
        }
      };
      q(".ex-btn").onclick = (e) => {
        e.stopPropagation();
        note.displayMode = note.displayMode === "focus" ? "full" : "focus";
        applyStyle(el, note);
        positionNote(el, note);
        saveNote(note);
      };
      q(".focus-exit-btn").onclick = (e) => {
        e.stopPropagation();
        note.displayMode = "full";
        applyStyle(el, note);
        positionNote(el, note);
        saveNote(note);
      };
      drag(el, note, q(".focus-drag-strip"));
      const pb = q(".p-btn");
      if (pb) pb.onclick = () => {
        if (note.scope === "global") {
          note.pinned = false;
          delete note.scrollSelector;
          showToast2(t2("note.globalPinnedToast"));
          return;
        }
        note.pinned = !note.pinned;
        if (note.pinned) {
          anchorNoteToScrollContainer(el, note);
          pb.innerHTML = ICONS.pinned;
          pb.title = t2("note.unpin");
          pb.classList.add("pinned");
        } else {
          note.x = parseFloat(el.style.left) || 0;
          note.y = parseFloat(el.style.top) || 0;
          delete note.scrollSelector;
          el.style.clipPath = "";
          el.style.pointerEvents = "all";
          pb.innerHTML = ICONS.pin;
          pb.title = t2("note.pin");
          pb.classList.remove("pinned");
        }
        applyStyle(el, note);
        positionNote(el, note);
        saveNote(note);
      };
      q(".dl-btn").onclick = () => deleteNoteInstance(note);
      drag(el, note, q(".nh"));
      let activeIconDragCleanup = null;
      el.addEventListener("pointerdown", (e) => {
        if (note.displayMode !== "icon") return;
        if (e.pointerType === "mouse" && e.button !== 0) return;
        if (activeIconDragCleanup) activeIconDragCleanup(false);
        const pointerId = e.pointerId;
        let moved = false;
        let captured = false;
        const sX = e.clientX, sY = e.clientY;
        const oL = el.offsetLeft, oT = el.offsetTop;
        e.preventDefault();
        const mv = (me) => {
          if (me.pointerId !== pointerId) return;
          const dx = me.clientX - sX, dy = me.clientY - sY;
          if (!moved && (Math.abs(dx) > 3 || Math.abs(dy) > 3)) {
            moved = true;
            try {
              if (typeof el.setPointerCapture === "function") {
                el.setPointerCapture(pointerId);
                captured = true;
              }
            } catch (_) {
            }
          }
          if (!moved) return;
          if (me.cancelable) me.preventDefault();
          const maxX = Math.max(0, (window.innerWidth || 900) - 40);
          const maxY = Math.max(0, (window.innerHeight || 600) - 40);
          const nx = Math.max(0, Math.min(oL + dx, maxX));
          const ny = Math.max(0, Math.min(oT + dy, maxY));
          el.style.left = `${nx}px`;
          el.style.top = `${ny}px`;
          if (note.scope !== "global" && note.pinned) {
            anchorNoteToScrollContainer(el, note);
          } else {
            note.x = nx;
            note.y = ny;
          }
        };
        const cleanup = (shouldSave) => {
          if (activeIconDragCleanup !== cleanup) return;
          activeIconDragCleanup = null;
          if (captured) {
            captured = false;
            try {
              el.releasePointerCapture?.(pointerId);
            } catch (_) {
            }
          }
          window.removeEventListener("pointermove", mv, true);
          window.removeEventListener("pointerup", up, true);
          window.removeEventListener("pointercancel", up, true);
          window.removeEventListener("blur", onBlur);
          if (shouldSave && moved) {
            saveNote(note);
            el.addEventListener("click", (ce) => ce.stopPropagation(), { once: true, capture: true });
          }
        };
        const up = (ue) => {
          if (ue.pointerId !== pointerId) return;
          cleanup(true);
        };
        const onBlur = () => cleanup(true);
        activeIconDragCleanup = cleanup;
        window.addEventListener("pointermove", mv, true);
        window.addEventListener("pointerup", up, true);
        window.addEventListener("pointercancel", up, true);
        window.addEventListener("blur", onBlur);
      });
      resize(el, note, q(".rz"));
      el._wnSyncExternal = (extNote) => {
        const nextPinned = extNote.scope === "global" ? false : !!extNote.pinned;
        const same = (note.title || "") === (extNote.title || "") && (note.content || "") === (extNote.content || "") && note.x === extNote.x && note.y === extNote.y && note.pageX === extNote.pageX && note.pageY === extNote.pageY && (note.scrollSelector || null) === (extNote.scrollSelector || null) && note.width === extNote.width && note.height === extNote.height && (note.color || null) === (extNote.color || null) && note.opacity === extNote.opacity && note.displayMode === extNote.displayMode && !!note.pinned === nextPinned && JSON.stringify(note.tags || []) === JSON.stringify(extNote.tags || []);
        if (same) return;
        Object.assign(note, extNote);
        if (!extNote.scrollSelector) delete note.scrollSelector;
        if (note.scope === "global") {
          note.pinned = false;
          delete note.scrollSelector;
        }
        const titleInp2 = el.querySelector(".t-inp");
        if (titleInp2 && titleInp2.readOnly) titleInp2.value = note.title || (note.scope === "global" ? t2("note.globalTitle") : t2("note.untitled"));
        const opSliderEl = el.querySelector(".op-slider");
        const opValEl = el.querySelector(".op-val");
        const pct = Math.round((note.opacity ?? 0.76) * 100);
        if (opSliderEl) opSliderEl.value = String(pct);
        if (opValEl) opValEl.textContent = `${pct}%`;
        if (pb) {
          pb.classList.toggle("pinned", !!note.pinned);
          pb.innerHTML = note.pinned ? ICONS.pinned : ICONS.pin;
          pb.title = note.pinned ? t2("note.unpin") : t2("note.pin");
        }
        applyStyle(el, note);
        positionNote(el, note);
        if (el._wnReloadContent) el._wnReloadContent(note.content || "");
      };
      el.addEventListener("click", () => closeDropdowns());
    }
    function applyFormatRange(range, type, value) {
      try {
        let tag;
        if (type === "bold") tag = "strong";
        else if (type === "italic") tag = "em";
        else tag = "span";
        const wrapper = document.createElement(tag);
        if (type === "color") wrapper.style.color = value;
        if (type === "highlight") wrapper.style.background = value;
        try {
          range.surroundContents(wrapper);
        } catch (_) {
          const fragment = range.extractContents();
          wrapper.appendChild(fragment);
          range.insertNode(wrapper);
        }
      } catch (e) {
        console.warn("[WebNote] Format failed:", e);
      }
    }
    function renderTags(el, note) {
      const chips = el.querySelector(".tags-chips");
      chips.innerHTML = note.tags.map((t3) => {
        const safe = escapeHtml(t3);
        return `<span class="tag-chip">${safe}<button class="tag-rm" data-t="${safe}">×</button></span>`;
      }).join("");
      bindTagRemove(el, note);
    }
    function bindTagRemove(el, note) {
      el.querySelectorAll(".tag-rm").forEach((btn) => {
        btn.onclick = () => {
          note.tags = note.tags.filter((t3) => t3 !== btn.dataset.t);
          saveNote(note);
          renderTags(el, note);
        };
      });
    }
    function closeDropdowns() {
      if (!shadow) return;
      shadow.querySelectorAll(".dp:not(.hidden)").forEach((d) => d.classList.add("hidden"));
    }
    function drag(el, note, handle) {
      if (!handle) return;
      let activeCleanup = null;
      handle.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        if (e.target.closest("button, .dp, .nc-dp, .nh-r")) return;
        const inp = e.target.closest(".t-inp");
        if (inp && !inp.readOnly) return;
        if (activeCleanup) activeCleanup(false);
        activeNoteId = note.id;
        const pointerId = e.pointerId;
        let moved = false;
        let captured = false;
        const sX = e.clientX, sY = e.clientY;
        const oL = el.offsetLeft, oT = el.offsetTop;
        const mv = (me) => {
          if (me.pointerId !== pointerId) return;
          const dx = me.clientX - sX, dy = me.clientY - sY;
          if (!moved && (Math.abs(dx) > 3 || Math.abs(dy) > 3)) {
            moved = true;
            try {
              window.getSelection()?.removeAllRanges();
            } catch (_) {
            }
            try {
              if (typeof handle.setPointerCapture === "function") {
                handle.setPointerCapture(pointerId);
                captured = true;
              }
            } catch (_) {
            }
          }
          if (!moved) return;
          if (me.cancelable) me.preventDefault();
          const maxX = Math.max(0, (window.innerWidth || 900) - 60);
          const maxY = Math.max(0, (window.innerHeight || 600) - 40);
          const nx = Math.max(0, Math.min(oL + dx, maxX));
          const ny = Math.max(0, Math.min(oT + dy, maxY));
          el.style.left = `${nx}px`;
          el.style.top = `${ny}px`;
          if (note.scope !== "global" && note.pinned) {
            anchorNoteToScrollContainer(el, note);
          } else {
            note.x = nx;
            note.y = ny;
          }
        };
        const cleanup = (shouldSave) => {
          if (activeCleanup !== cleanup) return;
          activeCleanup = null;
          if (captured) {
            captured = false;
            try {
              handle.releasePointerCapture?.(pointerId);
            } catch (_) {
            }
          }
          window.removeEventListener("pointermove", mv, true);
          window.removeEventListener("pointerup", up, true);
          window.removeEventListener("pointercancel", up, true);
          window.removeEventListener("blur", onBlur);
          if (shouldSave && moved) saveNote(note);
        };
        const up = (ue) => {
          if (ue.pointerId !== pointerId) return;
          cleanup(true);
        };
        const onBlur = () => cleanup(true);
        activeCleanup = cleanup;
        window.addEventListener("pointermove", mv, true);
        window.addEventListener("pointerup", up, true);
        window.addEventListener("pointercancel", up, true);
        window.addEventListener("blur", onBlur);
      });
    }
    function resize(el, note, rz) {
      if (!rz) return;
      let activeResizeCleanup = null;
      rz.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        if (activeResizeCleanup) activeResizeCleanup(false);
        e.preventDefault();
        e.stopPropagation();
        const pointerId = e.pointerId;
        let captured = false;
        try {
          if (typeof rz.setPointerCapture === "function") {
            rz.setPointerCapture(pointerId);
            captured = true;
          }
        } catch (_) {
        }
        el.classList.add("resizing");
        const sW = el.offsetWidth, sH = el.offsetHeight, sX = e.clientX, sY = e.clientY;
        const mv = (me) => {
          if (me.pointerId !== pointerId) return;
          if (me.cancelable) me.preventDefault();
          const minW = note.displayMode === "focus" ? 150 : 200;
          note.width = Math.max(minW, sW + (me.clientX - sX));
          note.height = Math.max(120, sH + (me.clientY - sY));
          el.style.width = `${note.width}px`;
          el.style.height = `${note.height}px`;
          if (note.scope !== "global" && note.pinned) updatePinnedPositions();
        };
        const cleanup = (shouldSave) => {
          if (activeResizeCleanup !== cleanup) return;
          activeResizeCleanup = null;
          if (captured) {
            captured = false;
            try {
              rz.releasePointerCapture?.(pointerId);
            } catch (_) {
            }
          }
          el.classList.remove("resizing");
          window.removeEventListener("pointermove", mv, true);
          window.removeEventListener("pointerup", up, true);
          window.removeEventListener("pointercancel", up, true);
          window.removeEventListener("blur", onBlur);
          if (shouldSave) saveNote(note);
        };
        const up = (ue) => {
          if (ue.pointerId !== pointerId) return;
          cleanup(true);
        };
        const onBlur = () => cleanup(true);
        activeResizeCleanup = cleanup;
        window.addEventListener("pointermove", mv, true);
        window.addEventListener("pointerup", up, true);
        window.addEventListener("pointercancel", up, true);
        window.addEventListener("blur", onBlur);
      });
    }
    let lastTarget = null;
    let lastPageRange = null;
    const KNOWN_MATH_CONTAINER_SEL = ".katex-display, .katex, mjx-container, .MathJax_Display, .MathJax, .mwe-math-element, math, .math-display, .math-block, .math-inline, .block-math, .display-math, .ztext-math, [data-tex], [data-latex], [data-math], [data-formula], [copy-text]";
    function findFormulaElement(target) {
      const baseEl = target?.nodeType === 1 ? target : target?.parentElement || target?.parentNode;
      if (!baseEl || baseEl.nodeType !== 1 || !baseEl.closest) return null;
      let cur = baseEl;
      let best = null;
      const stopTags = /* @__PURE__ */ new Set(["BODY", "HTML", "P", "LI", "TD", "TH", "ARTICLE", "SECTION", "MAIN", "BLOCKQUOTE", "UL", "OL", "TABLE", "PRE"]);
      for (let depth = 0; cur && cur.nodeType === 1 && depth < 24; depth++) {
        if (stopTags.has(cur.tagName.toUpperCase())) break;
        const parsed = extractFormulaTexFromElement2(cur);
        if (parsed && parsed.tex) best = cur;
        cur = cur.parentElement;
      }
      if (!best) {
        const mathHit = baseEl.closest(KNOWN_MATH_CONTAINER_SEL);
        if (mathHit && !stopTags.has(mathHit.tagName.toUpperCase())) {
          let up = mathHit;
          for (let depth = 0; up && up.nodeType === 1 && depth < 8; depth++) {
            if (stopTags.has(up.tagName.toUpperCase())) break;
            const parsed = extractFormulaTexFromElement2(up);
            if (parsed && parsed.tex) best = up;
            up = up.parentElement;
          }
        }
      }
      return best;
    }
    function isWebNoteFormulaOrFallbackImg(im) {
      if (!im || im.nodeType !== 1 || im.tagName !== "IMG") return true;
      if (im.classList.contains("mwe-math-fallback-image-inline") || im.classList.contains("mwe-math-fallback-image-display")) return true;
      const parsed = extractFormulaTexFromElement2(im);
      if (parsed && parsed.tex) return true;
      return false;
    }
    function findImageNearElement(el, x, y) {
      if (!el || el.nodeType !== 1) return null;
      const direct = el.tagName === "IMG" ? el : el.closest?.("img");
      if (direct && !isWebNoteFormulaOrFallbackImg(direct)) {
        return direct;
      }
      const containerStop = /* @__PURE__ */ new Set(["BODY", "HTML", "MAIN", "ARTICLE", "SECTION"]);
      let cur = el;
      for (let depth = 0; cur && cur.nodeType === 1 && depth < 3; depth++) {
        if (containerStop.has(cur.tagName.toUpperCase())) break;
        const imgs = cur.querySelectorAll ? cur.querySelectorAll("img") : [];
        for (const im of imgs) {
          if (isWebNoteFormulaOrFallbackImg(im)) continue;
          const r = im.getBoundingClientRect();
          if (r.width < 16 || r.height < 16) continue;
          if (typeof x === "number" && typeof y === "number") {
            if (x >= r.left - 2 && x <= r.right + 2 && y >= r.top - 2 && y <= r.bottom + 2) {
              return im;
            }
          } else {
            return im;
          }
        }
        cur = cur.parentElement;
      }
      return null;
    }
    function collectElementsAtPointDeep(x, y) {
      const collected = [];
      const seen = /* @__PURE__ */ new Set();
      const pushEl = (el) => {
        if (!el || seen.has(el)) return;
        seen.add(el);
        collected.push(el);
      };
      const topStack = document.elementsFromPoint ? document.elementsFromPoint(x, y) : [];
      for (const el of topStack) {
        if (el.id === "webnote-shadow-host") continue;
        pushEl(el);
        let cur = el;
        let guard = 0;
        while (cur && cur.shadowRoot && guard++ < 4) {
          const inner = cur.shadowRoot.elementsFromPoint ? cur.shadowRoot.elementsFromPoint(x, y) : [];
          let nextHost = null;
          for (const sEl of inner) {
            pushEl(sEl);
            if (!nextHost && sEl !== cur && sEl.shadowRoot) nextHost = sEl;
          }
          cur = nextHost;
        }
      }
      return collected;
    }
    function resolveHoveredTargetsAtPoint() {
      if (!isPointerInPage) return { formulaEl: null, imgEl: null };
      if (lastMousePos && typeof lastMousePos.x === "number" && typeof lastMousePos.y === "number") {
        const { x, y } = lastMousePos;
        if (shadow && typeof shadow.elementsFromPoint === "function") {
          const shHits = shadow.elementsFromPoint(x, y) || [];
          if (shHits.some((n) => n?.closest?.(".webnote-sticky, .webnote-sidebar, .webnote-drawbar, #webnote-quick-capsule, .wn-ctx-menu"))) {
            return { formulaEl: null, imgEl: null };
          }
        }
        const stack = collectElementsAtPointDeep(x, y);
        let formulaEl = null;
        let imgEl = null;
        for (const el of stack) {
          if (!formulaEl) formulaEl = findFormulaElement(el);
          if (!imgEl) imgEl = findImageNearElement(el, x, y);
          if (formulaEl && imgEl) break;
        }
        if (!formulaEl && currentHoveredFormula && currentHoveredFormula.isConnected) {
          formulaEl = currentHoveredFormula;
        }
        if (!imgEl && currentHoveredImg && currentHoveredImg.isConnected) {
          imgEl = currentHoveredImg;
        }
        return { formulaEl, imgEl };
      }
      return {
        formulaEl: currentHoveredFormula && currentHoveredFormula.isConnected ? currentHoveredFormula : null,
        imgEl: currentHoveredImg && currentHoveredImg.isConnected ? currentHoveredImg : null
      };
    }
    function positionSelectedFormulaBox() {
      const box = shadow?.querySelector("#wn-formula-sel-box");
      if (!box || box.classList.contains("hidden")) return;
      if (!selectedFormulaEl || !selectedFormulaEl.isConnected) {
        clearSelectedFormulaBox();
        return;
      }
      const rect = selectedFormulaEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0 || rect.bottom < 0 || rect.top > window.innerHeight) {
        box.style.opacity = "0";
        return;
      }
      box.style.opacity = "1";
      const pad = 4;
      box.style.left = `${Math.max(2, rect.left - pad)}px`;
      box.style.top = `${Math.max(2, rect.top - pad)}px`;
      box.style.width = `${rect.width + pad * 2}px`;
      box.style.height = `${rect.height + pad * 2}px`;
      const bar = box.querySelector(".wn-formula-sel-bar");
      if (bar) {
        if (rect.top < 38) {
          bar.style.top = "auto";
          bar.style.bottom = "-30px";
        } else {
          bar.style.top = "-30px";
          bar.style.bottom = "auto";
        }
      }
    }
    function clearSelectedFormulaBox() {
      selectedFormulaEl = null;
      const box = shadow?.querySelector("#wn-formula-sel-box");
      if (box) box.classList.add("hidden");
    }
    function clipFormulaElementToActiveNote(formulaEl) {
      const f = extractFormulaTexFromElement2(formulaEl);
      if (!f || !f.tex) return false;
      const clipMd = f.block ? `$$${f.tex}$$` : `$${f.tex}$`;
      urlExclusionOverridden = true;
      if (pageNotesHidden) pageNotesHidden = false;
      applyPageNotesVisibility();
      const target = getOrActivateTargetNote();
      const noteEl = shadow?.querySelector(`#note-${target.id}`);
      if (noteEl && noteEl._wnAppendMarkdown) {
        const ok = noteEl._wnAppendMarkdown(clipMd);
        if (ok === false) return;
      } else {
        target.content = target.content ? `${target.content}

${clipMd}` : clipMd;
        saveNote(target);
      }
      updateSidebarList();
      updateBadge();
      showToast2(t2("formula.clippedToast", { title: target.title }));
      return true;
    }
    function showSelectedFormulaBox(el) {
      if (!shadow || !el || !el.isConnected) return;
      const f = extractFormulaTexFromElement2(el);
      if (!f || !f.tex) return;
      selectedFormulaEl = el;
      let box = shadow.querySelector("#wn-formula-sel-box");
      if (!box) {
        box = document.createElement("div");
        box.id = "wn-formula-sel-box";
        box.className = "hidden";
        box.innerHTML = `<div class="wn-formula-sel-bar"><button type="button" class="wn-formula-sel-btn" data-act="clip">${escapeHtml(t2("formula.clipBtn"))}</button><button type="button" class="wn-formula-sel-btn" data-act="copy">${escapeHtml(t2("formula.copyBtn"))}</button></div>`;
        box.querySelectorAll(".wn-formula-sel-btn").forEach((btn) => {
          btn.addEventListener("mousedown", (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
          });
          btn.addEventListener("click", async (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            const targetEl = selectedFormulaEl;
            if (!targetEl) return;
            if (btn.dataset.act === "clip") {
              clipFormulaElementToActiveNote(targetEl);
              clearSelectedFormulaBox();
            } else if (btn.dataset.act === "copy") {
              const parsed = extractFormulaTexFromElement2(targetEl);
              if (parsed && parsed.tex) {
                const outTex = parsed.block ? `$$${parsed.tex}$$` : `$${parsed.tex}$`;
                try {
                  await navigator.clipboard.writeText(outTex);
                } catch (_) {
                }
                showToast2(t2("formula.copiedToast"));
              }
              clearSelectedFormulaBox();
            }
          });
        });
        shadow.appendChild(box);
        shadow.addEventListener("mousedown", (ev) => {
          if (selectedFormulaEl && !ev.target?.closest?.("#wn-formula-sel-box")) {
            clearSelectedFormulaBox();
          }
        }, true);
      }
      box.classList.remove("hidden");
      positionSelectedFormulaBox();
    }
    window.addEventListener("scroll", positionSelectedFormulaBox, { passive: true, signal: lifecycleSignal });
    document.addEventListener("mouseover", (e) => {
      const host = document.querySelector("#webnote-shadow-host");
      if (host && (e.target === host || host.contains(e.target))) {
        isPointerInPage = false;
        return;
      }
      isPointerInPage = true;
      if (typeof e.clientX === "number" && typeof e.clientY === "number") {
        lastMousePos = { x: e.clientX, y: e.clientY };
      }
      currentHoveredFormula = findFormulaElement(e.target);
      currentHoveredImg = findImageNearElement(e.target, e.clientX, e.clientY);
    }, { passive: true, signal: lifecycleSignal });
    document.documentElement.addEventListener("mouseleave", () => {
      isPointerInPage = false;
      currentHoveredImg = null;
      currentHoveredFormula = null;
    }, { passive: true, signal: lifecycleSignal });
    document.addEventListener("mousedown", (e) => {
      if (e.button !== 0) return;
      const host = document.querySelector("#webnote-shadow-host");
      if (host && (e.target === host || host.contains(e.target))) return;
      const fEl = findFormulaElement(e.target);
      if (fEl) {
        formulaDragCandidate = { el: fEl, x: e.clientX, y: e.clientY };
      } else {
        formulaDragCandidate = null;
        if (selectedFormulaEl) clearSelectedFormulaBox();
      }
    }, { capture: true, signal: lifecycleSignal });
    document.addEventListener("mouseup", (e) => {
      if (!formulaDragCandidate) return;
      const cand = formulaDragCandidate;
      formulaDragCandidate = null;
      const dragDist = Math.hypot(e.clientX - cand.x, e.clientY - cand.y);
      const sel = window.getSelection();
      const selCollapsed = !sel || sel.isCollapsed || sel.toString().trim().length === 0;
      if (selCollapsed && dragDist >= 6 || e.altKey && dragDist < 6) {
        showSelectedFormulaBox(cand.el);
      }
    }, { capture: true, signal: lifecycleSignal });
    let lastSelectionSnapshot = null;
    let lastPageMouseDownAt = 0;
    document.addEventListener("mousedown", (e) => {
      const host = document.querySelector("#webnote-shadow-host");
      if (!host || !host.contains(e.target)) lastPageMouseDownAt = Date.now();
    }, { capture: true, signal: lifecycleSignal });
    function getDeepWebpageSelection() {
      const host = document.querySelector("#webnote-shadow-host");
      const isNodeInWebNote = (node) => !!(host && node && (node === host || host.contains(node)));
      const hasRichContent = (range, text) => {
        if (text && text.trim().length > 0) return true;
        try {
          const frag = range.cloneContents();
          return !!(frag.querySelector("img, .katex, .katex-display, mjx-container, .mwe-math-element, .MathJax, .MathJax_Display, math, .math-inline, .math-display, .math-block, [copy-text]") || Array.from(frag.querySelectorAll("*")).some((el) => isMathContainerEl(el) || !!findEmbeddedLatexAttr(el, false)));
        } catch (_) {
          return false;
        }
      };
      try {
        const sel = window.getSelection();
        if (sel && sel.rangeCount > 0 && !sel.isCollapsed) {
          const r = sel.getRangeAt(0);
          const t3 = sel.toString();
          if (!isNodeInWebNote(r.commonAncestorContainer) && hasRichContent(r, t3)) {
            return { range: r, text: t3, selection: sel };
          }
        }
      } catch (_) {
      }
      const visitedRoots = /* @__PURE__ */ new Set();
      const tryShadowRoot = (sr) => {
        if (!sr || visitedRoots.has(sr) || sr === shadow) return null;
        visitedRoots.add(sr);
        if (typeof sr.getSelection === "function") {
          try {
            const s = sr.getSelection();
            if (s && s.rangeCount > 0 && !s.isCollapsed) {
              const r = s.getRangeAt(0);
              const t3 = s.toString();
              if (hasRichContent(r, t3)) return { range: r, text: t3, selection: s };
            }
          } catch (_) {
          }
        }
        if (sr.activeElement?.shadowRoot) {
          const deeper = tryShadowRoot(sr.activeElement.shadowRoot);
          if (deeper) return deeper;
        }
        return null;
      };
      let ae = document.activeElement;
      let guard = 0;
      while (ae && ae !== host && ae.shadowRoot && guard++ < 5) {
        const res = tryShadowRoot(ae.shadowRoot);
        if (res) return res;
        ae = ae.shadowRoot.activeElement;
      }
      if (lastMousePos && typeof lastMousePos.x === "number") {
        const stack = collectElementsAtPointDeep(lastMousePos.x, lastMousePos.y);
        for (const el of stack) {
          if (el.shadowRoot) {
            const res = tryShadowRoot(el.shadowRoot);
            if (res) return res;
          }
        }
      }
      const activeField = ae && !isNodeInWebNote(ae) ? ae : document.activeElement;
      if (activeField && !isNodeInWebNote(activeField) && (activeField.tagName === "TEXTAREA" || activeField.tagName === "INPUT" && /^(?:text|search|url|tel|email|)$/i.test(activeField.type || "text"))) {
        try {
          const start = activeField.selectionStart;
          const end = activeField.selectionEnd;
          if (typeof start === "number" && typeof end === "number" && end > start) {
            const txt = (activeField.value || "").slice(start, end);
            if (txt.trim()) return { range: null, text: txt };
          }
        } catch (_) {
        }
      }
      return null;
    }
    document.addEventListener("selectionchange", () => {
      const sel = window.getSelection();
      const host = document.querySelector("#webnote-shadow-host");
      if (!sel || sel.rangeCount === 0 || sel.isCollapsed) {
        const pageHasFocus = typeof document.hasFocus === "function" ? document.hasFocus() : true;
        const activeIsHost = document.activeElement && (document.activeElement === host || host?.contains(document.activeElement));
        if (pageHasFocus && !activeIsHost) {
          lastSelectionSnapshot = null;
        }
        return;
      }
      const text = sel.toString();
      if (!text.trim()) return;
      if (host && host.contains(sel.anchorNode)) return;
      lastSelectionSnapshot = { range: sel.getRangeAt(0).cloneRange(), text, t: Date.now(), consumed: false };
    }, { signal: lifecycleSignal });
    window.addEventListener("keydown", async (e) => {
      const host = document.querySelector("#webnote-shadow-host");
      const inShadowHost = !!(host && (e.target === host || host.contains(e.target) || e.composedPath && e.composedPath().some((n) => n === host)));
      if (!inShadowHost && selectedFormulaEl && selectedFormulaEl.isConnected) {
        if (e.key === "Escape") {
          clearSelectedFormulaBox();
        } else if ((e.ctrlKey || e.metaKey) && !e.altKey && normalizeShortcutKey(e) === "c") {
          const sel = window.getSelection();
          if (!sel || sel.isCollapsed || sel.toString().trim().length === 0) {
            const parsed = extractFormulaTexFromElement2(selectedFormulaEl);
            if (parsed && parsed.tex) {
              e.preventDefault();
              const outTex = parsed.block ? `$$${parsed.tex}$$` : `$${parsed.tex}$`;
              try {
                await navigator.clipboard.writeText(outTex);
              } catch (_) {
              }
              showToast2(t2("formula.copiedToast"));
              clearSelectedFormulaBox();
              return;
            }
          }
        }
      }
      scheduleShadowClipboardKeydownFallback(e, {
        st: state,
        shActive: inShadowHost ? shadow?.activeElement : null,
        inShadowHost,
        getShadowSelection: getShadowSelection2,
        readRawClipboardPayload,
        insertPlainTextIntoControl
      });
    }, { capture: true, signal: lifecycleSignal });
    document.addEventListener("contextmenu", (e) => {
      lastTarget = e.target;
      const host = document.querySelector("#webnote-shadow-host");
      if (!host || !host.contains(e.target)) {
        lastImageTarget = findImageNearElement(e.target, e.clientX, e.clientY);
        lastFormulaTarget = findFormulaElement(e.target);
      }
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0 && !sel.isCollapsed) {
        lastPageRange = sel.getRangeAt(0).cloneRange();
      } else {
        lastPageRange = null;
      }
    }, { capture: true, signal: lifecycleSignal });
    function addHighlight(text) {
      if (!text || !String(text).trim()) return;
      const id = createHighlightId();
      const color = normalizeHighlightColor(activeColor);
      let prefix = "";
      let suffix = "";
      if (lastPageRange) {
        try {
          const ctxRoot = lastPageRange.commonAncestorContainer?.getRootNode?.()?.body || document.body;
          if (ctxRoot && ctxRoot.contains?.(lastPageRange.startContainer) && ctxRoot.contains?.(lastPageRange.endContainer)) {
            const pre = document.createRange();
            pre.setStart(ctxRoot, 0);
            pre.setEnd(lastPageRange.startContainer, lastPageRange.startOffset);
            prefix = pre.toString().slice(-24);
            const post = document.createRange();
            post.setStart(lastPageRange.endContainer, lastPageRange.endOffset);
            post.setEnd(ctxRoot, ctxRoot.childNodes.length);
            suffix = post.toString().slice(0, 24);
          }
        } catch (_) {
        }
      }
      const hl = { id, url: normUrl(location.href), text, color, prefix, suffix };
      let wrapped = 0;
      if (lastPageRange) {
        wrapped = applyHighlightRange(lastPageRange, hl);
      }
      if (!wrapped) {
        wrapped = paintHighlight(hl);
      }
      if (!wrapped) return;
      saveDrawingSnapshot();
      highlights.push(hl);
      saveHighlights();
      syncHighlightKeepAliveObserver();
    }
    function removeHighlight(id, { recordUndo = true } = {}) {
      const exists = highlights.some((h) => h.id === id);
      if (recordUndo && exists) saveDrawingSnapshot();
      highlights = highlights.filter((h) => h.id !== id);
      saveHighlights();
      queryAllHighlightEls(`[data-wn="${id}"]`).forEach((s) => {
        const parent = s.parentNode;
        s.replaceWith(...s.childNodes);
        parent?.normalize?.();
      });
      syncHighlightKeepAliveObserver();
    }
    function unwrapHighlights() {
      queryAllHighlightEls(".webnote-hl").forEach((s) => {
        const parent = s.parentNode;
        if (!parent) return;
        while (s.firstChild) parent.insertBefore(s.firstChild, s);
        s.remove();
        parent.normalize();
      });
    }
    let restoreHlTimers = [];
    let hlKeepAliveObserver = null;
    let hlKeepAliveDebounce = null;
    let isRestoringHighlights = false;
    function paintMissingPageHighlights() {
      const cur = normUrl(location.href);
      const pageHls = highlights.filter((h) => normUrl(h.url) === cur);
      if (!pageHls.length) return true;
      isRestoringHighlights = true;
      let allMounted = true;
      try {
        for (const hl of pageHls) {
          if (!hasHighlightInDom(hl.id)) {
            paintHighlight(hl);
          }
          if (!hasHighlightInDom(hl.id)) allMounted = false;
        }
        if (pageNotesHidden || isUrlExcluded() && !urlExclusionOverridden) {
          applyPageNotesVisibility();
        }
      } finally {
        isRestoringHighlights = false;
      }
      return allMounted;
    }
    function syncHighlightKeepAliveObserver() {
      const cur = normUrl(location.href);
      const hasPageHls = highlights.some((h) => normUrl(h.url) === cur);
      if (!hasPageHls) {
        clearTimeout(hlKeepAliveDebounce);
        hlKeepAliveDebounce = null;
        if (hlKeepAliveObserver) {
          hlKeepAliveObserver.disconnect();
          hlKeepAliveObserver = null;
        }
        return;
      }
      if (hlKeepAliveObserver || !document.body || typeof MutationObserver !== "function") return;
      hlKeepAliveObserver = new MutationObserver((mutations) => {
        if (isRestoringHighlights) return;
        const relevant = mutations.some((m) => {
          const t3 = m.target;
          if (!t3) return false;
          if (t3.id === "webnote-shadow-host" || t3.closest?.("#webnote-shadow-host")) return false;
          return true;
        });
        if (!relevant) return;
        clearTimeout(hlKeepAliveDebounce);
        hlKeepAliveDebounce = setTimeout(() => {
          const nowCur = normUrl(location.href);
          if (!highlights.some((h) => normUrl(h.url) === nowCur)) {
            syncHighlightKeepAliveObserver();
            return;
          }
          paintMissingPageHighlights();
        }, 750);
      });
      hlKeepAliveObserver.observe(document.body, { childList: true, subtree: true });
    }
    function restoreHighlights() {
      restoreHlTimers.forEach((t3) => clearTimeout(t3));
      restoreHlTimers = [];
      syncHighlightKeepAliveObserver();
      if (paintMissingPageHighlights()) return;
      const delays = [350, 1200, 2600];
      delays.forEach((ms) => {
        const tid = setTimeout(() => {
          if (paintMissingPageHighlights()) {
            restoreHlTimers.forEach((t3) => clearTimeout(t3));
            restoreHlTimers = [];
          }
        }, ms);
        restoreHlTimers.push(tid);
      });
    }
    function saveHighlights() {
      const cur = normUrl(location.href);
      return enqueueStorageWrite(async () => {
        const data = await chrome.storage.local.get("highlights");
        const others = (data.highlights || []).filter((h) => normUrl(h.url) !== cur);
        const localHl = highlights.filter((h) => normUrl(h.url) === cur);
        const merged = [...others, ...localHl];
        highlights = merged;
        await chrome.storage.local.set({ highlights: merged });
      });
    }
    function toggleSidebar() {
      const sb = shadow.querySelector("#webnote-sidebar");
      if (!sb.classList.contains("animated")) {
        void sb.offsetWidth;
        sb.classList.add("animated");
      }
      const h = sb.classList.toggle("hidden");
      if (!h) updateSidebarList();
    }
    function updateSidebarList(query = "") {
      if (!shadow) return;
      const list = shadow.querySelector(".sb-notes");
      if (!list) return;
      const q = query.toLowerCase();
      const cur = normUrl(location.href);
      let visible = [...globalNotes, ...notes.filter((n) => normUrl(n.url) === cur)].filter((n) => !q || n.title.toLowerCase().includes(q) || markdownToPlainPreview(n.content, 5e3).toLowerCase().includes(q) || n.tags.some((t3) => t3.toLowerCase().includes(q)));
      if (!visible.length) {
        list.innerHTML = `<div class="sb-empty">${escapeHtml(q ? t2("sidebar.emptySearch") : t2("sidebar.emptyPage"))}</div>`;
        return;
      }
      if (sidebarSort === "date-desc") {
        visible.sort((a, b) => parseInt(b.id) - parseInt(a.id));
      } else if (sidebarSort === "date-asc") {
        visible.sort((a, b) => parseInt(a.id) - parseInt(b.id));
      } else if (sidebarSort === "alpha") {
        visible.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
      } else if (sidebarSort === "manual") {
        visible.sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
      }
      let groups = {};
      if (sidebarGroup === "none") {
        groups[t2("sidebar.allNotes")] = visible;
      } else if (sidebarGroup === "tags") {
        const uncat = t2("sidebar.uncategorized");
        visible.forEach((n) => {
          if (!n.tags || n.tags.length === 0) {
            if (!groups[uncat]) groups[uncat] = [];
            groups[uncat].push(n);
          } else {
            n.tags.forEach((t3) => {
              const key = `#${t3}`;
              if (!groups[key]) groups[key] = [];
              groups[key].push(n);
            });
          }
        });
      } else if (sidebarGroup === "month") {
        const formatter = new Intl.DateTimeFormat(getLocale(), { year: "numeric", month: "long" });
        visible.forEach((n) => {
          const d = new Date(parseInt(n.id));
          const key = formatter.format(d);
          if (!groups[key]) groups[key] = [];
          groups[key].push(n);
        });
      }
      list.innerHTML = "";
      const dndEnabled = sidebarSort === "manual" && sidebarGroup === "none" && !q;
      Object.keys(groups).forEach((gKey) => {
        if (sidebarGroup !== "none") {
          const h = document.createElement("div");
          h.className = "sb-group-header";
          h.textContent = gKey;
          list.appendChild(h);
        }
        groups[gKey].forEach((note) => {
          const item = document.createElement("div");
          item.className = "sb-item";
          if (dndEnabled) {
            item.draggable = true;
            item.dataset.nid = note.id;
            item.ondragstart = (e) => {
              e.dataTransfer.setData("text/plain", note.id);
              item.classList.add("dragging");
            };
            item.ondragend = () => item.classList.remove("dragging");
            item.ondragover = (e) => {
              e.preventDefault();
              item.style.borderTop = "2px solid #6366f1";
            };
            item.ondragleave = () => item.style.borderTop = "";
            item.ondrop = (e) => {
              e.preventDefault();
              item.style.borderTop = "";
              const dragId = e.dataTransfer.getData("text/plain");
              if (dragId === note.id) return;
              const dragIdx = visible.findIndex((n) => n.id === dragId);
              const dropIdx = visible.findIndex((n) => n.id === note.id);
              const [dragNote] = visible.splice(dragIdx, 1);
              visible.splice(dropIdx, 0, dragNote);
              visible.forEach((n, i) => n.orderIndex = i);
              saveNotes();
              updateSidebarList(query);
            };
          }
          const tags = (note.tags || []).map((t3) => `<span class="sb-tag">#${escapeHtml(t3)}</span>`).join(" ");
          const preview = markdownToPlainPreview(note.content, 64) || t2("sidebar.emptyNote");
          item.innerHTML = `
        <div class="sb-item-top">
          <div class="sb-item-title">${note.pinned ? ICONS.pinned : ""}${escapeHtml(note.title || t2("sidebar.untitled"))}</div>
          <div class="sb-item-actions">
            <div class="sb-item-action edit" title="${escapeHtml(t2("sidebar.rename"))}">${ICONS.pen}</div>
            <div class="sb-item-action del" title="${escapeHtml(t2("sidebar.delete"))}">${ICONS.trash}</div>
          </div>
        </div>
        ${tags ? `<div class="sb-item-tags">${tags}</div>` : ""}
        <div class="sb-item-preview">${escapeHtml(preview)}</div>`;
          item.onclick = (e) => {
            if (e.target.closest(".sb-item-action")) return;
            if (note.displayMode !== "full") {
              note.displayMode = "full";
              const el2 = shadow.querySelector(`#note-${note.id}`);
              if (el2) {
                applyStyle(el2, note);
                positionNote(el2, note);
              }
              saveNote(note);
            }
            const el = shadow.querySelector(`#note-${note.id}`);
            if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
          };
          item.querySelector(".edit").onclick = (e) => {
            e.stopPropagation();
            if (note.displayMode !== "full") {
              note.displayMode = "full";
              saveNote(note);
              const el2 = shadow.querySelector(`#note-${note.id}`);
              if (el2) {
                applyStyle(el2, note);
                positionNote(el2, note);
              }
            }
            const el = shadow.querySelector(`#note-${note.id}`);
            if (el) {
              el.scrollIntoView({ behavior: "smooth", block: "center" });
              if (typeof el._wnStartTitleRename === "function") {
                el._wnStartTitleRename({ selectAll: true });
              }
            }
          };
          item.querySelector(".del").onclick = (e) => {
            e.stopPropagation();
            const wasGlobal = note.scope === "global";
            notes = notes.filter((n) => n.id !== note.id);
            globalNotes = globalNotes.filter((n) => n.id !== note.id);
            const el = shadow.querySelector(`#note-${note.id}`);
            destroyNoteElement(el);
            if (wasGlobal) saveGlobalNotes();
            else savePageNotes();
            updateSidebarList(query);
            updateBadge();
          };
          list.appendChild(item);
        });
      });
    }
    function destroyNoteElement(el) {
      if (!el) return;
      try {
        el._wnDestroy?.();
      } catch (_) {
      }
      el.remove();
    }
    function renderPageNotes() {
      const cur = normUrl(location.href);
      notes.filter((n) => normUrl(n.url) === cur).forEach(renderNote);
      globalNotes.forEach(renderNote);
    }
    const {
      enqueueStorageWrite,
      syncGlobalNotesFromStorage,
      syncPageNotesFromStorage,
      deleteNoteInstance,
      saveGlobalNotes,
      savePageNotes,
      saveNote,
      saveNotes,
      saveSidebarPrefs,
      saveToolbarState,
      saveDrawings,
      bindStorageChangeListener
    } = createStorageSyncController({
      getShadow: () => shadow,
      getNotes: () => notes,
      setNotes: (v) => {
        notes = v;
      },
      getGlobalNotes: () => globalNotes,
      setGlobalNotes: (v) => {
        globalNotes = v;
      },
      getHighlights: () => highlights,
      setHighlights: (v) => {
        highlights = v;
      },
      getDrawings: () => drawings,
      setDrawings: (v) => {
        drawings = v;
      },
      getRules: () => rules,
      setRules: (v) => {
        rules = v;
      },
      getToolbarState: () => toolbarState,
      setToolbarState: (v) => {
        toolbarState = v;
      },
      getSidebarPrefs: () => ({ sidebarSort, sidebarGroup }),
      getVideoSourcePrefs: () => videoSourcePrefs,
      setVideoSourcePrefs: (v) => {
        videoSourcePrefs = v;
      },
      getOnboardingTourActive: () => onboardingTourActive,
      setOnboardingPending: (v) => {
        onboardingPending = v;
      },
      setOnboardingDone: (v) => {
        onboardingDone = v;
      },
      isToolbarDragging: () => isToolbarDragging,
      isExtensionContextValid,
      cleanupOnContextInvalidated,
      destroyNoteElement,
      renderNote,
      applyPageNotesVisibility,
      applyToolbarStateToDOM,
      updateSidebarList,
      updateBadge,
      unwrapHighlights,
      restoreHighlights,
      renderDrawings: (...a) => renderDrawings(...a),
      syncDemoNoteLocale: (...a) => syncDemoNoteLocale(...a),
      applyContentI18n
    });
    bindStorageChangeListener();
    function updateBadge() {
    }
    function selector(el) {
      if (!el || el === document.body) return "body";
      if (el.id) return `#${el.id}`;
      const path = [];
      while (el && el.parentElement && el.tagName !== "BODY") {
        const i = Array.from(el.parentElement.children).indexOf(el) + 1;
        path.unshift(`${el.tagName.toLowerCase()}:nth-child(${i})`);
        el = el.parentElement;
      }
      return path.join(" > ");
    }
    const { renderDrawings } = createDrawingRenderer({
      getShadow: () => shadow,
      getDrawings: () => drawings,
      setDrawings: (v) => {
        drawings = v;
      },
      getActiveTool: () => activeTool,
      getSelectedDrawingId: () => selectedDrawingId,
      setSelectedDrawingId: (v) => {
        selectedDrawingId = v;
      },
      isEraserDragging: () => isEraserDragging,
      makeClipId,
      saveDrawingSnapshot,
      getPageAnnotations,
      saveDrawings,
      syncDrawingScrollTransforms
    });
    function setupDrawingBoard(svg, bar) {
      svg.style.width = "100vw";
      svg.style.height = "100vh";
      svg.style.overflow = "visible";
      svg.style.pointerEvents = "none";
      svg.classList.add("wn-passthrough");
      setupDrawingToolbar({
        svg,
        bar,
        shadow,
        lifecycleSignal,
        annotationHistory,
        getActiveTool: () => activeTool,
        setActiveTool: (v) => {
          activeTool = v;
        },
        setActiveColor: (v) => {
          activeColor = v;
        },
        getSelectedDrawingId: () => selectedDrawingId,
        setSelectedDrawingId: (v) => {
          selectedDrawingId = v;
        },
        getToolbarState: () => toolbarState,
        setIsToolbarDragging: (v) => {
          isToolbarDragging = v;
        },
        getDrawings: () => drawings,
        setDrawings: (v) => {
          drawings = v;
        },
        getHighlights: () => highlights,
        setHighlights: (v) => {
          highlights = v;
        },
        getOnboardingPending: () => onboardingPending,
        getOnboardingDone: () => onboardingDone,
        getOnboardingTourActive: () => onboardingTourActive,
        startOnboardingTour: () => startOnboardingTour(),
        getDeepWebpageSelection,
        setLastPageRange: (v) => {
          lastPageRange = v;
        },
        addHighlight,
        unwrapHighlights,
        saveHighlights,
        syncHighlightKeepAliveObserver,
        saveDrawingSnapshot,
        saveDrawings,
        renderDrawings: (...a) => renderDrawings(...a),
        closeDropdowns,
        measureToolbarExpandedSize,
        getClampedToolbarCoords,
        saveToolbarState,
        toggleSidebar,
        bindLongPressPlus,
        createNote,
        performUndo,
        performRedo,
        startScreenshotMode: () => startScreenshotMode()
      });
      setupDrawingSurface({
        svg,
        lifecycleSignal,
        getActiveTool: () => activeTool,
        getActiveColor: () => activeColor,
        getSelectedDrawingId: () => selectedDrawingId,
        setSelectedDrawingId: (v) => {
          selectedDrawingId = v;
        },
        isEraserDragging: () => isEraserDragging,
        setIsEraserDragging: (v) => {
          isEraserDragging = v;
        },
        getDrawings: () => drawings,
        scrollContainerCache,
        collectElementsAtPointDeep,
        removeHighlight,
        saveDrawingSnapshot,
        saveDrawings,
        renderDrawings: (...a) => renderDrawings(...a)
      });
    }
    let pageNotesHidden = false;
    function ensureHighlightHideStyle() {
      if (document.getElementById("wn-hl-hide-style")) return;
      const st = document.createElement("style");
      st.id = "wn-hl-hide-style";
      st.textContent = ".webnote-hl.wn-hl-hidden { background-color: transparent !important; border-bottom-color: transparent !important; box-shadow: none !important; }";
      (document.head || document.documentElement).appendChild(st);
    }
    function applyPageNotesVisibility() {
      if (!shadow) return;
      ensureHighlightHideStyle();
      const shouldHideAnnotations = pageNotesHidden || isUrlExcluded() && !urlExclusionOverridden;
      shadow.querySelectorAll(".webnote-sticky").forEach((el) => {
        el.classList.toggle("wn-page-hidden", shouldHideAnnotations);
      });
      const svgBoard = shadow.querySelector("#webnote-drawing-board");
      if (svgBoard) svgBoard.classList.toggle("wn-page-hidden", shouldHideAnnotations);
      queryAllHighlightEls(".webnote-hl").forEach((hl) => {
        hl.classList.toggle("wn-hl-hidden", shouldHideAnnotations);
      });
      const bar = shadow.querySelector("#webnote-drawbar");
      if (bar) {
        const showBar = !toolbarState.hidden && (!isUrlExcluded() || urlExclusionOverridden);
        bar.style.display = showBar ? "flex" : "none";
      }
    }
    chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
      (async () => {
        try {
          if (!initDone && initPromise) {
            await initPromise;
          }
          ensureHostAttached();
          if (msg.action === "TOGGLE_QUICK_CAPSULE") {
            const qc = shadow?.querySelector("#webnote-quick-capsule");
            if (qc) {
              shadow.appendChild(qc);
              if (onboardingPending && !onboardingDone && !onboardingTourActive) {
                qc.classList.remove("hidden");
                if (qc._syncEye) qc._syncEye();
                startOnboardingTour();
              } else {
                qc.classList.toggle("hidden");
                if (qc._syncEye) qc._syncEye();
              }
            }
            reply({ ok: true });
            return;
          }
          if (msg.action === "START_ONBOARDING_TOUR") {
            startOnboardingTour({ force: true });
            reply({ ok: true });
            return;
          }
          if (msg.action === "GET_NOTES_VISIBILITY") {
            reply({ ok: true, hidden: pageNotesHidden });
            return;
          }
          if (msg.action === "TOGGLE_PAGE_NOTES") {
            pageNotesHidden = !pageNotesHidden;
            if (!pageNotesHidden && isUrlExcluded()) urlExclusionOverridden = true;
            applyPageNotesVisibility();
            const qc = shadow?.querySelector("#webnote-quick-capsule");
            if (qc?._syncEye) qc._syncEye();
            reply({ ok: true, hidden: pageNotesHidden });
            return;
          }
          if (msg.action === "ADD_NOTE") {
            createStandardPageNoteAtLastTarget(msg.text || "", msg.scope === "global" ? "global" : "page");
          } else if (msg.action === "ADD_FOCUS_NOTE_AT_CURSOR") {
            createFocusNoteAtCursor();
          } else if (msg.action === "CLIP_TO_NOTE") {
            await clipToActiveNote(msg);
          } else if (msg.action === "CLIP_FROM_CLIPBOARD") {
            await clipFromClipboardToActiveNote();
          } else if (msg.action === "VIDEO_SCREENSHOT") {
            await triggerVideoScreenshot({ forcePicker: false });
          } else if (msg.action === "VIDEO_RESELECT_AND_CAPTURE") {
            await triggerVideoScreenshot({ forcePicker: true });
          } else if (msg.action === "ADD_HIGHLIGHT") {
            urlExclusionOverridden = true;
            applyPageNotesVisibility();
            addHighlight(msg.text);
          } else if (msg.action === "TOGGLE_TOOLBAR") {
            urlExclusionOverridden = true;
            toolbarState.hidden = !toolbarState.hidden;
            saveToolbarState();
            applyToolbarStateToDOM(shadow?.querySelector("#webnote-drawbar"));
          }
          reply({ ok: true });
        } catch (err) {
          console.warn("[WebNote] Message handler error:", err);
          reply({ ok: false, error: err?.message || "Error" });
        }
      })();
      return true;
    });
    let navWatchersBound = false;
    let urlCheckTimer = null;
    function cleanupOnContextInvalidated() {
      if (contextInvalidated) return;
      contextInvalidated = true;
      if (urlCheckTimer) {
        clearInterval(urlCheckTimer);
        urlCheckTimer = null;
      }
      if (scrollSyncRaf !== null) {
        try {
          cancelAnimationFrame(scrollSyncRaf);
        } catch (_) {
        }
        scrollSyncRaf = null;
      }
      restoreHlTimers.forEach((tid) => clearTimeout(tid));
      restoreHlTimers = [];
      if (hlKeepAliveDebounce) {
        clearTimeout(hlKeepAliveDebounce);
        hlKeepAliveDebounce = null;
      }
      if (hostObserver) {
        try {
          hostObserver.disconnect();
        } catch (_) {
        }
        hostObserver = null;
      }
      if (hlKeepAliveObserver) {
        try {
          hlKeepAliveObserver.disconnect();
        } catch (_) {
        }
        hlKeepAliveObserver = null;
      }
      try {
        cancelPendingAutoSeek();
      } catch (_) {
      }
      try {
        endOnboardingTour({ markDone: false, keepDemoNote: false });
      } catch (_) {
      }
      if (shadow) {
        shadow.querySelectorAll(".webnote-sticky").forEach(destroyNoteElement);
      }
      const ownedHost = document.querySelector(`#webnote-shadow-host[data-wn-instance="${WN_INSTANCE_ID2}"]`);
      if (ownedHost) ownedHost.remove();
      shadow = null;
      scrollContainerCache.clear();
      try {
        lifecycleAbort.abort();
      } catch (_) {
      }
      window.hasWebNoteInjected = false;
    }
    function checkUrlChange() {
      if (!chrome?.runtime?.id) {
        cleanupOnContextInvalidated();
        return;
      }
      const nextNorm = normUrl(location.href);
      if (nextNorm === lastNormUrl) {
        applyPendingUrlTimestampSeek();
        return;
      }
      lastNormUrl = nextNorm;
      lockedVideoState = null;
      scrollContainerCache.clear();
      annotationHistory.releaseOwnership();
      urlExclusionOverridden = false;
      ensureHostAttached();
      if (shadow) {
        shadow.querySelectorAll('.webnote-sticky[data-scope="page"]').forEach(destroyNoteElement);
      }
      unwrapHighlights();
      renderPageNotes();
      applyPageNotesVisibility();
      applyToolbarStateToDOM(shadow?.querySelector("#webnote-drawbar"), { instant: true });
      restoreHighlights();
      renderDrawings(true);
      updateSidebarList();
      updateBadge();
      applyPendingUrlTimestampSeek();
    }
    async function refreshFromStorage() {
      if (!isExtensionContextValid()) {
        cleanupOnContextInvalidated();
        return;
      }
      if (!initDone) return;
      try {
        ensureHostAttached();
        const data = await chrome.storage.local.get(["notes", "global_notes", "highlights", "drawings", "rules", "toolbarState"]);
        const prevRulesJson = canonicalJson(rules);
        rules = data.rules || { hiddenUrls: [] };
        const rulesChanged = canonicalJson(rules) !== prevRulesJson;
        let toolbarChanged = false;
        if (data.toolbarState && typeof data.toolbarState === "object" && !isToolbarDragging) {
          const nextToolbar = { x: null, y: 20, min: true, vert: false, hidden: false, ...data.toolbarState };
          if (canonicalJson(nextToolbar) !== canonicalJson(toolbarState)) {
            toolbarState = nextToolbar;
            toolbarChanged = true;
          }
        }
        const cur = normUrl(location.href);
        const prevHlJson = canonicalJson(highlights.filter((h) => normUrl(h.url) === cur));
        highlights = data.highlights || [];
        const nextHlJson = canonicalJson(highlights.filter((h) => normUrl(h.url) === cur));
        drawings = data.drawings || [];
        syncGlobalNotesFromStorage(data.global_notes || []);
        syncPageNotesFromStorage(data.notes || []);
        applyPageNotesVisibility();
        if (toolbarChanged || rulesChanged) {
          applyToolbarStateToDOM(shadow?.querySelector("#webnote-drawbar"), { instant: true });
        }
        if (nextHlJson !== prevHlJson) {
          unwrapHighlights();
          restoreHighlights();
        }
        renderDrawings();
        updateBadge();
      } catch (_) {
      }
    }
    function initNavigationWatchers() {
      if (navWatchersBound) return;
      navWatchersBound = true;
      window.addEventListener("popstate", checkUrlChange, { signal: lifecycleSignal });
      window.addEventListener("hashchange", checkUrlChange, { signal: lifecycleSignal });
      window.addEventListener("pageshow", refreshFromStorage, { signal: lifecycleSignal });
      document.addEventListener("prerenderingchange", () => {
        handleWindowResize();
        refreshFromStorage();
      }, { signal: lifecycleSignal });
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") {
          refreshFromStorage();
          refreshBoundCommands();
        }
      }, { signal: lifecycleSignal });
      if (urlCheckTimer) clearInterval(urlCheckTimer);
      urlCheckTimer = setInterval(checkUrlChange, 1e3);
    }
    Object.defineProperty(state, "activeNoteId", { get() {
      return activeNoteId;
    }, set(v) {
      activeNoteId = v;
    }, configurable: true });
    Object.defineProperty(state, "boundCommands", { get() {
      return boundCommands;
    }, set(v) {
      boundCommands = v;
    }, configurable: true });
    Object.defineProperty(state, "globalNotes", { get() {
      return globalNotes;
    }, set(v) {
      globalNotes = v;
    }, configurable: true });
    Object.defineProperty(state, "highlights", { get() {
      return highlights;
    }, set(v) {
      highlights = v;
    }, configurable: true });
    Object.defineProperty(state, "isPointerInPage", { get() {
      return isPointerInPage;
    }, set(v) {
      isPointerInPage = v;
    }, configurable: true });
    Object.defineProperty(state, "lastClipTriggerAt", { get() {
      return lastClipTriggerAt;
    }, set(v) {
      lastClipTriggerAt = v;
    }, configurable: true });
    Object.defineProperty(state, "lastFormulaTarget", { get() {
      return lastFormulaTarget;
    }, set(v) {
      lastFormulaTarget = v;
    }, configurable: true });
    Object.defineProperty(state, "lastImageTarget", { get() {
      return lastImageTarget;
    }, set(v) {
      lastImageTarget = v;
    }, configurable: true });
    Object.defineProperty(state, "lastPageMouseDownAt", { get() {
      return lastPageMouseDownAt;
    }, set(v) {
      lastPageMouseDownAt = v;
    }, configurable: true });
    Object.defineProperty(state, "lastPageRange", { get() {
      return lastPageRange;
    }, set(v) {
      lastPageRange = v;
    }, configurable: true });
    Object.defineProperty(state, "lastSelectionSnapshot", { get() {
      return lastSelectionSnapshot;
    }, set(v) {
      lastSelectionSnapshot = v;
    }, configurable: true });
    Object.defineProperty(state, "lastTarget", { get() {
      return lastTarget;
    }, set(v) {
      lastTarget = v;
    }, configurable: true });
    Object.defineProperty(state, "lockedVideoState", { get() {
      return lockedVideoState;
    }, set(v) {
      lockedVideoState = v;
    }, configurable: true });
    Object.defineProperty(state, "notes", { get() {
      return notes;
    }, set(v) {
      notes = v;
    }, configurable: true });
    Object.defineProperty(state, "onboardingDone", { get() {
      return onboardingDone;
    }, set(v) {
      onboardingDone = v;
    }, configurable: true });
    Object.defineProperty(state, "onboardingPending", { get() {
      return onboardingPending;
    }, set(v) {
      onboardingPending = v;
    }, configurable: true });
    Object.defineProperty(state, "onboardingTourActive", { get() {
      return onboardingTourActive;
    }, set(v) {
      onboardingTourActive = v;
    }, configurable: true });
    Object.defineProperty(state, "onboardingTourState", { get() {
      return onboardingTourState;
    }, set(v) {
      onboardingTourState = v;
    }, configurable: true });
    Object.defineProperty(state, "toolbarState", { get() {
      return toolbarState;
    }, set(v) {
      toolbarState = v;
    }, configurable: true });
    Object.defineProperty(state, "pageNotesHidden", { get() {
      return pageNotesHidden;
    }, set(v) {
      pageNotesHidden = v;
    }, configurable: true });
    Object.defineProperty(state, "selectedFormulaEl", { get() {
      return selectedFormulaEl;
    }, set(v) {
      selectedFormulaEl = v;
    }, configurable: true });
    Object.defineProperty(state, "urlExclusionOverridden", { get() {
      return urlExclusionOverridden;
    }, set(v) {
      urlExclusionOverridden = v;
    }, configurable: true });
    Object.defineProperty(state, "videoSourcePrefs", { get() {
      return videoSourcePrefs;
    }, set(v) {
      videoSourcePrefs = v;
    }, configurable: true });
    const {
      isSameVideoPageUrl,
      triggerVideoScreenshot,
      seekLockedOrBestVideo,
      handleTimestampLinkClick,
      applyPendingUrlTimestampSeek,
      cancelPendingAutoSeek
    } = createVideoModule({
      state,
      applyPageNotesVisibility,
      compressImageBlob: (...a) => compressImageBlob(...a),
      getOrActivateTargetNote: (...a) => getOrActivateTargetNote(...a),
      saveNote,
      showToast: showToast2,
      updateBadge,
      updateSidebarList
    });
    const {
      toggleInlineToken,
      clearSelectionInEditor,
      moveTableRowTo: moveTableRowTo2,
      moveTableColTo: moveTableColTo2,
      closeRichContextMenu,
      openTableHandleMenu,
      openRichContextMenu,
      setLineBlockType
    } = createContextMenuModule({
      state,
      clipFromClipboardToActiveNote: (...a) => clipFromClipboardToActiveNote(...a),
      closeDropdowns,
      compressImageBlob: (...a) => compressImageBlob(...a),
      getShadowSelection: getShadowSelection2,
      insertPlainTextIntoControl,
      readRawClipboardPayload: (...a) => readRawClipboardPayload(...a),
      showToast: showToast2
    });
    const {
      compressImageBlob,
      extractImgUrl,
      fetchImageAsCompressedDataUrl,
      isMathContainerEl,
      findEmbeddedLatexAttr,
      extractFormulaTexFromElement: extractFormulaTexFromElement2,
      extractMarkdownFromClipboardHtml,
      domNodeToMarkdown,
      getOrActivateTargetNote,
      clipToActiveNote,
      readRawClipboardPayload,
      resolveClipboardTextsToMarkdown,
      readClipboardForNote,
      clipFromClipboardToActiveNote
    } = createClippingModule({
      state,
      get MATH_OPS() {
        return window.WNRender?.MATH_OPS || {};
      },
      applyPageNotesVisibility,
      applyStyle,
      clearSelectedFormulaBox,
      completeOnboardingShortcutTry: (...a) => completeOnboardingShortcutTry(...a),
      createNote,
      dataURLToBlob,
      defaultNoteTitle,
      ensureHostAttached,
      ensureTourDemoNoteData: (...a) => ensureTourDemoNoteData(...a),
      findFormulaElement,
      getDeepWebpageSelection,
      getShadowSelection: getShadowSelection2,
      isWebNoteFormulaOrFallbackImg,
      positionNote,
      renderNote,
      resolveHoveredTargetsAtPoint,
      saveNote,
      showToast: showToast2,
      updateBadge,
      updateSidebarList
    });
    const { mountStandardMarkdownEditor } = createEditorMounter({
      state,
      clearSelectionInEditor,
      closeRichContextMenu,
      compressImageBlob,
      extractMarkdownFromClipboardHtml,
      fetchImageAsCompressedDataUrl,
      getShadowSelection: getShadowSelection2,
      handleTimestampLinkClick,
      insertPlainTextIntoControl,
      isSameVideoPageUrl,
      moveTableColTo: moveTableColTo2,
      moveTableRowTo: moveTableRowTo2,
      openRichContextMenu,
      openTableHandleMenu,
      readRawClipboardPayload,
      resize,
      saveNote,
      setLineBlockType,
      showToast: showToast2,
      toggleInlineToken,
      updateSidebarList
    });
    const { startScreenshotMode } = createScreenshotOverlayModule({
      ICONS,
      showToast: showToast2,
      triggerVideoScreenshot
    });
    const {
      startOnboardingTour,
      endOnboardingTour,
      renderOnboardingStep,
      notifyOnboardingOpacityChange,
      notifyOnboardingPaletteInteraction,
      advanceOnboardingTourFromAction,
      completeOnboardingShortcutTry,
      openNotePaletteDropdown: openNotePaletteDropdown2,
      ensureTourDemoNoteData,
      syncDemoNoteLocale
    } = createOnboardingTour({
      state,
      normUrl,
      createNote,
      deleteNoteInstance,
      closeDropdowns,
      applyToolbarStateToDOM,
      applyPageNotesVisibility,
      refreshBoundCommands,
      createFocusNoteAtCursor,
      clipToActiveNote: (...a) => clipToActiveNote(...a),
      triggerVideoScreenshot: (...a) => triggerVideoScreenshot(...a),
      hasVideoSource,
      showToast: showToast2,
      saveNote,
      updateSidebarList,
      onLocaleChanged: () => applyContentI18n()
    });
    initPromise = init();
    function getShadowSelection2() {
      if (shadow && typeof shadow.getSelection === "function") return shadow.getSelection();
      return window.getSelection();
    }
    function showToast2(message) {
      const fsEl = document.fullscreenElement;
      if (fsEl) {
        let fsHost = fsEl.querySelector("#wn-fs-toast-host");
        if (!fsHost) {
          fsHost = document.createElement("div");
          fsHost.id = "wn-fs-toast-host";
          fsHost.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:2147483647;";
          fsEl.appendChild(fsHost);
          const fsShadow = fsHost.attachShadow({ mode: "open" });
          const st = document.createElement("style");
          st.textContent = `.wn-fs-t{position:fixed;bottom:28px;left:50%;transform:translateX(-50%);background:rgba(15,23,42,.88);color:#f8fafc;font:500 13px/1.4 Inter,system-ui,sans-serif;padding:8px 16px;border-radius:999px;box-shadow:0 8px 24px rgba(15,23,42,.28);backdrop-filter:blur(12px);opacity:0;transition:opacity .16s ease;}.wn-fs-t.show{opacity:1;}`;
          const box2 = document.createElement("div");
          box2.className = "wn-fs-t";
          fsShadow.append(st, box2);
        }
        const box = fsHost.shadowRoot?.querySelector(".wn-fs-t");
        if (box) {
          box.textContent = message;
          box.classList.add("show");
          clearTimeout(fsHost._timer);
          fsHost._timer = setTimeout(() => {
            box.classList.remove("show");
            setTimeout(() => {
              if (!box.classList.contains("show")) fsHost.remove();
            }, 220);
          }, 2200);
          return;
        }
      }
      if (!shadow) return;
      let toast = shadow.querySelector("#wn-toast");
      if (!toast) {
        toast = document.createElement("div");
        toast.id = "wn-toast";
        toast.className = "wn-toast";
        shadow.appendChild(toast);
      }
      toast.textContent = message;
      toast.classList.add("show");
      clearTimeout(toast._timer);
      toast._timer = setTimeout(() => toast.classList.remove("show"), 2200);
    }
    const MATH_OPS = window.WNRender.MATH_OPS;
  })();
})();
