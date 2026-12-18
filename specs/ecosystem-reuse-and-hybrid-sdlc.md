# Feature Spec: ecosystem-reuse-and-hybrid-sdlc

- **Status**: `merged`
- **Owner / Agent**: `danger-labs-engineering`
- **Target Branch**: `feat/autonomous-content-engine-v2` -> `dev` -> `main`

## 1. Problem & Goal
Absorb the highest-leverage modules from `mr-autocut`, `Prompting-Buddha`, `ffmpeg-skill`, `last30days-skill`, `CLI-Anything`, `mattpocock/skills`, and `obra/superpowers` while enforcing zero dependency bloat and a 5-Stage Hybrid SDLC (`WIP <= 2`).

## 2. Frozen Architecture & Data Contracts
- **SQLite Tables**: Reuses `content_briefs`, `bot_crashes`, `bot_lessons` (no breaking schema edits).
- **API Endpoints**:
  - `GET /api/engine/assets?q=<query>&mediaType=images|audio` — CC0 royalty-free B-roll & SFX search.
  - `POST /api/engine/pulse` — Last-30-days HN Algolia + Reddit public JSON audience pain-point briefs.
  - `POST /api/engine/cast-audit` — Recurring cast lock & cross-shot visual continuity audit.
- **CLI Commands**: `pnpm sdlc:check`, `pnpm sdlc:triage`, `pnpm cli-anything sdlc`, `pnpm cli-anything cast-audit`.

## 3. Micro-Modular File Boundaries (`< 150` LOC Strict Gate)
- `scripts/sdlc-check.mjs` (`~115 LOC`) — Kanban WIP `<= 2` validator + SQLite crash-to-backlog triage.
- `server/media/cc0-asset-hub.mjs` (`~105 LOC`) — Openverse CC0 + optional Pexels/Freesound/sidecar search.
- `server/media/audio-dsp-filters.mjs` (`~85 LOC`) — Silence trim, speech sidechain auto-ducking, blend presets.
- `server/media/director/cast-lock.mjs` (`~105 LOC`) — Deterministic recurring character/wardrobe continuity locks.
- `server/media/contact-sheet-qc.mjs` (`~95 LOC`) — `3x2` tiled contact-sheet FFmpeg command + `ffprobe` delivery verifier.
- `server/marketing/watchers/social-pulse-watcher.mjs` (`~105 LOC`) — 30-day HN Algolia + Reddit JSON trend watcher.
- `src/components/creative-hub/Cc0AssetSearchBar.vue` (`~115 LOC`) — Content Studio CC0 asset finder with offline Demo Mode.

## 4. Static GitHub Pages Offline Demo Fallback
`Cc0AssetSearchBar.vue` falls back to curated local CC0 B-roll & foley presets whenever `/api/engine/assets` is offline.
