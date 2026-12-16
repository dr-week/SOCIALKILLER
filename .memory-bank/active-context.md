# Active Context

Latest: Shipped 4-Step Autonomous Content Engine (`/api/engine/*`, 4-Agent Script Engine v2 + `absurd-lowpoly-content-engine` `/v1` sidecar bridge, RSS/metrics Bandit→QUBO watchers, `9:16` `-14 LUFS` FFmpeg/ASS + Vision QC + R2 SigV4 uploader, 6-platform short-video dispatcher, Telegram 1-tap approval + `/stop` kill switch, `"DOCTOR"` keyword → 1 Private-Reply DM → Lead CRM responder, and `ContentEngineV2Panel.vue` with static GitHub Pages Demo Mode).

## Current Focus
- Closed-loop Content Engine runs online (`/api/engine/run` + optional `ABSURD_ENGINE_URL` sidecar) and offline on static GitHub Pages (`engine-v2-client.ts`).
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
