import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createElement as h } from 'react'
import { renderToStaticMarkup as render } from 'react-dom/server'
import { Menu } from 'zoxui/ui/menu'
import { TopNav } from 'zoxui/ui/top-nav'

const items = [
  { value: 'library', label: '书架', href: '/library' },
  { value: 'mark', label: '书签' },
  { value: 'offline', label: '已下载', disabled: true, href: '/download' },
]

test('Menu has no header or positioning dependency and disabled links cannot navigate', () => {
  const markup = render(h(Menu, { items, value: 'mark', splitAt: 'mark', align: 'end',
    logo: h('svg', { 'aria-hidden': true }), brand: '读书', actions: h('button', null, '查找') }))
  assert.match(markup, /^<nav data-slot="menu"/)
  assert.match(markup, /<a [^>]*href="\/library"/)
  assert.match(markup, /aria-current="page"[^>]*data-split="true"/)
  assert.match(markup, /zx-menu-brand.*读书.*书架.*书签.*已下载.*zx-menu-actions.*查找/)
  assert.doesNotMatch(markup, /<header|href="\/download"|draggable=/)
  assert.match(markup, /data-slide="true"/)
})

test('only enabled horizontal menus slide, including their expanded rows', () => {
  const options = {
    items: [...items, { label: '分组', value: 'group', children: [
      { label: '甲', value: 'a' }, { label: '乙', value: 'b' },
    ] }],
    defaultExpandedKeys: ['group'], defaultValue: 'b',
  }
  const markup = render(h(Menu, options))
  assert.equal(markup.match(/data-slide="true"/g).length, 2)
  assert.match(markup, /书架.*书签.*已下载.*分组.*甲.*aria-current="page".*乙/)
  for (const props of [{ orientation: 'vertical', draggable: true }, { disabled: true }, { draggable: false }]) {
    assert.doesNotMatch(render(h(Menu, { ...options, ...props })), /data-slide|draggable=/)
  }
})

test('TopNav keeps link order with or without indicator dragging', () => {
  const options = { brand: '日报', items: [
    { label: '甲', href: '/a' }, { label: '乙', href: '/b', active: true },
  ] }
  const html = render(h(TopNav, options))
  assert.match(html, /data-slide="true".*href="\/a".*href="\/b"/)
  assert.equal(html.replace(' data-slide="true"', ''), render(h(TopNav, { ...options, draggable: false })))
})
