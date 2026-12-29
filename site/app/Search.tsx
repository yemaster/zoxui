import { useEffect, useRef, useState } from 'react'
import { SearchPanel } from '../../src/blocks/search-panel'
import '../../src/blocks/search-panel.css'
import { navigate } from './router'

type SearchIndex = typeof import('./search-entries')

export default function SearchBox() {
  const [open, setOpen] = useState(false)
  const [entries, setEntries] = useState<SearchIndex | null>()
  const destination = useRef<string | undefined>(undefined)
  useEffect(() => {
    if (!open || entries !== undefined) return
    import('./search-entries').then(setEntries, () => setEntries(null))
  }, [open, entries])

  function choose({ href }: { href: string }) {
    destination.current = href.split('#')[1]
    setOpen(false)
    navigate(href)
  }

  return (
    <SearchPanel open={open} onOpenChange={setOpen} className="quick-search"
      label="关键词" placeholder="搜索组件、属性或文档…"
      find={entries?.findEntries} choose={choose} retry={entries === null ? () => setEntries(undefined) : undefined}
      onCloseAutoFocus={event => {
        const target = destination.current
        if (!target) return
        destination.current = undefined
        event.preventDefault()
        document.getElementById(target)?.querySelector('a')?.focus({ preventScroll: true })
      }} />
  )
}
