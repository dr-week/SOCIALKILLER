export const FEATURE_TABS = [
  {
    id: 'calendar',
    label: 'Calendar',
    title: '29-Day Visual Queue',
    desc: 'Pick your best posting times across Instagram, LinkedIn, YouTube Shorts, and X.',
    points: ['Auto Best Times', 'Brand Spaces', 'No Double-Posts'],
  },
  {
    id: 'assistants',
    label: 'Assistants',
    title: 'Built-In Helpers',
    desc: 'Draft posts, find hashtags, and check rules—then wait for your tap before anything goes live.',
    points: ['1-Tap Approval', 'Brand Voice', 'Live Preview'],
  },
  {
    id: 'scripts',
    label: 'Scripts',
    title: 'Hooks That Land',
    desc: 'Get 8 fresh opening lines for every idea and flag risky claims before you hit publish.',
    points: ['8 Hook Ideas', 'Claim Check', 'Any Industry'],
  },
  {
    id: 'ads',
    label: 'Ads',
    title: 'Safe Ad Budgets',
    desc: 'Test budget changes safely with built-in spending limits so you never overspend.',
    points: ['15% Max Shift', 'Spend Guard', 'Clear ROI'],
  },
]

export const PROOF_ITEMS = [
  { num: '01', title: 'Sandboxed Brands', desc: 'Isolated browser storage per client—bots, chats, icons, and reports never bleed.' },
  { num: '02', title: 'Batched & Compact', desc: 'Rapid messages merge and compress before hitting models to cut wasted spend.' },
  { num: '03', title: 'Flexible Routing & Auth', desc: 'Google Cloud OAuth with BYO or free model routing—zero vendor lock-in.' },
  { num: '04', title: 'Audited Craft', desc: 'Every file under 150 lines, Playwright E2E tested, and a 7-layer CI/CD pipeline.' },
]

export const DOWNLOAD_ITEMS = [
  { name: 'Web App', meta: 'Works right in your browser', cta: 'Open Web App', action: 'launch' as const },
  { name: 'Windows', meta: 'Desktop app for your PC', cta: 'Download', href: 'https://github.com/dr-week/SOCIALKILLER/tree/main/scripts' },
  { name: 'AWS / Cloud / GPU', meta: 'Node + Ollama / Docker', cta: 'Deploy Guide', href: 'https://github.com/dr-week/SOCIALKILLER/tree/main/docs/deployment' },
  { name: 'Android', meta: 'Approve posts on the go', cta: 'Get APK', href: 'https://github.com/dr-week/SOCIALKILLER/releases' },
  { name: 'Chrome', meta: 'Save ideas while you browse', cta: 'Add Extension', href: 'https://github.com/dr-week/SOCIALKILLER/tree/main/extension' },
]
