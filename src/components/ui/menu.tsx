'use client'

import { Fragment, memo, useCallback, useId, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { Fold } from '../foundations/fold.js'
import { enableIndicatorDrag } from '../foundations/indicator-drag.js'
import { navigationButton, useNavigationIndicator } from '../foundations/navigation.js'
import { withClass } from '../../lib/utils.js'

export type MenuLink = {
  value: string
  label: string
  icon?: ReactNode
  disabled?: boolean
  href?: string
}

export type MenuItem = MenuLink & {
  group?: string
  children?: readonly MenuLink[]
}

export type MenuProps = Omit<ComponentProps<'nav'>, 'children' | 'defaultValue' | 'draggable'> & {
  draggable?: boolean
  items: readonly MenuItem[]
  logo?: ReactNode
  brand?: ReactNode
  actions?: ReactNode
  align?: 'start' | 'center' | 'end'
  splitAt?: string
  value?: string | null
  defaultValue?: string
  onValueChange?: (value: string, item: MenuItem) => void
  orientation?: 'horizontal' | 'vertical'
  size?: 'sm' | 'default'
  collapsed?: boolean
  grow?: boolean
  /** Give a horizontal menu a single raised backdrop. */
  floating?: boolean
  disabled?: boolean
  loop?: boolean
  accordion?: boolean
  expandedKeys?: readonly string[]
  defaultExpandedKeys?: readonly string[]
  onExpandedKeysChange?: (keys: string[]) => void
}

const Entry = memo(function Entry({ item, active, size, collapsed, disabled, expanded, controls, split, onChoose }: {
  item: MenuItem
  active: boolean
  size: MenuProps['size']
  collapsed?: boolean
  disabled?: boolean
  expanded?: boolean
  controls?: string
  split?: boolean
  onChoose: (item: MenuItem) => void
}) {
  const { label, icon, href } = item
  const compact = collapsed && !!icon
  const branch = expanded !== undefined
  const content = <>{icon}{!compact && label}{branch && !compact && <ChevronDown aria-hidden />}</>
  return navigationButton(content, branch || disabled ? undefined : href, {
    'aria-current': active ? 'page' : undefined,
    'data-key': item.value, 'data-split': split || undefined,
    disabled, size: compact ? (size === 'sm' ? 'icon-sm' : 'icon') : size,
    title: compact ? label : undefined, 'aria-label': compact ? label : undefined,
    'aria-expanded': expanded, 'aria-controls': controls,
    onClick: event => {
      if (!active && (!href || !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey))) onChoose(item)
    },
  })
})

// Navigation links remain in the natural Tab order. Only inspect siblings on a navigation key.
function move(event: KeyboardEvent<HTMLElement>, vertical: boolean, loop: boolean) {
  const { key, target, currentTarget } = event
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
      !(target instanceof HTMLElement) || !target.matches('.zx-nav-entry')) return
  const group = target.parentElement?.matches('[role="group"]') ? target.parentElement : null
  if (key === 'Escape' && group) {
    const parent = currentTarget.querySelector<HTMLElement>('[aria-controls="' + group.id + '"]')
    if (parent) {
      event.preventDefault()
      parent.focus()
      parent.click()
    }
    return
  }
  if (!vertical && !group && key === 'ArrowDown' && target.hasAttribute('aria-controls')) {
    event.preventDefault()
    currentTarget.querySelector<HTMLElement>(':scope > .zx-submenu .zx-nav-entry:not(:disabled)')?.focus()
    return
  }
  const previous = vertical ? 'ArrowUp' : 'ArrowLeft'
  const next = vertical ? 'ArrowDown' : 'ArrowRight'
  if (key !== previous && key !== next && key !== 'Home' && key !== 'End') return
  const scope = vertical ? currentTarget : target.parentElement!
  const list = scope.querySelectorAll<HTMLElement>('.zx-nav-entry:not(:disabled,[inert] *)')
  const rtl = !vertical && getComputedStyle(scope).direction === 'rtl'
  const offset = (key === next) !== rtl ? 1 : -1
  const index = key === 'Home' ? 0 : key === 'End' ? list.length - 1 : Array.prototype.indexOf.call(list, target) + offset
  event.preventDefault()
  list[loop ? (index + list.length) % list.length : index]?.focus()
}

export function Menu({
  items, value, defaultValue, onValueChange, orientation = 'horizontal', size = 'default',
  logo, brand, actions, align = 'center', splitAt, draggable = true,
  collapsed, grow, floating, disabled, loop = true, accordion = false,
  expandedKeys, defaultExpandedKeys = [], onExpandedKeysChange,
  className, onKeyDown, ...props
}: MenuProps) {
  const id = useId()
  const vertical = orientation === 'vertical'
  const slide = draggable && !vertical && !disabled
  const gesture = slide ? enableIndicatorDrag : undefined
  const single = !vertical || accordion
  const [selected, setSelected] = useState(defaultValue)
  const [open, setOpen] = useState(defaultExpandedKeys)
  const current = value === undefined ? selected : value
  const keys = expandedKeys ?? open
  const expanded = !vertical && keys.length ? items.findIndex(item => item.value === keys[0] && item.children?.length) : -1
  const primary = useNavigationIndicator(!vertical, gesture)
  const secondary = useNavigationIndicator(expanded >= 0, gesture)
  const uncontrolled = value === undefined
  const choose = useCallback((item: MenuItem) => {
    if (uncontrolled) setSelected(item.value)
    onValueChange?.(item.value, item)
  }, [uncontrolled, onValueChange])

  function toggle({ value: key }: MenuItem) {
    const next = single ? (keys[0] === key ? [] : [key])
      : keys.includes(key) ? keys.filter(k => k !== key) : [...keys, key]
    if (expandedKeys === undefined) setOpen(next)
    onExpandedKeysChange?.(next)
  }

  function children(item: MenuItem, groupId: string) {
    return (
      <div data-slide={slide || undefined} role="group" data-align={align} aria-label={item.label} id={groupId} ref={vertical ? undefined : secondary}
        className={vertical ? 'zx-nav-list zx-menu-children' : 'zx-nav zx-nav-row zx-strip'}>
        {item.children!.map(child => <Entry key={child.value} item={child} active={child.value === current}
          disabled={disabled || item.disabled || child.disabled} size={size} onChoose={choose} />)}
      </div>
    )
  }

  return (
    <nav data-slot="menu" aria-label="导航菜单" className={withClass('zx-navigation-menu', className)}
      data-grow={grow && !splitAt || undefined} data-split={splitAt || undefined} data-size={size} data-collapsed={collapsed || undefined}
      data-orientation={orientation} data-align={align} data-slots={!!(logo || brand || actions) || undefined}
      onKeyDown={event => { onKeyDown?.(event); move(event, vertical, loop) }} {...props}>
      {(logo || brand) && (
        <div className="zx-menu-brand">{logo}{(!collapsed || !logo) && brand && <span>{brand}</span>}</div>
      )}
      <div ref={primary} data-floating={!vertical && floating || undefined} className={vertical ? 'zx-nav zx-nav-list zx-strip' : 'zx-nav zx-nav-row zx-strip'} data-align={align} data-split={splitAt} data-slide={slide || undefined}>
        {items.map((item, index) => {
          const branch = !!item.children?.length
          const show = branch && (single ? keys[0] === item.value : keys.includes(item.value))
          const groupId = id + '-' + index
          return (
            <Fragment key={item.value}>
              {vertical && !collapsed && item.group && item.group !== items[index - 1]?.group &&
                <div className="zx-nav-group">{item.group}</div>}
              <Entry item={item} active={!branch && item.value === current} collapsed={collapsed}
                size={size} disabled={disabled || item.disabled} expanded={branch ? show : undefined}
                split={item.value === splitAt} controls={show ? groupId : undefined} onChoose={branch ? toggle : choose} />
              {vertical && branch && <Fold>{show && children(item, groupId)}</Fold>}
            </Fragment>
          )
        })}
      </div>
      {actions && <div className="zx-menu-actions">{actions}</div>}
      {!vertical && <Fold className="zx-submenu" identity={items[expanded]?.value}>
        {expanded >= 0 && children(items[expanded], id + '-' + expanded)}
      </Fold>}
    </nav>
  )
}
