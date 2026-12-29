'use client'

import { useState, type ComponentProps, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight, Ellipsis } from 'lucide-react'
import { Fold } from '../foundations/fold.js'
import { Stack, Text } from '../foundations/index.js'
import { Button } from './button.js'

export type BreadcrumbItem = { label: ReactNode; href?: string }

export type BreadcrumbProps = Omit<ComponentProps<'nav'>, 'children'> & {
  items: readonly BreadcrumbItem[]
  compact?: boolean
  separator?: ReactNode
}

export function Breadcrumb({ items, compact, separator, dir, ...props }: BreadcrumbProps) {
  const [expanded, setExpanded] = useState(false)
  if (!items.length) return null
  const collapsible = compact && items.length > 2
  const last = items.length - 1
  const Arrow = dir === 'rtl' ? ChevronLeft : ChevronRight
  const divider = <Text size="xs" tone="muted" aria-hidden>{separator ?? <Arrow size={13} />}</Text>

  function crumb({ href, label }: BreadcrumbItem, index: number) {
    const current = index === last
    return (
      <Stack key={index} role="listitem" direction="row" align="center" gap={2}>
        {index > 0 && divider}
        {href != null && !current
          ? <Button asChild variant="link"><a href={href}>{label}</a></Button>
          : <Text size="sm" tone={current ? 'default' : 'muted'} aria-current={current ? 'page' : undefined}>{label}</Text>}
      </Stack>
    )
  }

  return (
    <nav data-slot="breadcrumb" aria-label="面包屑" dir={dir} {...props}>
      <Stack role="list" direction="row" align="center" gap={2} wrap>
        {collapsible ? <>
          {crumb(items[0], 0)}
          <Stack role="listitem" direction="row" align="center" gap={2}>
            {divider}
            <Button variant="ghost" size="icon-sm" aria-expanded={expanded}
              aria-label={expanded ? '收起路径' : '展开路径'} onClick={() => setExpanded(!expanded)}>
              <Ellipsis aria-hidden />
            </Button>
          </Stack>
          <Fold horizontal>
            {expanded && <Stack direction="row" align="center" wrap gap={2}>
              {items.slice(1, last).map((item, index) => crumb(item, index + 1))}
            </Stack>}
          </Fold>
          {crumb(items[last], last)}
        </> : items.map(crumb)}
      </Stack>
    </nav>
  )
}
