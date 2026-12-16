# System Architecture — SOCIALKILLER

- **Frontend (`src/`)**:
  - Shell: `src/App.vue`, `src/components/AppSidebar.vue` (animated `244px <-> 68px` logo toggle), `src/components/sidebar/MiniAppNavigation.vue`, `src/components/sidebar/SidebarProfilePanel.vue` (Google Sign-In + 3-tier storage).
  - Workspaces: `src/features/ads/` (`AdsWorkspace.vue`), `src/features/bots/` (`BotsWorkspace.vue`), `src/features/ai-chat/` (`AiChatWorkspace.vue`), `src/features/leads/`, `src/features/app-shell/`.
- **Backend (`server/`)**:
  - Router: `server/router.mjs` delegating to `server/routes/ads-routes.mjs`, `assistant-routes.mjs`, `social-routes.mjs`, etc.
  - Storage: `server/db/sqlite-engine.mjs` (SQLite WAL), `server/ads/storage/` (`ads-schema.mjs`, `ads-repo.mjs`), `server/credential-store.mjs` (AES-256-GCM).
  - Ad Engine: `server/ads/engine/` (`qubo-budget-solver.mjs`, `bandit-allocator.mjs`, `spend-guardrails.mjs`, `rules-evaluator.mjs`, `approval-queue.mjs`, `pacing-controller.mjs`).
  - Bot Knowledge Guards: `server/marketing/pre-flight-guard.mjs`, `danger-labs-voice-guard.mjs`, `server/marketing/scheduling/platform-scheduling-rules.mjs`, `posting-history-loader.mjs`, `server/automation/bot-selector-registry.mjs`.
  - Bots Platform (`server/bots/` & `src/features/bots/`): `bot-routes.mjs` (`/api/bots/*`), `bot-orchestrator.mjs` (`<=4` steps + HITL gate), `tools/bot-automation-tools.mjs`, `browser/browser-session.mjs` + `viewport/BotBrowserViewport.vue` (human-handoff login/2FA), `telemetry/` (`secret-redactor.mjs`, separate `data/brands/<brand>/logs/` & `crashes/` + SQLite `bot_runs`, `bot_logs`, `bot_crashes`, `bot_lessons`), and `scripts/security-check.mjs`.
- **Key Invariants**: Every file `< 150` LOC (`check:file-size`), Paper-Trade HITL default, `danger.labs` `3–5` hashtags + `29-day` Meta window.
