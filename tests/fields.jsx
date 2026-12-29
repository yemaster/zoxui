import { createRef, StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import {
  AutoComplete, Button, Card, CardDescription, DatePicker, Grid, Input, NumberInput, PasswordInput, SearchInput, SearchList,
  Select, SelectTrigger, SelectValue, Switch, Tabs, TabsList, TabsTrigger, Text, Textarea, Toolbar, ToolbarButton,
} from 'zoxui'
import 'zoxui/styles.css'

// A real pointer can still be over the test host when the next fixture mounts.
function restingShadow(field, css) {
  const hovered = matchMedia('(hover: hover)').matches && field.matches(':hover, .zx-field-actions:hover > *')
  return hovered ? !css.boxShadow.includes('inset') : css.boxShadow === 'none'
}

export async function verifyFields(check, until, isolated = false) {
  const host = document.createElement('div')
  document.body.prepend(host)
  const root = createRoot(host)
  const find = selector => host.querySelector(selector)
  const submitted = []
  const searched = []

  function Fields() {
    const [value, setValue] = useState('雪山')
    return (
      <>
        <Input aria-label="标题" size={26} />
        <Textarea aria-label="简介" />
        <Textarea aria-label="备注" variant="plain" />
        <NumberInput aria-label="份数" />
        <Input aria-label="邮编" aria-invalid="true" defaultValue="1" />
        <form onSubmit={event => {
          event.preventDefault()
          submitted.push(new FormData(event.currentTarget).get('q'))
        }}>
          <SearchInput aria-label="表单搜索" name="q" defaultValue="相片" />
          <PasswordInput readOnly={isolated} aria-label="新密码" autoComplete="new-password" />
        </form>
        <SearchInput
          aria-label="受控搜索" variant="plain" value={value} onSearch={text => searched.push(text)}
          onChange={event => setValue(event.currentTarget.value)}
        />
        <output>{value}</output>
      </>
    )
  }

  try {
    flushSync(() => root.render(<Grid estimatedItemHeight={90}><Card>第一集</Card></Grid>))
    const gridItem = getComputedStyle(find('.zx-card'))
    if (CSS.supports('content-visibility', 'auto')) {
      check(gridItem.contentVisibility === 'auto' && gridItem.containIntrinsicBlockSize === 'auto 90px',
        '网格给未显示的卡片预留高度')
    }
    flushSync(() => root.render(<Grid><Card>第一集</Card></Grid>))
    check(!find('.zx-grid').style.getPropertyValue('--zx-row') && gridItem.contentVisibility !== 'auto', '网格关闭延迟布局')
    verifyControlScale(root, host, check)
    verifySurfaces(root, find, check)
    await verifyGlassControls(root, find, check, until)
    await verifyContrast(root, find, check, until)
    verifySwitches(root, host, check)
    verifySearchList(root, find, check)
    await verifySuggestionExit(root, host, check, until)
    flushSync(() => root.render(<Fields />))
    const title = find('input[aria-label="标题"]')
    const notes = find('textarea')
    const native = find('[name="q"]')
    const search = find('input[aria-label="受控搜索"]')
    const password = find('input[type="password"]')
    check(title.size === 26 && title.offsetHeight === native.offsetHeight,
      '数字 size 保留原生属性和默认输入高度')
    for (const field of [title, notes, find('[aria-label="备注"]'), find('[aria-label="份数"]'), native, search, password]) {
      const css = getComputedStyle(field)
      check(css.borderTopWidth === '0px' && restingShadow(field, css), field.ariaLabel + ' 默认无边框')
      const fill = css.backgroundColor
      if (isolated && field === password) continue
      field.focus()
      await Promise.allSettled(field.getAnimations().map(effect => effect.finished))
      check(css.backgroundColor === fill && css.backgroundImage === 'none', field.ariaLabel + ' 聚焦时保持原底色')
      check((css.boxShadow.includes(css.caretColor) && css.caretColor !== 'rgba(0, 0, 0, 0)') ||
        css.outlineStyle !== 'none', field.ariaLabel + ' 柔和阴影或高对比度轮廓提示焦点')
    }

    const invalid = find('[aria-invalid=true]')
    const error = getComputedStyle(invalid)
    const before = { color: error.backgroundColor, shadow: error.boxShadow }
    invalid.focus()
    await Promise.allSettled(invalid.getAnimations().map(effect => effect.finished))
    check(error.backgroundColor === before.color && error.boxShadow !== before.shadow &&
      error.boxShadow.includes(error.caretColor), '重新聚焦错误字段时保留底色并提示焦点')
    // Isolated runs leave the empty password field unfocused to avoid system autofill.
    if (!isolated) password.focus()
    const previousFocus = document.activeElement
    const reveal = find('button[aria-label="显示密码"]')
    const down = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    reveal.dispatchEvent(down)
    reveal.click()
    await until(() => password.type === 'text' && reveal.ariaLabel === '隐藏密码', '显示密码')
    check(down.defaultPrevented && document.activeElement === previousFocus, '显示按钮不抢焦点')
    reveal.click()
    await until(() => password.type === 'password' && reveal.ariaLabel === '显示密码', '隐藏密码')
    check(password.autocomplete === 'new-password' && !submitted.length, '切换显隐保留自动填充且不提交表单')

    find('form button[aria-label="搜索"]').click()
    check(submitted.length === 1 && submitted[0] === '相片', '原生表单提交关键词')
    find('form button[aria-label="清空搜索"]').click()
    check(!native.value && document.activeElement === native && submitted.length === 1, '清空非受控搜索不提交')
    native.form.reset()
    check(native.value === '相片', '原生重置恢复默认关键词')

    native.focus()
    const escape = isComposing => native.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'Escape', bubbles: true, cancelable: true, isComposing,
    }))
    escape(true)
    check(native.value === '相片', '按 Esc 取消输入法选词时保留关键词')
    escape(false)
    check(!native.value && document.activeElement === native && submitted.length === 1, '按 Esc 清空关键词并保留焦点')

    search.focus()
    const enter = isComposing => search.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'Enter', bubbles: true, cancelable: true, isComposing,
    }))
    enter(true)
    check(!searched.length, '输入法选词不触发搜索')
    check(!enter(false) && searched.length === 1 && searched[0] === '雪山', '回车搜索并拦截重复提交')
    search.parentElement.querySelector('button[aria-label="搜索"]').click()
    check(searched.length === 2 && searched[1] === '雪山', '点击图标搜索')
    search.parentElement.querySelector('button[aria-label="清空搜索"]').click()
    await until(() => !find('output').textContent && !search.value, '清空按钮回写受控值')
    check(document.activeElement === search && searched.length === 2, '清空后保留焦点且不触发查询')
  } finally {
    root.unmount()
    host.remove()
  }
}

async function verifySuggestionExit(root, host, check, until) {
  const selected = []
  let filters = 0, labels = 0
  const list = () => host.querySelector('[role=listbox]')
  flushSync(() => root.render(
    <AutoComplete container={host} options={['东京', '京都']} aria-label="取景地"
      filter={(query, item) => { filters++; return item.value.includes(query) }}
      renderOption={item => { labels++; return <strong>{item.value}</strong> }}
      onSelectOption={item => selected.push(item.value)} />
  ))
  const input = host.querySelector('input')
  const press = key => flushSync(() => input.dispatchEvent(new KeyboardEvent('keydown', {
    key, bubbles: true, cancelable: true,
  })))
  check(!filters && !labels, '建议列表关闭时不筛选或渲染候选项')
  input.focus()
  await until(() => list()?.childElementCount === 2, '显示两条建议')
  const panel = list()
  await Promise.allSettled(panel.getAnimations().map(animation => animation.finished))
  const first = panel.firstElementChild
  press('ArrowDown')
  press('ArrowDown')
  press('Enter')
  check(input.value === '京都' && input.ariaExpanded === 'false' && !input.hasAttribute('aria-activedescendant'),
    '确认时立即更新输入框并解除列表关联')
  check(filters === 2 && labels === 2, '移动高亮和收起列表不重复筛选或渲染候选项')
  if (document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    check(!panel.isConnected, '减少动效时立即移除建议')
  } else {
    check(panel.isConnected && panel.inert && panel.dataset.state === 'closed' &&
      panel.firstElementChild === first && panel.textContent === '东京京都', '退场保留原始建议内容并禁用交互')
    flushSync(() => first.click())
    check(input.value === '京都' && selected.join() === '京都', '退场时不能重复选择')
  }
  flushSync(() => input.click())
  await until(() => list()?.dataset.state === 'open' && !list().inert, '收起中重新打开建议')
  check(list().childElementCount === 1 && list().textContent === '京都', '重新打开时使用最新查询')
  press('Escape')
  await until(() => !list(), '退场后卸载建议')
}

function verifySearchList(root, find, check) {
  const items = [
    { label: '设计稿', description: '项目' },
    { label: '归档', description: '项目', disabled: true },
    { label: '需求文档', description: '项目' },
    { label: '排期表', description: '项目' },
  ]
  const changes = [], chosen = []
  const choose = item => chosen.push(item)
  const press = (key, isComposing = false) => flushSync(() =>
    find('[role=combobox]').dispatchEvent(new KeyboardEvent('keydown', {
      key, isComposing, bubbles: true, cancelable: true,
    })))
  function Controlled({ readOnly }) {
    const [value, setValue] = useState('项目')
    return <SearchList aria-label="找文件" items={items} limit={3} value={value} readOnly={readOnly}
      onSelectItem={choose} onChange={event => {
        changes.push(event.currentTarget.value)
        setValue(event.currentTarget.value)
      }} />
  }

  flushSync(() => root.render(<Controlled />))
  const input = find('[role=combobox]')
  const list = find('[role=listbox]')
  const active = index => list.children[index]?.ariaSelected === 'true' &&
    input.getAttribute('aria-activedescendant') === list.children[index].id
  input.focus()
  check(input.getAttribute('aria-controls') === list.id && list.childElementCount === 3, '搜索说明并限制结果数')
  press('ArrowDown', true)
  press('Enter', true)
  check(!input.hasAttribute('aria-activedescendant') && !chosen.length, '输入法选词不移动或选择结果')
  press('ArrowUp')
  check(active(2), '上键从末项开始')
  press('ArrowDown')
  check(active(0), '末项向下回绕到首项')
  flushSync(() => list.children[1].click())
  check(!chosen.length && active(0), '点击禁用项不改变选择')
  press('ArrowDown')
  check(active(2), '下键跳过禁用项')
  press('ArrowUp')
  check(active(0), '上键跳过禁用项')
  press('Enter')
  check(chosen.length === 1 && chosen[0] === items[0] && changes.length === 1 && changes[0] === input.value &&
    input.value === '设计稿' && list.childElementCount === 1, '选中原始数据，受控回填一次并重新筛选')
  press('Escape')
  check(changes.length === 2 && !input.value && document.activeElement === input &&
    !input.hasAttribute('aria-activedescendant') && list.childElementCount === 3, '清空后取消高亮并恢复列表')
  flushSync(() => root.render(<Controlled readOnly />))
  flushSync(() => list.children[0].click())
  press('ArrowDown')
  press('Enter')
  check(!input.hasAttribute('aria-activedescendant') && chosen.length === 1 && changes.length === 2, '只读列表禁止点选和键盘选择')

  flushSync(() => root.render(<SearchList key="required" required items={items} aria-label="必填" />))
  press('Enter')
  check(find('[role=combobox]').value === items[0].label, '必填搜索允许从空值选择首项')

  const queries = []
  const source = term => { queries.push(term); return items }
  const render = loading => flushSync(() => root.render(
    <SearchList aria-label="查找" items={source} defaultValue=" ZOX " loading={loading}
      highlightFirst fillOnSelect={false} onSelectItem={choose} />
  ))
  render(true)
  check(!queries.length && !find('[role=option]') && find('[role=status]')?.textContent === '正在加载', '加载中暂停查询并隐藏结果')
  render(false)
  check(find('[role=listbox]').childElementCount === items.length && queries[0] === 'zox', '自定义查询接收规范化关键词，保留返回结果')
  press('ArrowDown')
  press('Enter')
  check(queries.length === 1 && chosen.length === 2 && chosen[1] === items[2] &&
    find('[role=combobox]').value === ' ZOX ', '移动高亮和确认不重复查询，关闭回填保留原文')
}

function verifyControlScale(root, host, check) {
  const touch = matchMedia('(pointer: coarse)').matches
  const radius = getComputedStyle(document.documentElement).getPropertyValue('--radius').trim()
  for (const [size, height, fontSize] of [['sm', 32, 13], ['default', 40, 14], ['lg', 48, 16]]) {
    flushSync(() => root.render(<div key={size}>
      <Input aria-label="名称" size={size} />
      <SearchInput aria-label="关键词" size={size} />
      <PasswordInput aria-label="密码" size={size} />
      <AutoComplete aria-label="地址" options={[]} size={size} />
      <NumberInput aria-label="数量" size={size} />
      <Select><SelectTrigger size={size} aria-label="类型"><SelectValue placeholder="类型" /></SelectTrigger></Select>
      <DatePicker size={size} aria-label="日期" />
      <Button size={size}>确定</Button>
      {size !== 'lg' && <Tabs defaultValue="a"><TabsList size={size}>
        <TabsTrigger value="a">摘要</TabsTrigger><TabsTrigger value="b">详情</TabsTrigger>
      </TabsList></Tabs>}
    </div>))
    const fields = host.querySelectorAll('.zx-field')
    const surface = getComputedStyle(fields[0])
    check(fields.length === 7, '七种表单元素共用字段样式')
    for (const field of fields) {
      const style = getComputedStyle(field)
      const label = field.ariaLabel + ' ' + size
      const px = touch && field.tagName === 'INPUT' ? 16 : fontSize
      check(field.offsetHeight === height && parseFloat(style.fontSize) === px, label + ' 高度与字号')
      check(style.borderRadius === radius && style.backgroundColor === surface.backgroundColor &&
        style.borderWidth === '0px' && restingShadow(field, style), label + ' 圆角、底色和边界')
    }
    for (const button of host.querySelectorAll('.zx-button:not(.zx-field-actions > *)')) {
      const style = getComputedStyle(button)
      check(button.offsetHeight === height && parseFloat(style.fontSize) === fontSize &&
        style.fontFamily === surface.fontFamily, '按钮与同级字段对齐 ' + size)
    }
    const tabs = host.querySelector('.zx-tabs-list')
    if (!touch && tabs) check(tabs.offsetHeight === height, '选项卡与控件对齐 ' + size)
  }
}

function verifySurfaces(root, find, check) {
  const card = createRef()
  const filters = () => document.querySelectorAll('filter[id^="zx-lens-"]')
  const getUrl = node => node.style.getPropertyValue('--zx-lens')
  let active = 0
  function track() {
    active++
    return () => { active-- }
  }
  const render = (left, right) => flushSync(() => root.render(
    <StrictMode>
      <Card ref={card} variant="liquid" refraction={left} />
      <Toolbar aria-label="工具" ref={track} variant="liquid" foreground="dark" refraction={right} />
    </StrictMode>
  ))
  render(50, 24)
  const url = getUrl(card.current)
  check(active === 1, '重复挂载后只保留一个 ref')
  if (getComputedStyle(card.current).backdropFilter === 'none') {
    check(!url && !getUrl(find('.zx-toolbar')) && !filters().length, '实色模式跳过显式折射和滤镜')
  } else {
    check(filters().length === 1 && url.includes('#' + filters()[0].id) &&
      url === getUrl(find('.zx-toolbar')), '同一强度共用滤镜，重复挂载不泄漏')
    check(filters()[0]?.querySelector('feDisplacementMap').getAttribute('scale') === '48', '限制折射范围')
    render(24, 7)
    check(getUrl(card.current) === url && filters().length === 2, '只更新折射改变的表面')
    render(0, 7)
    check(!getUrl(card.current) && filters().length === 1, '关闭折射释放对应滤镜')
    render(0, 0)
    check(active === 1 && !filters().length, '固定前景色并关闭折射后保留 ref，移除滤镜')
  }
  flushSync(() => root.render(null))
  check(active === 0 && !card.current && !filters().length, '卸载清理 ref 和滤镜')
}

async function verifyReflection(node, check) {
  const next = () => new Promise(resolve => requestAnimationFrame(resolve))
  await next()
  const style = getComputedStyle(node)
  const shadow = style.boxShadow
  const baseline = node.style.cssText
  const noLayer = () => ['::before', '::after'].every(part => getComputedStyle(node, part).content === 'none')
  check(noLayer() && style.backgroundImage === 'none', '静态高光无需额外图层')
  const measure = node.getBoundingClientRect
  let reads = 0
  node.getBoundingClientRect = function () { reads++; return measure.call(this) }
  try {
    for (const type of ['pointerenter', 'pointerdown', 'pointermove', 'pointerup', 'pointerleave']) {
      node.dispatchEvent(new PointerEvent(type, { clientX: 20, clientY: 8, buttons: type === 'pointerdown' || type === 'pointermove' ? 1 : 0 }))
      await next()
      check(noLayer() && style.boxShadow === shadow && node.style.cssText === baseline, node.className + ' 指针操作保持玻璃静止 ' + type)
    }
    check(!reads, '指针移动和按压不读取玻璃位置')
  } finally {
    delete node.getBoundingClientRect
  }
}

async function verifySharedBackdrop(root, find, check, until) {
  const draw = background => flushSync(() => root.render(
    <div style={{ background }}>
      <Card variant="liquid" tint={0}>
        <Toolbar variant="liquid" tint={0} aria-label="编辑">
          <ToolbarButton size="sm">调整</ToolbarButton>
        </Toolbar>
      </Card>
    </div>
  ))
  draw('#161618')
  const card = find('.zx-card')
  const toolbar = find('.zx-toolbar')
  const both = ink => card.dataset.zxInk === ink && toolbar.dataset.zxInk === ink
  await until(() => both('light'), '嵌套的卡片和工具栏共用背景')
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  const read = toolbar.getBoundingClientRect
  let reads = 0
  toolbar.getBoundingClientRect = function () { reads++; return read.call(this) }
  try {
    await verifyReflection(card, check)
    check(!reads, '按压外层卡片不触发内层工具栏重复取色')
  } finally {
    delete toolbar.getBoundingClientRect
  }
  draw('white')
  await until(() => both('dark'), '背景变化后嵌套组件仍能更新文字颜色')
}

async function verifyGlassControls(root, find, check, until) {
  const render = (background, variant) => flushSync(() => root.render(
    <div style={{ background }}>
      <Card variant={variant} tint={variant === 'liquid' ? 0 : undefined}>
        <Input aria-label="名称" />
        <SearchList aria-label="相册" items={[{ label: '山间清晨', description: '上周' }]} highlightFirst />
        <Tabs defaultValue="a"><TabsList aria-label="权限">
          <TabsTrigger value="a">查看</TabsTrigger>
          <TabsTrigger value="b">编辑</TabsTrigger>
        </TabsList></Tabs>
        <Switch aria-label="下载" />
        <Button variant="secondary">取消</Button>
        <Button>完成</Button>
      </Card>
    </div>
  ))
  const css = selector => getComputedStyle(find(selector))
  for (const [background, ink, scheme] of [['#151515', 'light', 'dark'], ['white', 'dark', 'light']]) {
    render(background, 'liquid')
    if (css('.zx-card').backdropFilter === 'none') break
    await until(() => find('.zx-card').dataset.zxInk === ink, '控件适应背景 ' + background)
    await Promise.allSettled(find('.zx-card').getAnimations({ subtree: true }).map(a => a.finished))
    const field = css('.zx-field')
    check(css('.zx-tabs-list').colorScheme === scheme && css('.zx-tabs-trigger').color === field.color,
      '选项卡跟随照片明暗 ' + scheme)
    check(css('.zx-button-secondary').color === field.color && css('[role=option]').color === field.color,
      '次要按钮和搜索选项跟随照片明暗 ' + scheme)
    check(css('.zx-switch').backgroundColor !== css('.zx-switch-thumb').backgroundColor,
      '关闭开关仍能分辨滑块 ' + scheme)
    check(css('.zx-button-primary').backgroundColor !== css('.zx-button-primary').color, '主按钮保留独立的前景和底色')
    check([...find('.zx-card').querySelectorAll('*')].every(el => getComputedStyle(el).backdropFilter === 'none'),
      '玻璃上的控件不重复模糊 ' + scheme)
  }
  render('#151515', 'glass')
  if (css('.zx-card').backdropFilter !== 'none') {
    // The button cross-fades from the liquid surface's tint, while the field changes immediately.
    const secondary = find('.zx-button-secondary')
    await Promise.allSettled(secondary.getAnimations().map(effect => effect.finished))
    check(css('.zx-field').backgroundColor === getComputedStyle(secondary).backgroundColor, '毛玻璃上的输入区和次要操作共用填充')
  }
}

async function verifyContrast(root, find, check, until) {
  const render = (background, foreground, tint = 0, shine) => flushSync(() => root.render(
    <div style={{ background }}>
      <Card variant="liquid" refraction={0} tint={tint} foreground={foreground} shine={shine} shadow="none">
        <CardDescription>预览</CardDescription><Text>照片</Text>
      </Card>
      <Toolbar aria-label="编辑" variant="liquid" tint={tint} foreground={foreground} shine={shine}>
        <ToolbarButton size="sm">调整</ToolbarButton>
        <ToolbarButton size="sm" aria-pressed="true">选中</ToolbarButton>
      </Toolbar>
    </div>
  ))
  render('#161618')
  const card = find('.zx-card')
  const color = selector => getComputedStyle(find(selector)).color
  const selected = getComputedStyle(find('[aria-pressed=true]'))
  if (getComputedStyle(card).backdropFilter !== 'none') {
    const matches = ink => card.dataset.zxInk === ink && find('.zx-toolbar').dataset.zxInk === ink
    await until(() => matches('light'), '暗背景使用浅色文字')
    await Promise.allSettled(find('.zx-toolbar').getAnimations({ subtree: true }).map(a => a.finished))
    check(['.zx-text', 'button'].every(s => color(s) === 'rgb(255, 255, 255)'), '文字和图标按钮同步')
    check(color('.zx-card-description') !== color('.zx-text'), '卡片说明和正文保持层级')
    check(selected.color === 'rgb(255, 255, 255)' && selected.backgroundColor !== 'rgba(0, 0, 0, 0)' &&
      selected.backgroundImage === 'none', '照片工具栏的选中标记跟随浅色文字')
    check(getComputedStyle(card).boxShadow.includes('inset'), '关闭投影仍有高光')
    await verifyReflection(card, check)
    const hasLens = () => !!find('.zx-toolbar').style.getPropertyValue('--zx-lens')
    check(!hasLens(), '纯色背景不合成折射滤镜')
    render('linear-gradient(white, #e0e0e0)')
    await until(() => matches('dark'), '亮色渐变使用深色文字')
    await until(() => selected.color === 'rgb(0, 0, 0)', '亮背景上的选中按钮跟随深色文字')
    check(hasLens() && !card.style.getPropertyValue('--zx-lens'), '渐变背景自动启用折射，显式关闭优先')
    render('#161618')
    await until(() => matches('light') && !hasLens(), '回到纯色释放折射')
    await until(() => selected.color === 'rgb(255, 255, 255)', '选中标记随背景恢复浅色')
    render('#161618', 'dark')
    check(matches('dark'), '显式指定文字颜色')
    const toolbar = find('.zx-toolbar')
    await verifyReflection(toolbar, check)
    render('#161618', 'dark', 0, 0)
    const off = [card, toolbar].map(node => getComputedStyle(node).boxShadow)
    render('#161618', 'dark', 0, 100)
    check([card, toolbar].every((node, index) => getComputedStyle(node).boxShadow !== off[index]),
      'shine 可独立调节静态亮边')
    render('#161618', 'auto')
    await until(() => matches('light'), '切回自动配色')
    render('#161618', 'auto', 100)
    await until(() => matches('dark'), '对比度包含玻璃底色')
    await verifySharedBackdrop(root, find, check, until)
  } else {
    const baseline = color('.zx-text')
    render('#161618', 'light')
    check(color('.zx-text') === baseline, '使用实色背景时沿用系统或主题文字颜色')
  }
  flushSync(() => root.render(null))
  check(!card.isConnected, '移除液态玻璃')
}

function verifySwitches(root, host, check) {
  const cases = [['sm', 33, 20], ['default', 40, 24], ['lg', 48, 28]]
  for (const dir of ['ltr', 'rtl']) {
    flushSync(() => root.render(
      <div dir={dir} key={dir}>
        {cases.map(([size]) => <Switch key={size} aria-label={size} defaultChecked size={size} />)}
      </div>
    ))
    host.querySelectorAll('.zx-switch').forEach((track, i) => {
      const [size, w, h] = cases[i]
      const box = track.getBoundingClientRect()
      const thumb = track.querySelector('.zx-switch-thumb').getBoundingClientRect()
      const gap = dir === 'ltr' ? box.right - thumb.right : thumb.left - box.left
      check(box.width === w && box.height === h && thumb.width === h - 6 && thumb.height === h - 6 &&
        Math.abs(gap - 3) < .1, '开关尺寸和方向 ' + dir + ' ' + size)
    })
  }
}
