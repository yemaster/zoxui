'use client'

import { memo, useId, useImperativeHandle, useMemo, useRef, useState, type ReactNode } from 'react'
import { replaceInput } from '../foundations/clear-search.js'
import { nextEnabled, revealRow } from '../foundations/reveal.js'
import { Input, type InputProps } from './input.js'
import { Popover, PopoverAnchor, PopoverContent, type PopoverContentProps } from './popover.js'

export type AutoCompleteOption = {
  value: string
  label?: string
  disabled?: boolean
}

export type AutoCompleteProps = Omit<InputProps, 'type' | 'value' | 'defaultValue' | 'children'> & {
  options: readonly (string | AutoCompleteOption)[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  onSelectOption?: (option: AutoCompleteOption) => void
  filter?: boolean | ((query: string, option: AutoCompleteOption) => boolean)
  renderOption?: (option: AutoCompleteOption) => ReactNode
  showOnFocus?: boolean
  highlightFirst?: boolean
  minLengthToShow?: number
  limit?: number
  loading?: boolean
  loadingText?: string
  emptyText?: string | null
  listLabel?: string
  side?: 'top' | 'bottom'
  container?: PopoverContentProps['container']
}

const listStyle = {
  width: 'var(--radix-popover-trigger-width)',
  minWidth: 0,
  maxHeight: 'min(18rem, var(--radix-popover-content-available-height))',
  padding: 'var(--space-1)',
  overflowWrap: 'anywhere',
} as const

function reveal(row: HTMLDivElement | null) {
  if (row?.parentElement) revealRow(row, row.parentElement)
}

// The popover owns the exit animation and unmount. Keep its last visible
// children intact while it closes, even if selecting a row changes the query.
const Suggestions = /* @__PURE__ */ memo(function Suggestions({ children }: { children: ReactNode }) {
  return children
}, (_, next) => next.children === null)

export const AutoComplete = /* @__PURE__ */ memo(function AutoComplete({
  options, value, defaultValue, onValueChange, onSelectOption, filter = true, renderOption,
  showOnFocus = true, highlightFirst = false, minLengthToShow = 0, limit = 8,
  loading, loadingText = '正在加载', emptyText = '没有匹配项', listLabel = '输入建议', side, container,
  ref, disabled, readOnly, onChange, onFocus, onClick, onBlur, onKeyDown, onCompositionStart, onCompositionEnd, ...props
}: AutoCompleteProps) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  useImperativeHandle(ref, () => input.current!, [])
  const composing = useRef(false)
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(defaultValue ?? '')
  const [cursor, setCursor] = useState<AutoCompleteOption | 'first' | 'last' | null>(null)
  const query = value ?? draft
  const available = open && !disabled && !readOnly && query.length >= minLengthToShow

  // No index or filtered copy for idle fields. Stop at the visible limit.
  const rows = useMemo(() => {
    const result: AutoCompleteOption[] = []
    if (!available || loading) return result
    const maximum = Number.isFinite(limit) ? Math.max(1, Math.floor(limit)) : 8
    const key = filter === true ? query.toLowerCase() : ''
    for (const item of options) {
      if (key) {
        const text = typeof item === 'string' ? item : item.value
        if (!text.toLowerCase().includes(key) && (typeof item === 'string' || !item.label?.toLowerCase().includes(key))) continue
      }
      const option = typeof item === 'string' ? { value: item } : item
      if (typeof filter === 'function' && !filter(query, option)) continue
      result.push(option)
      if (result.length === maximum) break
    }
    return result
  }, [available, loading, query, options, filter, limit])
  // Moving the highlight should not rebuild custom option content.
  const labels = useMemo(() => renderOption && rows.map(row => renderOption(row)), [rows, renderOption])
  const shown = available && (rows.length > 0 || Boolean(loading || emptyText))
  // Remote suggestions can reorder or replace the visible rows between keystrokes.
  const pinned = cursor && typeof cursor === 'object'
    ? rows.findIndex(row => !row.disabled && row.value === cursor.value) : -1
  const active = pinned >= 0 ? pinned
    : cursor === 'last' ? nextEnabled(rows, 0, -1)
    : cursor === 'first' || highlightFirst ? nextEnabled(rows, -1, 1) : -1

  function suggest(field: HTMLInputElement, show: boolean) {
    if (value === undefined) setDraft(field.value)
    setCursor(null)
    setOpen(show && !composing.current)
  }

  function choose(option: AutoCompleteOption) {
    const field = input.current
    if (!field || option.disabled || field.disabled || field.readOnly || field.ariaExpanded !== 'true') return
    replaceInput(field, option.value)
    setOpen(false)
    onSelectOption?.(option)
  }

  return (
    <Popover open={shown} onOpenChange={setOpen}>
      <PopoverAnchor asChild>
        <Input autoComplete="off" {...props} ref={input} data-slot="auto-complete" type="text"
          role="combobox" aria-autocomplete="list" aria-expanded={shown} aria-controls={shown ? id : undefined}
          aria-activedescendant={shown && active >= 0 ? id + '-' + active : undefined}
          value={value} defaultValue={defaultValue} disabled={disabled} readOnly={readOnly}
          onChange={event => {
            const next = event.currentTarget.value
            suggest(event.currentTarget, true)
            onChange?.(event)
            onValueChange?.(next)
          }}
          onFocus={event => {
            onFocus?.(event)
            suggest(event.currentTarget, showOnFocus)
          }}
          onClick={event => {
            onClick?.(event)
            if (showOnFocus && !open && !event.defaultPrevented) suggest(event.currentTarget, true)
          }}
          onBlur={event => {
            setOpen(false)
            composing.current = false
            onBlur?.(event)
          }}
          onCompositionStart={event => {
            composing.current = true
            setOpen(false)
            onCompositionStart?.(event)
          }}
          onCompositionEnd={event => {
            composing.current = false
            suggest(event.currentTarget, event.currentTarget === event.currentTarget.ownerDocument.activeElement)
            onCompositionEnd?.(event)
          }}
          onKeyDown={event => {
            onKeyDown?.(event)
            if (event.defaultPrevented || readOnly || disabled || composing.current ||
              event.nativeEvent.isComposing || event.keyCode === 229) return
            if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
              if (query.length < minLengthToShow) return
              event.preventDefault()
              const down = event.key === 'ArrowDown'
              setOpen(true)
              const start = active >= 0 ? active : down ? -1 : 0
              setCursor(!shown ? down ? 'first' : 'last' : rows[nextEnabled(rows, start, down ? 1 : -1)] ?? null)
            } else if (shown && event.key === 'Enter' && active >= 0) {
              event.preventDefault()
              choose(rows[active])
            } else if (event.key === 'Escape') setOpen(false)
          }}
        />
      </PopoverAnchor>
      <PopoverContent className="zx-menu" role="listbox" id={id} side={side} align="start" container={container}
        aria-label={listLabel} aria-busy={loading} inert={!shown} style={listStyle}
        onOpenAutoFocus={event => event.preventDefault()}
        onCloseAutoFocus={event => event.preventDefault()}
        onInteractOutside={event => { if (event.target === input.current) event.preventDefault() }}
        onMouseDown={event => event.preventDefault()}>
        <Suggestions>
          {!shown ? null : rows.length ? rows.map((option, index) => (
            <div key={option.value} id={id + '-' + index} role="option" className="zx-menu-item"
              aria-selected={index === active} aria-disabled={option.disabled}
              data-disabled={option.disabled || undefined} data-highlighted={index === active || undefined}
              ref={index === active ? reveal : undefined}
              onMouseMove={() => { if (!option.disabled && index !== active) setCursor(option) }}
              onClick={() => choose(option)}>
              {labels ? labels[index] : option.label ?? option.value}
            </div>
          )) : (
            <div role="option" aria-disabled="true" aria-selected="false" className="zx-menu-label">
              {loading ? loadingText : emptyText}
            </div>
          )}
        </Suggestions>
      </PopoverContent>
    </Popover>
  )
})
