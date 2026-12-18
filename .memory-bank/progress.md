# Progress Ledger

- `2026-11-28` (`5d98360`): Implemented 5-Phase Micro-Modular Ad Buying AI (`qubo-budget-solver.mjs`, `bandit-allocator.mjs`, `spend-guardrails.mjs`, `AdsWorkspace.vue`, `release-apk.yml`).
- `2026-12-16` (`d9e3d7f` / `f09846d` / `5daf643` / `55e54d4`): Operationalized `agent-knowledge/` (`platform-scheduling-rules.mjs`, `danger-labs-voice-guard.mjs`, `posting-history-loader.mjs`, `pre-flight-guard.mjs`, `bot-selector-registry.mjs`) and shipped `AI Bot & Copilot`.
- `2026-12-16` (`d535a12`): Implemented 7-layer SDLC automation pipeline (`.githooks/`, parallel `ci.yml`, `security.yml`, `e2e-smoke.yml`, `dependabot.yml`, `release-drafter.yml`, post-deploy Pages smoke check).
- `2026-12-16` (`6fe7d1d` / `5945946`): Unified `60px` header, moved auth/storage to `SidebarProfilePanel.vue`, added animated logo drawer toggle, and placed `Bots` at 2nd drawer position between `Apps` and `Planner`.
- `2026-12-16`: Initialized `.memory-bank/` and zero-token `post-commit` logging (`scripts/log-commit.mjs`, `scripts/context-check.mjs`).
- `2026-12-16`: Reorganized sidebar into 4 categorized groups (10 items) with `TabbedWorkspace.vue`, `Labs / Dev` in Apps, and `Connections` / `Workspaces` in Settings.
- `2026-12-16`: Removed `BrandWorkspaceHeader` sub-header bar and added top-right `TopbarBrandSwitcher.vue` pill & popover.
- `2026-12-16`: Rebuilt `src/features/bots/` into a full-height two-pane workspace (`BotsDrawer.vue`, `CreateBotModal.vue`, `BotComposer.vue`, `BotsWorkspace.vue`) without touching the official app drawer.
- `2026-12-16`: Matched `src/features/bots/` visuals to reference (`BotMessageCard.vue`, square color badges, `Active` pills, checklist card, and `Artifacts (N)` header).
- `2026-12-16`: Removed `MY BOTS` right-hand pills and added hover-only `...` options menu (`Edit Bot`, `Duplicate`, `Delete Bot`) in `BotsDrawer.vue` & `CreateBotModal.vue`.
- `2026-12-16`: Integrated Zuari `@zuari/presets/animations` WAAPI motion layer (`src/shared/motion/`) across drawer toggles, popovers, and bot message cards.
- `2026-12-16`: Made Bots workspace full-bleed edge-to-edge (`content-wrap--bleed`), added draggable `BotsDrawer` resize handle (`220–380px`), centered empty state, and docked `Demo Mode` pill in Bots topbar.
- `2026-12-16`: Expanded modular Zuari WAAPI animations (`vStagger`, `workspace-fade`, `slideIn`, `popIn`) across app launcher, tabbed hubs, sidebar panels, modals, and Ads KPI rail.
- `2026-12-16`: Polished official sidebar with animated orange-coral-violet glowing right border, unified glass icon wells, glassmorphic active pill, and compact Settings footer.
- `2026-12-16`: Created `app-colors.ts` single source of truth; restored per-item icon tints and wired dynamic `--active-accent` to active pill + right-edge glow.
- `2026-12-16`: Updated `app-colors.ts` to exact 10 hex colors, synced `mini-apps.ts` to `APP_COLORS`, and bound `--active-accent-glow` to active pill & right-edge light line.

## 2026-12-16 13:39 UTC — Modular Color-Sync & Clutter Icon Removal
- Created `src/shared/theme/app-colors.ts` with `createAppColorTokens(baseHex)` (`base`, `iconWellBg`, `borderGlow`, `edgeBeam`, `edgeBeamHalo`, `cardBorderHover`, `cardShadowHover`, `activeGlow`) and exact 10-section `APP_COLORS`.
- Wired `AppSidebar.vue`, `MiniAppNavigation.vue`, `app-sidebar.scss`, `useMiniAppLauncher.ts`, and `mini-app-launcher.scss` to consume `createAppColorTokens`.
- Removed card `i` (`Info`) buttons and hero `Sparkles` icon in `MiniAppLauncher.vue`.

## 2026-12-16 13:45 UTC — Workspaces Bento Grid, 1:1 Drawer Sync, Rotating Hero & Glow Unclipping
- Synced `useMiniAppLauncher.ts` 1:1 with `SIDEBAR_GROUPS` (9 active sections; dynamic `X active` count).
- Added gap-free responsive bento grid rules (`app-grid--count-1..4` + `grid-auto-flow: dense`) across desktop, tablet, and mobile.
- Created `src/features/app-shell/HeroHeadlineRotator.vue` (6s vertical slide + crossfade across 6 headlines, fixed min-height, reduced-motion safe).
- Feathered `.launcher-heading::after` with `mask-image` and lifted `--mini-app-workspace-art` to `.main-area` with `overflow-x: clip` on `.app-shell`.

## 2026-12-16 14:24 UTC — Smooth-Ease Animations Across UI/UX
- Unified `--ease-smooth` (`cubic-bezier(0.22, 1, 0.36, 1)`) in `src/styles/_motion-tokens.scss` and `src/shared/motion/motion.scss` (`workspace-fade`, `panel-slide`, `popover-ease`, tactile press curves, reduced-motion guard).
- Added smooth `panel-slide` transition in `AppSidebar.vue`, `popover-ease` in `TopbarBrandSwitcher.vue`, `modalBackdropFade`/`modalCardPop` in `brand-profile-modal.scss`, and smooth card/tooltip easing in `mini-app-launcher.scss`.

## 2026-12-16 14:35 UTC — Integrated Hero Command Card, Unified Bento Grid & Full-Bleed Ambient Backdrop
- Removed `AppTopbar` on `app-launcher` (`App.vue`) and integrated `TopbarBrandSwitcher` + new `HeroSearchBar.vue` (`/` shortcut) into the hero card (`MiniAppLauncher.vue`).
- Updated `HeroHeadlineRotator.vue` with 5 lines, `Sparkles` icon, 6s rotation, hover pause, and blur+slide transition.
- Flattened Workspaces into one unified dense 3-col bento grid (`app-card--span-2` on `bots`, `planner`, `content-hub`) with category tags and zero orphan gaps.
- Moved ambient radial gradients to full-bleed fixed `.ambient-backdrop` in `App.vue` + `_premium-surfaces.scss`.

## 2026-12-16 14:39 UTC — Collapsed Rail Polish, Profile Auto-Expand & Orbital Logo
- Removed double-nested box in collapsed rail (`MiniAppNavigation.vue`); active item renders as a single `40px × 40px` inverted-contrast square (`--active-accent` fill + `#0B0B0F` glyph + outer halo).
- Updated `AppSidebar.vue` `onProfileClick` to expand the drawer before opening the profile/account-storage panel.
- Added 5s rotating conic-gradient orbital rim + 4s breathing radial aura to `.brand-orbital` in `app-sidebar.scss` with `prefers-reduced-motion` guard.

## 2026-12-16 14:46 UTC — Hero/Card Realignment, Star Icon Removal & Unique Card Backgrounds
- Removed `Sparkles` star icon from `HeroHeadlineRotator.vue` and tightened `min-height` for crisp flush-left alignment with `HeroSearchBar`.
- Positioned `TopbarBrandSwitcher` top-right inside `.launcher-heading` and cleaned card interior in `MiniAppLauncher.vue`.
- Assigned unique unused `overlay.webp` assets in `mini-apps.ts` and `mini-app-launcher.scss`: `bots` (`workflows/overlay.webp`), `leads` (`connections/overlay.webp`), `ads` (`profile-scout/overlay.webp`), and hero (`workspaces/overlay.webp`).

## 2026-12-16 14:48 UTC — Directional View Transitions, iOS Drawer Curve & Logo Spring
- Added `getSidebarIndex(view)` in `sidebar-groups.ts` and dynamic `view-slide-down` / `view-slide-up` (`320ms cubic-bezier(0.2, 0.0, 0, 1.0)`) in `AppWorkspaceContent.vue` & `motion.scss`.
- Updated sidebar drawer & `.main-area` to `400ms cubic-bezier(0.32, 0.72, 0, 1)` with staggered `40ms` label fade-in on open and instant fade on close in `MiniAppNavigation.vue`.
- Updated `.brand-orbital` to `6s linear` rim + `3.5s` `-2px` micro-float, plus `280ms cubic-bezier(0.05, 0.7, 0.1, 1.0)` click spring (`brand-mark--spring`) in `AppSidebar.vue` & `app-sidebar.scss`.

## 2026-12-16 14:52 UTC — Combined Centered Expanding Search & Workspace Pill
- Merged `TopbarBrandSwitcher` inside `HeroSearchBar.vue` (right-aligned behind a `1px` divider).
- Added CSS `inline-grid` text sizer so the combined pill expands horizontally as the user types while staying center-aligned beneath the centered `HeroHeadlineRotator.vue`.

## 2026-12-16 14:58 UTC — Backgroundless Home Hero & Universal Centered Command Pill
- Removed `.launcher-heading` background, border, shadow, and `.launcher-heading-bg` on Home (`MiniAppLauncher.vue`, `mini-app-launcher.scss`).
- Refactored `AppTopbar.vue` to render the reusable centered `HeroSearchBar.vue` + `TopbarBrandSwitcher` across all non-home sections, and enabled `handleSearchSubmit` globally in `App.vue`.

## 2026-12-16 15:04 UTC — Combined Pill & Hero Vertical Alignment Polish
- Removed nested pill border/background on `TopbarBrandSwitcher` inside `HeroSearchBar.vue` so the search bar and workspace selector read as one unified glassmorphic command pill.
- Tightened `.launcher-heading` padding and spacing in `mini-app-launcher.scss`.

## 2026-12-16 15:18 UTC — Symmetric 3x3 Grid, Full-Width Command Bar, Dot Removal & Blue Typing Headline
- Removed all `.app-status-dot` indicator dots and the `Workspaces` / `9 active` heading from `MiniAppLauncher.vue`.
- Made all 9 workspace cards uniform 1-column size in a symmetric 3×3 grid (`useMiniAppLauncher.ts`).
- Matched `HeroSearchBar.vue` width (`100%`) to the card grid and replaced the magnifying glass with `Command`.
- Updated `HeroHeadlineRotator.vue` with blue gradient accent (`#38bdf8` → `#60a5fa` → `#818cf8`) and smooth ease-out typing clip-path reveal.

## 2026-12-16 15:42 UTC — Ease-In-Out Motion Unification & Bots Orchestration Modules
- Standardized `_motion-tokens.scss` and `src/shared/motion/tokens.ts` on `ease-in-out` (`cubic-bezier(0.42, 0, 0.58, 1)` / `cubic-bezier(0.65, 0, 0.35, 1)`), updating `HeroHeadlineRotator.vue`, `app-sidebar.scss`, and `styles.scss`.
- Created micro-modular Bots orchestration: `src/features/bots/chat-state-machine.ts` (`MAX_TOOL_STEPS = 4`), `sse-stream.client.ts`, `tool-registry.ts`, `hitl-gate.ts`, and `workers/chat-proxy/provider-router.ts` (`Gemini → OpenRouter → Groq` failover).

## 2026-12-16 15:52 UTC — In-Browser WebLLM Worker & Adapter
- Installed `@mlc-ai/web-llm` (`0.2.89`) and created `src/features/bots/browser-llm.worker.ts` + `src/features/bots/browser-llm.adapter.ts` (`< 150` LOC each) for zero-API-key WebGPU streaming chat with `navigator.gpu` check and OPFS download progress.

- 2026-12-16 Bots platform phase 1: wired runtime selector (Cloud / Instant Local WebLLM), streaming tokens, Stop, WebLLM progress bar into Bots UI (`bot-runtime.ts`, `BotRuntimeBar.vue`). Plan: implementation_plan_bots_platform.md. Next: phase 2 (thread store, turn batcher, brand namespacing).

- 2026-12-16 Bots phase 2: brand-namespaced storage (brand-namespace.ts), turn batching 1.2s (turn-batcher.ts), context builder (bot rules+brand+last 8 turns), bot-turn.ts, thread rename/delete fns. Workspace keyed by activeBrand. Next: thread UI (rename/delete), Google sign-in, logs/crash DB.

## 2026-12-16 16:49 UTC — Google GIS Sign-In, Per-User/Brand Tenancy & Thread Rename/Delete UI
- Added `src/domain/storage/google-gis.ts` + `server/auth/google-id-token.mjs` (`POST /api/auth/google/verify`) for 1-click Google Identity Services sign-in across static GitHub Pages and local Node backend, keeping `GOOGLE_CLIENT_SECRET` strictly in gitignored `.env.local`.
- Mounted official Google Sign-In button and Google profile avatar/email in `SidebarProfilePanel.vue` and `AppSidebar.vue`.
- Upgraded `src/features/bots/brand-namespace.ts` and `AppWorkspaceContent.vue` to namespace bot sandboxes by `(userId, brandId)`.
- Created `src/features/bots/BotsThreadList.vue` for inline chat rename and 2-click delete confirmation in `BotsDrawer.vue`.

## 2026-12-16 17:08 UTC — Bots Platform Orchestrator, Live Browser Viewport, Redacted Telemetry, Security Scanner & Tests
- Mounted `handleAuthRoutes` and new `handleBotRoutes` (`/api/bots/chat`, `/api/bots/browser`, `/api/bots/telemetry`, `/api/bots/status`) in `server/router.mjs` with origin & DNS-rebinding guards; fixed `useAiChat.ts` `{ prompt }` payload.
- Added `server/bots/bot-orchestrator.mjs`, `server/bots/tools/bot-automation-tools.mjs` (draft-first brand automations, pre-flight guard, verified UI maps), and `server/bots/browser/browser-session.mjs`.
- Built `src/features/bots/bot-offline-responder.ts`, local-only BYOK support in `bot-runtime.ts` / `BotRuntimeBar.vue`, `BotApprovalCard.vue` (HITL), and right-hand `viewport/BotBrowserViewport.vue` (human-handoff login/2FA/CAPTCHA).
- Added redacted per-brand `data/brands/<brand>/logs/*.jsonl` & `crashes/*.json` + SQLite `bot_runs`, `bot_logs`, `bot_crashes`, `bot_lessons` (`server/bots/telemetry/*`).
- Added `scripts/security-check.mjs` (`pnpm security:check` + `.github/workflows/security.yml`) and `pnpm test:bots` (`server/bots/bots-platform.test.mjs`, `test/bots-client.test.mjs`).

## 2026-12-16 18:01 UTC — 4-Step Autonomous Content Engine & Absurd Sidecar Bridge
- Added Content Engine SQLite WAL tables (`content_briefs`, `script_packages`, `media_render_jobs`, `metric_snapshots`, `brand_compliance_rules`, `engine_cost_ledger`, `lead_reply_dedupe`) in `server/db/schema-content-engine.mjs` and sidecar bridge `server/integrations/absurd/absurd-engine-client.mjs`.
- Built 4-Agent Script Engine v2 (`hook-scorer-agent.mjs` 8 scored hooks, `ab-script-agent.mjs` 18s 6-shot A/B variants, `fact-checker-agent.mjs` allowlisted sources & blocked promises, `critic-rubric-agent.mjs` 8-part rubric with `<=2` rewrites, `package-validator.mjs` risk router, `script-engine-v2.mjs`).
- Built Step 1 Watchers (`brand-rss-watcher.mjs`, `metrics-snapshot-poller.mjs` Bandit→QUBO slot optimizer, `trigger-planner.mjs` 6-trigger evaluator) and Step 3 Media Pipeline (`media-profiles.mjs` spend cap, `ffmpeg-assembler.mjs` `1080x1920` `.ass` safe-zone + `-14 LUFS`, `vision-qc-critic.mjs` `<=2` shot regens, `r2-uploader.mjs` AWS SigV4).
- Added Step 4 6-platform short-video matrix (`short-video-matrix.mjs`, `facebook-reels.mjs`, `threads-publishing.mjs`, resumable `youtube-shorts.mjs` with synthetic-media disclosure), `telegram-approval-bot.mjs` (`/stop` kill switch + 1-tap cards), `keyword-lead-responder.mjs` (`"DOCTOR"` → 1 Private-Reply DM → Lead CRM), `/api/engine/*` routes, `ContentEngineV2Panel.vue` in `ScriptStudioWorkspace.vue`, and `server/content-engine.test.mjs`.

## 2026-12-16 18:20 UTC — 5-Stage Hybrid SDLC & Zero-Clutter Ecosystem Micro-Modules
- Operationalized 5-Stage Hybrid SDLC (`specs/_template.md`, `specs/ecosystem-reuse-and-hybrid-sdlc.md`, `specs/KANBAN.md` WIP `<=2`, `scripts/sdlc-check.mjs` + `--triage`, `.github/skills/hybrid-sdlc/SKILL.md`, `dev` branch trigger in `.github/workflows/ci.yml`, and `docs/adr/0002-ecosystem-reuse-and-hybrid-sdlc.md`).
- Ported `mr-autocut` Free CC0 Asset Hub (`server/media/cc0-asset-hub.mjs` + `Cc0AssetSearchBar.vue` in `CreativeHub.vue`) and FFmpeg silence-trim / speech auto-ducking / VFX blend filters (`server/media/audio-dsp-filters.mjs`).
- Ported `Prompting-Buddha` recurring cast continuity locks (`server/media/director/cast-lock.mjs`) and `ffmpeg-skill` `3x2` tiled Contact-Sheet Vision QC + `ffprobe` delivery verifier (`server/media/contact-sheet-qc.mjs`, saving 83% multimodal tokens).
- Added `last30days` recency-filtered 30-day Social Pulse watcher (`server/marketing/watchers/social-pulse-watcher.mjs`), `/api/engine/assets`, `/pulse`, & `/cast-audit` routes (`server/routes/content-engine-extra-routes.mjs`), `CLI-Anything` `sdlc` & `cast-audit` subcommands (`scripts/cli-anything/engine-cli-commands.ts`), and `server/ecosystem-upgrades.test.mjs`.

- 2026-12-16: Added `pnpm bot:smoke` (scripts/bot-smoke.mjs); Google sign-in failure hints (google-gis.ts, SidebarProfilePanel.vue), Pages workflow passes VITE_GOOGLE_CLIENT_ID.
- 2026-12-16: Added plan:new, kanban:move, CI hybrid-sdlc-gates job, PR template.
- 2026-12-16: Regenerated package-lock.json (Pages deploy fix); added lockfile:check in pre-commit + CI.
- 2026-12-16: Demo Mode bot basics (script/caption/help/thanks) in offline responder; Task Automator uses it; test/offline-responder.test.mjs in bot:smoke.
- 2026-12-16: Static GitHub bot tools (preflight, plan week, variants, local draft queue) via static-tools.ts + local-queue.ts; tests in bot:smoke.
- 2026-12-16 22:35 — Anti-duplication stack: `scripts/gen-module-index.mjs` (`pnpm index:modules`, runs on prebuild; output gitignored), AGENTS.md Search-Before-Write rule, jscpd baseline gate `pnpm check:dupes` (pre-commit + CI).
- 2026-12-16 23:25 — Token toolkit: `pnpm gate` (scripts/gate.mjs) compact one-line gate output, trimmed failures, 2-attempt STOP; AGENTS.md §5 Token Discipline; scripts/gate.test.mjs.
- 2026-12-17 07:45 — Phase 1 Agentic Orchestration (`src/features/bots/orchestration/`): `agent-cards.ts`, `mcp-tools.ts`, `tool-gateway.ts` (4-step cap, ±15% budget guard, HITL pause), `tier-router.ts`, `dual-memory.ts`, `AgentTraceCard.vue` in `BotMessageCard.vue`, `bot-turn.ts` routing, and `workers/chat-proxy/provider-router.ts` tier headers.
- 2026-12-17 10:25 — Phase 2 Script Engine v2 (`server/content-engine/`): brand-agnostic `hook-scorer.mjs` (8 hooks), `claim-validator.mjs` (3-way risk router: `auto_approve | human_required | blocked`), `script-package-pipeline.mjs` (<=2 loops), and `content-engine.test.mjs` (3/3 pass).
- 2026-12-17 22:36 — Auto-generated modular docs (`scripts/gen-modular-docs.mjs`, `pnpm docs:gen`, wired into `prebuild`): outputs `docs/modules/INDEX.md` + 5 module docs (`bots.md`, `content-engine.md`, `server.md`, `workers.md`, `sdlc.md`).
- 2026-12-17 22:42 — Showcase & Download Website (`src/features/landing/`): dark-mode minimalist `LandingPage.vue`, `LandingNav.vue` (centered pill), `LandingHero.vue` (orbital lines + rotating capability text + glass preview), `LandingFeatures.vue` (4-tab progressive disclosure), `LandingDownloads.vue` (Web/Windows/Android/Chrome), wired into `src/App.vue`.
- 2026-12-18: Built Manifesto (/manifesto, ?app=manifesto, #/manifesto) 8-slide keynote presentation deck (ManifestoDeck.vue, ManifestoAskMetrics.vue, manifesto-slides.ts, manifesto-deck.scss) linked quietly in MiniAppLauncher.vue footer with unit tests.
- 2026-12-18: Separated dedicated marketing LandingPage.vue (/) from App (MiniAppLauncher.vue at ?app=home) with Launch App CTA and quiet Manifesto footer link.
- 2026-12-18: Upgraded BotsWorkspace with BotLocalQueueBar (export JSON, pre-flight, sync, clear), action chips, and topic-aware tool-registry.
- 2026-12-18: Sprint 0 Unblock — resolved PR #17 merge conflicts with `main`, fixed `bot-offline-responder.ts` `.ts` import for `test:bots`, patched `npm audit --audit-level=high` vulnerabilities (`vite`, `tar`, `cross-spawn`), and synced lockfiles.
- 2026-12-18: Sprint 1 — added 5-width responsive/a11y rules (`_responsive-a11y.scss`, `Esc` close in `App.vue`, `specs/responsive-audit.md`) and Phase 5 Keyword Trigger UI in Leads (`triggers-store.ts`, `TriggerList.vue`, `TriggerEditor.vue`, `triggers-routes.mjs`, `mcp-tools.ts`, `test/triggers.test.mjs`).
- 2026-12-18: Added `vercel.json` (`pnpm build`, `dist`, SPA rewrite) for Vercel deployment alongside GitHub Pages.
- 2026-12-18: Phase 10 Advanced Automation — added 1-click HITL-safe presets (`automation-presets.ts`, `AutomationPresetBar.vue`) with Demo Mode `localStorage` fallback in `AutomationStudioWorkspace.vue` and `test/automation-presets.test.mjs`.
- 2026-12-18: Connected all internal mini-apps to Bot via MCP (`internal-app-tools.ts`, `mcp-tools.ts`) and `/api/bots/tools` bridge (`internal-apps-bridge.mjs`, `bot-routes.mjs`, `test/internal-app-tools.test.mjs`).
- 2026-12-18: Sprint 2 — added Social queue lifecycle (`queue-status-store.ts`, `SocialQueuePills.vue`, `test/social-queue-status.test.mjs`) and Inbox intent classifier + Convert to Lead bar (`intent-classifier.ts`, `InboxIntentBar.vue`, `test/inbox-intent.test.mjs`).
