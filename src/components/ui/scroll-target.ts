import { createContext, useContext, type RefObject } from 'react'

export type ScrollTarget = RefObject<HTMLElement | null> | 'window'
export const ScrollContext = /* @__PURE__ */ createContext<ScrollTarget>('window')

export function useScrollTarget(target?: ScrollTarget) {
  const area = useContext(ScrollContext)
  return target ?? area
}

// Resolve refs after commit. A missing local target must never fall back to the page.
export function viewport(target: ScrollTarget) {
  return target === 'window' ? document.scrollingElement ?? document.documentElement : target.current
}

type Listener = (top: number) => void
const listeners = /* @__PURE__ */ new WeakMap<Element, Set<Listener>>()

function dispatch(this: Element | Document) {
  const node = 'scrollingElement' in this ? this.scrollingElement ?? this.documentElement : this
  const top = node.scrollTop
  listeners.get(node)?.forEach(read => read(top))
}

// One passive listener per scroll container, even with several controls.
export function watchScroll(node: Element, read: Listener) {
  const root = node === node.ownerDocument.scrollingElement ? node.ownerDocument : node
  let group = listeners.get(node)
  if (!group) {
    listeners.set(node, group = new Set())
    root.addEventListener('scroll', dispatch, { passive: true })
  }
  group.add(read)
  read(node.scrollTop)
  return () => {
    group.delete(read)
    if (!group.size) {
      root.removeEventListener('scroll', dispatch)
      listeners.delete(node)
    }
  }
}

export function jump(node: Element, top: number, smooth: boolean) {
  const animate = smooth && node.ownerDocument?.documentElement.dataset.motion !== 'off' && !matchMedia('(prefers-reduced-motion: reduce)').matches
  node.scrollTo({ top, behavior: animate ? 'smooth' : 'instant' })
}
