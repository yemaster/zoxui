import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { AutoComplete } from 'zoxui/ui/auto-complete'

const options = ['东京', { value: '京都', label: 'Kyoto' }, { value: '镰仓', disabled: true }]
const render = props => renderToStaticMarkup(createElement(AutoComplete, { options, ...props }))

test('AutoComplete renders a closed combobox without filtering or rendering any suggestions', () => {
  const unexpected = () => assert.fail('idle suggestions must not run callbacks')
  const html = render({
    defaultValue: '京', highlightFirst: true, limit: 4, minLengthToShow: 1,
    filter: unexpected, renderOption: unexpected, onValueChange: unexpected, onSelectOption: unexpected,
  })
  assert.match(html, /^<input /)
  assert.match(html, /role="combobox"/)
  assert.match(html, /aria-autocomplete="list"/)
  assert.match(html, /aria-expanded="false"/)
  assert.match(html, /autoComplete="off"/i)
  assert.match(html, /value="京"/)
  assert.doesNotMatch(html, /aria-controls|aria-activedescendant|listbox|东京|Kyoto|镰仓/)
  assert.doesNotMatch(html, / (options|filter|highlightFirst|limit|minLengthToShow|renderOption)=/i)
})

test('AutoComplete preserves free text, input appearance, and native form attributes', () => {
  const html = render({
    value: '札幌', readOnly: true, name: 'city', autoComplete: 'address-level2',
    size: 'sm', variant: 'plain', loading: true, loadingText: '正在查询', filter: false, side: 'top',
  })
  assert.match(html, /value="札幌"/)
  assert.match(html, /name="city"/)
  assert.match(html, /readOnly=""/i)
  assert.match(html, /autoComplete="address-level2"/i)
  assert.match(html, /data-size="sm"/)
  assert.match(html, /data-variant="plain"/)
  assert.doesNotMatch(html, /正在查询| (loading|loadingText|side)=/i)
  const disabled = render({ size: 24, disabled: true })
  assert.match(disabled, /disabled=""/)
  assert.match(disabled, / size="24"/)
  assert.doesNotMatch(disabled, /data-size=/)
})
