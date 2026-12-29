'use client'

import { useEffect, useRef } from 'react'
import { Search } from 'lucide-react'
import { withClass } from '../lib/utils.js'
import { clearSearch } from '../components/foundations/clear-search.js'
import { Button } from '../components/ui/button.js'
import { Dialog, DialogTrigger, DialogContent, DialogTitle, type DialogContentProps } from '../components/ui/dialog.js'
import { Spinner } from '../components/ui/spinner.js'
import { Empty } from '../components/ui/empty.js'
import { SearchList, type SearchListItem } from '../components/ui/search-input.js'

type PanelProps<T> = Pick<DialogContentProps, 'className' | 'onCloseAutoFocus'> & {
  retry?: () => void
  label: string
  placeholder: string
  find?: (query: string) => readonly T[]
  choose: (item: T) => void
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function SearchPanel<T extends SearchListItem>({
  open, onOpenChange, className, onCloseAutoFocus, label, placeholder, find, choose, retry,
}: PanelProps<T>) {
  const input = useRef<HTMLInputElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (trigger.current?.closest('[inert]')) return
    function keyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.isComposing || event.repeat || event.altKey || event.shiftKey) return
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        onOpenChange(!open)
      }
    }
    document.addEventListener('keydown', keyDown)
    return () => document.removeEventListener('keydown', keyDown)
  }, [open, onOpenChange])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button ref={trigger} variant="ghost" size="icon" className="zx-search-trigger"
          title="搜索文档 ⌘ K" aria-label="搜索文档 ⌘ K" aria-keyshortcuts="Meta+k Control+k">
          <Search size={18} aria-hidden />
        </Button>
      </DialogTrigger>
      <DialogContent className={withClass('zx-search-panel', className)} aria-describedby={undefined}
        onEscapeKeyDown={event => {
          if (event.isComposing) return event.preventDefault()
          if (!input.current?.value) return
          event.preventDefault()
          clearSearch(input.current)
        }}
        onCloseAutoFocus={onCloseAutoFocus}>
        <DialogTitle>搜索文档</DialogTitle>
        <SearchList
          ref={input} aria-label={label} placeholder={placeholder} items={find ?? []}
          onSelectItem={choose} fillOnSelect={false} highlightFirst limit={Infinity}
          loading={!find && !retry} loadingText={<Spinner size="sm" label="正在加载…" />}
          emptyText={retry ? (
            <div role="alert">
              搜索索引加载失败。<Button size="sm" variant="link" onClick={() => {
                retry()
                input.current?.focus({ preventScroll: true })
              }}>重试</Button>
            </div>
          ) : <Empty title="没有匹配的内容" />}
        />
      </DialogContent>
    </Dialog>
  )
}
