# SOCIALKILLER (FoundryDesk) — Repository Rules for AI Agents

## 1. Non-Negotiable Architecture Invariants
- **Strict `< 150` LOC Gate**: Every source file must stay strictly below `150` lines (`npm run check:file-size`).
- **`$0/month` Local-First Hosting**: Static GitHub Pages (`https://dr-week.github.io/SOCIALKILLER/`) must gracefully fall back to Demo Mode when `/api/*` is offline.
- **No Guessing**: Always inspect active files before editing. Do not edit dead/unused components.
- **Safety-First Ad Buying**: Paper-Trade HITL default (`±15%` max budget shift, `>2x` hourly burn circuit breaker).

## 2. Mandatory SDLC & Verification Gate
- **One Atomic Task**: Complete every checklist item before declaring done.
- **Local Hooks**: `.githooks/pre-commit` enforces `check:file-size` + `lint`; `.githooks/commit-msg` enforces Conventional Commits (`feat:`, `fix:`, `docs:`, `ci:`, `chore:`).
- **Before Finishing**: Always run `npm run check:file-size && npm run build && npm run lint` and report:
  1. Exact file paths edited
  2. Confirmation of every requested checklist item
  3. Build/lint result and commit SHA

## 3. Living Context & Docs
- Update `docs/CONTEXT_LEDGER.md` when system state, invariants, or next priorities change.
- Keep all docs categorized under Diátaxis (`docs/adr/`, `docs/AUTOMATION_RUNBOOK.md`, `docs/CONTEXT_LEDGER.md`).
