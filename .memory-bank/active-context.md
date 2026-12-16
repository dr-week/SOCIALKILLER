# Active Context

Latest: Bots phase 2 done (brand sandboxes, turn batching, context builder). Next: thread rename/delete UI, Google sign-in, logs/crash DB.

## Current Focus
- Added in-browser WebGPU AI engine (`@mlc-ai/web-llm`, `src/features/bots/browser-llm.worker.ts`, `src/features/bots/browser-llm.adapter.ts`) with OPFS progress tracking and `StreamEvent` compatibility.
- Zero-token `.memory-bank/` and `post-commit` logging active.

## Known Open Items
- Grok's 46-file `agent-knowledge` `.zip` pending upload into `agent-knowledge/`.
- X/Twitter browser sign-in pending verification (`agent-knowledge/learned/2026-12-16_x-twitter-posting.md`).
- `TASKS.md` roadmap: `27/109` complete (Phases 3–14 remaining).

## Next 3 Priorities
1. Ingest Grok's 46-file `.zip` into `agent-knowledge/` when uploaded and wire hashtag clusters + posting slots.
2. Finish `TASKS.md` Phases 0–2 & 5 (5-width responsive audit, keyboard reachability, keyword auto-lead UI).
3. Tag `v0.2.1` to publish updated Android APK & Chrome Extension ZIP via `.github/workflows/release-apk.yml`.
