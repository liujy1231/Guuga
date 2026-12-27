// Bundle entry for assets/wn-core.js (consumed by background.js, popup.js, and global runtime callers).
import * as urlRules from './url-rules.mjs';
import * as tableCore from './table-core.mjs';
import * as formulaMarkdown from './formula-markdown.mjs';
import * as noteInvariants from './note-invariants.mjs';
import * as obsidianMath from './obsidian-math.mjs';
import * as assetProtocol from './asset-protocol.mjs';
import * as zipStore from './zip-store.mjs';
import * as obsidianSync from './obsidian-sync.mjs';
import * as i18n from './i18n.mjs';

globalThis.WNCore = Object.freeze({
  ...urlRules,
  ...tableCore,
  ...formulaMarkdown,
  ...noteInvariants,
  ...obsidianMath,
  ...assetProtocol,
  ...zipStore,
  ...obsidianSync,
  ...i18n,
});
