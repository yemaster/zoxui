'use client'

import { memo, useId, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { ChevronRight, File, Folder, FolderOpen } from 'lucide-react'
import { Fold } from '../foundations/fold.js'
import { revealRow } from '../foundations/reveal.js'
import { withClass } from '../../lib/utils.js'

export type TreeItem = {
  value: string
  label: string
  icon?: ReactNode
  disabled?: boolean
  selectable?: boolean
  children?: readonly TreeItem[]
}

export type TreeProps = Omit<ComponentProps<'div'>, 'children' | 'defaultValue'> & {
  items: readonly TreeItem[]
  value?: string | null
  defaultValue?: string
  onValueChange?: (value: string, item: TreeItem) => void
  expandedKeys?: readonly string[]
  defaultExpandedKeys?: readonly string[]
  onExpandedKeysChange?: (keys: string[]) => void
  expandOnClick?: boolean
  showIcon?: boolean
  size?: 'sm' | 'default'
  disabled?: boolean
}

type Row = { item: TreeItem; parent: number; open?: boolean }

// Keep icons and labels mounted when only the selection or keyboard cursor changes.
const TreeRow = memo(function TreeRow({ item, open, index, showIcon }: {
  item: TreeItem
  open?: boolean
  index?: number
  showIcon: boolean
}) {
  const Icon = open === undefined ? File : open ? FolderOpen : Folder
  return (
    <div className="zx-tree-row" data-index={index}>
      {open !== undefined && <ChevronRight aria-hidden data-toggle="" />}
      {showIcon && (item.icon ?? <Icon aria-hidden />)}
      <span title={item.label}>{item.label}</span>
    </div>
  )
})

// Keep the ARIA hierarchy intact. Index only visible, enabled nodes for navigation.
function buildTree(items: readonly TreeItem[], keys: readonly string[], selected: string | null | undefined,
  showIcon: boolean, prefix: string) {
  const expanded = new Set(keys)
  const rows: Row[] = []
  const positions = new Map<string, number>()
  function branch(nodes: readonly TreeItem[], parent = -1, blocked = false): ReactNode {
    return nodes.map(item => {
      const { value, children } = item
      const disabled = blocked || item.disabled
      const open = children?.length ? expanded.has(value) : undefined
      const index = disabled ? undefined : rows.length
      if (index !== undefined) {
        positions.set(value, index)
        rows.push({ item, parent, open })
      }
      return (
        <div key={value} role="treeitem" id={index === undefined ? undefined : prefix + encodeURIComponent(value)}
          aria-expanded={open} aria-disabled={disabled || undefined}
          aria-selected={item.selectable === false ? undefined : selected === value}>
          <TreeRow item={item} open={open} index={index} showIcon={showIcon} />
          {open !== undefined && <Fold>{open && children && <div role="group">{branch(children, index, disabled)}</div>}</Fold>}
        </div>
      )
    })
  }
  return { content: branch(items), rows, positions }
}

function revealCursor(tree: HTMLElement, row: Element) {
  if (tree.scrollHeight > tree.clientHeight) return revealRow(row, tree)
  const area = tree.closest('.zx-scroll-area')
  if (area) revealRow(row, area)
  else row.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
}

export function Tree({
  items, value, defaultValue, onValueChange, expandedKeys, defaultExpandedKeys = [], onExpandedKeysChange,
  expandOnClick = false, showIcon = true, size = 'default', disabled, onKeyDown, onClick, onBlur, onFocus, className, ref, ...props
}: TreeProps) {
  const prefix = useId() + '-'
  const root = useRef<HTMLDivElement>(null)
  const empty = items.length === 0
  useImperativeHandle(ref, () => root.current!, [empty])
  const [selection, setSelection] = useState(defaultValue)
  const [expanded, setExpanded] = useState(defaultExpandedKeys)
  const [cursor, setCursor] = useState<string>()
  const selected = value === undefined ? selection : value
  const keys = expandedKeys ?? expanded
  const { content, rows, positions } = useMemo(
    () => buildTree(items, keys, selected, showIcon, prefix), [items, keys, selected, showIcon, prefix])
  const index = (cursor != null ? positions.get(cursor) : undefined)
    ?? (selected != null ? positions.get(selected) : undefined) ?? 0
  const current = rows[index]
  const activeId = current && prefix + encodeURIComponent(current.item.value)

  useLayoutEffect(() => {
    if (!current || disabled) return
    const scope = root.current?.getRootNode() as Document | ShadowRoot | undefined
    const row = scope?.getElementById?.(activeId)?.firstElementChild
    if (!row) return
    row.setAttribute('data-cursor', '')
    if (root.current?.matches(':focus-visible')) revealCursor(root.current, row)
    return () => row.removeAttribute('data-cursor')
  }, [activeId, current, cursor, disabled])

  if (empty) return null

  function toggle({ item, open }: Row) {
    const next = open ? keys.filter(key => key !== item.value) : [...keys, item.value]
    if (expandedKeys === undefined) setExpanded(next)
    onExpandedKeysChange?.(next)
  }

  function activate(row: Row, toggleOnly = false) {
    const { item } = row
    setCursor(item.value)
    if (row.open !== undefined && (toggleOnly || expandOnClick || item.selectable === false)) toggle(row)
    if (toggleOnly || item.selectable === false || selected === item.value) return
    if (value === undefined) setSelection(item.value)
    onValueChange?.(item.value, item)
  }

  return (
    <div ref={root} role="tree" data-slot="tree" aria-label="目录" aria-disabled={disabled || undefined}
      className={withClass('zx-tree', className)} data-size={size} tabIndex={disabled || !current ? -1 : 0}
      aria-activedescendant={disabled ? undefined : activeId}
      onFocus={event => {
        onFocus?.(event)
        const tree = event.currentTarget
        const row = tree.querySelector('[data-cursor]')
        if (row && tree.matches(':focus-visible')) revealCursor(tree, row)
      }}
      onBlur={event => { setCursor(undefined); onBlur?.(event) }}
      onClick={event => {
        onClick?.(event)
        if (event.defaultPrevented || disabled) return
        const target = event.target as Element
        const row = rows[Number(target.closest<HTMLElement>('.zx-tree-row')?.dataset.index)]
        if (row) activate(row, !!target.closest('[data-toggle]'))
      }}
      onKeyDown={event => {
        onKeyDown?.(event)
        if (event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey || disabled || !current) return
        let next = index
        switch (event.key) {
          case 'Home': next = 0; break
          case 'End': next = rows.length - 1; break
          case 'ArrowDown': next++; break
          case 'ArrowUp': next--; break
          case 'ArrowLeft':
          case 'ArrowRight':
            if ((event.key === 'ArrowRight') !== event.currentTarget.matches(':dir(rtl)')) {
              if (current.open === false) toggle(current)
              else if (rows[index + 1]?.parent === index) next++
            } else if (current.open) toggle(current)
            else next = current.parent
            break
          case 'Enter':
          case ' ': activate(current); break
          default: return
        }
        event.preventDefault()
        if (next !== index && rows[next]) setCursor(rows[next].item.value)
      }}
      {...props}
    >
      {content}
    </div>
  )
}
