# Active Context

Latest: Showcase Latest: Modular auto-docs done on dev (docs/modules/INDEX.md via pnpm docs:gen Latest: Phase 2 Script Engine v2 done on dev (brand-agnostic 8-hook scorer, 3-way claim validator, pipeline). Next: Phase 3 (triggers, slot bandit, lead capture, Telegram approval bot, rich approval card). prebuild). Next: Shipping/showcase website or Phase 3. Download Website done on dev (src/features/landing/). Next: Phase 3 or merge dev -> main.

## Current Focus
- Bots chat works both online (`/api/bots/chat` → `Ollama → Gemini → tools`) and on static GitHub Pages (`WebLLM` / local `BYOK` Gemini key / `bot-offline-responder.ts`).
- Google Sign-In works both online (`POST /api/auth/google/verify` HttpOnly cookie) and on static GitHub Pages, isolating sandboxes by `(userId, brandId)`.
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
