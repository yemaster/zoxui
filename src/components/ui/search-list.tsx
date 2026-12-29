'use client'

import {
  memo, useCallback, useId, useImperativeHandle, useMemo, useRef, useState, type CSSProperties, type ReactNode,
} from 'react'
import { Check, CornerDownLeft, type LucideIcon } from 'lucide-react'
import { replaceInput } from '../foundations/clear-search.js'
import { nextEnabled, revealRow } from '../foundations/reveal.js'
import { SearchField, type SearchInputProps } from './search-field.js'

export type SearchListItem = {
  label: string
  description?: string
  icon?: LucideIcon
  value?: string
  disabled?: boolean
}

export type SearchListProps<T extends SearchListItem = SearchListItem> =
  Omit<SearchInputProps, 'value' | 'defaultValue' | 'children'> & {
    items: readonly T[] | ((query: string) => readonly T[])
    value?: string
    defaultValue?: string
    onSelectItem?: (item: T) => void
    fillOnSelect?: boolean
    highlightFirst?: boolean
    limit?: number
    loading?: boolean
    loadingText?: ReactNode
    emptyText?: ReactNode
    listLabel?: string
  }

// Keep list-only styles in the optional module, out of the basic input bundle.
const group = { width: '100%', minWidth: 0, minHeight: 0 }
const listStyle: CSSProperties = {
  overflow: 'auto', overscrollBehavior: 'contain', maxHeight: 'min(45svh, 9 * var(--space-10) + var(--space-2))',
  marginTop: 'var(--space-1)', padding: 'var(--space-1)', scrollbarWidth: 'thin',
}
const rowStyle: CSSProperties = {
  display: 'flex', alignItems: 'center', gap: 'var(--space-2)', minHeight: 'var(--space-10)',
  padding: 'var(--space-2)', borderRadius: 'var(--radius-md)',
  fontSize: 'var(--text-sm)', lineHeight: 'var(--line-control)', cursor: 'pointer',
  color: 'var(--foreground)', transition: 'color var(--duration-fast), box-shadow var(--duration-fast), background-color var(--duration-fast)',
  userSelect: 'none',
}
const activeStyle = {
  ...rowStyle, background: 'var(--zx-fill, transparent)', color: 'var(--accent-foreground)',
  boxShadow: 'var(--shadow-xs)', outline: '1px solid transparent',
}
const disabledStyle = { ...rowStyle, opacity: .48, cursor: 'not-allowed' }
const textStyle: CSSProperties = {
  display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between',
  flex: 1, minWidth: 0, columnGap: 'var(--space-2)', overflowWrap: 'anywhere',
}
const labelStyle = { fontWeight: 500, minWidth: 'min(100%, 10.5em)' }
const detailStyle: CSSProperties = {
  color: 'var(--muted-foreground)', fontSize: 'var(--text-compact)',
}
const messageStyle = { ...rowStyle, color: 'var(--muted-foreground)', cursor: 'default', justifyContent: 'center' }

// A list with no matches must not submit an enclosing form.
function ignoreSubmit() {}

function matches<T extends SearchListItem>(source: SearchListProps<T>['items'], term: string, limit: number) {
  const items = typeof source === 'function' ? source(term) : source
  const max = Math.max(1, Math.floor(limit) || 8)
  if (!term || typeof source === 'function') return items.length > max ? items.slice(0, max) : items
  const result: T[] = []
  for (const item of items) {
    if (!item.label.toLowerCase().includes(term) && !item.description?.toLowerCase().includes(term)) continue
    result.push(item)
    if (result.length === max) break
  }
  return result
}

type RowProps<T> = {
  id: string
  item: T
  active: boolean
  selected: boolean
  disabled: boolean
  highlight: (item: T) => void
  choose: (item: T) => void
}

function Result<T extends SearchListItem>({ id, item, active, selected, disabled, highlight, choose }: RowProps<T>) {
  const Icon = item.icon && selected ? Check : item.icon
  return (
    <div role="option" id={id} aria-selected={active} aria-disabled={disabled || undefined}
      style={disabled ? disabledStyle : active ? activeStyle : rowStyle}
      onPointerMove={event => {
        if (!disabled && !active && event.pointerType === 'mouse') highlight(item)
      }}
      onMouseDown={event => event.preventDefault()}
      onClick={() => choose(item)}>
      {Icon && <Icon size={16} color={active ? 'currentColor' : 'var(--muted-foreground)'} aria-hidden />}
      <div style={textStyle}>
        <strong style={labelStyle}>{item.label}</strong>
        {item.description && <span style={detailStyle}>{item.description}</span>}
      </div>
      {!Icon && selected && <Check size={16} aria-hidden />}
      {active && !selected && !item.description && <CornerDownLeft size={16} aria-hidden />}
    </div>
  )
}

const Option = /* @__PURE__ */ memo(Result) as typeof Result

export function SearchList<T extends SearchListItem>({
  ref, value, defaultValue = '', items, limit = 8, highlightFirst = false, fillOnSelect = true,
  onSelectItem, onSearch, onChange, onKeyDown, disabled, readOnly, loading = false,
  loadingText = '正在加载', emptyText = '没有匹配的结果', listLabel = '搜索结果', ...props
}: SearchListProps<T>) {
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLDivElement>(null)
  useImperativeHandle(ref, () => input.current!, [])
  const id = useId()
  const [draft, setDraft] = useState(defaultValue)
  const [cursor, setCursor] = useState<T | null>(null)
  const query = value ?? draft
  const term = query.trim().toLowerCase()
  const rows = useMemo(() => loading ? [] : matches(items, term, limit), [items, term, limit, loading])
  const locked = !!(disabled || readOnly)
  const first = locked ? -1 : rows.findIndex(row => !row.disabled)
  const current = cursor && !locked ? rows.findIndex(row => !row.disabled &&
    (row === cursor || row.value !== undefined && row.value === cursor.value)) : -1
  const active = current >= 0 ? current : highlightFirst ? first : -1
  const pick = active < 0 && !onSearch ? first : active

  const choose = useCallback((item: T) => {
    const field = input.current
    if (!field || field.disabled || field.readOnly || item.disabled) return
    if (fillOnSelect) {
      field.focus({ preventScroll: true })
      replaceInput(field, item.label)
    }
    setCursor(item)
    onSelectItem?.(item)
  }, [fillOnSelect, onSelectItem])

  return (
    <div className="zx-search-list" data-slot="search-list" dir={props.dir} style={group}>
      <SearchField autoComplete="off" {...props} ref={input} value={query}
        disabled={disabled} readOnly={readOnly} role="combobox" aria-autocomplete="list"
        aria-controls={id} aria-expanded={rows.length > 0}
        aria-activedescendant={active >= 0 ? id + '-' + active : undefined}
        onChange={event => {
          if (value === undefined) setDraft(event.currentTarget.value)
          setCursor(null)
          if (list.current?.scrollTop) list.current.scrollTop = 0
          onChange?.(event)
        }}
        onPick={pick >= 0 ? () => choose(rows[pick]) : undefined}
        onSearch={onSearch ?? ignoreSubmit}
        onKeyDown={event => {
          onKeyDown?.(event)
          if (event.defaultPrevented || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229 ||
            first < 0 || (event.key !== 'ArrowDown' && event.key !== 'ArrowUp')) return
          event.preventDefault()
          const down = event.key === 'ArrowDown'
          const next = nextEnabled(rows, active >= 0 ? active : down ? -1 : 0, down ? 1 : -1)
          setCursor(rows[next])
          if (list.current) revealRow(list.current.children[next], list.current)
        }} />
      <div role="listbox" id={id} ref={list} className="zx-search-results" style={listStyle}
        aria-label={listLabel} aria-busy={loading} hidden={!rows.length}>
        {rows.map((item, i) => (
          <Option key={item.value ?? i} id={id + '-' + i} item={item} disabled={locked || !!item.disabled}
            active={i === active} selected={fillOnSelect && i === current && query === item.label}
            highlight={setCursor} choose={choose} />
        ))}
      </div>
      {!rows.length && <div role="status" style={messageStyle}>{loading ? loadingText : emptyText}</div>}
    </div>
  )
}
