# Feature Spec: <feature-slug>

- **Status**: `draft` | `spec_ready` | `building` | `qa_verify` | `merged`
- **Owner / Agent**: `<handle-or-agent>`
- **Target Branch**: `dev` (merges to `main` only after Stage 4 Hardening Gate)

## 1. Problem & Goal
Concise statement of user value and measurable outcome.

## 2. Frozen Architecture & Data Contracts (Stage 1 Waterfall Gate)
- **SQLite Tables / Columns**: List exact additive schema changes (or `None`).
- **API / CLI Endpoints**: List exact method, route, request/response JSON shapes.
- **Security & Cost Guardrails**: Origin checks, secret redaction, HITL approval defaults, spend caps.

## 3. Micro-Modular File Boundaries (`< 150` LOC Strict Gate)
Every created or modified source file must stay strictly `< 150` lines:
- `server/.../<module>.mjs` (`~95 LOC`) — responsibility
- `src/.../<Component>.vue` (`~110 LOC`) — responsibility + static GitHub Pages Demo Mode fallback

## 4. Static GitHub Pages Offline Demo Fallback
Describe exact deterministic behavior when `/api/*` and optional sidecars are unreachable.

## 5. TDD & Verification Checklist (Stage 4 Hardening Gate)
- [ ] Failing-then-passing unit/integration tests added (`node --test ...`)
- [ ] `pnpm sdlc:check && pnpm context:check && pnpm check:file-size && pnpm security:check`
- [ ] `pnpm build && pnpm lint`
- [ ] `.memory-bank/active-context.md` & `.memory-bank/progress.md` updated
