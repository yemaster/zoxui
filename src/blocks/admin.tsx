'use client'

import { useMemo, useRef, useState, type ReactNode } from 'react'
import { ArrowDownRight, ArrowUpRight, ChevronRight, Download } from 'lucide-react'
import { AdminLayout } from '../layouts/pages.js'
import { TopNav } from '../layouts/navigation.js'
import { Text } from '../components/foundations/index.js'
import { useContentTransition } from '../components/foundations/use-content-transition.js'
import { Badge } from '../components/ui/badge.js'
import { Button } from '../components/ui/button.js'
import { Card } from '../components/ui/card.js'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog.js'
import { Empty } from '../components/ui/empty.js'
import { FilterGroup } from '../components/ui/filter-group.js'
import { Pagination } from '../components/ui/pagination.js'
import { Progress } from '../components/ui/progress.js'
import { SearchInput } from '../components/ui/search-input.js'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select.js'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table.js'

import { createLedger, price, shortDate, states, type Metric, type Period, type SalesOrder } from './sales-model.js'
import { Trend } from './sales-trend.js'

export type { SalesOrder } from './sales-model.js'

const periods = [{ value: '7', label: '7 天' }, { value: '30', label: '30 天' }]

export type SalesDashboardProps = {
  brand?: ReactNode
  orders: readonly SalesOrder[]
  /** Defaults to the most recent order date in the supplied history. */
  asOf?: string
  defaultPeriod?: Period
  onPeriodChange?: (days: Period) => void
  onOrderOpen?: (order: SalesOrder) => void
}

function Change({ values: [last, current] }: Pick<Metric, 'values'>) {
  if (!last || current === last) return <small>{last ? '持平' : '暂无对比'}</small>
  const Icon = current > last ? ArrowUpRight : ArrowDownRight
  const change = Math.abs((current / last - 1) * 100).toFixed(1) + '%'
  return (
    <small role="img" data-up={current > last} aria-label={(current > last ? '较上期上升' : '较上期下降') + change}>
      <Icon aria-hidden size={14} />{change}
    </small>
  )
}

function download(orders: readonly SalesOrder[]) {
  const cell = (value: string) => '"' + value.replace(/^(?=\s*[=+@-])/, "'").replaceAll('"', '""') + '"'
  const rows = orders.map(o => [o.id, o.customer, o.product, o.date, states[o.status], String(o.amount)].map(cell).join(','))
  const blob = new Blob(['\uFEFF订单号,顾客,商品,日期,状态,金额\r\n', rows.join('\r\n')], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = '订单.csv'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

function Orders({ rows, all, page, onOpen, ...props }: {
  rows: SalesOrder[]
  all: boolean
  page: number
  setPage: (page: number) => void
  viewAll: () => void
  query: string
  search: (query: string) => void
  status: string
  filter: (status: string) => void
  onOpen?: (order: SalesOrder) => void
}) {
  const [selected, select] = useState<SalesOrder>()
  const [open, setOpen] = useState(false)
  const opener = useRef<HTMLElement | null>(null)
  const input = useRef<HTMLInputElement>(null)
  const size = all ? 10 : 5
  const pages = Math.max(1, Math.ceil(rows.length / size))
  const current = Math.min(page, pages - 1)
  const tools = useContentTransition(all)
  const body = useContentTransition<HTMLTableSectionElement>(all ? `${props.status}/${current}` : null)
  const visible = rows.slice(current * size, current * size + size)
  return (
    <Card className="zx-sales-orders">
      <div ref={tools} className="zx-sales-tools">
        {all ? (
          <>
            <div className="zx-sales-search">
              <SearchInput ref={input} size="sm" aria-label="搜索订单" placeholder="订单号、顾客或商品"
                value={props.query} onChange={e => props.search(e.target.value)} />
            </div>
            <Select value={props.status} onValueChange={props.filter}>
              <SelectTrigger size="sm" aria-label="订单状态"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                {Object.entries(states).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
              </SelectContent>
            </Select>
          </>
        ) : (
          <>
            <Text as="h2">最近订单</Text>
            <Button variant="link" size="sm" onClick={props.viewAll}>全部订单<ChevronRight aria-hidden /></Button>
          </>
        )}
      </div>
      <Table aria-label="订单明细">
        <TableHeader>
          <TableRow>{['订单号', '顾客', '商品', '日期', '状态', '金额'].map(label =>
            <TableHead key={label}>{label}</TableHead>)}</TableRow>
        </TableHeader>
        <TableBody ref={body}>
          {visible.map(order => (
            <TableRow key={order.id} onClick={event => {
              opener.current = event.currentTarget.querySelector('button')
              select(order)
              setOpen(true)
              onOpen?.(order)
            }}>
              <TableCell><Button className="zx-order-open" variant="link" size="sm" aria-label={'查看订单 #' + order.id}>
                #{order.id}</Button></TableCell>
              <TableCell>{order.customer}</TableCell>
              <TableCell>{order.product}</TableCell>
              <TableCell>{shortDate(order.date)}</TableCell>
              <TableCell><Badge variant={order.status === 'paid' ? 'success' : order.status === 'pending' ? 'warning' : 'secondary'}>
                {states[order.status]}
              </Badge></TableCell>
              <TableCell>{price(order.amount)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {!rows.length && (
        <Empty role="status" title="没有符合条件的订单">
          {(props.query || props.status !== 'all') && <Button variant="link" onClick={() => {
            props.search('')
            props.filter('all')
            input.current?.focus()
          }}>清除筛选</Button>}
        </Empty>
      )}
      {all && rows.length > 0 && <div className="zx-sales-pages">
        <Text size="sm" tone="muted">共 {rows.length} 笔</Text>
        <Pagination compact total={rows.length} pageSize={size} page={current + 1}
          onPageChange={next => props.setPage(next - 1)} />
      </div>}
      <Dialog open={open} onOpenChange={setOpen}>
        {selected && (
          <DialogContent aria-describedby={undefined} className="zx-order-dialog"
            onCloseAutoFocus={event => { event.preventDefault(); opener.current?.focus({ preventScroll: true }) }}>
            <DialogHeader><DialogTitle>订单 #{selected.id}</DialogTitle></DialogHeader>
            <strong>{price(selected.amount)}</strong>
            <dl>
              <dt>状态</dt><dd>{states[selected.status]}</dd>
              <dt>商品</dt><dd>{selected.product}</dd>
              <dt>顾客</dt><dd>{selected.customer}</dd>
              <dt>下单日期</dt><dd>{selected.date}</dd>
            </dl>
          </DialogContent>
        )}
      </Dialog>
    </Card>
  )
}

export function SalesDashboard({
  brand = '商店', orders, asOf, defaultPeriod = 7, onOrderOpen, onPeriodChange,
}: SalesDashboardProps) {
  const [period, setPeriod] = useState(defaultPeriod)
  const [all, setAll] = useState(false)
  const [metric, setMetric] = useState(0)
  const [query, search] = useState('')
  const [status, filter] = useState('all')
  const [page, setPage] = useState(0)
  const ledger = useMemo(() => createLedger(orders, asOf), [orders, asOf])
  const { rows, dates, products, metrics } = ledger.period(period)
  const term = query.trim().replace(/^#/, '').toLowerCase()
  const findOrders = useMemo(() => {
    const candidates = status === 'all' ? rows : rows.filter(order => order.status === status)
    let previous = ''
    let result = candidates
    return (term: string) => {
      if (term === previous) return result
      // A more specific query can only remove items from the previous result.
      const source = term.includes(previous) ? result : candidates
      result = term ? source.filter(order => ledger.matches(order, term)) : candidates
      previous = term
      return result
    }
  }, [rows, status, ledger])
  const filtered = findOrders(term)

  function navigate(toOrders: boolean, product = '') {
    setAll(toOrders)
    search(product)
    filter('all')
    setPage(0)
  }

  return (
    <AdminLayout
      className="zx-sales"
      header={
        <TopNav brand={brand} items={[
          { label: '概览', active: !all, onClick: () => navigate(false) },
          { label: '订单', active: all, onClick: () => navigate(true) },
        ]} actions={
          <Button variant="secondary" size="sm" disabled={!filtered.length} onClick={() => download(filtered)}>
            <Download aria-hidden />导出订单
          </Button>
        } />
      }
      title={all ? '订单记录' : '销售概览'}
      actions={
        <>
          <Text size="sm" tone="muted" className="zx-sales-dates">{shortDate(dates[0])} – {shortDate(dates[period - 1])}</Text>
          <FilterGroup className="zx-sales-period" options={periods} aria-label="统计周期"
            value={String(period)} onValueChange={value => {
              const days = value === '30' ? 30 : 7
              setPeriod(days)
              setPage(0)
              onPeriodChange?.(days)
            }} />
        </>
      }
    >
      <div className="zx-sales-body" data-all={all}>
        {!all && <>
          <Card className="zx-sales-chart">
            <div className="zx-sales-metrics" role="group" aria-label="趋势指标">
              {metrics.map((m, i) => (
                <button type="button" key={m.label} className="zx-record" aria-pressed={i === metric} onClick={() => setMetric(i)}>
                  <span>{m.label}</span>
                  <strong key={m.values[1]}>{m.format(m.values[1])}</strong>
                  <Change values={m.values} />
                </button>
              ))}
            </div>
            <Trend dates={dates} metric={metrics[metric]} />
          </Card>
          <Card className="zx-sales-products">
            <Text as="h2">热销商品</Text>
            <div>
              {products.map(([name, cents]) => (
                <button type="button" key={name} className="zx-record" onClick={() => navigate(true, name)}>
                  <span>{name}</span><b>{price(cents / 100)}</b>
                  <Progress value={cents} max={products[0][1]} aria-hidden />
                </button>
              ))}
              {!products.length && <Empty title="暂无销售记录" />}
            </div>
          </Card>
        </>}
        <Orders all={all} rows={filtered} onOpen={onOrderOpen} page={page} setPage={setPage}
          viewAll={() => navigate(true)} query={query} status={status}
          search={value => { search(value); setPage(0) }} filter={value => { filter(value); setPage(0) }} />
      </div>
    </AdminLayout>
  )
}
