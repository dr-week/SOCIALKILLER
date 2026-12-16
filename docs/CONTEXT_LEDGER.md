# Project Context Ledger — SOCIALKILLER (FoundryDesk)

## 1. Current System State
- **Frontend**: Vue 3 + TypeScript + SCSS (`16` Mini-Apps, including `Ads & Media Buying` and `AI Bot & Copilot`).
- **Backend**: Node.js + SQLite WAL + AES-256-GCM credential vault + `ai-router.mjs` (`Ollama → Gemini → Offline`).
- **Targets**: Web (GitHub Pages), Chrome Extension MV3, Capacitor Android APK, Windows 1-click launcher.
- **Quality Gate**: `591` source files scanned; `100%` strictly `< 150` LOC.

## 2. Active Architecture Invariants
- Every source file must remain `< 150` LOC (`npm run check:file-size`).
- `$0/month` local-first hosting; static GitHub Pages must gracefully fall back to Demo Mode.
- Ad Buying AI defaults to **Paper-Trade HITL** (`±15%` max shift, `>2x` hourly burn circuit breaker).
- `danger.labs` publishing enforces `3–5` hashtags, hook-first-line, unique captions, and Meta's `29-day` rolling window.

## 3. Recently Completed Decisions
- Implemented 5-Phase Micro-Modular Ad Buying AI (`qubo-budget-solver.mjs` `< 2.5ms`, `bandit-allocator.mjs`, `AdsWorkspace.vue`).
- Created `agent-knowledge/` bot upload pipeline + `platform-scheduling-rules.mjs`, `danger-labs-voice-guard.mjs`, `posting-history-loader.mjs`, `pre-flight-guard.mjs`.
- Shipped 16th Mini-App: `AI Bot & Copilot` (`AiChatWorkspace.vue`) with persistent history, Copy, and Check Rules.

## 4. Open Risks & Technical Debt
- `TASKS.md` roadmap: `27/109` tasks complete (Phases 3–14 remaining).
- Grok 46-file `agent-knowledge` `.zip` pending upload; X/Twitter browser sign-in pending.

## 5. Immediate Next Priority
- Ingest Grok's 46-file `.zip` into `agent-knowledge/` and finish `TASKS.md` Phases 0–2 & 5.
