import { useCallback, useState } from 'react'

// One observer for the catalog and code blocks. Once visible, keep the mounted example.
const targets = new WeakMap<Element, (visible: boolean) => void>()
let observer: IntersectionObserver | undefined

export function useNearViewport<T extends Element>(enabled = true) {
  const [visible, setVisible] = useState(false)
  const ref = useCallback((node: T | null) => {
    if (!node || !enabled || visible) return
    const shared = observer ??= new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) targets.get(entry.target)?.(true)
      }
    }, { rootMargin: '220px' })
    targets.set(node, setVisible)
    shared.observe(node)
    return () => {
      shared.unobserve(node)
      targets.delete(node)
    }
  }, [enabled, visible])
  return [ref, visible] as const
}
