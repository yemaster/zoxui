import { Fragment, useEffect, useId, useRef, useState, type FormEvent } from 'react'
import {
  BookOpenText, CalendarDays, ChevronDown, CircleEllipsis, Clapperboard, HeartPulse,
  House, Plus, Search, ShoppingBag, TrainFront, Trash2, Utensils, Wallet,
} from 'lucide-react'
import {
  AdminLayout, Avatar, AvatarFallback, Badge, Button, Card, CardContent, Dialog,
  DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuRadioGroup,
  DropdownMenuRadioItem, DropdownMenuTrigger, Grid, Input, Label, Progress, Select,
  SelectContent, SelectItem, SelectTrigger, SelectValue, Stack, Text, Toaster, toast,
} from 'zoxui'
import {
  categories, filterEntries, loadLedger, localDay, money, monthEntries, parseCents,
  saveLedger, sum, type Category, type Expense,
} from './ledger'

const icons = {
  餐饮: Utensils, 交通: TrainFront, 购物: ShoppingBag, 居家: House,
  娱乐: Clapperboard, 健康: HeartPulse, 其他: CircleEllipsis,
}
const all = '全部分类'
const monthName = (month: string) => month.slice(0, 4) + '年' + Number(month.slice(5)) + '月'

function CategorySelect({ value, onChange }: { value: string, onChange?: (value: string) => void }) {
  const id = useId()
  return (
    <Stack gap={2}>
      <Label htmlFor={id}>分类</Label>
      <Select name="category" value={onChange ? value : undefined}
        defaultValue={onChange ? undefined : value} onValueChange={onChange}>
        <SelectTrigger id={id}><SelectValue /></SelectTrigger>
        <SelectContent>
          {onChange && <SelectItem value={all}>{all}</SelectItem>}
          {categories.map(category => <SelectItem key={category} value={category}>{category}</SelectItem>)}
        </SelectContent>
      </Select>
    </Stack>
  )
}

function AddExpense({ category, onSave }: { category: string, onSave: (entry: Expense) => void }) {
  const [open, setOpen] = useState(false)
  const [invalid, setInvalid] = useState(false)
  const amount = useRef<HTMLInputElement>(null)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const cents = parseCents(String(form.get('amount')))
    if (!cents) {
      setInvalid(true)
      amount.current?.focus()
      return
    }
    onSave({
      id: Date.now(), day: String(form.get('day')), cents,
      category: form.get('category') as Category, note: String(form.get('note')).trim(),
    })
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={next => { setOpen(next); setInvalid(false) }}>
      <DialogTrigger asChild><Button><Plus aria-hidden />记一笔</Button></DialogTrigger>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader><DialogTitle>记一笔</DialogTitle></DialogHeader>
        <form onSubmit={submit}>
          <Stack gap={5}>
            <Stack gap={2}>
              <Label htmlFor="amount">金额（元）</Label>
              <Input id="amount" ref={amount} name="amount" inputMode="decimal" placeholder="0.00"
                autoComplete="off" aria-invalid={invalid} aria-describedby={invalid ? 'amount-error' : undefined}
                onChange={() => setInvalid(false)} />
              {invalid && <Text id="amount-error" role="alert" size="sm" tone="destructive">
                请输入小于一亿元的正数，最多保留两位小数。
              </Text>}
            </Stack>
            <Grid minWidth="xs">
              <CategorySelect value={category === all ? categories[0] : category} />
              <Stack gap={2}>
                <Label htmlFor="day">日期</Label>
                <Input id="day" name="day" type="date" min="1900-01-01" max={localDay()} defaultValue={localDay()} required />
              </Stack>
            </Grid>
            <Stack gap={2}>
              <Label htmlFor="note">备注（选填）</Label>
              <Input id="note" name="note" maxLength={48} placeholder="例如，晚餐或地铁票" />
            </Stack>
            <DialogFooter>
              <DialogClose asChild><Button variant="ghost">取消</Button></DialogClose>
              <Button type="submit">保存</Button>
            </DialogFooter>
          </Stack>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function Summary({ entries, months, month, onMonth }: {
  entries: Expense[], months: string[], month: string, onMonth: (value: string) => void
}) {
  const total = sum(entries)
  const top = categories.map(category => ({
    category, cents: sum(entries.filter(entry => entry.category === category)),
  })).filter(item => item.cents).sort((a, b) => b.cents - a.cents).slice(0, 3)

  return (
    <Card><CardContent>
      <Grid gap={6}>
        <Stack justify="center" align="start" gap={2}>
          <Stack direction="row" align="center" gap={2}>
            <Text weight="medium">{month === localDay().slice(0, 7) ? '本月开支' : '当月开支'}</Text>
            <Badge variant="secondary">{entries.length} 笔</Badge>
          </Stack>
          <Text size="2xl" tone="primary" weight="bold">{money(total)}</Text>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="sm" variant="secondary"><CalendarDays aria-hidden />{monthName(month)}<ChevronDown aria-hidden /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuRadioGroup value={month} onValueChange={onMonth}>
                {months.map(value => <DropdownMenuRadioItem key={value} value={value}>{monthName(value)}</DropdownMenuRadioItem>)}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </Stack>
        {total > 0 && <Stack justify="center">
          {top.map(({ category, cents }) => (
            <Stack key={category} gap={1}>
              <Stack direction="row" justify="between" align="center">
                <Text size="sm" weight="medium">{category}</Text>
                <Text size="sm" tone="muted">{money(cents)} · {Math.round(cents / total * 100)}%</Text>
              </Stack>
              <Progress value={cents / total * 100} aria-label={category + '支出占比'} />
            </Stack>
          ))}
        </Stack>}
      </Grid>
    </CardContent></Card>
  )
}

function ExpenseRow({ entry, onRemove }: { entry: Expense, onRemove: () => void }) {
  const Icon = icons[entry.category]
  const title = entry.note || entry.category
  const date = entry.day === localDay() ? '今天' : Number(entry.day.slice(5, 7)) + '月' + Number(entry.day.slice(8)) + '日'
  return (
    <Stack role="listitem" direction="row" justify="between" align="center" gap={2}>
      <Stack direction="row" align="center" gap={2}>
        <Avatar aria-hidden><AvatarFallback><Icon /></AvatarFallback></Avatar>
        <Stack gap={0}>
          <Text weight="medium" size="sm">
            {Array.from(title).map((char, index) => <Fragment key={index}>{char}<wbr /></Fragment>)}
          </Text>
          <Text tone="muted" size="xs">{date}{entry.note && ' · ' + entry.category}</Text>
        </Stack>
      </Stack>
      <Stack direction="row" align="center" gap={2}>
        <Text weight="semibold">{money(entry.cents)}</Text>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button id={"expense-" + entry.id} size="icon" variant="ghost" aria-label={'删除' + title}><Trash2 aria-hidden /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" onCloseAutoFocus={event => {
            if (!document.getElementById('expense-' + entry.id)) event.preventDefault()
          }}>
            <DropdownMenuItem variant="destructive" onSelect={onRemove}>
              <Trash2 aria-hidden />删除这笔支出
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </Stack>
    </Stack>
  )
}

export default function App() {
  const [{ entries, readError }, setLedger] = useState(loadLedger)
  const [saveError, setSaveError] = useState(false)
  const [month, setMonth] = useState(() => localDay().slice(0, 7))
  const [category, setCategory] = useState(all)
  const [query, setQuery] = useState('')
  const search = useRef<HTMLInputElement>(null)
  const months = [...new Set([month, localDay().slice(0, 7), ...entries.map(item => item.day.slice(0, 7))])].sort().reverse()
  const monthly = monthEntries(entries, month)
  const visible = filterEntries(monthly, category, query)
  const filtered = category !== all || query.trim().length > 0

  useEffect(() => {
    if (!readError) setSaveError(!saveLedger(entries))
  }, [entries, readError])

  function resetFilters() {
    setCategory(all)
    setQuery('')
  }

  function add(entry: Expense) {
    setLedger(current => ({ ...current, entries: [...current.entries, entry] }))
    setMonth(entry.day.slice(0, 7))
    resetFilters()
    toast.success('已记入 ' + money(entry.cents))
  }

  function remove(entry: Expense, index: number) {
    setLedger(current => ({ ...current, entries: current.entries.filter(item => item.id !== entry.id) }))
    const neighbor = visible[index + 1] ?? visible[index - 1]
    requestAnimationFrame(() => {
      const nextButton = neighbor && document.getElementById('expense-' + neighbor.id)
      ;(nextButton || search.current)?.focus({ preventScroll: true })
    })
    toast('已删除「' + (entry.note || entry.category) + '」', {
      duration: 10000,
      action: {
        label: '撤销',
        onClick: () => {
          setLedger(current => current.entries.some(item => item.id === entry.id) ? current :
            { ...current, entries: [...current.entries, entry] })
          toast.success('已恢复支出')
        },
      },
    })
  }

  return (
    <AdminLayout
      title={<><Text size="xl" tone="primary"><BookOpenText aria-hidden /></Text> 个人账本</>}
      actions={!readError && <AddExpense category={category} onSave={add} />}
      metrics={!readError && <Summary entries={monthly} month={month} months={months} onMonth={value => {
        setMonth(value)
        resetFilters()
      }} />}
    >
      {(readError || saveError) && <Stack direction="row" align="center" wrap role="alert">
        <Text size="sm" tone="destructive">{readError ? '无法读取本地账本，原数据已保留。' : '保存失败，刷新页面会丢失本次更改。'}</Text>
        <Button variant="secondary" size="sm" onClick={() => readError ? setLedger(loadLedger()) : setSaveError(!saveLedger(entries))}>
          重试
        </Button>
      </Stack>}
      {!readError && <Card><CardContent>
        <Stack gap={6}>
          <Stack direction="row" align="center" justify="between" wrap>
            <Text as="h2" size="lg" weight="semibold">支出明细</Text>
            {filtered && <Stack direction="row" align="center" wrap gap={2}>
              <Text size="sm" tone="muted" role="status">{visible.length} 笔 · {money(sum(visible))}</Text>
              <Button size="sm" variant="secondary" onClick={resetFilters}>清空筛选</Button>
            </Stack>}
          </Stack>
          <Grid minWidth="xs" gap={3}>
            <Stack gap={2}>
              <Label htmlFor="search"><Search size={15} aria-hidden />搜索</Label>
              <Input id="search" ref={search} type="search" placeholder="搜索备注、分类或金额"
                value={query} onChange={event => setQuery(event.target.value)} />
            </Stack>
            <CategorySelect value={category} onChange={setCategory} />
          </Grid>
          {visible.length ? (
            <Stack role="list" aria-label="支出记录" gap={5}>
              {visible.map((entry, index) => (
                <ExpenseRow key={entry.id} entry={entry} onRemove={() => remove(entry, index)} />
              ))}
            </Stack>
          ) : (
            <Stack align="center" gap={2} role="status">
              <Wallet aria-hidden />
              <Text tone="muted" size="sm">{filtered ? '没有符合条件的支出' : '这个月还没有支出，点击「记一笔」开始记录。'}</Text>
            </Stack>
          )}
        </Stack>
      </CardContent></Card>}
      <Toaster position="bottom-center" closeButton />
    </AdminLayout>
  )
}
