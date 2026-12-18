# Bots & Agentic Orchestration

Source: `src/features/bots/`

- `src/features/bots/BotApprovalCard.vue`
- `src/features/bots/BotComposer.vue`
- `src/features/bots/BotLocalQueueBar.vue`
- `src/features/bots/BotMessageCard.vue`
- `src/features/bots/BotRuntimeBar.vue`
- `src/features/bots/BotsDrawer.vue`
- `src/features/bots/BotsThreadList.vue`
- `src/features/bots/BotsWorkspace.vue`
- `src/features/bots/CreateBotModal.vue`
- `src/features/bots/bot-offline-responder.ts`
- `src/features/bots/bot-roster.ts`
- `src/features/bots/bot-runtime.ts`
- `src/features/bots/bot-turn.ts`
- `src/features/bots/brand-namespace.ts` — Per-user + per-brand sandbox: every persisted key is namespaced by (userId, brandId).
- `src/features/bots/browser-llm.adapter.ts`
- `src/features/bots/browser-llm.worker.ts`
- `src/features/bots/chat-state-machine.ts`
- `src/features/bots/context-builder.ts`
- `src/features/bots/hitl-gate.ts`
- `src/features/bots/local-queue.ts` — Browser-only draft queue for static GitHub Pages. Nothing is ever published from here.
- `src/features/bots/offline-templates.ts` — Deterministic Demo Mode templates (no AI): scripts, captions, help. Voice guard: 5 IG hash
- `src/features/bots/orchestration/AgentTraceCard.vue`
- `src/features/bots/orchestration/agent-cards.ts`
- `src/features/bots/orchestration/dual-memory.ts`
- `src/features/bots/orchestration/internal-app-tools.ts`
- `src/features/bots/orchestration/mcp-tools.ts`
- `src/features/bots/orchestration/tier-router.ts`
- `src/features/bots/orchestration/tool-gateway.ts`
- `src/features/bots/sse-stream.client.ts`
- `src/features/bots/static-tools.ts` — Backend-free bot tools for static GitHub Pages. Draft-first: nothing is published.
- `src/features/bots/tool-registry.ts`
- `src/features/bots/turn-batcher.ts` — Merges rapid back-to-back user messages into ONE model call (saves tokens/quota).
- `src/features/bots/useBotsWorkspace.ts`
- `src/features/bots/viewport/BotBrowserViewport.vue`
