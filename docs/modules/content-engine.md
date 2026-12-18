# Script Engine v2

Source: `server/content-engine/`

- `server/content-engine/claim-validator.mjs` — Deterministic 3-way compliance & claim validator (auto_approve | human_required | blocked)
- `server/content-engine/hook-scorer.mjs` — Generates and scores 8 brand-agnostic hook variants per brief.
- `server/content-engine/script-package-pipeline.mjs` — Script Engine v2: Brief -> 8 hooks -> A/B script -> Fact-check || Critic (<=2 loops) -> cl
