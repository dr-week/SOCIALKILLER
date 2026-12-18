# Changelog

## [0.2.1] - 2026-12-18

### Added
- **Landing & Manifesto**: Dedicated `LandingPage.vue` (`/`) + 8-slide `ManifestoDeck.vue` (`/manifesto`, `?app=manifesto`).
- **Unified Bot ↔ Internal Apps MCP Bridge**: `internal-app-tools.ts`, `mcp-tools.ts`, and `/api/bots/tools` (`internal-apps-bridge.mjs`) with Demo Mode fallback.
- **Keyword Trigger UI (Phase 5)**: `triggers-store.ts`, `TriggerEditor.vue`, `TriggerList.vue`, and `/api/triggers` (`triggers-routes.mjs`).
- **Advanced Automation (Phase 10)**: 1-click HITL-safe presets (`automation-presets.ts`, `AutomationPresetBar.vue`) with `localStorage` fallback.
- **Social & Inbox**: `queue-status-store.ts` (`20m–29d` Meta window), `SocialQueuePills.vue`, `intent-classifier.ts`, and `InboxIntentBar.vue`.
- **Deployment & Accessibility**: `vercel.json` SPA rewrite and `_responsive-a11y.scss` (`44px` mobile tap targets, `:focus-visible`, `Esc` drawer close).

### Fixed
- Resolved PR #17 merge conflicts with `main`, fixed `test/bots-client.test.mjs` `.ts` import, and patched high/critical `npm audit` dependencies.
