import type { View } from '../../types'
import { isAudienceView } from './mini-app-routes'

/**
 * Single source of truth for workspace & sidebar accent colors.
 * Shared by Apps Hub (mini-apps.ts) and Sidebar (sidebar-groups.ts).
 */
export const APP_COLORS = {
  home: '#ff7b88',
  bots: '#6366f1',
  planner: '#ff7b88',
  connections: '#54d6ee',
  engage: '#b495ff',
  insights: '#59ddb6',
  'profile-scout': '#69aaff',
  'content-hub': '#ed8fff',
  'script-studio': '#ffad68',
  'brand-assets': '#59ddb6',
  'design-system': '#69aaff',
  'automations-hub': '#b495ff',
  workspaces: '#ffcf70',
  'android-builder': '#72d9a8',
  leads: '#59ddb6',
  ads: '#6366f1',
} as const

export function getActiveAccent(view: View): string {
  if (view === 'app-launcher') return APP_COLORS.home
  if (view === 'bots' || view === 'ai-assistant') return APP_COLORS.bots
  if (view === 'social-publisher') return APP_COLORS.planner
  if (view === 'community-inbox') return APP_COLORS.engage
  if (view === 'insights' || isAudienceView(view)) return APP_COLORS.insights
  if (view === 'profile-scout') return APP_COLORS['profile-scout']
  if (view === 'content-hub' || view === 'content-studio') return APP_COLORS['content-hub']
  if (view === 'script-studio') return APP_COLORS['script-studio']
  if (view === 'brand-assets' || view === 'asset-manager') return APP_COLORS['brand-assets']
  if (view === 'design-system') return APP_COLORS['design-system']
  if (view === 'automations-hub' || view === 'workflows' || view === 'automation-studio') return APP_COLORS['automations-hub']
  if (view === 'leads') return APP_COLORS.leads
  if (view === 'ads') return APP_COLORS.ads
  return APP_COLORS.home
}
