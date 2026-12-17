# SOCIALKILLER (FoundryDesk) — Repository Rules for AI Agents

## 1. Mandatory Session Startup
Before planning or editing any task, read these three compact files:
1. `.memory-bank/product-context.md`
2. `.memory-bank/system-architecture.md`
3. `.memory-bank/active-context.md`

## 2. Non-Negotiable Architecture Invariants
- **Strict `< 150` LOC Gate**: Every source file must stay strictly below `150` lines (`pnpm check:file-size`).
- **Package Manager**: Use `pnpm` (or `npm` scripts cleanly without breaking lockfiles).
- **`$0/month` Local-First Hosting**: Static GitHub Pages (`https://dr-week.github.io/SOCIALKILLER/`) must gracefully fall back to Demo Mode when `/api/*` is offline.
- **No Guessing**: Always inspect active files before editing. Do not edit dead/unused components.
- **Safety-First Ad Buying**: Paper-Trade HITL default (`±15%` max budget shift, `>2x` hourly burn circuit breaker).

## 3. Mandatory SDLC, Memory & Verification Gate
- **Local Hooks**: `.githooks/pre-commit` (`check:file-size` + `lint`), `.githooks/commit-msg` (Conventional Commits), `.githooks/post-commit` (zero-token append to `.memory-bank/commit-log.md`).
- **Before Finishing**:
  1. Run `pnpm gate` (context, file-size, dupes, build, lint) and paste only its compact summary.
  2. Update `.memory-bank/active-context.md` and append a timestamped entry to `.memory-bank/progress.md`.
  3. Report exact file paths edited, checklist confirmation, build/lint result, and commit SHA.

## 4. Search-Before-Write (Mandatory)
Before creating any new helper, hook, or component:
1. Run `pnpm index:modules` if `.memory-bank/module-index.md` is missing, then read it and `rg` existing exports in `src/shared/` and the adjacent feature.
2. State a decision `Reuse`, `Extend`, or `New` and list the exact file paths checked.
3. For `New`, give a one-line reason nothing existing fits.
4. `pnpm check:dupes` (jscpd) blocks new clones; never copy-paste blocks.

## 5. Token Discipline
- Start with acceptance criteria + target directories; one feature per session.
- Navigate via `.memory-bank/module-index.md` and `rg -n`; don't read whole directories.
- Read only compact `pnpm gate` output; open `.gate/<name>.log` only for the failing gate.
- Max 2 fix attempts per failure, then stop and explain the blocker (gate prints `STOP`).
