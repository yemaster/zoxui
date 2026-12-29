import { readBackdrop } from './liquid-backdrop.js'

// Batch layout reads before updating any surface. Idle glass schedules no frames.
const pending = new Set<HTMLElement>()
function request(node: HTMLElement) {
  if (!pending.size) requestAnimationFrame(flush)
  pending.add(node)
}
function flush() {
  const updates = Array.from(pending, node => visible.get(node)?.read())
  pending.clear()
  for (const apply of updates) apply?.()
}

type MountLens = () => () => void

// A photo (or a containing card) can sit behind several pieces of glass.
// Observe each source once and unsubscribe when the last user leaves.
const layers = new WeakMap<Element, ReturnType<typeof watch>>()
function watch(layer: Element) {
  const nodes = new Set<HTMLElement>()
  const refresh = () => nodes.forEach(request)
  const changes = new MutationObserver(refresh)
  function transition(event: Event) {
    const { propertyName } = event as TransitionEvent
    if (event.target === layer && (propertyName === 'background-color' || propertyName === 'filter')) refresh()
  }
  changes.observe(layer, { attributeFilter: ['style', 'class', 'src', 'srcset'] })
  layer.addEventListener('transitionend', transition)
  layer.addEventListener('load', refresh)
  const subscription = {
    nodes, changes,
    remove(node: HTMLElement) {
      nodes.delete(node)
      if (nodes.size) return
      changes.disconnect()
      layer.removeEventListener('transitionend', transition)
      layer.removeEventListener('load', refresh)
      layers.delete(layer)
    },
  }
  layers.set(layer, subscription)
  return subscription
}

// A resize can change image cropping even when the surface size stays fixed.
// Only sticky or fixed surfaces need to resample while the page scrolls.
function viewListener(type: 'resize' | 'scroll') {
  const views = new WeakMap<Window, Set<HTMLElement>>()
  function refresh(this: Window) {
    views.get(this)?.forEach(request)
  }
  return (node: HTMLElement) => {
    const view = node.ownerDocument.defaultView!
    let nodes = views.get(view)
    if (!nodes) views.set(view, nodes = new Set())
    if (!nodes.size) view.addEventListener(type, refresh, true)
    nodes.add(node)
    return () => {
      nodes.delete(node)
      if (!nodes.size) view.removeEventListener(type, refresh, true)
    }
  }
}
const watchResize = viewListener('resize')
const watchScroll = viewListener('scroll')

function track(node: HTMLElement) {
  const mount = mounted.get(node)
  let detach: (() => void) | undefined
  const stopResize = watchResize(node)
  const stopScroll = /sticky|fixed/.test(getComputedStyle(node).position) ? watchScroll(node) : undefined
  sizes.observe(node)
  let sources = new Set<Element>()

  return {
    read() {
      const next = new Set<Element>([node.ownerDocument.documentElement])
      const sample = readBackdrop(node, next)
      // Sticky surfaces can pass over many different layers. Keep listeners
      // only for the current ones and reuse them while their styles change.
      for (const layer of sources) if (!next.has(layer)) layers.get(layer)?.remove(node)
      for (const layer of next) {
        if (!sources.has(layer)) (layers.get(layer) ?? watch(layer)).nodes.add(node)
      }
      sources = next
      if (sample) return () => apply(sample)
    },
    stop() {
      stopResize()
      stopScroll?.()
      sizes.unobserve(node)
      detach?.()
      for (const layer of sources) layers.get(layer)?.remove(node)
    },
  }

  function apply({ ink, detailed }: NonNullable<ReturnType<typeof readBackdrop>>) {
    if (node.dataset.zxInk !== ink) {
      if (ink) node.dataset.zxInk = ink
      else delete node.dataset.zxInk
    }
    if (!mount || detailed === !!detach) return
    detach?.()
    detach = detailed ? mount() : undefined
    layers.get(node)?.changes.takeRecords() // Ignore our own --zx-lens style change.
  }
}

const mounted = new Map<HTMLElement, MountLens | undefined>()
const visible = new Map<HTMLElement, ReturnType<typeof track>>()
const sizes = new ResizeObserver(entries => {
  for (const { target } of entries) {
    const node = target as HTMLElement
    if (visible.has(node)) request(node)
  }
})
const observer = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    const node = target as HTMLElement
    if (!mounted.has(node)) continue
    if (!isIntersecting) release(node)
    else if (!visible.has(node)) {
      visible.set(node, track(node))
    } else request(node)
  }
}, { threshold: [0, .5, 1] })

function release(node: HTMLElement) {
  visible.get(node)?.stop()
  visible.delete(node)
}

export function observeContrast(node: HTMLElement, mount?: MountLens) {
  mounted.set(node, mount)
  observer.observe(node)
  return () => {
    mounted.delete(node)
    observer.unobserve(node)
    release(node)
    delete node.dataset.zxInk
  }
}
