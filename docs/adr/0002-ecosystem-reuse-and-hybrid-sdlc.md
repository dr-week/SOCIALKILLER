# ADR 0002: Ecosystem Reuse Boundaries & 5-Stage Hybrid SDLC

Last updated: 2026-12-16
Status: Accepted

## Context
As `SOCIALKILLER` expands across short-form script generation, `9:16` media assembly, trend discovery, and agentic workflows, importing entire sibling repositories or multi-language web frameworks risks violating our two core architectural laws:
1. Every source file must remain strictly `< 150` lines (`pnpm check:file-size`).
2. Zero-clutter single stack (`Vue 3 + TypeScript + SCSS` frontend, `Node.js 22 + node:sqlite WAL` backend, `$0/month` static GitHub Pages Demo Mode fallback).

## Decisions

### 1. Cherry-Picked Pure Micro-Modules (Zero External Dependencies)
- **`dr-week/mr-autocut`**: Ported only the Free CC0 Asset Hub (`Openverse` / optional `Pexels` & `Freesound` + `MR_AUTOCUT_URL` sidecar fallback) in `server/media/cc0-asset-hub.mjs` and FFmpeg silence-trim / speech sidechain auto-ducking / blend-mode presets in `server/media/audio-dsp-filters.mjs`. Rejected merging its Zuari frontend or FilmCraft NLE bridge.
- **`dr-week/Prompting-Buddha`**: Ported only deterministic recurring cast locks and cross-shot visual continuity auditing into `server/media/director/cast-lock.mjs`. Rejected Next.js/React UI and `>70 KB` monolithic compiler catalogs.
- **`dr-week/absurd-lowpoly-content-engine`**: Connected as an optional HTTP `/v1` sidecar (`server/integrations/absurd/absurd-engine-client.mjs`) with 100% local Node fallback when offline.
- **`kajisho5/ffmpeg-skill`**: Adopted the `3x2` tiled contact-sheet Vision QC (`server/media/contact-sheet-qc.mjs`) to cut multimodal token usage by 83%, plus `ffprobe` platform delivery checks.
- **`mvanhorn/last30days-skill`**: Adopted recency-filtered 30-day public JSON trend discovery (`HN Algolia` + `Reddit JSON`) in `server/marketing/watchers/social-pulse-watcher.mjs` without vendoring Python/Rust scrapers.
- **`HKUDS/CLI-Anything`**: Extended our existing `scripts/cli-anything/socialkiller-cli.ts` JSON-envelope CLI rather than installing external Python wrappers.
- **`mattpocock/skills` & `obra/superpowers`**: Distilled directly into `.github/skills/hybrid-sdlc/SKILL.md`, `specs/_template.md`, `specs/KANBAN.md`, and `scripts/sdlc-check.mjs`.

### 2. Permanently Rejected Repositories (Anti-Clutter Boundary)
- **`gofiber/fiber` (Go)**: Rejected to avoid splitting the Node.js 22 + `node:sqlite` backend across two server languages.
- **`stablyai/orca` (Electron)**: Rejected inside this repo because `BotsWorkspace.vue` and `server/bots/` already provide native lightweight agent orchestration.
- **`dr-week/no-cut-editor` (WebCodecs NLE)**: Rejected importing multi-track NLE UI/WebGPU editors into SOCIALKILLER.
