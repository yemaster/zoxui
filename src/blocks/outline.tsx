'use client'

import { List } from 'lucide-react'
import { Text } from '../components/foundations/index.js'
import { useActiveSection } from '../components/ui/active-section.js'
import { navigationButton, useNavigationIndicator } from '../components/foundations/navigation.js'

type OutlineProps = {
  items: readonly { id: string; title: string }[]
  onSelect?: (index: number) => void
}

function nativeOffset(node: Element, heading: HTMLElement) {
  const padding = parseFloat(getComputedStyle(node).scrollPaddingTop) || 0
  const margin = parseFloat(getComputedStyle(heading).scrollMarginTop) || 0
  return padding + margin
}

function selectInRow(sections: readonly { id: string; top: number }[], index: number) {
  const top = sections[index].top
  while (index > 0 && sections[index - 1].top === top) {
    if (location.hash === '#' + sections[index].id) break
    index--
  }
  return sections[index].id
}

export function SectionOutline({ items, onSelect }: OutlineProps) {
  const active = useActiveSection(items, 'window', nativeOffset, onSelect ? undefined : selectInRow)
  const list = useNavigationIndicator(items.length > 0)
  if (!items.length) return null
  return (
    <nav ref={list} className="zx-outline zx-nav zx-nav-list zx-strip" aria-label="章节跳转">
      <Text as="strong" weight="medium" size="sm"><List size={16} aria-hidden />本页目录</Text>
      {items.map(({ id, title }, index) => navigationButton(
        <span title={title}>{title}</span>,
        onSelect ? undefined : '#' + encodeURIComponent(id),
        { 'aria-current': id === active ? 'location' : undefined, onClick: onSelect && (() => onSelect(index)) },
        id,
      ))}
    </nav>
  )
}
