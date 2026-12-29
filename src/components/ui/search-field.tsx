'use client'

import { memo, useImperativeHandle, useRef } from 'react'
import { Search, X } from 'lucide-react'
import { clearSearch } from '../foundations/clear-search.js'
import { Button } from './button.js'
import { Input, type InputProps } from './input.js'

export type SearchInputProps = Omit<InputProps, 'type' | 'onSearch'> & {
  /** Omit to submit the associated form normally. */
  onSearch?: (query: string) => void
  clearable?: boolean
  searchLabel?: string
  clearLabel?: string
}

// Picking a suggestion can make a required field valid. Validate free-text submissions only.
export function SearchField({
  ref, disabled, readOnly, form, onPick, placeholder = '搜索', onSearch, onKeyDown,
  clearable = true, searchLabel = '搜索', clearLabel = '清空搜索', ...props
}: SearchInputProps & { onPick?: () => void }) {
  const input = useRef<HTMLInputElement>(null)
  const canClear = clearable && !readOnly
  useImperativeHandle(ref, () => input.current!, [])

  function search() {
    const field = input.current!
    if (onPick) onPick()
    else if (onSearch && field.reportValidity()) onSearch(field.value)
    else if (!onSearch && !field.form) field.focus({ preventScroll: true })
  }

  return (
    <span dir={props.dir} data-slot="search-input" className="zx-field-actions">
      <Input
        {...props}
        ref={input}
        type="search"
        data-clearable={canClear || undefined}
        form={form}
        placeholder={placeholder || ' '}
        disabled={disabled}
        readOnly={readOnly}
        onKeyDown={event => {
          onKeyDown?.(event)
          if (event.defaultPrevented || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return
          if (event.key === 'Escape' && event.currentTarget.value) {
            event.preventDefault()
            if (canClear) clearSearch(event.currentTarget)
          } else if (event.key === 'Enter' && (onSearch || onPick)) {
            event.preventDefault()
            if (!event.repeat) search()
          }
        }}
      />
      <Button
        variant="ghost" size="icon-sm" className="zx-search-submit"
        type={onSearch || onPick ? 'button' : 'submit'} form={form}
        disabled={disabled} aria-label={searchLabel}
        onMouseDown={event => event.preventDefault()} onClick={search}
      >
        <Search aria-hidden />
      </Button>
      {canClear && (
        <Button variant="ghost" size="icon-sm" className="zx-search-clear"
          disabled={disabled} aria-label={clearLabel}
          onMouseDown={event => event.preventDefault()} onClick={() => clearSearch(input.current!)}>
          <X aria-hidden />
        </Button>
      )}
    </span>
  )
}

export const SearchInput: React.NamedExoticComponent<SearchInputProps> = /* @__PURE__ */ memo(SearchField)
