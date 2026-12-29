'use client'

import { memo, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { useContentTransition } from '../components/foundations/use-content-transition.js'
import { Button } from '../components/ui/button.js'
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '../components/ui/sheet.js'
import { LandingLayout } from '../layouts/pages.js'
import { TopNav } from '../layouts/navigation.js'

export type ProductFinish = { name: string; color: string; image: string }
export type ProductShowcaseProps = {
  brand: ReactNode
  name: string
  category: string
  price: number
  currency?: string
  finishes: readonly [ProductFinish, ...ProductFinish[]]
  design?: { title: string; text: string }
  specs?: Record<string, string>
  onCheckout?: (items: { finish: ProductFinish; quantity: number }[]) => void
}

// Keep the previous finish visible until its replacement has loaded. Never fetch
// a whole catalogue of full-resolution images on the first visit.
const ProductPhoto = memo(function ProductPhoto({ name, finish }: { name: string; finish: ProductFinish }) {
  const [shown, setShown] = useState(finish)
  const [last, setLast] = useState<ProductFinish>()
  const [failed, setFailed] = useState<string>()
  const unavailable = failed === finish.image
  const pending = !unavailable && finish.image !== shown.image
  const second = pending ? finish : last
  const incoming = useRef<HTMLImageElement>(null)
  useLayoutEffect(() => {
    const image = incoming.current
    if (!pending || !image) return
    const reveal = () => {
      setLast(shown)
      setShown(finish)
    }
    if (image.complete) {
      if (image.naturalWidth) reveal()
      else setFailed(finish.image)
      return
    }
    image.addEventListener('load', reveal)
    return () => image.removeEventListener('load', reveal)
  }, [finish, shown, pending])

  if (unavailable) return (
    <div className="zx-product-photo zx-product-error" role="status">
      <span>{finish.name}的图片加载失败</span>
      <Button size="sm" variant="secondary" onClick={() => setFailed(undefined)}>重新加载</Button>
    </div>
  )

  const onError = () => setFailed(finish.image)
  return (
    <div className="zx-product-photo">
      <img key={shown.image} src={shown.image} alt={name + ' · ' + (pending ? shown : finish).name}
        aria-hidden={false} fetchPriority="high" onError={pending ? undefined : onError} />
      {second && (
        <img ref={incoming} key={second.image} src={second.image} alt="" aria-hidden onError={pending ? onError : undefined} />
      )}
    </div>
  )
})

export function ProductShowcase({
  brand, name, category, price, currency = 'CNY', finishes, design, specs, onCheckout,
}: ProductShowcaseProps) {
  const [view, setView] = useState('概览')
  const heading = useContentTransition<HTMLSpanElement>(view)
  const details = useContentTransition(view)
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const [bag, setBag] = useState(() => new Map<string, number>())
  const current = finishes[index] ?? finishes[0]
  const format = useMemo(() => new Intl.NumberFormat('zh-CN', {
    style: 'currency', currency, minimumFractionDigits: 0,
  }), [currency])
  const { items, count } = useMemo(() => {
    const items = finishes.flatMap(finish => {
      const quantity = bag.get(finish.name) ?? 0
      return quantity ? [{ finish, quantity }] : []
    })
    return { items, count: items.reduce((sum, item) => sum + item.quantity, 0) }
  }, [finishes, bag])
  const sections = ['概览', ...(design ? ['设计'] : []), ...(specs ? ['技术规格'] : [])]
  const overview = view === '概览'
  const detail = view === '设计' && design
  function change(key: string, amount: number) {
    setBag(prev => new Map(prev).set(key, Math.max(0, (prev.get(key) ?? 0) + amount)))
  }

  const shoppingBag = (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="zx-product-bag" aria-label={'购物袋，' + count + ' 件'}>
          <ShoppingBag size={20} aria-hidden />
          {count > 0 && <span>{count}</span>}
        </Button>
      </SheetTrigger>
      <SheetContent className="zx-bag" aria-describedby={undefined}>
        <SheetHeader><SheetTitle>购物袋</SheetTitle></SheetHeader>
        {!count && <p>购物袋还是空的。</p>}
        {items.map(({ finish, quantity }) => (
          <div key={finish.name} className="zx-bag-item">
            <img src={finish.image} alt="" width="76" height="84" />
            <div>
              <strong>{name}</strong> · {finish.name}
              <div className="zx-bag-amount">
                <Button variant="secondary" size="icon-sm" aria-label={'减少一件' + finish.name}
                  onClick={() => change(finish.name, -1)}>{quantity === 1 ? <Trash2 /> : <Minus />}</Button>
                <span>{quantity}</span>
                <Button variant="secondary" size="icon-sm" aria-label={'增加一件' + finish.name}
                  onClick={() => change(finish.name, 1)}><Plus /></Button>
              </div>
            </div>
            <strong>{format.format(price * quantity)}</strong>
          </div>
        ))}
        <div className="zx-bag-total" aria-live="polite">小计 <strong>{format.format(price * count)}</strong></div>
        {onCheckout && count > 0 && <Button size="lg" onClick={() => onCheckout(items)}>结算</Button>}
        <SheetClose asChild><Button variant="secondary" size="lg">继续选购</Button></SheetClose>
      </SheetContent>
    </Sheet>
  )

  return (
    <LandingLayout
      className="zx-product"
      data-view={detail ? 'detail' : overview ? 'overview' : 'specs'}
      header={<TopNav sticky={false} brand={brand} actions={shoppingBag}
        items={sections.map(label => ({ label, active: view === label, onClick: () => setView(label) }))} />}
      title={<span ref={heading}>{overview ? name : detail ? detail.title : '技术规格'}</span>}
      media={<ProductPhoto name={name} finish={current} />}
      actions={
        <div ref={details} className="zx-product-details">
          {overview ? <>
            <p>{category}</p>
            <div role="group" aria-label="选择颜色" className="zx-product-finishes">
              {finishes.map((finish, i) => (
                <Button variant="ghost" size="icon" key={finish.name} aria-label={finish.name} title={finish.name}
                  aria-pressed={finish === current} onClick={() => setIndex(i)}>
                  <span style={{ backgroundColor: finish.color }} />
                </Button>
              ))}
              <span aria-live="polite">{current.name}</span>
            </div>
            <div className="zx-product-purchase">
              <strong>{format.format(price)}</strong>
              <Button size="lg" onClick={() => { change(current.name, 1); setOpen(true) }}>加入购物袋</Button>
            </div>
          </> : <>
            {detail ? <p>{detail.text}</p> : (
              <dl>{Object.entries(specs ?? {}).map(([label, value]) =>
                <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
            )}
            <Button variant="secondary" onClick={() => setView('概览')}><ArrowLeft />返回选购</Button>
          </>}
        </div>
      }
    />
  )
}
