import { memo, useLayoutEffect, useMemo, useState } from 'react'
import {
  Button, SearchInput, Stack, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, Text,
} from 'zoxui'
import { useApiAnchor } from '../app/router'
import type { ComponentInfo } from '../catalog/data'

function indexProps(item: ComponentInfo) {
  return item.props.map(prop => {
    const separator = prop.name.indexOf('.')
    const owner = separator < 0 ? item.name : prop.name.slice(0, separator)
    const name = prop.name.slice(separator + 1)
    const text = [owner, prop.name, owner + '.' + name, prop.type, prop.description, prop.default, prop.required && '必填']
      .filter(Boolean).join(' ').toLowerCase()
    return { ...prop, owner, name, text, id: 'api-' + owner + '.' + name }
  })
}

type Property = ReturnType<typeof indexProps>[number]

// Filtering and anchor changes retain the indexed objects for unchanged rows.
const ApiRow = memo(function ApiRow({ prop, current }: { prop: Property; current: boolean }) {
  return (
    <TableRow id={prop.id} data-current={current || undefined} data-state={current ? 'selected' : undefined}>
      <TableCell>
        <strong><a href={'#' + prop.id} title={'定位到 ' + prop.owner + '.' + prop.name}>{prop.name}</a></strong>
        {prop.required && <span className="api-required">必填</span>}
      </TableCell>
      <TableCell data-label="类型"><Text size="sm" tone="muted">{prop.type}</Text></TableCell>
      <TableCell data-label="默认值">{prop.default ?? '—'}</TableCell>
      <TableCell>{prop.description}</TableCell>
    </TableRow>
  )
})

export function ApiReference({ item }: { item: ComponentInfo }) {
  const [query, setQuery] = useState('')
  const anchor = useApiAnchor()
  useLayoutEffect(() => {
    if (!anchor) return
    setQuery('')
    const frame = requestAnimationFrame(() => {
      const target = document.getElementById(anchor)
      target?.scrollIntoView({ block: 'center' })
      // A new docs chunk can arrive after the search dialog has already closed.
      if (document.activeElement === document.body) target?.querySelector('a')?.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(frame)
  }, [anchor])
  const properties = useMemo(() => indexProps(item), [item])
  const term = query.toLowerCase().trim()
  const sections = useMemo(() => {
    const groups = new Map<string, typeof properties>()
    for (const prop of properties) {
      if (term && !prop.text.includes(term)) continue
      if (!groups.has(prop.owner)) groups.set(prop.owner, [])
      groups.get(prop.owner)!.push(prop)
    }
    return [...groups]
  }, [properties, term])

  return (
    <section id="api">
      <div className="api-heading">
        <h2>API 参考</h2>
        <div className="filter">
          <SearchInput aria-label="搜索配置项" placeholder="搜索属性、类型或说明"
            value={query} onChange={event => setQuery(event.target.value)} />
        </div>
      </div>
      {sections.map(([owner, props]) => (
        <div className="api-group" key={owner}>
          <h3 id={'api-' + owner}>{owner}</h3>
          <Table className="api-table" aria-label={owner + ' 属性'}>
            <TableHeader>
              <TableRow>
                <TableHead scope="col">属性</TableHead><TableHead scope="col">类型</TableHead>
                <TableHead scope="col">默认值</TableHead><TableHead scope="col">说明</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {props.map(prop => <ApiRow key={prop.name} prop={prop} current={anchor === prop.id} />)}
            </TableBody>
          </Table>
        </div>
      ))}
      {!sections.length && (
        <Stack className="no-results" align="center" role="status">
          没有匹配的配置项
          <Button variant="link" onClick={() => setQuery('')}>清除搜索</Button>
        </Stack>
      )}
    </section>
  )
}

export function KeyboardGuide({ bindings }: { bindings: NonNullable<ComponentInfo['keyboard']> }) {
  return (
    <section id="keyboard">
      <h2>键盘操作</h2>
      <dl className="shortcut-list">
        {bindings.map(([keys, action]) => (
          <div key={keys}>
            <dt>{keys.split(/( \/ | \+ )/).map((part, index) => (
              index % 2 ? part : <kbd key={index}>{part}</kbd>
            ))}</dt>
            <dd>{action}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
