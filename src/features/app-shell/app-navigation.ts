import type { View } from '../../types'
import { appIdForView, isAudienceView, MINI_APP_ROUTES } from './mini-app-routes.ts'

const defaultView: View = 'landing'

export function viewFromSearch(search: string): View {
  const params = new URLSearchParams(search)
  const appId = params.get('app')
  if (!appId || !Object.hasOwn(MINI_APP_ROUTES, appId)) return defaultView
  const appView = MINI_APP_ROUTES[appId as keyof typeof MINI_APP_ROUTES]
  if (appId !== 'audience') return appView
  const requestedView = params.get('view') as View | null
  return requestedView && isAudienceView(requestedView) ? requestedView : 'overview'
}

export function viewFromLocation(search: string, pathname = '', hash = ''): View {
  const fromQuery = viewFromSearch(search)
  if (fromQuery !== defaultView || new URLSearchParams(search).has('app')) return fromQuery
  const cleanHash = hash.replace(/^#\/?/, '').split('?')[0].replace(/\/$/, '').toLowerCase()
  if (cleanHash === 'manifesto') return 'manifesto'
  if (cleanHash === 'home' || cleanHash === 'app') return 'app-launcher'
  const cleanPath = pathname.replace(/\/$/, '').toLowerCase()
  if (cleanPath.endsWith('/manifesto')) return 'manifesto'
  return defaultView
}

export function appHref(view: View, currentHref: string): string {
  const url = new URL(currentHref)
  const appId = appIdForView(view)
  url.searchParams.set('app', appId)
  if (appId === 'audience' && view !== 'overview') url.searchParams.set('view', view)
  else url.searchParams.delete('view')
  if (url.hash.replace(/^#\/?/, '').toLowerCase() === 'manifesto' && view !== 'manifesto') url.hash = ''
  return `${url.pathname}${url.search}${url.hash}`
}
