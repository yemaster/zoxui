import { useSyncExternalStore } from 'react'

// Keep paths in the catalog independent of the directory that hosts the site.
const base = import.meta.env.BASE_URL
const prefix = base.slice(0, -1)

export function siteUrl(path: string) {
  return prefix + path
}

export function routePath(pathname: string) {
  if (!pathname.startsWith(base)) return ''
  return pathname.slice(prefix.length).replace(/\/(?:index\.html)?$/, '') || '/'
}

const currentPath = () => routePath(location.pathname) || '/'

// Old bookmarks and QR links still open the standalone navigation examples.
if (currentPath() === '/components/top-nav') {
  history.replaceState(history.state, '', siteUrl('/components/menu') + location.search + location.hash)
}

const change = 'zox:navigate'
const subscribe = (onChange: () => void) => {
  window.addEventListener('popstate', onChange)
  window.addEventListener('hashchange', onChange)
  window.addEventListener(change, onChange)
  return () => {
    window.removeEventListener('popstate', onChange)
    window.removeEventListener('hashchange', onChange)
    window.removeEventListener(change, onChange)
  }
}

export function usePath() {
  return useSyncExternalStore(subscribe, currentPath)
}

export function useApiAnchor() {
  return useSyncExternalStore(subscribe, () => location.hash.startsWith('#api-') ? location.hash.slice(1) : '')
}

export function navigate(path: string, options?: { preserveScroll?: boolean }) {
  const current = currentPath() + location.hash
  if (path === current && location.hash) {
    document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: 'center' })
    return
  }
  if (path !== current) {
    history.pushState(null, '', siteUrl(path))
    window.dispatchEvent(new Event(change))
  }
  if (!options?.preserveScroll) window.scrollTo(0, 0)
}

// Preserve native browser behavior for modified clicks, downloads and document anchors.
export function routeLinks(event: MouseEvent) {
  if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  const link = event.target instanceof Element ? event.target.closest('a') : null
  if (!link || link.origin !== location.origin || link.hasAttribute('download') || link.target || link.search) return
  if (link.hash && link.pathname === location.pathname) return
  const path = routePath(link.pathname)
  if (!/^\/(?:$|(?:docs|components|layouts|agent|design)(?:\/|$))/.test(path)) return
  event.preventDefault()
  navigate(path + link.hash)
}
