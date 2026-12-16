# Bots Platform — How It Works, Limits, and Plan

Status: draft v1 (2026-12-16). Companion to the approved plan `implementation_plan_bots_platform.md`.

## 1. How "Grok/Perplexity-style" browser bots work
1. **LLM planner** receives goal + page observation (accessibility tree / DOM snapshot / screenshot).
2. It emits one **tool call** (`navigate`, `click(ref)`, `type(ref, text)`, `extract`).
3. A **browser driver** (Playwright/CDP) executes it inside a real browser with a persistent profile.
4. The new observation returns to the planner. Loop ends at a step ceiling (3–5) or when the goal is met.
5. Risky steps (login, publish, spend) pause for **human approval**.

## 2. Logins and "connected accounts"
- **Never ask for passwords by default.** Preferred order: (a) official OAuth / API (Meta Graph, LinkedIn API, Slack OAuth, Google OAuth), (b) user logs in **once, by hand, inside the live browser view**, and the bot reuses the saved browser profile/cookies, (c) stored credentials only on explicit opt-in, AES-256-GCM encrypted (`server/credential-store.mjs`).
- **Captcha / 2FA:** human handoff in the live view. Automated captcha solving is not planned (ToS risk, fragile).
- Scraping logged-in sites may violate their terms. Prefer official APIs for LinkedIn/Instagram/Meta Ads.
- "Bot requests an API key from Claude/Gemini after the user logs in": providers do not expose key creation to bots. The user pastes a key (BYOK) or uses OAuth where offered; the key is stored encrypted server-side, never in the static bundle.

## 3. GitHub Pages limits and solutions
| Limit (static host) | Solution |
|---|---|
| No server, no secrets | Cloudflare Worker proxy holds LLM keys; the site calls it over HTTPS |
| Cannot run a browser for automation | Browser agent runs on the **user's local Node server** (or a small cloud VM) and streams screenshots to the page |
| No database | SQLite on that server; static site falls back to `localStorage` Demo Mode |
| Cross-origin / CORS | Worker and local server send explicit CORS allow-lists |
| Cannot hide client code | Treat everything shipped as public; auth tokens are short-lived |
| Local server from an HTTPS page | `http://localhost` is allowed as a secure context; remote needs HTTPS (tunnel) |

## 4. Google sign-in
- Use **Google Identity Services** ("Sign in with Google" button) on the static site: it returns a signed ID token (name, email, picture).
- A static site cannot verify it safely alone: send the token to the Worker/server, verify with Google's public keys, then issue a session (HttpOnly cookie or short-lived JWT).
- Needs a Google Cloud OAuth Client ID (free). Add the GitHub Pages origin and localhost as authorized origins. Requires a one-time setup by you.
- Use only `openid email profile`. Drive or other scopes only when a feature needs them.

## 5. Tenancy model
`User (Google sub)` → many `Brands` → each brand has its own sandbox: threads, bot roster, browser profile, connected accounts, credentials, logs, crashes, design system. All queries are keyed by `(userId, brandId)`. A new brand starts with empty sessions.

## 6. Customer onboarding flow
1. Sign in with Google → create the brand.
2. Chat: "Hi" → the onboarding bot asks for the website, socials, and goals.
3. Client connects accounts (OAuth or live-browser login). The crawler reads the website and extracts a **design system** (colors, fonts, logo, tone).
4. Brand profile + design tokens are saved to the brand sandbox and injected into every bot's context.
5. Analytics bot pulls metrics through the connected APIs. Content bot drafts posts. Approvals gate publishing.

## 7. Model tiers (cost-aware orchestration)
| Tier | Examples | Tasks |
|---|---|---|
| Small | WebLLM Qwen 0.5B, Groq small | greetings, classify intent, short rewrites |
| Medium | Gemini Flash-Lite, OpenRouter `:free` | drafts, summaries, hashtags |
| Large | Gemini Flash/Pro, user BYOK | strategy, analytics reports, multi-step browser plans |
The intent router picks the tier; failover goes down the list on 429; loops capped at 4 steps.

## 8. Security checklist
Private repo for now; no keys in the bundle; Worker secrets; encrypted credential vault; per-brand isolation tests; HITL for mutations; audit log; kill switch; rate limits; redact secrets from logs and crash files.

## 9. Next moves
1. Verify basic chat in the browser (local WebLLM and the cloud path) and fix issues.
2. Phase 2: thread store, turn batcher, brand namespacing.
3. Google sign-in (GIS + server verification) feeding the tenant model.
4. Logs/crash/lessons tables.
5. Browser agent + live view (local Node), human-handoff login.
6. Website crawler → design-system extractor.
