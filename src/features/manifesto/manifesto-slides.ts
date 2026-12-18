export interface ManifestoCard {
  label: string
  title: string
  detail: string
  href?: string
}

export interface ManifestoSlide {
  id: string
  number: string
  kicker: string
  headline: string
  lead: string
  points?: string[]
  cards?: ManifestoCard[]
  kind?: 'hook' | 'demo' | 'receipts' | 'ask'
}

export interface PitchMetrics {
  liveUsers: string
  tokenSavings: string
  currentMrr: string
  fundingAsk: string
}

export const METRICS_STORAGE_KEY = 'sk_manifesto_metrics_v1'

export const DEFAULT_PITCH_METRICS: PitchMetrics = {
  liveUsers: 'Plug in live count',
  tokenSavings: 'Plug in % saved',
  currentMrr: '₹ — / $ —',
  fundingAsk: '₹ — Seed / Pilot'
}

export const MANIFESTO_SLIDES: readonly ManifestoSlide[] = [
  {
    id: 'hook',
    number: '01',
    kicker: 'THE HOOK · DANGER.LABS',
    headline: 'Everyone knows how to make software. We know how to make better software.',
    lead: 'Built for creative teams and agencies tired of slow tabs, bloated dashboards, and monthly SaaS bloat.',
    kind: 'hook'
  },
  {
    id: 'pain',
    number: '02',
    kicker: 'THE PROBLEM',
    headline: 'Agencies are drowning in heavy dashboards and mixed-up client voices.',
    lead: 'Every extra tab and laggy editor steals hours from the actual creative work.',
    points: [
      'Client drafts, brand tones, and logins bleed across shared browser sessions.',
      'Rising monthly per-seat bills for slow tools that punish growing studios.',
      'Wasted API calls re-sending noisy prompt history on every single turn.'
    ]
  },
  {
    id: 'my-story',
    number: '03',
    kicker: 'MY STORY · DISHANT NAIK',
    headline: 'Six years on the creative floor out of Goa — then I built my own answers.',
    lead: 'Graphic design, video editing, product art, and daily client deadlines showed me firsthand where tools break.',
    points: [
      'Laggy, overpriced software kept killing creative flow right when deadlines hit.',
      'Taught myself systems engineering from the ground up instead of waiting for fixes.',
      'Started shipping fast, lean tools built around how real studios actually work.'
    ]
  },
  {
    id: 'our-story',
    number: '04',
    kicker: 'OUR STORY · @DANGER.LABS',
    headline: 'We are not a slide-deck startup guessing how agencies work.',
    lead: 'Danger.Labs is a working design, video, web, and marketing studio turning our own daily bottlenecks into lean software.',
    cards: [
      { label: 'FLOOR-TESTED', title: 'Born in production', detail: 'Every workflow in Social Killer comes from real client campaigns and daily studio pain.' },
      { label: 'LEAN BY DEFAULT', title: 'Zero bloat', detail: 'No vanity panels. Only the rooms, queues, and guardrails an agency uses every day.' },
      { label: 'STUDIO DNA', title: 'Design + Systems', detail: 'Crafted by a team that ships brand films, web products, and growth campaigns.' }
    ]
  },
  {
    id: 'live-demo',
    number: '05',
    kicker: 'THE PRODUCT · SOCIAL KILLER',
    headline: 'Isolated brand rooms. Batched context. Built to feel instant.',
    lead: 'Pause the deck and step straight into the live product — sign in with Google, flip between brand rooms, open the Bots drawer, and run a batched prompt.',
    kind: 'demo',
    cards: [
      { label: 'ISOLATION', title: 'Per-brand rooms', detail: 'Client voices, assets, and queues never bleed together.' },
      { label: 'EFFICIENCY', title: 'Batched context', detail: 'Compact turns so you stop paying for repeated prompt noise.' },
      { label: 'LIVE APP', title: 'dr-week.github.io', detail: 'Open the hosted static workspace or jump into Bots right now.', href: 'https://dr-week.github.io' }
    ]
  },
  {
    id: 'the-craft',
    number: '06',
    kicker: 'WHY IT IS BETTER · THE CRAFT',
    headline: 'Strict engineering discipline under every pixel.',
    lead: 'Small files, tiny runtime budgets, and automated gates on every commit.',
    cards: [
      { label: '< 2.5 KB ENGINE', title: 'Zero-Virtual-DOM Zuari', detail: 'Custom ultra-light reactive engine built for instant UI response.', href: 'https://github.com/dr-week/fast-framework' },
      { label: '< 150 LOC / FILE', title: 'Hard file-size cap', detail: 'Every source file stays strictly under 150 lines — enforced by CI.' },
      { label: 'ISOLATED TENANCY', title: 'Browser sandboxes + OAuth', detail: 'Per-brand browser sandboxes, Google Sign-In, and batched turns.' },
      { label: '7-LAYER CI/CD', title: 'Playwright E2E + Gates', detail: 'Automated file-size, security, type, voice-guard, and smoke checks.' }
    ]
  },
  {
    id: 'receipts',
    number: '07',
    kicker: 'PUBLIC RECEIPTS · SHIPPED CODE',
    headline: 'Proof that we ship, not just talk.',
    lead: 'Inspect the live repositories, frameworks, and builds in public.',
    kind: 'receipts',
    cards: [
      { label: 'ZUARI ENGINE', title: 'fast-framework', detail: 'Zero-Virtual-DOM <2.5 KB reactive engine.', href: 'https://github.com/dr-week/fast-framework' },
      { label: 'OFFLINE STUDIO', title: 'absurd-lowpoly-content-engine', detail: 'Autonomous content studio with Brand Vault.', href: 'https://github.com/dr-week/absurd-lowpoly-content-engine' },
      { label: 'SYSTEMS & RUST', title: 'game-con & dr-week repos', detail: 'Rust, Tauri, Python, and creative systems on GitHub.', href: 'https://github.com/dr-week/' },
      { label: 'BUILD LOGS', title: 'YouTube · @DishantNaik', detail: ' Creative floor breakdowns and engineering demos.', href: 'https://www.youtube.com/@DishantNaik' }
    ]
  },
  {
    id: 'ask',
    number: '08',
    kicker: 'BUSINESS MODEL & THE ASK',
    headline: 'Built for teams that actually care about their tools.',
    lead: 'Simple pricing that scales from solo creators to multi-brand agencies and custom corporate rooms.',
    kind: 'ask',
    cards: [
      { label: 'SOLO TIER', title: 'Free local-first core', detail: 'Bring your own key or run local models at ₹0 / $0 platform fee.' },
      { label: 'AGENCY TIER', title: 'Per brand / seat (₹ & USD)', detail: 'Isolated client workspaces, team approvals, and shared vaults.' },
      { label: 'CORPORATE', title: 'Custom private setups', detail: 'Dedicated brand compliance guards, custom workflows, and onboarding.' }
    ]
  }
]
