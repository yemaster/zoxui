export const categories = ['餐饮', '交通', '购物', '居家', '娱乐', '健康', '其他'] as const
export type Category = typeof categories[number]
export type Expense = {
  id: number
  day: string
  category: Category
  note: string
  cents: number
}

export function localDay(date = new Date()) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 10)
}

export function parseCents(raw: string) {
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(raw.trim())
  if (!match) return null
  const cents = Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'))
  return Number.isSafeInteger(cents) && cents > 0 && cents < 10000000000 ? cents : null
}

const currency = new Intl.NumberFormat('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
export const money = (cents: number) => '¥' + currency.format(cents / 100)
export const sum = (entries: Expense[]) => entries.reduce((total, entry) => total + entry.cents, 0)

export function demoData(now: Date) {
  const examples: [number, Category, string, number][] = [
    [0, '餐饮', '午餐 · 番茄牛腩饭', 3280],
    [0, '交通', '地铁通勤', 500],
    [1, '购物', '帆布托特包', 12900],
    [1, '餐饮', '拿铁咖啡', 1850],
    [2, '娱乐', '周末电影', 7600],
    [3, '居家', '水电费', 15630],
    [4, '餐饮', '朋友聚餐', 23800],
    [5, '交通', '高铁票', 14400],
  ]
  return examples.map(([daysAgo, category, note, cents], i) => ({
    id: examples.length - i,
    day: localDay(new Date(now.getFullYear(), now.getMonth(), Math.max(1, now.getDate() - daysAgo))),
    category, note, cents,
  }))
}

export function monthEntries(entries: Expense[], month: string) {
  return entries.filter(entry => entry.day.startsWith(month + '-'))
    .sort((a, b) => b.day.localeCompare(a.day) || b.id - a.id)
}

export function filterEntries(entries: Expense[], category: string, keyword: string) {
  const query = keyword.trim().toLowerCase()
  return entries.filter(entry =>
    (category === '全部分类' || entry.category === category) &&
    [entry.note, entry.category, entry.day, (entry.cents / 100).toFixed(2)]
      .some(field => field.toLowerCase().includes(query)))
}

const key = 'personal-ledger.v1'

function isExpense(entry: Expense) {
  return entry && Number.isSafeInteger(entry.id) && typeof entry.note === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(entry.day) && categories.includes(entry.category) &&
    Number.isSafeInteger(entry.cents) && entry.cents > 0
}

export function loadLedger() {
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return { entries: demoData(new Date()), readError: false }
    const entries: Expense[] = JSON.parse(raw)
    if (Array.isArray(entries) && entries.every(isExpense)) return { entries, readError: false }
  } catch {
    // Preserve any existing data if storage is blocked or unreadable.
  }
  return { entries: [] as Expense[], readError: true }
}

export function saveLedger(entries: Expense[]) {
  try {
    localStorage.setItem(key, JSON.stringify(entries))
    return true
  } catch {
    return false
  }
}
