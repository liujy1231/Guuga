# Guuga: Web Notes & Learn with Ease

[简体中文](README.md) | English

**v1.0.0 · Chrome / Edge (Manifest V3) · 100% Local**

Sticky notes, clean math clipping, video frame capture, annotations, and Obsidian sync on any web page.
**No account, no cloud, no tracking**—everything stays on your device.

![Guuga web notes and page annotation overview](docs/images/guuga-en-00-hero.png)

## Features

### Writing & Clipping

- **Sticky notes on any website**: drag, resize, color, and tag your notes, pin them in place, or collapse them into a tiny floating orb. Keep a note on the current page only, or let it follow you across every tab.
- **Seamless Markdown & math**: inspired by Obsidian Live Preview—typing `- `, `1. `, `- [ ] `, or `> ` formats immediately with zero layout or font-size jumps, while headings show an editable `# ` prefix when active. Inline bold, italic, code, and math use `symbol + space` auto-pairing to avoid accidental triggers, with smooth IME support, per-note undo/redo, and automatic normalization for common Greek letters.
- **Smart formula & web clipping**: capture fractions, matrices, and multi-line equations without garbled text. For display formulas that cannot be selected, just drag a box around them; content copied from AI chats and sidebars lands just as cleanly.
- **Tidy, distraction-free tables**: tables pasted from web pages, spreadsheets, or AI chats line up automatically. Editing stays calm and minimal, with sort, row, and column-drag handles appearing only on hover.
- **Resizable, side-by-side images**: drag an edge to resize a screenshot, or drop it beside another image to compare them side by side.

![See-through glass notes synced with Obsidian](docs/images/guuga-en-01-obsidian-sync.png)

### Reading & Video Study

- **See-through glass notes**: fade any note down to full transparency so you can read and compare with the page directly behind it.
- **Video snapshots with clickable timestamps**: capture a crisp frame while playback pauses automatically, paired with a subtle timestamp. Click it later to jump straight back to the exact episode and second—even across multiple episodes or after syncing to Obsidian—without flickering notes beside the video. On pages with multiple players, pick one once and Guuga remembers it for the next episode.
- **Highlight, annotate, blur & screenshot**: mark key points, draw arrows, blur private details, or capture a region of the page. Text beneath your marks remains selectable, and undo/redo stays independent from the page itself.

![Highlights and click-through selection inside annotation boxes](docs/images/guuga-en-02-annotation.png)

### Quick Controls & Local Backups

- **Minimal quick capsule & sidebar**: click the extension icon to add a note, hide everything on the page, or open settings. Collapsed notes and tools sit as neat floating orbs, while the sidebar filters by all notes, tags, or month.

![Local dashboard overview and full-text search](docs/images/guuga-en-03-dashboard.png)

- **Obsidian two-way sync & full backups**: after selecting a local Obsidian folder in desktop Chrome / Edge, Guuga supports safe bidirectional sync — edits to content, titles, tags, and in-folder images made in Obsidian sync back cleanly, custom properties are preserved, and renames never create duplicates. Guuga never silently overwrites your Obsidian edits: concurrent changes save a conflict copy for you to choose from, and moving or deleting a file in Obsidian never deletes your plugin note. Auto-sync global notes by default or switch to all notes, and export single notes or full image-included backups anytime.
- **English & Chinese**: switch interface languages anytime from the dashboard or the guided tour.

![Focused note detail view and one-click Markdown export](docs/images/guuga-en-04-note-detail.png)

## Install & Update

### Load locally (Chrome / Microsoft Edge)

1. Download the [latest Release (`Guuga-v1.0.0.zip`)](https://github.com/liujy1231/Guuga/releases/latest) and extract it to a permanent folder (runtime files only, ready to load), or clone this repository directly (pre-built `content.js` and `assets/wn-core.js` are included, so no build step is required).
2. Open your browser's extensions page: `chrome://extensions/` in Chrome, or `edge://extensions/` in Edge.
3. Turn on **Developer mode**, click **Load unpacked**, and select the folder containing `manifest.json`.

### Update to a newer version

1. Export a full backup from the dashboard first so your notes stay safe.
2. Download the new release and extract it **over your existing extension folder**.
3. Return to the extensions page and click the refresh button on the Guuga card.

> **Note**: Keep the extension folder in its original path. Moving it to a new folder causes the browser to treat it as a separate extension, so existing local notes will not carry over automatically.

## Getting Started

1. **Download & load**: download `Guuga-v1.0.0.zip` from [Releases](https://github.com/liujy1231/Guuga/releases/latest) and unzip it to a permanent folder. Open `chrome://extensions/` (or `edge://extensions/`), enable **Developer mode**, click **Load unpacked**, and select the folder containing `manifest.json`.
2. **Follow the tour**: open any web page and click the Guuga icon in the toolbar to launch the **10-step interactive guided tour** (replayable anytime from the dashboard).
3. **Create a note**: tap `+` for a page note, or **press and hold `+`** for a global note that follows you across tabs. You can also press `Alt + Shift + Q` to open a borderless focus note at the cursor.
4. **Clip, snapshot & annotate**: select text, formulas, or images and press `Alt + Shift + E` to smart-clip them; press `Alt + Shift + S` while watching a video to pause, capture a frame, and attach a clickable timestamp; open the floating orb to highlight, draw, or browse the sidebar.
5. **Manage & sync**: click the settings icon to open the dashboard, search all notes, switch between English and Chinese, adjust shortcuts, or connect a local Obsidian folder.

Guuga does not run on internal browser pages or in extension stores.

## Keyboard Shortcuts

| Shortcut | Scope | Action |
|---|---|---|
| `Alt + Shift + E` | Global | Smart clip to the active note (selection first; clipboard when nothing is selected or focus is in a sidebar) |
| `Alt + Shift + S` | Global | Capture the current video frame, pause playback, and attach a clickable timestamp |
| `Alt + Shift + Q` | Global | Open a borderless focus note at the cursor and start typing immediately |
| `Ctrl/Cmd + B / I / E / M` | Inside note | Bold / Italic / Inline code / Math formula |
| `Ctrl/Cmd + Shift + H / S` | Inside note | Highlight / Strikethrough |
| `Ctrl/Cmd + 1 / 2 / 3 / 0` | Inside note | Heading 1–3 / Plain paragraph |
| `Alt + ↑ / ↓` | Inside note | Move current line up / down |
| `Ctrl/Cmd + Enter` | Inside note | Insert new line below / exit code block |
| `Ctrl/Cmd + F / H` | Inside note | Find / Replace |
| `Ctrl/Cmd + Z` | Note or page annotation | Undo |
| `Ctrl/Cmd + Y` or `Ctrl/Cmd + Shift + Z` | Note or page annotation | Redo |

Global shortcuts are managed through your browser's extension shortcuts page: `chrome://extensions/shortcuts` in Chrome or `edge://extensions/shortcuts` in Edge (accessible directly from the dashboard). Change or clear any binding there if it conflicts with another tool.

## Permissions & Privacy

All notes, screenshots, annotations, and settings remain inside your local browser. There is no account, no cloud sync, and no data sent to any server. Files are read from or written to disk only inside the Obsidian folder you manually choose and authorize.

The host and API permissions below match `manifest.json` exactly:

| Permission | Why it is needed |
|---|---|
| `<all_urls>` (host permission) | Displays sticky notes, highlights, and annotations on the sites you visit, and clips what you select on demand |
| `storage` | Saves notes, highlights, drawings, and preferences locally |
| `unlimitedStorage` | Gives large notes, screenshots, and video snapshots room to stay local |
| `activeTab` | Lets the toolbar button and quick actions operate on the current tab |
| `scripting` | Injects Guuga into the current page when you open it or trigger an action |
| `contextMenus` | Adds right-click actions to clip selected text, formulas, or images |
| `clipboardRead` | Reads content copied from other apps, AI chats, or sidebars during smart clipping |
| `clipboardWrite` | Copies formatted notes, formulas, tables, and screenshots cleanly to your clipboard |
| `offscreen` | Supports reliable clipboard access when focus is outside the page |

Guuga does **not** request the `downloads` permission. Backups and single-note exports use standard browser save flows.

## Support

- Report bugs or suggest improvements in [GitHub Issues](https://github.com/liujy1231/Guuga/issues).
- Please include your browser, extension version, and steps to reproduce. For your privacy, blur or remove personal notes, account details, or sensitive pages before sharing screenshots.

## Development

Prerequisites: Node.js and npm.

```bash
npm install
npm run build      # Bundle assets/wn-core.js and content.js
npm run verify     # Run build, checks, unit tests, and regression tests
npm run test:e2e   # Run Playwright end-to-end tests
```

> `assets/wn-core.js` and `content.js` are generated build outputs. Edit source files under `src/` and re-run `npm run build`.

| Path | Purpose |
|---|---|
| `src/shared/` | DOM-free core modules: URL rules, table parsing, formula normalization, note invariants, ZIP packaging, and bilingual dictionaries |
| `src/content/` | Content script source: sticky notes, editor, clipping, formula extraction, highlights, annotation undo, scroll anchoring, and video capture |
| `assets/` | Generated `wn-core.js`, local image asset database, renderer, and dashboard export helpers |
| `background.js` | Service worker for context menus, shortcut routing, restricted-page checks, image proxying, and message bridging |
| `popup.*` | Fallback toolbar popup used on restricted pages or when the in-page capsule cannot be injected |
| `dashboard.*` | Management dashboard for browsing notes, Obsidian sync, exclusion rules, backups, and the guided tour |
| `offscreen.*` | Offscreen helper document for reliable background clipboard access |
| `_locales/` | Simplified Chinese and English metadata for the extensions page and shortcuts UI |
| `tests/` | Unit, regression, harness, and end-to-end tests |

## Credits & License

Guuga builds upon [**WebNote: Draw, Highlight & Sticky Notes**](https://chromewebstore.google.com/detail/webnote-draw-highlight-st/iackibmejkkglddhagppoeifbfgchlni) by [exUs541](https://exus541.github.io/portfolio/) (upstream repository [`exUs541/Website-Notes`](https://github.com/exUs541/Website-Notes)). Modification and public distribution are authorized by the original author.

This repository inherits the upstream license and is licensed under the [Creative Commons Attribution-NonCommercial 4.0 International License (CC BY-NC 4.0)](https://creativecommons.org/licenses/by-nc/4.0/). See [LICENSE](LICENSE) for details.
