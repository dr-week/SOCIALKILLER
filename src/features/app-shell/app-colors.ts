import type { View } from '../../types'
import { isAudienceView } from './mini-app-routes'

/**
 * Single source of truth for workspace & sidebar accent colors.
 * Shared by Apps Hub (mini-apps.ts) and Sidebar (sidebar-groups.ts).
 */
export const APP_COLORS = {
  home: '#F43F5E',
  bots: '#F97316',
  planner: '#FB7185',
  connections: '#54d6ee',
  engage: '#A855F7',
  insights: '#22D3EE',
  'profile-scout': '#22D3EE',
  'content-hub': '#E879F9',
  'script-studio': '#E879F9',
  'brand-assets': '#2DD4BF',
  'design-system': '#2DD4BF',
  'automations-hub': '#8B5CF6',
  workspaces: '#ffcf70',
  'android-builder': '#72d9a8',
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

export function getActiveAccentGlow(view: View): string {
  const hex = getActiveAccent(view).replace('#', '')
  const r = parseInt(hex.slice(0, 2), 16)
  const g = parseInt(hex.slice(2, 4), 16)
  const b = parseInt(hex.slice(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, 0.28)`
}
