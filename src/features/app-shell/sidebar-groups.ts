import type { Component } from 'vue'
import {
  Bot, CalendarDays, ChartNoAxesCombined, Clapperboard, GitBranch,
  Images, LineChart, MessageSquareText, PanelsTopLeft, Target
} from 'lucide-vue-next'
import type { View } from '../../types'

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
      { id: 'home', label: 'Apps', view: 'app-launcher', icon: PanelsTopLeft, accent: '#ff7b88' },
      { id: 'bots', label: 'Bots', view: 'bots', icon: Bot, accent: '#6366f1', matchViews: ['ai-assistant'] },
    ],
  },
  {
    label: 'SOCIAL MEDIA',
    items: [
      { id: 'planner', label: 'Planner', view: 'social-publisher', icon: CalendarDays, accent: '#ff7b88' },
      { id: 'engage', label: 'Engage', view: 'community-inbox', icon: MessageSquareText, accent: '#b495ff' },
      { id: 'insights', label: 'Insights', view: 'insights', icon: LineChart, accent: '#59ddb6', matchViews: ['overview', 'profile-scout'] },
    ],
  },
  {
    label: 'CREATIVE',
    items: [
      { id: 'content-hub', label: 'Content Studio', view: 'content-hub', icon: Clapperboard, accent: '#ed8fff', matchViews: ['content-studio', 'script-studio'] },
      { id: 'brand-assets', label: 'Brand & Assets', view: 'brand-assets', icon: Images, accent: '#59ddb6', matchViews: ['asset-manager', 'design-system'] },
    ],
  },
  {
    label: 'GROWTH & OPS',
    items: [
      { id: 'automations-hub', label: 'Automations', view: 'automations-hub', icon: GitBranch, accent: '#b495ff', matchViews: ['workflows', 'automation-studio'] },
      { id: 'leads', label: 'Leads & CRM', view: 'leads', icon: Target, accent: '#59ddb6' },
      { id: 'ads', label: 'Ads & Media', view: 'ads', icon: ChartNoAxesCombined, accent: '#6366f1' },
    ],
  },
]
