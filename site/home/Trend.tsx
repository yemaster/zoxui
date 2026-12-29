import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ChevronDown, TrendingUp } from 'lucide-react'
import {
  Badge, Button, Card, CardAction, CardHeader, CardTitle, DropdownMenu, DropdownMenuContent,
  DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger, Stack,
} from 'zoxui'

const periods = [
  { name: '近 7 天', change: '8.4%', values: [2700, 3600, 3220, 4600, 4056, 5200, 6350] },
  { name: '近 30 天', change: '12.8%', values: [
    560, 720, 750, 930, 1180, 1100, 950, 820, 930, 1140, 1190, 1420, 1750, 1830, 1610,
    1460, 1500, 1850, 2150, 2290, 2030, 1740, 1880, 2330, 2520, 2280, 2140, 2330, 2800, 3090,
  ] },
  { name: '近 12 个月', change: '26.2%', values: [
    25020, 36170, 39560, 31780, 34520, 45370, 56110, 46120, 39240, 49910, 52400, 63910,
  ] },
]

function drawTrend(canvas: HTMLCanvasElement, points: number[]) {
  const { clientWidth: width, clientHeight: height } = canvas
  const ctx = canvas.getContext('2d')
  if (!ctx || !width || !height) return
  const ratio = window.devicePixelRatio
  const w = Math.round(width * ratio)
  const h = Math.round(height * ratio)
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w
    canvas.height = h
  }
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  ctx.clearRect(0, 0, width, height)
  const style = getComputedStyle(canvas)
  const color = style.getPropertyValue('--primary').trim()
  const last = points.length - 1
  const x = (i: number) => 6 + i * (width - 12) / last
  const y = (i: number) => height - points[i] * (height - 8)

  ctx.setLineDash([3, 4])
  ctx.strokeStyle = style.getPropertyValue('--border')
  ctx.lineWidth = .8
  for (const line of [0.1, 0.4, 0.7, 1]) {
    ctx.beginPath()
    ctx.moveTo(0, height * line)
    ctx.lineTo(width, height * line)
    ctx.stroke()
  }
  ctx.setLineDash([])
  ctx.beginPath()
  ctx.moveTo(x(0), y(0))
  const dx = (width - 12) / last / 3
  const slope = (j: number) => (y(Math.min(j + 1, last)) - y(Math.max(0, j - 1))) / 6
  for (let i = 1; i <= last; i++) {
    ctx.bezierCurveTo(x(i - 1) + dx, y(i - 1) + slope(i - 1), x(i) - dx, y(i) - slope(i), x(i), y(i))
  }
  ctx.strokeStyle = color
  ctx.lineWidth = 2.6
  ctx.stroke()
  ctx.lineTo(x(last), height)
  ctx.lineTo(x(0), height)
  const fade = ctx.createLinearGradient(0, 0, 0, height)
  fade.addColorStop(0, color + '49')
  fade.addColorStop(1, color + '02')
  ctx.fillStyle = fade
  ctx.fill()
}

export function Trend() {
  const [period, setPeriod] = useState('1')
  const [highlight, setHighlight] = useState<number>()
  const canvas = useRef<HTMLCanvasElement>(null)
  const { name, values, change } = periods[Number(period)]
  const { total, points, dates } = useMemo(() => {
    const today = new Date()
    const max = Math.max(...values) * 1.06
    const dates = values.map((_, i) => {
      const offset = i - values.length + 1
      if (values.length === 12) return ((today.getMonth() + offset + 12) % 12 + 1) + ' 月'
      const date = new Date(today)
      date.setDate(date.getDate() + offset)
      return date.getMonth() + 1 + '/' + date.getDate()
    })
    return { total: values.reduce((sum, n) => sum + n, 0), points: values.map(n => n / max), dates }
  }, [values])
  const step = useRef(1)
  useLayoutEffect(() => {
    const chart = canvas.current!
    const resize = new ResizeObserver(([entry]) => {
      step.current = Math.max(1, (entry.contentRect.width - 12) / (points.length - 1))
      drawTrend(chart, points)
    })
    const theme = new MutationObserver(() => drawTrend(chart, points))
    resize.observe(chart)
    theme.observe(document.documentElement, { attributeFilter: ['class', 'data-accent'] })
    return () => { resize.disconnect(); theme.disconnect() }
  }, [points])
  const current = highlight === undefined ? total : values[highlight]

  return (
    <Card className="trend">
      <CardHeader>
        <CardTitle>总收入</CardTitle>
        <CardAction>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">{name}<ChevronDown size={14} /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuRadioGroup value={period} onValueChange={value => { setPeriod(value); setHighlight(undefined) }}>
                {periods.map((item, i) => <DropdownMenuRadioItem key={item.name} value={String(i)}>{item.name}</DropdownMenuRadioItem>)}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </CardAction>
      </CardHeader>
      <Stack className="amount" direction="row" align="center" gap={3} aria-live="polite">
        <strong>¥{current.toLocaleString('zh-CN')}</strong>
        {highlight === undefined ? <Badge variant="success"><TrendingUp />{change}</Badge> : <Badge>{dates[highlight]}</Badge>}
      </Stack>
      <div className="trend-plot">
        {highlight !== undefined && <span className="trend-marker" style={{
          left: `calc(6px + (100% - 12px) * ${highlight / (points.length - 1)})`,
          bottom: `calc((100% - 8px) * ${points[highlight]})`,
        }} />}
        <canvas ref={canvas} tabIndex={0} role="img" aria-label={name + '收入趋势，用左右方向键查看明细'}
          onPointerMove={event => {
            const next = Math.min(points.length - 1, Math.max(0, Math.round((event.nativeEvent.offsetX - 6) / step.current)))
            if (next !== highlight) setHighlight(next)
          }} onPointerLeave={() => setHighlight(undefined)} onBlur={() => setHighlight(undefined)}
          onKeyDown={event => {
            if (event.key === 'ArrowLeft') setHighlight(Math.max(0, (highlight ?? values.length) - 1))
            if (event.key === 'ArrowRight') setHighlight(Math.min(values.length - 1, (highlight ?? -1) + 1))
            if (event.key === 'Escape') setHighlight(undefined)
          }} />
      </div>
      <div className="chart-axis">
        {Array.from({ length: 6 }, (_, i) => <span key={i}>{dates[Math.round((dates.length - 1) * i / 5)]}</span>)}
      </div>
    </Card>
  )
}
