import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Tree } from 'zoxui/ui/tree'

const items = [
  { value: 'folder', label: '文件夹', selectable: false, children: [
    { value: 'photo', label: '照片', children: [] },
    { value: 'draft', label: '草稿', disabled: true },
  ] },
  { value: 'cover', label: '封面' },
]

function render(props) {
  return renderToStaticMarkup(createElement(Tree, { items, showIcon: false, ...props }))
}

test('Tree omits empty roots and collapsed descendants, including controlled overrides', () => {
  assert.equal(render({ items: [] }), '')
  const html = render({ expandedKeys: [], defaultExpandedKeys: ['folder'], defaultValue: 'cover', value: null })
  assert.match(html, /aria-expanded="false"/)
  assert.doesNotMatch(html, /role="group"|照片|草稿|aria-selected="true"/)
})

test('Tree points to the selected leaf and reserves expansion and selection for eligible rows', () => {
  const html = render({ defaultExpandedKeys: ['folder'], defaultValue: 'photo' })
  const active = html.match(/aria-activedescendant="([^"]+)"/)?.[1]
  assert.ok(active)
  assert.match(html, /role="group"/)
  assert.equal(html.match(/aria-expanded=/g)?.length, 1)
  assert.ok(html.includes('id="' + active + '" aria-selected="true"'))
  assert.doesNotMatch(html, /aria-expanded="true"[^>]*aria-selected/)
  assert.match(html, /aria-disabled="true"[^>]*><div class="zx-tree-row"><span title="草稿">草稿/)
  assert.doesNotMatch(html, /role="treeitem"[^>]*aria-label=/)
})

test('Tree skips disabled subtrees and leaves no tab stop when disabled', () => {
  const options = { items: [{ ...items[0], disabled: true }, items[1]], expandedKeys: ['folder'] }
  const html = render(options)
  assert.equal(html.match(/aria-disabled="true"/g)?.length, 3)
  assert.equal(html.match(/data-index=/g)?.length, 1)
  const disabled = render({ disabled: true })
  assert.match(disabled, /tabindex="-1"/)
  assert.doesNotMatch(disabled, /aria-activedescendant=/)
})
