# Agent Knowledge & Bot Uploads

Drop-in workspace for AI agent bots using **SOCIALKILLER / FoundryDesk** to upload learned insights, screenshots, datasets, and execution traces.

## Folder Structure

- `learned/` — Structured insights, markdown notes, playbooks, bug patterns, and prompt/workflow improvements (`YYYY-MM-DD_<topic>.md`).
- `screenshots/` — UI captures, visual states, bug screenshots, and before/after comparisons (`YYYY-MM-DD_<app>_<desc>.png`).
- `data/` — JSON/CSV datasets, observed metrics, configs, and structured extractions (`YYYY-MM-DD_<source>.json`).
- `traces/` — Agent execution logs, eval traces, and session transcripts (`YYYY-MM-DD_<run-id>.jsonl`).
- `inbox/` — Staging area for raw or unsorted bot uploads before triage.
