'use client'

import { useEffect, useRef, type ComponentProps } from 'react'
import { Stack } from '../foundations/index.js'
import { Button } from './button.js'
import { origin, section, useActiveSection } from './active-section.js'
import { jump, useScrollTarget, viewport, type ScrollTarget } from './scroll-target.js'

export type AnchorItem = { id: string; label: string }
export type AnchorProps = Omit<ComponentProps<'nav'>, 'children'> & {
  items: readonly AnchorItem[]
  target?: ScrollTarget
  orientation?: 'horizontal' | 'vertical'
  offset?: number
  smooth?: boolean
  onActiveChange?: (id: string) => void
}

export function Anchor({
  items, target, orientation = 'horizontal', offset = 0, smooth = true, onActiveChange, ...props
}: AnchorProps) {
  const root = useScrollTarget(target)
  const active = useActiveSection(items, root, offset)
  const previous = useRef(active)

  useEffect(() => {
    if (active === previous.current) return
    previous.current = active
    onActiveChange?.(active)
  }, [active, onActiveChange])

  if (!items.length) return null
  const horizontal = orientation === 'horizontal'
  return (
    <nav aria-label="章节目录" data-slot="anchor" data-orientation={orientation} {...props}>
      <Stack direction={horizontal ? 'row' : 'column'} wrap={horizontal} align="start" gap={1}>
        {items.map(({ id, label }) => (
          <Button key={id} asChild size="sm" variant="ghost">
            <a href={'#' + encodeURIComponent(id)} aria-current={id === active ? 'location' : undefined}
              onClick={event => {
                event.preventDefault()
                const node = viewport(root)
                const item = node && section(node, id)
                if (node && item) jump(node, node.scrollTop + item.getBoundingClientRect().top - origin(node) - offset, smooth)
              }}>
              {label}
            </a>
          </Button>
        ))}
      </Stack>
    </nav>
  )
}
