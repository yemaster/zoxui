'use client'

import { useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { durationMs } from '../lib/duration.js'
import { shortDate, type Metric } from './sales-model.js'

const compact = /* @__PURE__ */ new Intl.NumberFormat('zh-CN', { notation: 'compact', maximumFractionDigits: 1 })

// The canvas changes on a metric, size or theme change. Pointer and keyboard tracking
// use an independent marker, so inspecting a point never redraws the graph.
export function Trend({ metric, dates }: { metric: Metric; dates: string[] }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const step = useRef(1)
  const [index, setIndex] = useState<number | null>(null)
  const last = dates.length - 1
  const cursor = Math.min(index ?? last, last)
  const { ceiling, lines, descriptions } = useMemo(() => {
    const high = Math.max(1, ...metric.series.flat())
    const unit = 10 ** Math.floor(Math.log10(high / 4))
    const ceiling = Math.ceil(high / 4 / unit) * unit * 4
    return {
      ceiling,
      lines: metric.series.map(data => data.map(n => n / ceiling)),
      descriptions: dates.map((date, i) => shortDate(date) + ' ' + metric.format(metric.series[1][i]) +
        '，上期 ' + metric.format(metric.series[0][i])),
    }
  }, [dates, metric])
  const previous = useRef(lines)

  useLayoutEffect(() => {
    const el = canvas.current!
    const ctx = el.getContext('2d')
    if (!ctx) return
    // Only switching periods needs interpolation between different sample counts.
    const start = previous.current.map(old => {
      if (old.length === dates.length) return old
      return lines[0].map((_, i) => {
        const at = i / last * (old.length - 1)
        const lo = old[Math.floor(at)]
        return lo + (old[Math.ceil(at)] - lo) * (at % 1)
      })
    })
    const moved = start.some((row, line) => row !== lines[line] && row.some((point, i) => point !== lines[line][i]))
    const values = start.map(data => data.slice())
    previous.current = values
    const left = 40
    let frame = 0
    let width = 0
    let height = 0
    let ratio = 0
    let progress = 0
    let grid: Path2D
    let fill: CanvasGradient
    let colors: string[]
    const x = (i: number) => left + step.current * i
    const y = (value: number) => height - 28 - (height - 38) * value

    function draw(c: CanvasRenderingContext2D) {
      if (!width || !height) return
      // Leave the formatted axis labels outside this rectangle untouched.
      c.clearRect(left - 3, 0, width, height - 16)
      c.strokeStyle = colors[0]
      c.lineWidth = .7
      c.setLineDash([3, 4])
      c.stroke(grid)
      for (let line = 0; line < 2; line++) {
        const points = values[line]
        const path = new Path2D()
        for (let i = 0; i <= last; i++) {
          const from = start[line][i]
          points[i] = from + (lines[line][i] - from) * progress
          if (i) {
            const mid = x(i - .5)
            path.bezierCurveTo(mid, y(points[i - 1]), mid, y(points[i]), x(i), y(points[i]))
          } else path.moveTo(left, y(points[0]))
        }
        c.setLineDash(line ? [] : [4, 5])
        c.lineWidth = line ? 2.6 : 1.5
        c.strokeStyle = colors[line + 1]
        c.stroke(path)
        if (line) {
          path.lineTo(x(last), y(0))
          path.lineTo(left, y(0))
          c.fillStyle = fill
          c.globalAlpha = .24
          c.fill(path)
          c.globalAlpha = 1
        }
      }
    }

    function prepare(c: CanvasRenderingContext2D) {
      const style = getComputedStyle(el)
      colors = ['border', 'input', 'primary', 'muted-foreground'].map(k => style.getPropertyValue('--' + k).trim())
      c.clearRect(0, 0, width, height)
      c.font = style.fontSize + ' ' + style.fontFamily
      c.textBaseline = 'middle'
      c.textAlign = 'right'
      c.fillStyle = colors[3]
      grid = new Path2D()
      for (let i = 0; i <= 4; i++) {
        const row = y(i / 4)
        c.fillText(compact.format(ceiling * i / 4), left - 8, row, left - 8)
        grid.moveTo(left, row)
        grid.lineTo(x(last), row)
      }
      c.textAlign = 'center'
      const ticks = width < 360 ? 3 : 6
      for (let i = 0; i <= ticks; i++) {
        const tick = Math.round(i * last / ticks)
        c.fillText(shortDate(dates[tick]), x(tick), height - 8, 36)
      }
      fill = c.createLinearGradient(0, 0, 0, y(0))
      fill.addColorStop(0, colors[2])
      fill.addColorStop(1, 'transparent')
      draw(c)
    }

    const resize = () => {
      const scale = Math.min(2, window.devicePixelRatio)
      if (width === el.clientWidth && height === el.clientHeight && ratio === scale) return
      width = el.clientWidth
      height = el.clientHeight
      ratio = scale
      step.current = Math.max(1, width - left - 18) / last
      const w = Math.round(width * ratio)
      const h = Math.round(height * ratio)
      if (el.width !== w) el.width = w
      if (el.height !== h) el.height = h
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      prepare(ctx)
    }
    const sizes = new ResizeObserver(resize)
    sizes.observe(el)
    const theme = new MutationObserver(() => prepare(ctx))
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-accent', 'data-font'] })
    const duration = durationMs(getComputedStyle(el), 'normal')
    const time = performance.now()
    const animate = (now: number) => {
      progress = 1 - (1 - Math.min(1, Math.max(0, now - time) / duration)) ** 3
      draw(ctx)
      if (progress < 1) frame = requestAnimationFrame(animate)
    }
    if (!moved || !duration || el.closest('[inert]')) progress = 1
    else frame = requestAnimationFrame(animate)
    resize()
    return () => { cancelAnimationFrame(frame); sizes.disconnect(); theme.disconnect() }
  }, [dates, last, lines, ceiling])

  function track(event: PointerEvent<HTMLCanvasElement>) {
    const next = Math.round((event.nativeEvent.offsetX - 40) / step.current)
    const bounded = Math.max(0, Math.min(next, last))
    if (bounded !== index) setIndex(bounded)
  }

  return (
    <div className="zx-sales-plot">
      <div className="zx-sales-canvas">
        <canvas ref={canvas} role="slider" tabIndex={0} aria-label={metric.label + '每日趋势'}
          aria-valuemin={1} aria-valuemax={last + 1} aria-valuenow={cursor + 1} aria-valuetext={descriptions[cursor]}
          onPointerMove={track} onPointerDown={track}
          onPointerLeave={e => { if (e.pointerType !== 'touch') setIndex(null) }}
          onBlur={() => setIndex(null)} onFocus={() => setIndex(i => i ?? last)}
          onKeyDown={event => {
            const next: Record<string, number> = {
              ArrowLeft: cursor - 1, ArrowRight: cursor + 1, ArrowUp: cursor + 1, ArrowDown: cursor - 1, Home: 0, End: last,
            }
            if (event.key in next) {
              event.preventDefault()
              setIndex(Math.max(0, Math.min(next[event.key], last)))
            } else if (event.key === 'Escape') setIndex(null)
          }} />
        {index !== null && <div className="zx-sales-probe" aria-hidden>
          <span style={{ left: cursor / last * 100 + '%', top: (1 - lines[1][cursor]) * 100 + '%' }} />
        </div>}
      </div>
      <div className="zx-sales-legend">
        {index === null ? <><span>本期</span><span>上期</span></> : descriptions[cursor]}
      </div>
    </div>
  )
}
