import { lazy, memo, Suspense, useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Button, DocsLayout, Stack } from 'zoxui'
import { guides, layouts } from '../app/links'
import { siteUrl } from '../app/router'
import { Appearance, type ThemeProps } from '../app/theme'
import { directory } from './directory'
import './shell.css'

const navigation = [
  ...guides.map(item => ({ ...item, group: '开始使用' })),
  ...directory.map(item => ({ label: item.title, href: '/components/' + item.slug, group: item.group })),
  ...layouts.map(item => ({ label: item.title, href: '/layouts/' + item.slug, group: '页面布局' })),
].map(item => ({ ...item, href: siteUrl(item.href) }))
const byPath = new Map(navigation.map(item => [item.href, item]))
const ComponentIndex = lazy(() => import('./ComponentIndex'))
const loadReader = () => import('./Reader')
const loadGuide = () => import('./GuideReader')
const Reader = lazy(loadReader)
const Guide = lazy(loadGuide)
const ReferenceToc = lazy(async () => ({ default: (await loadReader()).Outline }))
const GuideToc = lazy(async () => ({ default: (await loadGuide()).Outline }))

// Keep the shell interactive during a cold import. These deferred renders can retry
// immediately when the requested module is ready, without hiding the navigation.
function Index() {
  const ready = useDeferredValue(true, false)
  return (
    <main className="index-page">
      {ready ? <ComponentIndex /> : <div className="index-heading" aria-busy="true"><h1>组件</h1></div>}
    </main>
  )
}

const Outline = memo(function Outline({ path }: { path: string }) {
  return path.startsWith('/components/') ? <ReferenceToc path={path} /> : <GuideToc path={path} />
})

type Props = ThemeProps & { path: string }

const Article = memo(function Article({ path, ...appearance }: Props) {
  const [onDemand, setOnDemand] = useState(true)
  return path.startsWith('/components/')
    ? <Appearance value={appearance.theme}><Reader path={path} onDemand={onDemand} setOnDemand={setOnDemand} /></Appearance>
    : <Guide path={path} {...appearance} />
})

export default function Docs({ path, ...theme }: Props) {
  const root = useRef<HTMLDivElement>(null)
  // The sidebar follows the click immediately. Keep the current article and
  // outline together until the next page can commit, even on a cold import.
  const current = byPath.get(siteUrl(path))
  const ready = useDeferredValue(current ? path : '', '')
  const items = useMemo(() => navigation.map(item => item === current ? { ...item, active: true } : item), [current])
  const title = current?.label
  const pending = <h1 aria-busy="true">{title}</h1>
  useEffect(() => {
    document.title = (title ?? (path === '/components' ? '组件' : '未找到')) + ' · Zox UI'
  }, [path, title])
  useLayoutEffect(() => {
    const sidebar = root.current?.querySelector<HTMLElement>('.zx-docs-sidebar')
    const active = sidebar?.querySelector<HTMLElement>('[aria-current]')
    if (!active || !sidebar?.clientHeight) return
    const top = active.getBoundingClientRect().top - sidebar.getBoundingClientRect().top
    const overflow = top + active.offsetHeight - sidebar.clientHeight
    if (top < 0 || overflow > 0) sidebar.scrollTop += (top + overflow) / 2
  }, [path])

  if (path === '/components') return <Index />
  if (!title) {
    return <main>
      <Stack align="center"><h1>没有找到页面</h1><Button asChild><a href={siteUrl('/')}>返回首页</a></Button></Stack>
    </main>
  }

  return (
    <DocsLayout ref={root} items={items}
      className={path.startsWith('/components/') ? 'reference component-reference' : 'reference'}
      toc={<Suspense fallback={null}>{ready && <Outline path={ready} />}</Suspense>}>
      <Suspense fallback={pending}>
        {ready ? <Article path={ready} {...theme} /> : pending}
      </Suspense>
    </DocsLayout>
  )
}
