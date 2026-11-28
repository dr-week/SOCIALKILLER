# SOCIALKILLER — Technical Case Study

## Problem
Solo creators and boutique agencies face \$500–\$3,000/mo fragmented SaaS stacks, cloud lock-in, and zero algorithmic budget guardrails.

## Architecture Trade-Offs
- **Local-First SQLite WAL vs. Managed Postgres**: Eliminates hosting cost and latency; WAL mode enables concurrent reads/writes across 15 mini-apps.
- **Strict `< 150` LOC Modularity Gate**: Automated CI enforcement (`npm run check:file-size`) across 560+ files prevents monolith drift and keeps AI-assisted refactors deterministic.
- **QUBO + Bandits vs. Black-Box ML**: `< 2.5ms` deterministic QUBO budget allocation + Thompson Sampling/UCB1 bandits provide explainable, auditable shifts.

## Safety Guardrails & Benchmarks
- **Spend Guardrails**: `±15%` max budget shift clamp and `>2x` hourly burn circuit breaker.
- **Paper-Trade HITL**: Every live mutation passes through an explicit human-in-the-loop approval queue.
- **Credential Vault**: AES-256-GCM encrypted local storage; zero plaintext tokens on disk.
