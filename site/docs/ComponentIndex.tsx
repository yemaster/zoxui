import { lazy, memo, Suspense, useState, type ComponentType } from 'react'
import { ChevronRight } from 'lucide-react'
import { Button, Card, Grid, SearchInput, Stack, Tabs, TabsContent, TabsList, TabsTrigger, Text } from 'zoxui'
import { siteUrl } from '../app/router'
import { directory } from './directory'
import { useNearViewport } from './visibility'
import './docs.css'

const previews = import.meta.glob<{ default: ComponentType }>('../catalog/demos/*.tsx')
const components = directory.map(item => ({
  ...item,
  Demo: lazy(previews['../catalog/demos/' + item.slug + '.tsx']),
  keywords: [item.title, item.name, item.slug, item.group, ...item.aliases ?? []].join(' ').toLowerCase(),
}))

const ComponentTile = memo(function ComponentTile({ item }: { item: typeof components[number] }) {
  const [ref, visible] = useNearViewport<HTMLDivElement>()
  return (
    <Card ref={ref} className="component-tile">
      <a className="tile-title" href={siteUrl('/components/' + item.slug)}>
        <strong>{item.title}</strong><span>{item.name}</span><ChevronRight size={16} aria-hidden />
      </a>
      {visible && (
        <div data-demo={item.slug} className="preview-area">
          <Suspense fallback={<Text tone="muted" size="sm">正在加载…</Text>}><item.Demo /></Suspense>
        </div>
      )}
    </Card>
  )
})

// Show the most common interactive controls together, preserving the full catalog order in the sidebar.
const featured = ['button', 'switch', 'tabs', 'slider', 'checkbox', 'toolbar']
const catalog = [
  ...featured.map(slug => components.find(item => item.slug === slug)!),
  ...components.filter(item => !featured.includes(item.slug)),
]

const groups = ['全部', ...new Set(components.map(item => item.group))]

export default function ComponentIndex() {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('全部')
  const term = query.trim().toLowerCase()
  const filtered = catalog.filter(item => (filter === '全部' || filter === item.group) &&
    (!term || item.keywords.includes(term)))
  return (
    <>
      <div className="index-heading">
        <h1>组件</h1>
        <div className="filter">
          <SearchInput placeholder="搜索组件" aria-label="搜索组件" value={query} onChange={e => setQuery(e.target.value)} />
        </div>
      </div>
      <Tabs animateContent={false} value={filter} onValueChange={setFilter} className="catalog">
        <TabsList className="filters" aria-label="组件分类">
          {groups.map(group => <TabsTrigger key={group} value={group}>{group}</TabsTrigger>)}
        </TabsList>
        <TabsContent value={filter}>
          <Grid minWidth="md" gap={5} className="components-grid">
            {filtered.map(item => <ComponentTile key={item.slug} item={item} />)}
          </Grid>
          {!filtered.length && <Stack align="center" role="status" className="no-results">
            没有匹配的组件
            <Button variant="link" onClick={() => { setFilter('全部'); setQuery('') }}>清除筛选</Button>
          </Stack>}
        </TabsContent>
      </Tabs>
    </>
  )
}
