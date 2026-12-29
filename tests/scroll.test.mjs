import assert from 'node:assert/strict'
import { getEventListeners } from 'node:events'
import { test } from 'node:test'
import { jump, viewport, watchScroll } from '../src/components/ui/scroll-target.ts'

test('local scroll controls share a listener and release it with the last subscriber', () => {
  const doc = new EventTarget()
  const area = Object.assign(new EventTarget(), { ownerDocument: doc, scrollTop: 0 })
  const positions = []
  const stopAnchor = watchScroll(area, top => positions.push(['anchor', top]))
  const stopBackTop = watchScroll(area, top => positions.push(['back-top', top]))
  assert.equal(getEventListeners(area, 'scroll').length, 1)
  assert.equal(getEventListeners(doc, 'scroll').length, 0)
  area.scrollTop = 120
  area.dispatchEvent(new Event('scroll'))
  stopAnchor()
  area.scrollTop = 150
  area.dispatchEvent(new Event('scroll'))
  stopBackTop()
  assert.equal(getEventListeners(area, 'scroll').length, 0)
  assert.deepEqual(positions, [
    ['anchor', 0], ['back-top', 0], ['anchor', 120], ['back-top', 120], ['back-top', 150],
  ])
  assert.equal(viewport({ current: null }), null)
})

test('page scroll listens on the document and reads its scrolling element', () => {
  const doc = new EventTarget()
  doc.scrollingElement = { ownerDocument: doc, scrollTop: 10 }
  const positions = []
  const stop = watchScroll(doc.scrollingElement, top => positions.push(top))
  doc.scrollingElement.scrollTop = 80
  doc.dispatchEvent(new Event('scroll'))
  stop()
  assert.deepEqual(positions, [10, 80])
  assert.equal(getEventListeners(doc, 'scroll').length, 0)
})

test('instant navigation takes precedence over browser smooth scrolling', t => {
  const original = globalThis.matchMedia
  t.after(() => {
    if (original) globalThis.matchMedia = original
    else delete globalThis.matchMedia
  })
  let reduce = false
  globalThis.matchMedia = query => ({ matches: query === '(prefers-reduced-motion: reduce)' && reduce })
  const moves = []
  const area = { scrollTo: options => moves.push(options) }
  jump(area, 20, true)
  jump(area, 40, false)
  reduce = true
  jump(area, 0, true)
  assert.deepEqual(moves, [
    { top: 20, behavior: 'smooth' }, { top: 40, behavior: 'instant' }, { top: 0, behavior: 'instant' },
  ])
})
