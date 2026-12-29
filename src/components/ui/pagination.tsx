'use client'

import { useState, type ComponentProps, type KeyboardEvent } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '../../lib/utils.js'
import { Stack, Text } from '../foundations/index.js'
import { Button } from './button.js'

export type PaginationProps = Omit<ComponentProps<'nav'>, 'children'> & {
  total: number
  pageSize?: number
  page?: number
  defaultPage?: number
  onPageChange?: (page: number) => void
  disabled?: boolean
  compact?: boolean
  showTotal?: boolean
}

// Render at most seven slots, even when the data set contains millions of rows.
function pageWindow(page: number, last: number) {
  if (last <= 7) return Array.from({ length: last }, (_, i) => i + 1)
  if (page <= 4) return [1, 2, 3, 4, 5, 'after', last]
  if (page >= last - 3) return [1, 'before', last - 4, last - 3, last - 2, last - 1, last]
  return [1, 'before', page - 1, page, page + 1, 'after', last]
}

function moveFocus(event: KeyboardEvent<HTMLElement>) {
  if (event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey) return
  const { key, currentTarget } = event
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(key)) return

  const buttons = Array.from(currentTarget.querySelectorAll<HTMLButtonElement>('button:enabled'))
    .filter(button => button.getClientRects().length)
  const index = buttons.indexOf(event.target as HTMLButtonElement)
  if (index < 0) return
  const forward = (key === 'ArrowRight') !== currentTarget.matches(':dir(rtl)')
  const next = key === 'Home' ? 0 : key === 'End' ? buttons.length - 1 : index + (forward ? 1 : -1)
  event.preventDefault()
  buttons[next]?.focus()
}

export function Pagination({
  total, pageSize = 10, page, defaultPage = 1, onPageChange, disabled, compact, showTotal,
  className, onKeyDown, ...props
}: PaginationProps) {
  const [localPage, setLocalPage] = useState(defaultPage)
  if (!Number.isFinite(total) || total < 1) return null

  const count = Math.min(Math.floor(total), Number.MAX_SAFE_INTEGER)
  const size = Number.isFinite(pageSize) && pageSize >= 1 ? Math.floor(pageSize) : 10
  const last = Math.ceil(count / size)
  const requested = page ?? localPage
  const current = Number.isFinite(requested) ? Math.max(1, Math.min(last, Math.floor(requested))) : 1

  function change(next: number) {
    if (disabled || next === current || next < 1 || next > last) return
    if (page === undefined) setLocalPage(next)
    onPageChange?.(next)
  }

  return (
    <nav
      data-slot="pagination"
      className={cn('zx-pagination', className)}
      aria-label="分页"
      onKeyDown={event => {
        onKeyDown?.(event)
        moveFocus(event)
      }}
      {...props}
    >
      <Stack direction="row" align="center" justify="center" gap={1} wrap>
        <Button variant="ghost" size="icon-sm" aria-label="上一页"
          disabled={disabled || current === 1} onClick={() => change(current - 1)}>
          <ChevronLeft aria-hidden />
        </Button>
        {!compact && pageWindow(current, last).map(value => typeof value === 'number' ? (
          <Button
            key={value}
            data-page={value}
            variant="ghost"
            size={value < 100 ? 'icon-sm' : 'sm'}
            aria-label={'第 ' + value + ' 页'}
            aria-current={value === current ? 'page' : undefined}
            disabled={disabled}
            onClick={() => change(value)}
          >
            {value}
          </Button>
        ) : (
          <Text key={value} data-page={value} tone="muted" aria-hidden>…</Text>
        ))}
        <Text size="sm" data-summary={!compact ? 'auto' : 'always'} role="status">
          <span key={current}>{current}</span> / {last}
        </Text>
        <Button variant="ghost" size="icon-sm" aria-label="下一页"
          disabled={disabled || current === last} onClick={() => change(current + 1)}>
          <ChevronRight aria-hidden />
        </Button>
      </Stack>
      {showTotal && <Text as="p" size="sm" tone="muted">共 {count} 条</Text>}
    </nav>
  )
}
