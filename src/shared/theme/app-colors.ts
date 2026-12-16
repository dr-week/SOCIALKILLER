import type { View } from '../../types'
import { isAudienceView } from '../../features/app-shell/mini-app-routes'

export interface AppColorTokens {
  base: string
  iconWellBg: string
  borderGlow: string
  edgeBeam: string
  edgeBeamHalo: string
  cardBorderHover: string
  cardShadowHover: string
  activeGlow: string
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '')
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ]
}

export function createAppColorTokens(baseHex: string): AppColorTokens {
  const [r, g, b] = hexToRgb(baseHex)
  return {
    base: baseHex,
    iconWellBg: `rgba(${r}, ${g}, ${b}, 0.12)`,
    borderGlow: `rgba(${r}, ${g}, ${b}, 0.45)`,
    edgeBeam: `rgba(${r}, ${g}, ${b}, 0.85)`,
    edgeBeamHalo: `rgba(${r}, ${g}, ${b}, 0.35)`,
    cardBorderHover: `rgba(${r}, ${g}, ${b}, 0.50)`,
    cardShadowHover: `0 0 24px rgba(${r}, ${g}, ${b}, 0.20), 0 19px 48px rgba(${r}, ${g}, ${b}, 0.19)`,
    activeGlow: `rgba(${r}, ${g}, ${b}, 0.28)`,
  }
}

/**
 * Single source of truth for workspace & sidebar accent colors.
 * Shared by Sidebar Drawer (sidebar-groups.ts) and Apps Hub (mini-apps.ts).
 */
export const APP_COLORS = {
  home: '#F43F5E',
  bots: '#F97316',
  planner: '#FB7185',
  connections: '#54D6EE',
  engage: '#A855F7',
  insights: '#22D3EE',
  'profile-scout': '#22D3EE',
  'content-hub': '#E879F9',
  'script-studio': '#E879F9',
  'brand-assets': '#2DD4BF',
  'design-system': '#2DD4BF',
  'automations-hub': '#8B5CF6',
  workspaces: '#FFCF70',
  'android-builder': '#72D9A8',
  leads: '#06B6D4',
  ads: '#6366F1',
} as const

export function getActiveAccent(view: View): string {
  if (view === 'app-launcher') return APP_COLORS.home
  if (view === 'bots' || view === 'ai-assistant') return APP_COLORS.bots
  if (view === 'social-publisher') return APP_COLORS.planner
  if (view === 'community-inbox') return APP_COLORS.engage
  if (view === 'insights' || isAudienceView(view) || view === 'profile-scout') return APP_COLORS.insights
  if (view === 'content-hub' || view === 'content-studio' || view === 'script-studio') return APP_COLORS['content-hub']
  if (view === 'brand-assets' || view === 'asset-manager' || view === 'design-system') return APP_COLORS['brand-assets']
  if (view === 'automations-hub' || view === 'workflows' || view === 'automation-studio') return APP_COLORS['automations-hub']
  if (view === 'leads') return APP_COLORS.leads
  if (view === 'ads') return APP_COLORS.ads
  return APP_COLORS.home
}

export function getActiveColorTokens(view: View): AppColorTokens {
  return createAppColorTokens(getActiveAccent(view))
}
