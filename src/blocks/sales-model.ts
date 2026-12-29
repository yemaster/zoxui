export const states = { paid: '已支付', pending: '待付款', refunded: '已退款' }
const labels = ['销售额', '支付订单', '客单价']
const day = 86_400_000
export type Period = 7 | 30

export type SalesOrder = {
  id: string
  /** Store-local calendar day, YYYY-MM-DD. */
  date: string
  product: string
  customer: string
  /** Total in yuan, including cents. Only paid orders contribute to revenue. */
  amount: number
  status: keyof typeof states
}

const number = /* @__PURE__ */ new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 2 })
export const price = (amount: number) => '¥' + number.format(amount)
const dateKey = (time: number) => new Date(time).toISOString().slice(0, 10)
export const shortDate = (date: string) => date.slice(5).replace('-', '/')

function totals(cents: number, count: number) {
  return [cents / 100, count, count ? cents / count / 100 : 0]
}

// Keep ties in their original order without sorting the entire catalog.
function topProducts(products: Map<string, number>) {
  const best: [string, number][] = []
  for (const entry of products) {
    let i = best.length
    while (i > 0 && best[i - 1][1] < entry[1]) i--
    if (i < 5) {
      best.splice(i, 0, entry)
      if (best.length > 5) best.pop()
    }
  }
  return best
}

function indexSales(orders: readonly SalesOrder[], anchor: number) {
  const days = Array.from({ length: 60 }, (_, i) => ({
    date: dateKey(anchor - i * day), cents: 0, count: 0,
    rows: i < 30 ? [] as SalesOrder[] : null,
  }))
  const buckets = new Map(days.map(d => [d.date, d]))
  for (const order of orders) {
    const bucket = buckets.get(order.date)
    if (!bucket) continue
    if (bucket.rows) bucket.rows.push(order)
    else if (order.status === 'paid') {
      bucket.cents += Math.round(order.amount * 100)
      bucket.count++
    }
  }

  // A single pass from newest to oldest preserves ties, totals each order
  // once and drops the product index after the two snapshots are built.
  const sales = new Map<string, number>()
  const rows: SalesOrder[] = []
  let cursor = 0
  function collect(end: Period) {
    const start = rows.length
    for (; cursor < end; cursor++) {
      const bucket = days[cursor]
      for (const order of bucket.rows!) {
        rows.push(order)
        if (order.status !== 'paid') continue
        const cents = Math.round(order.amount * 100)
        bucket.cents += cents
        bucket.count++
        sales.set(order.product, (sales.get(order.product) ?? 0) + cents)
      }
      bucket.rows = null
    }
    return rows.length > start
  }
  collect(7)
  const weekSize = rows.length
  const week = topProducts(sales)
  const month = collect(30) ? topProducts(sales) : week

  return { days, rows, weekSize, week, month }
}

// Keep only the two relevant months. Fixed day buckets replace sorting and per-order date parsing.
export function createLedger(orders: readonly SalesOrder[], asOf?: string) {
  const latest = asOf ?? orders.reduce((last, o) => o.date > last ? o.date : last, '')
  const end = Date.parse(latest)
  const anchor = Number.isFinite(end) ? end : Date.now()
  const { days, rows, weekSize, week, month } = indexSales(orders, anchor)

  function summarize(period: Period) {
    const dates = days.slice(0, period).reverse().map(d => d.date)
    const metrics = labels.map((label, i) => ({
      label, format: i === 1 ? number.format : price,
      values: [0, 0], series: [new Array<number>(period), new Array<number>(period)],
    }))
    for (let range = 0; range < 2; range++) {
      let cents = 0
      let count = 0
      for (let i = 0; i < period; i++) {
        const d = days[(1 - range) * period + i]
        cents += d.cents
        count += d.count
        const point = totals(d.cents, d.count)
        metrics.forEach((m, k) => { m.series[range][period - i - 1] = point[k] })
      }
      const values = totals(cents, count)
      metrics.forEach((m, k) => { m.values[range] = values[k] })
    }
    return {
      rows: period === 7 && weekSize < rows.length ? rows.slice(0, weekSize) : rows,
      dates, products: period === 7 ? week : month, metrics,
    }
  }

  const cache: Partial<Record<Period, ReturnType<typeof summarize>>> = {}
  const text = new Map<SalesOrder, string>()
  return {
    period: (days: Period) => cache[days] ??= summarize(days),
    matches(order: SalesOrder, term: string) {
      let value = text.get(order)
      if (value === undefined) {
        value = [order.id, order.customer, order.product].join('\n').toLowerCase()
        text.set(order, value)
      }
      return value.includes(term)
    },
  }
}

export type Metric = {
  label: string
  format: (amount: number) => string
  values: number[]
  series: number[][]
}
