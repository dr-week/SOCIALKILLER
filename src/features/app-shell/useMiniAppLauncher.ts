import { computed, onBeforeUnmount, ref } from 'vue'
import { APP_NAVIGATION, ROADMAP_APPS, groupAppsByCategory } from './mini-apps'
import type { MiniApp } from './mini-apps'
import { SIDEBAR_GROUPS, type SidebarNavItem } from './sidebar-groups'
import { appHref } from './app-navigation'
import { rankFuzzyItems } from '../../shared/search/fuzzy-search'
import { createAppColorTokens } from '../../shared/theme/app-colors'
import type { View } from '../../types'

type OpenApp = (event: 'open-app', view: View) => void

function toWorkspaceApp(groupLabel: string, item: SidebarNavItem): MiniApp {
  const meta = APP_NAVIGATION.find(
    app => app.id === item.id || app.view === item.view || item.matchViews?.includes(app.view)
  )
  return {
    id: item.id,
    label: item.label,
    category: groupLabel,
    description: meta?.description ?? '✦ Active workspace',
    view: item.view,
    icon: item.icon,
    accent: item.accent,
    visual: meta?.visual ?? 'aurora',
    background: meta?.background,
    status: 'Available',
  }
}

export function useMiniAppLauncher(emit: OpenApp, getSearchQuery: () => string = () => '') {
  const expandedDescription = ref<string | null>(null)
  const activeAppId = ref<string | null>(null)
  let pressTimer: ReturnType<typeof setTimeout> | null = null
  const allAvailableApps: MiniApp[] = SIDEBAR_GROUPS.flatMap(group =>
    group.items.filter(item => item.id !== 'home').map(item => toWorkspaceApp(group.label, item))
  )
  const fields = (app: Omit<MiniApp, 'view'>) => [app.label, app.category, app.description]
  const availableApps = computed(() => rankFuzzyItems(allAvailableApps, getSearchQuery(), fields))
  const appGroups = computed(() => groupAppsByCategory(availableApps.value))
  const roadmapGroups = computed(() => groupAppsByCategory(rankFuzzyItems(ROADMAP_APPS, getSearchQuery(), fields)))

  function focusApp(appId: string) {
    activeAppId.value = appId
  }

  function clearAppFocus(appId: string) {
    if (activeAppId.value === appId) activeAppId.value = null
  }

  function onPointerEnter(event: PointerEvent, appId: string) {
    if (event.pointerType === 'mouse') focusApp(appId)
  }

  function endPress(event: PointerEvent, appId: string) {
    if (event.pointerType !== 'touch' && event.pointerType !== 'pen') return
    if (pressTimer) clearTimeout(pressTimer)
    pressTimer = null
    clearAppFocus(appId)
  }

  function onPointerLeave(event: PointerEvent, appId: string) {
    if (event.pointerType === 'mouse') clearAppFocus(appId)
    else endPress(event, appId)
  }

  function startPress(event: PointerEvent, appId: string) {
    if (event.pointerType !== 'touch' && event.pointerType !== 'pen') return
    if (pressTimer) clearTimeout(pressTimer)
    pressTimer = setTimeout(() => focusApp(appId), 380)
  }

  function onCardFocusOut(event: FocusEvent, appId: string) {
    const card = event.currentTarget
    if (card instanceof HTMLElement && event.relatedTarget instanceof Node && card.contains(event.relatedTarget)) return
    clearAppFocus(appId)
  }

  function toggleDescription(appId: string) {
    expandedDescription.value = expandedDescription.value === appId ? null : appId
  }

  function appUrl(view: View) {
    return appHref(view, window.location.href)
  }

  function appStyle(app: MiniApp) {
    const tokens = createAppColorTokens(app.accent)
    return {
      '--app-accent': tokens.base,
      '--app-icon-well-bg': tokens.iconWellBg,
      '--app-border-glow': tokens.borderGlow,
      '--app-card-border-hover': tokens.cardBorderHover,
      '--app-card-shadow-hover': tokens.cardShadowHover,
      '--app-background': app.background ? `url("${app.background}")` : 'none',
    }
  }

  function submitSearch(query: string) {
    const q = query.trim()
    if (!q) return
    const [match] = availableApps.value
    if (match) emit('open-app', match.view)
  }

  function bentoCardClass(app: MiniApp, index: number, total: number) {
    const featured = app.id === 'bots' || app.id === 'planner' || app.id === 'content-hub'
    if (total === 1) return 'app-card--span-full'
    if (total === 2) return index === 0 ? 'app-card--span-2' : ''
    if (index === total - 1 && total % 3 === 1 && !featured) return 'app-card--span-full'
    return featured ? 'app-card--span-2' : ''
  }

  onBeforeUnmount(() => {
    if (pressTimer) clearTimeout(pressTimer)
  })

  return {
    activeAppId, appGroups, appStyle, appUrl, availableApps, bentoCardClass, clearAppFocus,
    endPress, expandedDescription, focusApp, onCardFocusOut, onPointerEnter,
    onPointerLeave, roadmapGroups, startPress, submitSearch, toggleDescription
  }
}
