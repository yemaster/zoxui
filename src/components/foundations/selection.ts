export type IndicatorGesture = (list: HTMLElement, items: string, selected: string) => {
  layout(width: number): boolean
  dispose(): void
}

type Selection = { item: HTMLElement; x: number; y: number; width: number; height: number }

// Observe committed selection, not pointer events or keyboard focus. The CSS fallback
// remains in place during SSR and when the list is hidden or cannot be measured.
export function trackSelection(
  list: HTMLElement,
  items: string,
  active: string,
  { onChange, gesture, directionRoot = list.parentElement?.closest('[dir], .zx-top-nav') }: {
    onChange?: (item: HTMLElement) => void
    gesture?: IndicatorGesture
    directionRoot?: Element | null
  },
) {
  if (typeof ResizeObserver === 'undefined') return
  const drag = gesture?.(list, items, active)
  const selector = items + active
  let previous: Selection | undefined
  let rowWidth = 0
  let disposed = false

  function position(available = list.clientWidth) {
    const fits = drag?.layout(available)
    const item = list.querySelector<HTMLElement>(selector)
    let width = item?.offsetWidth
    if (!item || !width) {
      previous = undefined
      delete list.dataset.indicator
      return
    }
    // Offsets stay relative to the scrollable list, even inside a transformed panel.
    let { offsetLeft: x, offsetTop: y, offsetHeight: height } = item
    // Distributed gaps, zoom and centered labels can put a pill between CSS pixels.
    // Avoid inheriting an ancestor's scale (or the button's press transform).
    const scroll = list.scrollLeft
    if (list.matches('.zx-nav-row')) {
      const row = list.getBoundingClientRect()
      const box = item.getBoundingClientRect()
      const left = box.left - row.left + scroll
      const top = box.top - row.top + list.scrollTop
      if (Math.abs(left - x) <= .5 && Math.abs(top - y) <= .5 && Math.abs(box.width - width) <= .5) {
        x = left
        y = top
        width = box.width
        height = box.height
      }
    }
    // Reveal only committed selections. A wider tab can be clipped at either end
    // after resizing, including when the list previously fit without scrolling.
    if (previous?.item === item && previous.x === x && previous.y === y && rowWidth === available &&
      previous.width === width && previous.height === height) return
    rowWidth = available
    let reveal: number | undefined
    if (!fits && list.scrollWidth > available) {
      // Share any remaining space when a single item almost fills the row.
      const inset = Math.max(0, Math.min(4, (available - width) / 2))
      if (x < scroll + inset) reveal = x - inset
      else if (x + width > scroll + available - inset) reveal = x + width - available + inset
    }
    const next = { item, x, y, width, height }
    const changed = !!previous && previous.item !== item
    // The tab panel reads its motion tokens before the indicator invalidates styles.
    if (changed) onChange?.(item)
    // Finish reading every changed list before mutating styles. Otherwise each
    // successive offset read can force a separate layout within the same frame.
    queueMicrotask(() => {
      if (disposed) return
      if (reveal !== undefined) list.scrollLeft = reveal
      if (previous?.x !== x || previous.y !== y) list.style.setProperty('--zx-indicator-move', `translate(${x}px,${y}px)`)
      if (previous?.width !== width) list.style.setProperty('--zx-indicator-width', width + 'px')
      if (previous?.height !== height) list.style.setProperty('--zx-indicator-height', height + 'px')
      // A scroll jump would animate the indicator in from outside the viewport.
      list.dataset.indicator = changed && reveal === undefined ? 'move' : ''
      previous = next
    })
  }

  const sizes = new ResizeObserver(() => position())
  function observeItems() {
    sizes.disconnect()
    sizes.observe(list)
    for (const item of list.children) sizes.observe(item)
  }
  const changes = new MutationObserver(records => {
    if (records.some(record => record.type === 'childList' && record.target === list)) observeItems()
    position()
  })
  changes.observe(list, {
    childList: true,
    subtree: true,
    attributeFilter: ['aria-selected', 'aria-checked', 'aria-current', 'aria-orientation', 'data-variant', 'data-size', 'data-grow', 'data-align', 'data-split', 'dir'],
  })
  // A dir change can reposition items without changing any measured width.
  if (directionRoot) changes.observe(directionRoot, { attributeFilter: ['dir'] })
  const menu = list.parentElement
  if (menu !== directionRoot && menu?.matches('.zx-navigation-menu')) changes.observe(menu, { attributeFilter: ['dir'] })
  observeItems()
  position()
  return () => {
    disposed = true
    drag?.dispose()
    changes.disconnect()
    sizes.disconnect()
  }
}
