# SDLC Automation Runbook — SOCIALKILLER

## 1. The 7 Automation Layers
1. **Local Pre-Commit (`.githooks/`)**: Activate with `node scripts/setup-hooks.mjs`. Enforces `< 150` LOC (`check:file-size`), `npm run lint`, and Conventional Commits (`commit-msg`).
2. **Parallel CI (`.github/workflows/ci.yml`)**: Runs `lint-and-types`, `unit-and-evals`, and `build-check` concurrently on every PR/push to `main`.
3. **Security & Bug Scanning (`.github/workflows/security.yml`)**: Weekly + PR/push CodeQL (`javascript-typescript`) + `npm audit --audit-level=high`.
4. **Browser Smoke Check (`.github/workflows/e2e-smoke.yml`)**: Verifies built routes (`/`, `/?app=ads`, `/?app=bots`) return HTTP 200.
5. **Dependency Updates (`.github/dependabot.yml`)**: Weekly grouped PRs for `npm` and `github-actions`.
6. **Release Drafter (`.github/workflows/release-drafter.yml`)**: Auto-drafts SemVer release notes from Conventional Commits.
7. **GitHub Pages + Smoke Test (`.github/workflows/deploy-pages.yml`)**: Builds `dist/`, deploys to Pages, and verifies HTTP 200 on the live URL.

## 2. Debugging & Rollback
- **Failed Gate**: Check the failing GitHub Actions job logs or run `npm run verify && npm run lint` locally.
- **Rollback**: Revert the offending commit (`git revert <sha> && git push origin main`) to trigger a clean Pages redeploy.
