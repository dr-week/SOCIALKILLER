## Hybrid SDLC checklist
- [ ] Spec linked: `specs/<slug>.md`
- [ ] Kanban card in `QA / Verify` (`pnpm kanban:move <slug> qa`)
- [ ] `pnpm sdlc:check && pnpm context:check && pnpm check:file-size && pnpm security:check`
- [ ] `pnpm build && pnpm lint && pnpm test:backend && pnpm bot:smoke`
- [ ] Demo Mode fallback preserved; no secrets committed
