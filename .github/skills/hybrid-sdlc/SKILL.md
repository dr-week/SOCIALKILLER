---
name: hybrid-sdlc
description: 5-Stage Hybrid SDLC workflow for SOCIALKILLER (Waterfall Spec Gate -> Agile <150 LOC Sprints -> Kanban WIP <= 2 -> Hardening Gate -> SQLite Crash Retro). Distilled from mattpocock/skills and obra/superpowers.
---

# SOCIALKILLER Hybrid SDLC Skill

Use this workflow whenever planning, building, debugging, or shipping features in `SOCIALKILLER`:

## Stage 1 — Waterfall Spec & Architecture Gate (`to-spec`)
1. Read `.memory-bank/product-context.md`, `.memory-bank/system-architecture.md`, and `.memory-bank/active-context.md`.
2. Copy `specs/_template.md` to `specs/<feature-slug>.md`.
3. Freeze SQLite schema additions, `/api/*` contracts, offline GitHub Pages Demo Mode behavior, and exact `< 150` LOC file boundaries **before** writing production code.

## Stage 2 — Kanban WIP Isolation (`WIP <= 2`)
1. Add the task to `specs/KANBAN.md` linking `[spec](<feature-slug>.md)`.
2. Run `pnpm sdlc:check` — never exceed **2** active items in `Building` so agent work stays isolated and reviewable.

## Stage 3 — Agile Micro-Modular TDD Sprint (`tdd` + `implement-spec`)
1. Work on a feature/`dev` branch; keep every file strictly `< 150` lines (`pnpm check:file-size`).
2. Write deterministic Node tests (`node --test ...`) covering happy paths, risky/blocked edge cases, and offline fallbacks.
3. Add zero unnecessary npm dependencies; prefer Node 22 built-ins (`fetch`, `crypto`, `node:sqlite`).

## Stage 4 — Hardening & Verification Before Completion
Never claim a task is complete until every gate exits `0`:
```bash
pnpm sdlc:check && pnpm context:check && pnpm check:file-size && pnpm security:check && pnpm build && pnpm lint && pnpm test:backend
```

## Stage 5 — Operations Triage & Retrospective (`triage` + `retro`)
1. Run `pnpm sdlc:triage` to inspect recurring `bot_crashes` and `bot_lessons` from `.data/followdesk.sqlite`.
2. Convert recurring failure patterns into permanent unit tests or lint checks and update `.memory-bank/progress.md`.
