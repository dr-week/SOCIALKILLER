# Active Context

Latest: Shipped 5-Stage Hybrid SDLC (`specs/KANBAN.md` WIP `<=2`, `pnpm sdlc:check`, `pnpm sdlc:triage`, `.github/skills/hybrid-sdlc/SKILL.md`, ADR `0002`) + zero-clutter ecosystem micro-modules (`cc0-asset-hub.mjs` + `Cc0AssetSearchBar.vue` in Content Studio, `audio-dsp-filters.mjs`, `director/cast-lock.mjs`, `contact-sheet-qc.mjs` `3x2` Vision QC saving 83% tokens, `social-pulse-watcher.mjs` 30-day HN/Reddit pulse, and `CLI-Anything` `sdlc` / `cast-audit` commands).

## Current Focus
- Hybrid SDLC enforces `specs/<feature>.md` contracts, `WIP <= 2` Kanban isolation, `dev` branch CI verification, and SQLite `bot_crashes` → Backlog triage.
- Closed-loop Content Engine + Content Studio CC0 Asset Finder run online and gracefully fall back to static GitHub Pages Demo Mode.
- Bots chat (`Ollama → Gemini → WebLLM`) and Google Sign-In (`(userId, brandId)` tenancy) active.
- Zero-token `.memory-bank/` and `post-commit` logging active.

## Known Open Items
- Grok's 46-file `agent-knowledge` `.zip` pending upload into `agent-knowledge/`.
- X/Twitter browser sign-in pending verification (`agent-knowledge/learned/2026-12-16_x-twitter-posting.md`).
- `TASKS.md` roadmap: `27/109` complete (Phases 3–14 remaining).

## Next 3 Priorities
1. Ingest Grok's 46-file `.zip` into `agent-knowledge/` when uploaded and wire hashtag clusters + posting slots.
2. Finish `TASKS.md` Phases 0–2 & 5 (5-width responsive audit, keyboard reachability, keyword auto-lead UI).
3. Tag `v0.2.1` to publish updated Android APK & Chrome Extension ZIP via `.github/workflows/release-apk.yml`.
