# Contributing to SOCIALKILLER

Thank you for contributing to **SOCIALKILLER**!

## Core Engineering Rules

1. **Strict `< 150` LOC Modularity Gate**: Every source file must remain strictly below **150 lines**. Run `npm run check:file-size` before committing.
2. **Zero-Failure Verification**: All PRs must pass:
   ```bash
   npm run verify
   npm run lint
   ```
3. **Local-First & Zero-Clutter**: Avoid cloud lock-in; keep offline/demo fallbacks working cleanly for GitHub Pages.

## Development Workflow

```bash
git clone https://github.com/dr-week/SOCIALKILLER.git
cd SOCIALKILLER
npm ci
npm run dev
```

## Pull Requests

- Keep changes focused and modular.
- Add unit/integration tests for new domain or backend logic.
- Update `CHANGELOG.md` for user-facing changes.
