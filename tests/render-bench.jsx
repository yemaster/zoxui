import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import {
  AutoComplete, Badge, Button, Card, CardContent, DocsLayout, Grid, MailInbox, Menu, SalesDashboard, Stack, Tabs, TabsContent, Tree,
  TabsList, TabsTrigger, Text,
} from 'zoxui'
import 'zoxui/styles.css'
import 'zoxui/blocks.css'
import 'zoxui/liquid.css'

const host = document.querySelector('main')
const report = document.querySelector('#report')
const root = createRoot(host)
const frame = () => new Promise(requestAnimationFrame)
const samples = 21
const metrics = {}
const parameters = new URLSearchParams(location.search)
const selected = new Set(parameters.getAll('case'))
const liquid = parameters.has('liquid')
if (liquid) document.documentElement.dataset.liquid = ''
const rows = Array.from({ length: 120 }, (_, index) => index)
const messages = Array.from({ length: 10000 }, (_, i) => ({
  id: String(i), sender: '编辑部', email: 'editor@example.com', subject: '校对 ' + i,
  body: '第 ' + i + ' 期', time: '11:30',
}))
const orders = Array.from({ length: 50000 }, (_, i) => ({
  id: String(i), customer: '读者 ' + i, product: '单行本 ' + i, amount: i % 50 + 5,
  status: 'paid', date: '2026-10-01',
}))

const dates = Array.from({ length: 60 }, (_, i) =>
  new Date(Date.UTC(2026, 9, 1 - i)).toISOString().slice(0, 10))
const history = orders.map((order, i) => ({
  ...order, product: '单行本 ' + i % 2039, date: dates[i % dates.length],
  status: i % 23 ? 'paid' : 'refunded',
}))

function Cards({ tick, liquid = false, defer = false }) {
  return (
    <Grid estimatedItemHeight={defer ? 90 : undefined}>
      {rows.map(i => (
        <Card key={i} variant={liquid ? 'liquid' : 'default'} tint={liquid ? 42 + tick : undefined}>
          <CardContent>
            <Stack gap={1}>
              <Text>第 {i} 集</Text>
              <Text size="sm" tone="muted">{tick === i ? '正在播放' : '已缓存'}</Text>
            </Stack>
          </CardContent>
        </Card>
      ))}
    </Grid>
  )
}

// A photo still needs the displacement map even if the token palette is flat.
// Vary brightness while keeping the source, geometry and labels stable.
const photoHost = { position: 'relative', display: 'grid', placeItems: 'center', height: 188 }
const photoLabel = { position: 'relative' }
const photoItems = rows.slice(0, 12)
function Photos({ tick, count, refraction }) {
  const style = {
    position: 'absolute', width: '100%', height: '100%', objectFit: 'cover',
    filter: tick % 2 ? 'brightness(45%)' : 'brightness(115%)',
  }
  return (
    <Grid>
      {photoItems.slice(0, count).map(i => (
        <div key={i} style={photoHost}>
          <img src="/daybreak.webp" alt="" style={style} />
          <Card variant="liquid" refraction={refraction} style={photoLabel}>
            <CardContent>照片 {i + 1}</CardContent>
          </Card>
        </div>
      ))}
    </Grid>
  )
}

function Actions({ tick }) {
  return (
    <Grid>
      {rows.map(i => (
        <Stack key={i} direction="row" align="center">
          <Button size="sm" variant={i === tick ? 'default' : 'secondary'}>查看</Button>
          <Badge variant={i === tick ? 'success' : 'secondary'}>第 {i} 集</Badge>
        </Stack>
      ))}
    </Grid>
  )
}

const pages = Array.from({ length: 54 }, (_, i) => ({ label: '第 ' + i + ' 章', href: '#' + i }))
function Sidebar({ tick, glass }) {
  const current = tick % 12
  const items = pages.map((page, i) => i === current ? { ...page, active: true } : page)
  return <div data-liquid={glass && !liquid ? '' : undefined}>
    <DocsLayout items={items}><h1>{pages[current].label}</h1></DocsLayout>
  </div>
}

function Lists({ tick, groups, shared = false }) {
  const value = String(tick % 3)
  return (
    <Grid>
      {groups.map(i => (
        <Tabs key={i} value={value} animateContent={!shared}>
          <TabsList aria-label="分类">
            <TabsTrigger value="0">最近</TabsTrigger>
            <TabsTrigger value="1">收藏</TabsTrigger>
            <TabsTrigger value="2">全部</TabsTrigger>
          </TabsList>
          <TabsContent value={value}>第 {i} 组{!shared && value}</TabsContent>
        </Tabs>
      ))}
    </Grid>
  )
}

const render = node => root.render(node)
const inputValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
function typeQuery(input, value) {
  inputValue.call(input, value)
  input.dispatchEvent(new Event('input', { bubbles: true }))
}

async function measure(name, prepare, step) {
  if (selected.size && !selected.has(name)) return
  flushSync(() => render(null))
  host.style.width = '1140px'
  flushSync(prepare)
  await frame()
  await frame()
  const timings = []
  const intervals = []
  let last = await frame()
  for (let i = 0; i < samples + 4; i++) {
    const start = performance.now()
    flushSync(() => step(i))
    // Include committed attribute changes, style and layout. Observer callbacks
    // run in the microtask checkpoint, before the next frame.
    await Promise.resolve()
    await Promise.resolve() // include any style writes queued by those observers
    void host.offsetHeight
    const elapsed = performance.now() - start
    const next = await frame()
    if (i >= 4) {
      timings.push(elapsed)
      intervals.push(next - last)
    }
    last = next
  }
  timings.sort((a, b) => a - b)
  intervals.sort((a, b) => a - b)
  const percentile = (values, p) => +values[Math.ceil(p * values.length) - 1].toFixed(2)
  metrics[name] = {
    median: percentile(timings, .5), p95: percentile(timings, .95),
    frameMedian: percentile(intervals, .5), frameP95: percentile(intervals, .95),
    elements: host.getElementsByTagName('*').length, html: host.innerHTML.length,
  }
}

async function run() {
  await document.fonts.ready
  const entries = rows.map(i => ({ value: String(i), label: '章节 ' + i }))
  const menu = tick => render(<Menu items={entries} orientation="vertical" value={String(tick)} />)
  await measure('menu120', () => menu(0), menu)
  const folders = entries.map(entry => ({ ...entry, children: [{ value: 'sub-' + entry.value, label: '正文' }] }))
  const tree = tick => render(<Tree items={folders} value={String(tick)} />)
  await measure('tree120', () => tree(0), tree)
  const suggestions = messages.map(m => m.subject)
  await measure('complete10000', () => {
    render(<AutoComplete options={suggestions} aria-label="查找邮件" />)
    queueMicrotask(() => host.querySelector('input').focus())
  }, tick => {
    const input = host.querySelector('input')
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, '校对 ' + tick)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
  await measure('mount120', () => {}, tick => render(<Cards key={tick} tick={tick} />))
  await measure('update120', () => render(<Cards tick={0} />), tick => render(<Cards tick={tick} />))
  await measure('actions120', () => render(<Actions tick={0} />), tick => render(<Actions tick={tick} />))
  await measure('mountLiquid120', () => {}, tick => render(<Cards key={tick} liquid tick={tick} />))
  await measure('liquid120', () => render(<Cards liquid tick={0} />), tick => render(<Cards liquid tick={tick} />))
  for (const count of [1, 12]) {
    const groups = rows.slice(0, count)
    const tabs = tick => render(<Lists tick={tick} groups={groups} />)
    const shared = tick => render(<Lists tick={tick} groups={groups} shared />)
    await measure('tabs' + count, () => tabs(0), tabs)
    await measure('sharedTabs' + count, () => shared(0), shared)
  }
  await measure('sidebar54', () => render(<Sidebar tick={0} />), tick => render(<Sidebar tick={tick} />))
  await measure('glassSidebar54', () => render(<Sidebar tick={0} glass />), tick => render(<Sidebar tick={tick} glass />))
  await measure('resize120', () => render(<Cards tick={0} />), tick => {
    host.style.width = tick % 2 ? '375px' : '1140px'
  })
  await measure('mail10000', () => render(<MailInbox messages={messages} />), tick =>
    typeQuery(host.querySelector('.zx-mail-search'), '校对 ' + (tick % 2 ? '999' : '888')))
  await measure('mailBroad10000', () => render(<MailInbox messages={messages} />), tick =>
    typeQuery(host.querySelector('.zx-mail-search'), '校对 ' + (tick % 2 ? '1' : '2')))
  await measure('ordersFirst50000', () => {}, tick =>
    render(<SalesDashboard key={tick} orders={orders} defaultPeriod={30} />))
  await measure('ordersHistory50000', () => {}, tick =>
    render(<SalesDashboard key={tick} orders={history} defaultPeriod={30} />))
  await measure('orders50000', () => render(<SalesDashboard orders={orders} defaultPeriod={7} />), tick =>
    host.querySelectorAll('.zx-sales-period button')[tick % 2].click())
  if (!parameters.has('baseline')) {
    await measure('deferMount120', () => {}, tick => render(<Cards defer key={tick} tick={tick} />))
    await measure('deferLiquidMount120', () => {}, tick => render(<Cards defer key={tick} liquid tick={tick} />))
    await measure('deferLiquid120', () => render(<Cards defer liquid tick={0} />), tick =>
      render(<Cards defer liquid tick={tick} />))
    await measure('deferResize120', () => render(<Cards defer tick={0} />), tick => {
      host.style.width = tick % 2 ? '375px' : '1140px'
    })
  }
  const galleries = [['photo1', 1], ['photos12', 12], ['photos12NoLens', 12, 0]]
  if (!selected.size || galleries.some(([name]) => selected.has(name))) {
    const photo = new Image()
    photo.src = '/daybreak.webp'
    await photo.decode()
    for (const [name, count, refraction] of galleries) {
      const update = tick => render(<Photos tick={tick} count={count} refraction={refraction} />)
      await measure(name, () => update(0), update)
    }
  }
  root.unmount()
  if (!Object.keys(metrics).length) throw new Error('没有匹配的测试场景')
  report.textContent = JSON.stringify(metrics, null, 2)
  report.dataset.result = 'done'
}

run().catch(error => {
  report.textContent = error.stack
  report.dataset.result = 'error'
})
