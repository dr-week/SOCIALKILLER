import type { Component } from 'vue'
import {
  Bot, CalendarDays, ChartNoAxesCombined, Clapperboard, GitBranch,
  Images, LineChart, MessageSquareText, PanelsTopLeft, Target
} from 'lucide-vue-next'
import type { View } from '../../types'
import { APP_COLORS } from '../../shared/theme/app-colors'
import { isAudienceView } from './mini-app-routes'

export interface SidebarNavItem {
  id: string
  label: string
  view: View
  icon: Component
  accent: string
  matchViews?: View[]
}

export interface SidebarNavGroup {
  label: string
  items: SidebarNavItem[]
}

export const SIDEBAR_GROUPS: SidebarNavGroup[] = [
  {
    label: 'CORE',
    items: [
      { id: 'home', label: 'Apps', view: 'app-launcher', icon: PanelsTopLeft, accent: APP_COLORS.home },
      { id: 'bots', label: 'Bots', view: 'bots', icon: Bot, accent: APP_COLORS.bots, matchViews: ['ai-assistant'] },
    ],
  },
  {
    label: 'SOCIAL MEDIA',
    items: [
      { id: 'planner', label: 'Planner', view: 'social-publisher', icon: CalendarDays, accent: APP_COLORS.planner },
      { id: 'engage', label: 'Engage', view: 'community-inbox', icon: MessageSquareText, accent: APP_COLORS.engage },
      { id: 'insights', label: 'Insights', view: 'insights', icon: LineChart, accent: APP_COLORS.insights, matchViews: ['overview', 'profile-scout'] },
    ],
  },
  {
    label: 'CREATIVE',
    items: [
      { id: 'content-hub', label: 'Content Studio', view: 'content-hub', icon: Clapperboard, accent: APP_COLORS['content-hub'], matchViews: ['content-studio', 'script-studio'] },
      { id: 'brand-assets', label: 'Brand & Assets', view: 'brand-assets', icon: Images, accent: APP_COLORS['brand-assets'], matchViews: ['asset-manager', 'design-system'] },
    ],
  },
  {
    label: 'GROWTH & OPS',
    items: [
      { id: 'automations-hub', label: 'Automations', view: 'automations-hub', icon: GitBranch, accent: APP_COLORS['automations-hub'], matchViews: ['workflows', 'automation-studio'] },
      { id: 'leads', label: 'Leads & CRM', view: 'leads', icon: Target, accent: APP_COLORS.leads },
      { id: 'ads', label: 'Ads & Media', view: 'ads', icon: ChartNoAxesCombined, accent: APP_COLORS.ads },
    ],
  },
]

const ORDERED_SIDEBAR_ITEMS = SIDEBAR_GROUPS.flatMap(g => g.items)

export function getSidebarIndex(view: View): number {
  const idx = ORDERED_SIDEBAR_ITEMS.findIndex(
    item => item.view === view || item.matchViews?.includes(view) || (item.id === 'insights' && isAudienceView(view))
  )
  return idx >= 0 ? idx : 0
}
