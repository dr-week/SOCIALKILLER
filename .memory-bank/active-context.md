# Active Context

Latest: Resolved PR #17 merge conflicts with `main`, fixed `test/bots-client.test.mjs` `.ts` import (`bot-offline-responder.ts`), patched high/critical `npm audit` vulnerabilities (`vite`, `tar`, `cross-spawn`), synced `pnpm-lock.yaml` + `package-lock.json`, and verified all gates (`pnpm gate`, `test:backend`, `test:bots`, `bot:smoke`, `test:app-navigation`, `sdlc:check`, `security:check`).
Also integrated `origin/main` anti-duplication (`pnpm index:modules`, `pnpm check:dupes`), compact `pnpm gate`, Phase 1 Agentic Orchestration, and Phase 2 Script Engine v2.

## Current Focus
- **Manifesto Deck**: Full-bleed presentation route hides sidebar/topbar, supports keyboard navigation (`←`/`→`/`1–8`/`F`/`Esc`), links verified `dr-week` repos, and persists Slide 8 live pitch numbers in `localStorage`.
- **Hybrid SDLC**: Enforces `specs/<feature>.md` contracts, `WIP <= 2` Kanban isolation, `dev` branch CI verification, and SQLite `bot_crashes` → Backlog triage.
- **Static & Online Parity**: Content Engine, CC0 Asset Finder, Bots chat (`Ollama → Gemini → WebLLM → Static Tools`), and Google Sign-In (`(userId, brandId)` tenancy) work online and in GitHub Pages Demo Mode.
- Zero-token `.memory-bank/` and `post-commit` logging active.

## Known Open Items
- Grok's 46-file `agent-knowledge` `.zip` pending upload into `agent-knowledge/`.
- X/Twitter browser sign-in pending verification (`agent-knowledge/learned/2026-12-16_x-twitter-posting.md`).
- `TASKS.md` roadmap: `27/109` complete (Phases 3–14 remaining).

## Next 3 Priorities
1. Ingest Grok's 46-file `.zip` into `agent-knowledge/` when uploaded and wire hashtag clusters + posting slots.
2. Finish `TASKS.md` Phases 0–2 & 5 (5-width responsive audit, keyboard reachability, keyword auto-lead UI).
3. Tag `v0.2.1` to publish updated Android APK & Chrome Extension ZIP via `.github/workflows/release-apk.yml`.

## Anti-duplication (2026-12-16)
Run `pnpm index:modules` then read `.memory-bank/module-index.md` before writing helpers (Reuse/Extend/New). `pnpm check:dupes` blocks new jscpd clones (baseline: scripts/jscpd-baseline.json).

Use `pnpm gate` for verification (compact output; logs in .gate/). Max 2 fix attempts per failure.
