import { onMounted, onUnmounted, ref, watch } from 'vue'
import type { View } from '../../types'
import { appHref, viewFromLocation } from './app-navigation'

export function useAppNavigation() {
  const currentView = () => viewFromLocation(window.location.search, window.location.pathname, window.location.hash)
  const activeView = ref<View>(currentView())
  let restoringHistory = false

  watch(activeView, view => {
    if (restoringHistory) return
    const href = appHref(view, window.location.href)
    if (href !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
      window.history.pushState({ appView: view }, '', href)
    }
  }, { flush: 'sync' })

  function restoreView() {
    restoringHistory = true
    activeView.value = currentView()
    restoringHistory = false
  }

  onMounted(() => {
    window.addEventListener('popstate', restoreView)
    window.addEventListener('hashchange', restoreView)
  })
  onUnmounted(() => {
    window.removeEventListener('popstate', restoreView)
    window.removeEventListener('hashchange', restoreView)
  })
  return { activeView }
}
