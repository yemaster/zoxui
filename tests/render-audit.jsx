import { Profiler } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { AutoComplete, Input, NumberInput, PasswordInput, SearchInput, Textarea } from 'zoxui'
import 'zoxui/styles.css'
import 'zoxui/liquid.css'
import { directory } from '../site/docs/directory.ts'
import BackTop from '../site/catalog/demos/back-top.tsx'
import Toast from '../site/catalog/demos/toast.tsx'
import Motion from '../site/catalog/lessons/motion/02-key.tsx'
import Label from '../site/catalog/lessons/label/02-wrap.tsx'

const lessons = import.meta.glob([
  '../site/catalog/lessons/*/01-basic.tsx',
  '!../site/catalog/lessons/password-input/01-basic.tsx',
], { eager: true, import: 'default' })
// Never create a password field, focus a control, or submit a form. Use static
// examples that mount their subject immediately, including Motion and Toaster.
const field = { autoComplete: 'off', readOnly: true, 'aria-label': '示例' }
const films = ['龙猫', '红猪']
const fixtures = {
  'back-top': BackTop, toast: Toast, motion: Motion, label: Label,
  input: () => <Input {...field} defaultValue="片名" />,
  textarea: () => <Textarea {...field} defaultValue="观影笔记" />,
  'number-input': () => <NumberInput {...field} defaultValue={2} />,
  'password-input': () => <PasswordInput {...field} visible disabled value="demo" />,
  'search-input': () => <SearchInput {...field} defaultValue="龙猫" />,
  'auto-complete': () => <AutoComplete {...field} options={films} />,
}

const host = document.getElementById('fixtures')
const mode = new URLSearchParams(location.search)
if (mode.has('liquid')) document.documentElement.dataset.liquid = ''
if (mode.get('theme') === 'dark') document.documentElement.classList.add('dark')
const report = document.getElementById('report')
const frames = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
const wait = ms => new Promise(resolve => setTimeout(resolve, ms))
const sample = () => ({ commits: 0, mutations: 0, writes: {} })
const updates = 3
const rows = directory.map(({ slug }) => ({
  slug, fixture: fixtures[slug] ? 'custom' : '01-basic',
  mount: { commits: 0 }, idle: sample(), parent: Array.from({ length: updates }, sample),
}))
const cases = rows.map(row => {
  const Demo = fixtures[row.slug] ?? lessons['../site/catalog/lessons/' + row.slug + '/01-basic.tsx']
  if (!Demo) row.skipped = '未找到示例'
  return { row, Demo }
})

// Count subtree commits separately from observable DOM writes. Each parent
// update creates fresh elements with unchanged data, without memoizing the demo.
let phase = row => row.mount
function Examples() {
  return cases.map(({ row, Demo }) => Demo && (
    <div key={row.slug} id={'audit-' + row.slug}>
      <Profiler id={row.slug} onRender={() => { phase(row).commits++ }}>
        <Demo />
      </Profiler>
    </div>
  ))
}

function observe(row) {
  const node = document.getElementById('audit-' + row.slug)
  if (!node?.offsetWidth || !node.firstElementChild || !row.mount.commits) {
    row.skipped ??= '无法测量示例宽度、内容或 React 提交'
    return
  }
  const observer = new MutationObserver(records => {
    const result = phase(row)
    result.mutations += records.length
    for (const record of records) {
      const target = record.target
      const key = (target.dataset?.slot || target.nodeName) + '.' + (record.attributeName || record.type)
      result.writes[key] = (result.writes[key] ?? 0) + 1
    }
  })
  observer.observe(node, { subtree: true, attributes: true, characterData: true, childList: true })
  return observer
}

// Dispatch four moves per frame. Only the last position should be painted.
// Exclude the initial press and the final release from the style-write count.
async function checkDrags() {
  const results = []
  for (const slug of ['menu', 'tabs', 'filter-group']) {
    const list = document.querySelector('#audit-' + slug + ' [data-slide]')
    const active = list.querySelector('[aria-current], [aria-selected=true], [aria-checked=true]')
    const center = element => {
      const box = element.getBoundingClientRect()
      return box.left + box.width / 2
    }
    const start = center(active)
    const distance = center(list.lastElementChild) - start
    const send = (type, ratio) => active.dispatchEvent(new PointerEvent(type, {
      bubbles: true, pointerId: 1, isPrimary: true, pointerType: 'mouse', clientX: start + distance * ratio,
    }))
    const setup = sample()
    phase = () => setup
    send('pointerdown', 0)
    send('pointermove', .12)
    await frames()
    const during = sample()
    phase = () => during
    const count = 12
    for (let i = 1; i <= count; i++) {
      for (let n = 3; n >= 0; n--) send('pointermove', .12 + .8 * (i - n / 4) / count)
      await new Promise(requestAnimationFrame)
    }
    const preview = list.querySelector('[data-preview]') === list.lastElementChild
    const styleWrites = during.writes[(list.dataset.slot || list.nodeName) + '.style'] ?? 0
    phase = () => setup
    send('pointercancel', 0)
    await frames()
    results.push({ slug, frames: count, moves: count * 4, commits: during.commits, styleWrites, preview })
  }
  return results
}

async function run() {
  const root = createRoot(host)
  const observers = []
  const render = () => flushSync(() => root.render(<Examples />))
  try {
    render()
    await frames()
    await document.fonts.ready
    // Let finite entrance animations, refs and initial measurements settle.
    // Spinner and Skeleton animate in CSS only. No auto-dismissing toast is sent.
    await wait(500)
    await frames()
    for (const row of rows) observers.push(observe(row))
    report.textContent = '正在检查空闲状态…'
    phase = row => row.idle
    const start = performance.now()
    await wait(1000)
    await frames()
    const idleMs = Math.round(performance.now() - start)
    report.textContent = '正在重复更新父组件…'
    for (let i = 0; i < updates; i++) {
      phase = row => row.parent[i]
      render()
      await frames()
    }
    report.textContent = '正在拖动菜单、选项卡和筛选组…'
    const drags = await checkDrags()
    return { idleMs, drags }
  } finally {
    for (const observer of observers) observer?.disconnect()
    root.unmount()
  }
}

function finish(result, details, text) {
  window.renderAudit = { result, ...details, rows }
  report.textContent = text
  report.dataset.result = result
  import.meta.hot?.send('zox:checks', { result, text })
}

run().then(({ idleMs, drags }) => {
  const dragIssues = drags.filter(row => row.commits || row.styleWrites !== row.frames || !row.preview)
  const skipped = rows.filter(row => row.skipped).map(row => ({ slug: row.slug, reason: row.skipped }))
  const measured = rows.filter(row => !row.skipped)
  const idle = measured.filter(row => row.idle.commits || row.idle.mutations).map(row => row.slug)
  const writes = measured.filter(row => row.parent.some(entry => entry.mutations)).map(row => row.slug)
  const repeated = measured.filter(row => row.parent.filter(entry => entry.mutations).length > 1).map(row => row.slug)
  const extra = measured.filter(row => row.parent.some(entry => entry.commits > 1)).map(row => row.slug)
  const totals = samples => samples.reduce((sum, row) => ({
    commits: sum.commits + row.commits, mutations: sum.mutations + row.mutations,
  }), { commits: 0, mutations: 0 })
  const idleTotals = totals(measured.map(row => row.idle))
  const parentTotals = totals(measured.flatMap(row => row.parent))
  const result = skipped.length || idle.length || dragIssues.length ? 'failed' : writes.length || extra.length ? 'review' : 'passed'
  finish(result, { measured: measured.length, drags, skipped, idleMs, updates, idle, writes, repeated, extra, idleTotals, parentTotals }, [
    '已测 ' + measured.length + ' / ' + rows.length + ' 个组件',
    ...skipped.map(item => item.slug + ' 未测，' + item.reason),
    '空闲 ' + idleMs + ' 毫秒内有提交或 DOM 变化的组件 ' + (idle.join('、') || '无'),
    '父组件以相同数据更新 ' + updates + ' 次，每轮预期有一次 React 提交。',
    '发生 DOM 写入 ' + (writes.join('、') || '无'),
    '多轮均有 DOM 写入 ' + (repeated.join('、') || '无'),
    '单轮提交超过一次 ' + (extra.join('、') || '无'),
    ...drags.map(d => d.slug + ' 拖动 ' + d.frames + ' 帧，React 提交 ' + d.commits +
      ' 次，样式更新 ' + d.styleWrites + ' 次，' + (d.preview ? '到达末项' : '预览位置异常')),
    '逐项记录见 window.renderAudit.rows',
  ].join('\n'))
}).catch(error => finish('failed', { error: String(error) }, String(error)))
