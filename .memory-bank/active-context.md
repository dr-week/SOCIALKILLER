# Active Context

Latest: Shipped dedicated **Landing Page** (`LandingPage.vue` at `/` and `?app=landing`, with **Launch Live App** → `?app=home`) + **Manifesto** (`/manifesto`, `?app=manifesto`, `#/manifesto`) 8-slide keynote presentation deck (`ManifestoDeck.vue`, `ManifestoAskMetrics.vue`, `manifesto-slides.ts`, `manifesto-deck.scss`) linked quietly in the footer, plus backend-free static GitHub Pages bot tools (`static-tools.ts`, `local-queue.ts`, `offline-templates.ts`) and 5-Stage Hybrid SDLC automation (`plan:new`, `kanban:move`, `lockfile:check`).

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
