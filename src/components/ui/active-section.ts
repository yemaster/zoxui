import { useEffect, useState } from 'react'
import { viewport, watchScroll, type ScrollTarget } from './scroll-target.js'

export function origin(node: Element) {
  return node === node.ownerDocument.scrollingElement ? 0 : node.getBoundingClientRect().top + node.clientTop
}

export function section(node: Element, id: string) {
  return id && node.querySelector<HTMLElement>('#' + CSS.escape(id))
}

// Native fragment links use the page's scroll padding and heading margins.
// Explicit offsets keep embedded anchors independent of the outer page.
type Offset = number | ((node: Element, heading: HTMLElement) => number)

type PickRow = (sections: readonly { id: string; top: number }[], index: number) => string

export function useActiveSection(items: readonly { id: string }[], root: ScrollTarget, offset: Offset, pick?: PickRow) {
  const [active, setActive] = useState(items[0]?.id)

  useEffect(() => {
    const node = viewport(root)
    if (!node || !items.length) return
    const findSections = () => items.flatMap(({ id }) => {
      const element = section(node, id)
      return element ? [{ element, id, top: 0 }] : []
    })
    let sections = findSections()
    if (sections[0]?.element.closest('[inert]')) return
    let inset = 0
    let bottom = -1
    let current: string | undefined
    // Scroll events only search the cached offsets. Layout reads happen on resize.
    function update(top: number) {
      if (bottom < 0) return
      let low = 0
      let high = sections.length
      if (bottom > 0 && top >= bottom - 1) low = high - 1
      while (high - low > 1) {
        const mid = (low + high) >>> 1
        if (sections[mid].top <= top + inset + 1) low = mid
        else high = mid
      }
      const next = pick ? pick(sections, low) : sections[low].id
      if (next !== current) setActive(current = next)
    }
    const measure = () => {
      if (!sections.length) return
      inset = typeof offset === 'number' ? offset : offset(node, sections[0].element)
      const top = node.scrollTop
      const start = top - origin(node)
      for (const item of sections) item.top = item.element.getBoundingClientRect().top + start
      bottom = node.scrollHeight - node.clientHeight
      update(top)
    }
    if (typeof ResizeObserver === 'undefined') {
      measure()
      return watchScroll(node, update)
    }
    const observer = new ResizeObserver(measure)
    const observe = () => {
      observer.observe(node)
      for (const { element } of sections) {
        observer.observe(element)
        observer.observe(element.parentElement!)
      }
    }
    observe()
    // Only watch markup while the reader is still loading missing chapters.
    const pending = sections.length === items.length ? null : new MutationObserver(() => {
      const next = findSections()
      if (next.length === items.length) pending?.disconnect()
      if (next.length === sections.length && next.every((item, i) => item.element === sections[i].element)) return
      sections = next
      bottom = -1
      observer.disconnect()
      observe()
    })
    pending?.observe(node, { childList: true, subtree: true })
    const stop = watchScroll(node, update)
    // Moving between two examples in the same row fires hashchange but no scroll.
    const sync = () => update(node.scrollTop)
    if (pick) window.addEventListener('hashchange', sync)
    return () => {
      if (pick) window.removeEventListener('hashchange', sync)
      stop()
      pending?.disconnect()
      observer.disconnect()
    }
  }, [root, items, offset, pick])

  return active
}
