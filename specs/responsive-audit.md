# 5-Width Responsive & Keyboard Accessibility Audit

Target widths: `360px` (small mobile), `390px` (standard mobile), `768px` (tablet), `1024px` (laptop), `1280px` (desktop).

## Breakpoint Checklist
- [ ] **LandingPage** (`/`): Hero CTA buttons wrap cleanly at `360px`, no horizontal overflow, readable typography.
- [ ] **AppShell & Sidebar**: Collapses to drawer on `< 768px`; `Esc` closes drawer; `44px × 44px` tap targets on toggle/close buttons.
- [ ] **AppLauncher** (`?app=home`): Grid cards stack to 1–2 columns at `360px`/`390px`, 3+ columns at `768px+`.
- [ ] **BotsWorkspace**: Chat input, action chips, and `BotLocalQueueBar` fit without horizontal scroll; viewport drawer stacks below on mobile.
- [ ] **LeadsWorkspace**: Lead form inputs wrap cleanly; Keyword Triggers list/editor readable at `360px`.
- [ ] **SocialPublisher & CommunityInbox**: Tabs/panes stack cleanly below `768px`.

## Keyboard & ARIA Checklist
- [ ] Visible `:focus-visible` outline on all interactive elements (`button`, `a`, `input`, `select`, `textarea`).
- [ ] `Esc` closes open sidebar drawer and modals (`BrandProfileModal`).
- [ ] All icon-only buttons have descriptive `aria-label` attributes.
