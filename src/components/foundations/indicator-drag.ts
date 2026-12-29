// Cache the physical stops once per gesture. A wrapped strip has one track per row.
function createTrack(list: HTMLElement, source: HTMLElement, selector: string, vertical: boolean, start: number) {
  const axis = vertical ? 'top' : 'left'
  const size = vertical ? 'height' : 'width'
  const row = source.offsetTop
  const stops: { item: HTMLElement; center: number; length: number; grip: number }[] = []
  for (const item of list.querySelectorAll<HTMLElement>(':scope > ' + selector)) {
    if (!vertical && item.offsetTop !== row) continue
    const box = item.getBoundingClientRect()
    const length = box[size]
    const center = box[axis] + length / 2
    if (length) stops.push({ item, center, length, grip: item === source ? start : center })
  }
  stops.sort((a, b) => a.center - b.center)
  let index = stops.findIndex(stop => stop.item === source)
  if (index < 0 || stops.length < 2) return

  const origin = stops[index]
  const first = stops[0]
  const last = stops.at(-1)!
  const bounds = list.getBoundingClientRect()
  const units = (vertical ? list.offsetHeight : list.offsetWidth) / bounds[size]
  // Reserve the raised pill's four-pixel gutter for both panning and hits.
  const left = bounds.left + 4 / units
  const right = bounds.right - 4 / units
  const scroll = list.scrollLeft
  const fits = list.dataset.fit != null
  const dimension = vertical ? 'Y' : 'X'
  const padding = fits ? 14 : vertical ? 4 : 0
  const style = list.style
  let shift = 0
  let previous = NaN
  let extent = origin.length

  function pan(next: number) {
    if (next !== shift) list.scrollLeft = scroll + (shift = next)
  }

  // Interpolate from the actual grip to avoid a jump on the first move.
  // Hit-testing always uses the pointer, even when the grip is off-centre.
  function resolve(point: number, draw = false): HTMLElement {
    // Once the pointer crosses an edge, panning already includes the
    // overshoot. Keep testing the visible edge in the original coordinates.
    if (!draw && shift) point = Math.max(left, Math.min(right, point)) + shift / units
    const x = Math.min(last.grip, Math.max(first.grip, point))
    while (index && stops[index - 1].grip >= x) index--
    while (stops[index].grip < x) index++
    const b = stops[index]
    const a = stops[index - 1] || b
    const t = draw && index ? (x - a.grip) / (b.grip - a.grip) : 0
    const pos = a.center + t * (b.center - a.center)
    if (draw && pos !== previous) {
      previous = pos
      let length = a.length + t * (b.length - a.length)
      if (!vertical && !fits) {
        length = Math.min(length, Math.max(0, right - left))
        const edge = length / 2
        pan(Math.round((pos - Math.max(left + edge, Math.min(right - edge, pos))) * units))
      }
      // Compensate the corner ratio before scaling. CSS normalizes both radii
      // together, leaving circular ends even when the next label is much wider.
      const offset = (pos - origin.center) * units
      const scale = (length * units + padding) / (origin.length * units + padding)
      if (extent !== length) {
        extent = length
        const radius = 999 * scale + 'px'
        style.setProperty('--zx-round', vertical ? radius + ' / 999px' : '999px / ' + radius)
      }
      style.setProperty('--zx-drag', `translate${dimension}(${offset}px) scale${dimension}(${scale})`)
    }
    if (draw && shift) return resolve(point)
    // A wide label owns its full box. Split any empty gap at its midpoint.
    return point * 2 < a.center + b.center + (a.length - b.length) / 2 ? a.item : b.item
  }

  function settle() {
    style.removeProperty('--zx-round')
    if (extent !== origin.length && list.isConnected) {
      // Convert the last transform into its visual size once, on release.
      // Animating width and scale together would overshoot the destination.
      const name = '--zx-indicator-' + size
      const original = style.getPropertyValue(name)
      const offset = (previous - origin.center + (origin.length - extent) / 2) * units
      style.setProperty(name, extent * units + 'px')
      style.setProperty('--zx-drag', `translate${dimension}(${offset}px)`)
      void list.offsetWidth
      style.setProperty(name, original)
    }
    style.removeProperty('--zx-drag')
  }
  // The CSS reflection moves with the grip. No extra writes during the drag.
  const grip = 50 + (start - origin.center) / origin.length * 100
  return { grip, resolve, settle, restore: () => pan(0) }
}

function activateItem(item: HTMLElement, source: HTMLElement) {
  if (item.ownerDocument.activeElement === source) item.focus({ preventScroll: true })
  item.click()
}

export function enableIndicatorDrag(list: HTMLElement, items: string, selected: string, activate = activateItem) {
  const selectable = items + ':not(:disabled,[aria-disabled="true"],[aria-expanded])'
  const current = selectable + selected
  const view = list.ownerDocument.defaultView!
  let suppressClick = false
  let cancel: (() => void) | undefined

  function press(event: PointerEvent) {
    if (!event.isPrimary || event.button || cancel || event.defaultPrevented) return
    suppressClick = false
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || list.dataset.indicator == null) return
    // Keep touch capture on its initial target, including an icon or count inside a button.
    const grip = event.target as Element
    const active = grip.closest<HTMLElement>(current)
    if (active?.parentElement !== list) return
    const source = active
    // Suppress compatibility mousedown on the original tab after a touch drag.
    if (event.pointerType === 'touch') event.preventDefault()

    const controller = new AbortController()
    const { signal } = controller
    const { pointerId } = event
    const vertical = list.ariaOrientation === 'vertical'
    const axis = vertical ? 'clientY' : 'clientX'
    const start = event[axis]
    let frame = 0
    let preview: HTMLElement | undefined
    let point: number

    // Lift immediately, even if the finger stays still. The drag threshold
    // only decides whether to capture the pointer and suppress its click.
    const light = +view.getComputedStyle(list).getPropertyValue('--zx-light')
    const track = createTrack(list, source, selectable, vertical, start)
    if (light > .5) {
      import('./lens.js').then(({ attachLens }) => {
        if (!signal.aborted && !suppressClick) {
          signal.addEventListener('abort', attachLens(list, light * 4))
        }
      }, () => {}) // The translucent rim also works without displacement.
    }

    list.dataset.indicator = 'move'
    list.dataset.held = track ? track.grip + '%' : ''

    function draw() {
      frame = 0
      const target = track?.resolve(point, true)
      if (target && target !== preview) {
        delete preview?.dataset.preview
        preview = target
        preview.dataset.preview = ''
      }
    }

    function move(e: PointerEvent) {
      if (e.pointerId !== pointerId) return
      point = e[axis]
      if (!suppressClick) {
        if (!track || Math.abs(point - start) < 4) return
        suppressClick = true
        if (e.isTrusted) grip.setPointerCapture(pointerId)
        list.dataset.sliding = ''
      }
      frame ||= view.requestAnimationFrame(draw)
    }

    function end(e?: Event) {
      if (e && 'pointerId' in e && e.pointerId !== pointerId) return
      if (e?.type === 'keydown') {
        if ((e as KeyboardEvent).key !== 'Escape') return
        e.preventDefault()
        e.stopPropagation()
      }
      controller.abort()
      cancel = undefined
      if (suppressClick) track?.settle()
      delete list.dataset.held
      const release = e?.type === 'pointerup'
      const drop = release ? (e as PointerEvent)[axis] : start
      // The last move can be coalesced with pointerup, or precede the next paint.
      if (!track || !suppressClick && Math.abs(drop - start) < 4) return
      suppressClick = true
      view.cancelAnimationFrame(frame)
      if (grip.hasPointerCapture(pointerId)) grip.releasePointerCapture(pointerId)
      delete preview?.dataset.preview
      const target = release && source.matches(current) && track.resolve(drop)
      delete list.dataset.sliding
      if (target && target !== source && target.parentElement === list && target.matches(selectable)) activate(target, source)
      else track.restore()
    }

    cancel = end
    source.addEventListener('dragstart', e => e.preventDefault(), { signal })
    const options = { signal, capture: true }
    view.addEventListener('pointermove', move, options)
    for (const name of ['pointerup', 'pointercancel', 'resize', 'keydown', 'lostpointercapture']) {
      view.addEventListener(name, end, options)
    }
    view.addEventListener('blur', end, { signal })
  }

  // A real pointer release also fires a click on the captured link. Keep keyboard clicks intact.
  function click(event: MouseEvent) {
    if (suppressClick && event.detail) {
      suppressClick = false
      event.preventDefault()
      event.stopPropagation()
    }
  }

  list.addEventListener('pointerdown', press)
  list.addEventListener('click', click, true)
  return {
    layout(width: number) {
      // A new selection or a resize invalidates the cached pointer stops.
      cancel?.()
      // The raised lens can itself enlarge scrollWidth. Use the last real
      // entry to detect overflow in either direction.
      const last = list.lastElementChild as HTMLElement | null
      return list.toggleAttribute('data-fit', !!last && last.offsetLeft >= 0 && last.offsetLeft + last.offsetWidth <= width)
    },
    dispose() {
      cancel?.()
      delete list.dataset.fit
      list.removeEventListener('pointerdown', press)
      list.removeEventListener('click', click, true)
    },
  }
}
