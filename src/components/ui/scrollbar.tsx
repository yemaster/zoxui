'use client'

import { useLayoutEffect, useRef } from 'react'
import { useScrollTarget, viewport, watchScroll } from './scroll-target.js'

export type ScrollbarProps = {
  visibility?: 'auto' | 'always'
  size?: number
  minThumbSize?: number
}

function track(rail: HTMLElement, node: HTMLElement, vertical: boolean, min: number) {
  const thumb = rail.firstElementChild as HTMLElement
  const length = vertical ? 'height' : 'width'
  const start = vertical ? 'top' : 'left'
  const axis = vertical ? 'clientY' : 'clientX'
  let range = 0, travel = 0, size = 0, offset = NaN, rtl = false
  let grip = 0, scale = 1

  function slide(event: PointerEvent) {
    if (!rail.hasPointerCapture(event.pointerId) || !travel) return
    const position = event[axis] - grip
    const progress = Math.min(1, Math.max(0, position / (travel * scale)))
    node.scrollTo({ [start]: (rtl ? progress - 1 : progress) * range, behavior: 'instant' })
  }

  rail.onpointerdown = event => {
    if (event.button || !event.isPrimary) return
    if (node === document.scrollingElement && document.body.dataset.scrollLocked != null) return
    event.preventDefault()
    const bounds = rail.getBoundingClientRect()
    scale = bounds[length] / (travel + size) || 1
    grip = event.target === thumb ? event[axis] - offset * scale : bounds[start] + size * scale / 2
    rail.setPointerCapture(event.pointerId)
    slide(event)
  }
  rail.onpointermove = slide

  return {
    measure(view: number, max: number, corner: number, reverse = false) {
      range = max
      rtl = reverse
      if (rail.hidden !== (max <= 0)) rail.hidden = max <= 0
      if (rail.hidden) return
      const total = Math.max(0, view - corner - 8)
      size = Math.max(Math.min(min, total * .8), total * view / (max + view))
      travel = total - size
      rail.style[length] = total + 'px'
      thumb.style[length] = size + 'px'
    },
    draw(value: number) {
      const next = travel * Math.min(1, Math.max(0, value / range + (rtl ? 1 : 0)))
      if (next === offset) return
      offset = next
      thumb.style.transform = (vertical ? 'translateY(' : 'translateX(') + offset + 'px)'
    },
  }
}

// Fixed-width rows can gain overflow without resizing. Only observe mutations
// in local content, never in the entire document.
function observeSize(node: HTMLElement, page: boolean, measure: () => void) {
  let pending = true
  const resize = new ResizeObserver(() => {
    pending = false
    measure()
  })
  // Re-arm the initial notification once. Fixed-size overflow changes and
  // real resizes then share the same post-layout read, without a second frame.
  function request() {
    if (pending) return
    pending = true
    resize.unobserve(node)
    resize.observe(node)
  }
  resize.observe(node)
  if (page) {
    resize.observe(document.body)
    window.addEventListener('resize', request)
    return () => {
      resize.disconnect()
      window.removeEventListener('resize', request)
    }
  }

  for (const child of node.children) resize.observe(child)
  const changes = new MutationObserver(records => {
    // Moving a thumb or dragging a selection only changes its transform.
    if (records.every(({ type, target }) => type === 'attributes' &&
      (target as Element).closest('[data-slot=scrollbar], .zx-strip[data-sliding]'))) return
    for (const record of records) {
      if (record.target !== node) continue
      for (const child of record.removedNodes) if (child instanceof Element) resize.unobserve(child)
      for (const child of record.addedNodes) if (child instanceof Element) resize.observe(child)
    }
    request()
  })
  changes.observe(node, {
    childList: true, subtree: true, characterData: true, attributeFilter: ['style', 'dir', 'class', 'hidden'],
  })
  return () => {
    changes.disconnect()
    resize.disconnect()
  }
}

export function Scrollbar({ visibility = 'auto', size = 6, minThumbSize = 28 }: ScrollbarProps) {
  const target = useScrollTarget()
  const layer = useRef<HTMLDivElement>(null)
  const page = target === 'window'
  const auto = visibility === 'auto'
  const width = Math.max(4, Math.min(12, size))
  const hit = Math.max(14, width + 6)
  const min = Math.max(16, Math.min(80, minThumbSize))

  useLayoutEffect(() => {
    const node = viewport(target)
    const root = layer.current!
    if (!(node instanceof HTMLElement) || !('scrollbarWidth' in node.style)) return

    const previous = node.style.scrollbarWidth
    const forced = matchMedia('(forced-colors: active)')
    const y = track(root.children[0] as HTMLElement, node, true, min)
    const x = track(root.children[1] as HTMLElement, node, false, min)
    let dx: number, dy: number
    const paint = (top: number, left = dx ? node.scrollLeft : 0) => {
      if (dy) y.draw(top)
      if (dx) x.draw(left)
    }
    // The scroll listener only maps cached dimensions to a transform.
    const measure = () => {
      const css = getComputedStyle(node)
      const w = node.clientWidth, h = node.clientHeight
      dx = css.overflowX === 'hidden' ? 0 : node.scrollWidth - w
      dy = css.overflowY === 'hidden' ? 0 : node.scrollHeight - h
      const rtl = css.direction === 'rtl'
      const top = node.scrollTop, left = dx ? node.scrollLeft : 0
      if (!page) root.style.height = h + 'px'
      y.measure(h, dy, dx ? hit : 0)
      x.measure(w, dx, dy ? hit : 0, rtl)
      paint(top, left)
    }

    // Only the rails sit outside the native scrollport. Forward wheel events
    // there, leaving touch, zoom and wheel events on the content native.
    if (!page) root.onwheel = event => {
      if (event.ctrlKey) return
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? node.clientHeight : 1
      const left = node.scrollLeft, top = node.scrollTop
      node.scrollBy({
        top: dy && !event.shiftKey ? event.deltaY * unit : 0,
        left: dx ? (event.deltaX || (event.shiftKey ? event.deltaY : 0)) * unit : 0,
        behavior: 'instant',
      })
      if (left !== node.scrollLeft || top !== node.scrollTop || node.style.overscrollBehavior === 'contain') event.preventDefault()
    }

    let timer: number | undefined
    const touch = auto && matchMedia('(pointer: coarse)').matches
    const hide = () => {
      if (root.matches(touch ? ':active' : ':hover,:active')) return
      // Leave the page edge available for taps and pans when the rails fade.
      root.inert = touch
      root.style.opacity = '0'
    }
    const reveal = () => {
      if (root.style.opacity !== '1') {
        root.inert = false
        root.style.opacity = '1'
      }
      clearTimeout(timer)
      timer = window.setTimeout(hide, 750)
    }
    let stop: (() => void) | undefined, stopMeasuring: (() => void) | undefined
    const reset = () => {
      stop?.()
      stopMeasuring?.()
      clearTimeout(timer)
      if (node.style.scrollbarWidth === 'none') node.style.scrollbarWidth = previous
    }
    const sync = () => {
      root.hidden = forced.matches
      if (root.hidden) return reset()
      dx = dy = 0
      node.style.scrollbarWidth = 'none'
      stopMeasuring = observeSize(node, page, measure)
      stop = watchScroll(node, top => {
        paint(top)
        if (auto && (dx || dy)) reveal()
      })
      if (auto) {
        hide()
        root.onpointerenter = root.onpointerleave = reveal
      }
    }
    forced.onchange = sync
    sync()
    return () => {
      forced.onchange = root.onwheel = root.onpointerenter = root.onpointerleave = null
      root.inert = false
      if (!root.hidden) reset()
    }
  }, [target, page, auto, hit, min])

  function rail(vertical: boolean) {
    return (
      <div data-orientation={vertical ? 'vertical' : 'horizontal'} hidden
        style={{
          position: 'absolute', pointerEvents: 'auto', touchAction: 'none',
          ...(vertical ? { top: 4, right: 0, width: hit } : { bottom: 0, left: 4, height: hit }),
        }}>
        <div data-slot="scrollbar-thumb" style={{
          borderRadius: 999, background: 'var(--foreground)', opacity: .36,
          ...(vertical ? { width, marginLeft: (hit - width) / 2 } : { height: width, marginTop: (hit - width) / 2 }),
        }} />
      </div>
    )
  }

  return (
    <div aria-hidden dir="ltr" ref={layer} data-slot="scrollbar" style={{
      position: page ? 'fixed' : 'absolute', inset: page ? 0 : 'auto 0 0', zIndex: page ? 30 : 1,
      pointerEvents: 'none', opacity: auto ? 0 : 1, transition: 'opacity var(--duration-fast)',
    }}>
      {rail(true)}
      {rail(false)}
    </div>
  )
}
