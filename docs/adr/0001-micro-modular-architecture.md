# ADR-0001: Strict Micro-Modular Architecture (< 150 LOC Gate)

- **Status**: Accepted
- **Date**: 2026-12-16

## Context
Large monolithic files degrade AI agent context efficiency, increase merge conflicts, and slow down code reviews.

## Decision
Enforce a hard `< 150` LOC limit on every source file via `npm run check:file-size`, backed by single-responsibility modules and `npm run lint`.

## Alternatives Considered
- Soft style-guide recommendations (rejected: easily bypassed under deadline pressure).

## Consequences
- Positive: High testability, zero circular dependencies, instant onboarding for humans and AI agents.
- Trade-off: Requires splitting features into small, focused composables and sub-components.
