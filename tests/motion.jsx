import { restingSelection } from './visual-consistency.mjs'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import {
  BottomNav, Button, Dialog, DialogContent, DialogTitle, DialogTrigger,
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
  Popover, PopoverContent, PopoverTrigger, Select, SelectContent, SelectItem, SelectTrigger,
  Sheet, SheetContent, SheetTitle, SheetTrigger,
  Anchor, AutoComplete, Breadcrumb, FilterGroup, Menu, Motion, Pagination, ScrollArea, Scrollbar, Slider, Switch, Tabs, TabsContent, TabsList,
  TabsTrigger, Toolbar, ToolbarButton, TopNav, Tree,
} from 'zoxui'
import 'zoxui/styles.css'
import 'zoxui/liquid.css'

// Exercise the same public API as a consumer, independent of the documentation demos.
export async function verifyMotion(check, until) {
  const host = document.createElement('div')
  document.body.prepend(host)
  const root = createRoot(host)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const key = (target, key) => target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))
  const timing = (style, label) => check((parseFloat(style.transitionDuration) === 0) === reduced, label + ' 跟随系统动效偏好')
  try {
    flushSync(() => root.render(<>
      <Button>测试</Button>
      <Switch aria-label="开关" />
      <Tabs defaultValue="recent" activationMode="manual">
        <TabsList size="sm" variant="line" aria-label="时间范围">
          <TabsTrigger value="recent">最近</TabsTrigger>
          <TabsTrigger value="all">所有历史记录</TabsTrigger>
        </TabsList>
        <TabsContent value="recent">最近</TabsContent>
        <TabsContent value="all">所有历史记录</TabsContent>
      </Tabs>
    </>))
    await document.fonts.ready
    const list = host.querySelector('[role=tablist]')
    const [recent, all] = host.querySelectorAll('[role=tab]')
    const toggle = host.querySelector('[role=switch]')
    const thumb = toggle.querySelector('[data-slot=switch-thumb]')
    const indicator = () => getComputedStyle(list, '::before')
    await until(() => list.hasAttribute('data-indicator'), '初始化选中指示器')
    timing(getComputedStyle(host.querySelector('.zx-button')), '按钮')
    timing(getComputedStyle(thumb), '开关')
    check(parseFloat(indicator().transitionDuration) === 0, '初次定位没有过渡')
    const panels = host.querySelectorAll('[role=tabpanel]')
    check(!panels[0].getAnimations().length, '初次展示不播放内容动效')
    recent.focus()
    key(recent, 'ArrowRight')
    await until(() => document.activeElement === all, '方向键移动焦点')
    check(recent.ariaSelected === 'true', '手动模式保留选择')
    key(all, 'Enter')
    toggle.click()
    await until(() => all.ariaSelected === 'true' && toggle.ariaChecked === 'true', '手动激活与开关')
    await until(() => list.dataset.indicator === 'move', '选中项变化才开始过渡')
    timing(indicator(), '选中指示器')
    check(!panels[0].getAnimations().length && (panels[1].getAnimations().length > 0) !== reduced, '仅开启新面板的动效')
    const indicatorX = () => new DOMMatrix(indicator().transform).m41
    await until(() => Math.abs(indicatorX() - all.offsetLeft) < .1 &&
      Math.abs(parseFloat(indicator().width) - all.offsetWidth) < .1, '变宽指示器与选中项对齐')
    await until(() => new DOMMatrix(getComputedStyle(thumb).transform).m41 > 15, '开关滑到右侧')
    list.closest('[data-slot=tabs]').dir = 'rtl'
    await until(() => Math.abs(indicatorX() - all.offsetLeft) < .1, '动态改变阅读方向后指示器对齐')
    check(list.dataset.indicator === '', '改变阅读方向无需播放选中动画')
    flushSync(() => root.render(
      <div data-liquid="" data-accent="ink" className="dark">
        <Switch defaultChecked aria-label="通知" />
        <Slider dir="rtl" defaultValue={[15, 75]} thumbLabels={['起点', '终点']} />
        <Slider orientation="vertical" aria-label="高度" defaultValue={[50]} />
      </div>
    ))
    const track = getComputedStyle(host.querySelector('[role=switch]'))
    const knob = getComputedStyle(host.querySelector('.zx-switch-thumb'))
    check(track.backgroundColor !== knob.backgroundColor && knob.backgroundColor.startsWith('rgb(') &&
      knob.getPropertyValue('--zx-thumb').trim() === track.getPropertyValue('--primary-foreground').trim(),
      '墨色主题开启开关使用与主题色对比的实色滑钮')
    const vertical = host.querySelector('[role=slider][data-orientation=vertical]')
    const reducedGlass = matchMedia('(prefers-reduced-transparency: reduce), (forced-colors: active), (prefers-contrast: more)').matches
    if (!reducedGlass && CSS.supports('backdrop-filter', 'blur(1px)')) {
      check(vertical.offsetWidth === 17 && vertical.offsetHeight === 24, '竖向玻璃滑块轮廓')
    }
    for (const item of host.querySelectorAll('[role=slider]')) {
      check(getComputedStyle(item).backgroundColor.startsWith('rgb('), '竖向与双滑块静止时保持实色')
    }

    await verifyNavigation(root, host, check, until, key)
    await verifyScrollbar(root, host, check, until)
    await verifyModalReturn(root, host, check, until, key)
    await verifyNestedLayers(root, host, check, until, key)
    await verifyLocalNavigation(root, host, check, until, key)
    await verifyDisclosures(root, host, check, until, key, reduced)
    await verifySelectionDrag(root, host, check, until, key)
    await verifyBottomNav(root, host, check, until, key)
    await verifyMarkers(root, host, check, until, reduced)
  } finally {
    root.unmount()
    host.remove()
  }
}

async function verifyDisclosures(root, host, check, until, key, reduced) {
  const html = document.documentElement
  const previous = html.dataset.motion
  const items = [
    { value: 'films', label: '影片', children: [{ value: 'totoro', label: '龙猫' }] },
    { value: 'saved', label: '收藏' },
  ]
  const path = [{ label: '首页', href: '#home' }, { label: '影片', href: '#films' }, { label: '龙猫' }]
  const panels = [
    ['Tree', '[role=tree] [role=group]', 'height'],
    ['竖排 Menu', '#vertical [role=group]', 'height'],
    ['横排 Menu', '#horizontal [role=group]', 'height'],
    ['Breadcrumb', 'a[href="#films"]', 'width'],
    ['Motion', '[data-detail]', 'height'],
  ]
  const render = open => flushSync(() => {
    const expandedKeys = open ? ['films'] : []
    root.render(<>
      <Tree items={items} expandedKeys={expandedKeys} defaultValue="saved" />
      <Menu id="vertical" orientation="vertical" items={items} expandedKeys={expandedKeys} />
      <Menu id="horizontal" items={items} expandedKeys={expandedKeys} />
      <Breadcrumb compact items={path} />
      <Motion open={open}><span data-detail="">吉卜力工作室</span></Motion>
    </>)
  })
  const visible = () => panels.every(([, selector]) => {
    const nodes = host.querySelectorAll(selector)
    return nodes.length === 1 && !nodes[0].closest('[inert]')
  })
  const empty = () => panels.every(([, selector]) => !host.querySelector(selector))
  const animations = () => host.getAnimations({ subtree: true }).filter(a =>
    a.effect.getKeyframes().some(frame => 'height' in frame || 'width' in frame))
  try {
    for (const mode of [reduced ? 'expressive' : 'standard', 'off']) {
      html.dataset.motion = mode
      const instant = reduced || mode === 'off'
      render(true)
      check(!animations().length, '初次展示已展开的目录、菜单和内容无需动画')
      const breadcrumb = host.querySelector('[data-slot=breadcrumb]')
      const current = breadcrumb.querySelector('[aria-current=page]')
      const more = breadcrumb.querySelector('button')
      const toggle = open => {
        render(open)
        flushSync(() => more.click())
      }
      render(false)
      await until(empty, '收起初次展示的内容')
      for (const open of [true, false]) {
        toggle(open)
        const phase = open ? '展开' : '收起'
        const running = animations()
        if (instant) {
          check(!running.length && (open ? visible() : empty()), mode + ' ' + phase + '直接到达终态')
        } else {
          for (const [name, selector, dimension] of panels) {
            const target = host.querySelector(selector)
            const local = running.some(({ effect }) => target && effect.target.contains(target) &&
              !effect.target.contains(more) && !effect.target.querySelector('[aria-expanded]') &&
              effect.getKeyframes().some(frame => dimension in frame && 'opacity' in frame))
            check(local, name + ' ' + phase + '只改变子项尺寸和透明度')
            if (!open) check(target?.closest('[inert]'), name + ' 收起时移出交互范围')
          }
          if (open) await until(() => !animations().length, '展开动画结束')
        }
      }
      const ids = Array.from(host.querySelectorAll('[id]'), element => element.id)
      const tree = host.querySelector('[role=tree]')
      const active = document.getElementById(tree.getAttribute('aria-activedescendant'))
      check(new Set(ids).size === ids.length && active?.textContent === '收藏', '收起期间退出行与后续树节点的 id 不冲突')
      const trigger = host.querySelector('#vertical [aria-expanded]')
      trigger.focus()
      key(trigger, 'ArrowDown')
      check(document.activeElement.textContent === '收藏', '方向键跳过正在收起的子菜单')
      // Reverse halfway through the exit, without waiting for a specific frame rate.
      for (const animation of animations()) animation.currentTime = animation.effect.getComputedTiming().endTime / 2
      toggle(true)
      await until(() => visible() && !animations().length, '快速反向后恢复所有内容')
      check(current === breadcrumb.querySelector('[aria-current=page]') && more === breadcrumb.querySelector('button'),
        '路径切换时保留当前页和折叠按钮')
      toggle(false)
      await until(empty, '收起结束卸载子项')
      flushSync(() => root.render(null))
    }
  } finally {
    if (previous === undefined) delete html.dataset.motion
    else html.dataset.motion = previous
  }
}

async function verifyScrollbar(root, host, check, until) {
  const native = document.documentElement.style.scrollbarWidth
  flushSync(() => root.render(<Scrollbar />))
  check(document.documentElement.style.scrollbarWidth === 'none', '整页隐藏系统滚动条')
  const render = (scrollbar, width = 400) => flushSync(() => root.render(<div dir="rtl" style={{ width: 160 }}>
    <ScrollArea height={80} orientation="both" header="座位" scrollbar={scrollbar}>
      <div style={{ display: 'flex', height: 640 }}>
        {width > 0 && <div style={{ flex: '0 0 ' + width + 'px' }} />}
      </div>
    </ScrollArea>
  </div>))
  render(<Scrollbar visibility="always" size={12} minThumbSize={80} />)
  check(document.documentElement.style.scrollbarWidth === native, '移除整页滚动条恢复系统样式')
  const area = host.querySelector('[data-slot=scroll-area]')
  const [y, x] = host.querySelectorAll('[data-slot=scrollbar-thumb]')
  const box = node => node.getBoundingClientRect()
  await until(() => y.offsetHeight && x.offsetWidth, '双轴都可用')
  check(area.tabIndex === 0 && area.style.scrollbarWidth === 'none' && y.offsetWidth === 12, '局部保留键盘入口和自定义宽度')
  check(box(y).top > box(area).top && box(y).bottom < box(area).bottom && y.offsetHeight < y.parentElement.offsetHeight,
    '标题不占用行程，短轨道仍可拖动')
  check(Math.abs(box(x).right - box(x.parentElement).right) < 1, '从右到左的滑块从轨道右端开始')
  area.scrollTo(-300, 640)
  await until(() => Math.abs(box(x).left - box(x.parentElement).left) < 1 &&
    Math.abs(box(y).bottom - box(y.parentElement).bottom) < 1, '双轴可到达末端')
  const outer = window.scrollY
  const wheel = new WheelEvent('wheel', { bubbles: true, cancelable: true, deltaY: -40 })
  y.dispatchEvent(wheel)
  check(area.scrollTop === 520 && wheel.defaultPrevented && outer === window.scrollY, '轨道滚轮只移动当前区域')
  const custom = <Scrollbar visibility="always" size={12} minThumbSize={80} />
  render(custom, 80)
  await until(() => x.parentElement.hidden, '定宽容器内部元素缩小时收起横向轨道')
  render(custom, 400)
  await until(() => x.offsetWidth, '原地改变宽度时恢复横向轨道')
  render(custom, 0)
  await until(() => x.parentElement.hidden, '定宽容器内移除溢出内容时收起横向轨道')
  for (const value of ['none', 'auto', 'thin']) {
    render(value)
    check(area.style.scrollbarWidth === value && !y.isConnected, '切换到系统设置 ' + value)
    render(<Scrollbar />)
  }
  render('auto')
  const media = window.matchMedia
  const contrast = { matches: false }
  try {
    window.matchMedia = query => query.includes('forced-colors') ? contrast
      : query === '(pointer: coarse)' ? { matches: true } : media.call(window, query)
    render(<Scrollbar />)
    const layer = host.querySelector('[data-slot=scrollbar]')
    await until(() => layer.firstElementChild.offsetHeight, '触屏轨道已测量')
    check(layer.inert, '隐藏的轨道不拦截边缘触摸')
    area.scrollTop = 160
    await until(() => !layer.inert, '滚动时可拖动轨道')
    await until(() => layer.inert, '滚动停止后轨道让出触控区域')
    contrast.matches = true
    contrast.onchange()
    check(layer.hidden && area.style.scrollbarWidth !== 'none', '切换强制颜色后恢复系统滚动条')
    contrast.matches = false
    contrast.onchange()
    check(!layer.hidden && area.style.scrollbarWidth === 'none', '关闭强制颜色后恢复自定义滚动条')
    render('auto')
    check(!contrast.onchange, '卸载时取消媒体监听')
  } finally {
    window.matchMedia = media
  }
}

async function verifyModalReturn(root, host, check, until, key) {
  const previous = window.scrollY
  try {
    for (const [label, Modal, Trigger, Content, Title] of [
      ['对话框', Dialog, DialogTrigger, DialogContent, DialogTitle],
      ['抽屉', Sheet, SheetTrigger, SheetContent, SheetTitle],
    ]) {
      let redirect = false
      const onCloseAutoFocus = event => {
        if (!redirect) return
        check(!event.defaultPrevented, label + ' 先执行自定义焦点回调')
        event.preventDefault()
        destination.focus({ preventScroll: true })
      }
      flushSync(() => root.render(<div style={{ paddingBlock: 'calc(100vh + 160px)' }}>
        <ScrollArea height={100}>
          <div style={{ height: 240 }} />
          <Modal>
            <Trigger asChild><Button>打开{label}</Button></Trigger>
            <Content aria-describedby={undefined} onCloseAutoFocus={onCloseAutoFocus}>
              <Title>{label}</Title>
            </Content>
          </Modal>
        </ScrollArea>
        <Button>下一步</Button>
      </div>))
      const area = host.querySelector('[data-slot=scroll-area]')
      const [trigger, destination] = host.querySelectorAll('button')
      for (const target of [trigger, destination]) {
        redirect = target === destination
        // Keep focus on the trigger while scrolling it out of both viewports.
        trigger.focus()
        area.scrollTop = 64
        window.scrollTo(0, 96)
        const page = window.scrollY
        const local = area.scrollTop
        const stable = () => window.scrollY === page && area.scrollTop === local
        check(page > 0 && local > 0 && trigger.getBoundingClientRect().top > innerHeight, label + ' 触发器移出视口')
        trigger.click()
        const locked = () => document.body.hasAttribute('data-scroll-locked')
        await until(() => locked() && document.querySelector('[role=dialog]')?.contains(document.activeElement), label + ' 打开并锁定背景')
        check(stable(), label + ' 打开时保留页面和局部滚动位置')
        if (redirect) document.querySelector('[role=dialog] button').click()
        else key(document, 'Escape')
        await until(() => !locked() && !document.querySelector('[role=dialog]') && document.activeElement === target,
          label + (redirect ? ' 关闭后保留业务指定的焦点' : ' 关闭后焦点回到触发器'))
        check(stable(), label + ' 关闭后页面和局部滚动位置不变')
      }
    }
  } finally {
    window.scrollTo(0, previous)
  }
}

async function verifyNestedLayers(root, host, check, until, key) {
  flushSync(() => root.render(<Dialog>
    <DialogTrigger>设置</DialogTrigger>
    <DialogContent aria-describedby={undefined}>
      <DialogTitle>提醒</DialogTitle>
      <Select defaultValue="day">
        <SelectTrigger>频率</SelectTrigger>
        <SelectContent><SelectItem value="day">每天</SelectItem></SelectContent>
      </Select>
    </DialogContent>
  </Dialog>))
  const opener = host.querySelector('button')
  const trigger = () => document.querySelector('.zx-dialog [role=combobox]')
  const locks = () => Number(document.body.dataset.scrollLocked ?? 0)
  opener.click()
  await until(() => trigger() && locks() === 1 && trigger() === document.activeElement, '对话框获得焦点并锁定页面')
  key(trigger(), 'ArrowDown')
  await until(() => locks() === 2 && document.activeElement.matches('[role=option]'), '嵌套选择器接管焦点')
  key(document.activeElement, 'Escape')
  await until(() => locks() === 1 && document.activeElement === trigger(), '只关闭选择器，保留外层锁')
  check(!!document.querySelector('.zx-dialog'), '一次 Esc 只关闭最内层')
  key(trigger(), 'Escape')
  await until(() => !locks() && document.activeElement === opener, '第二次 Esc 解锁页面')
  flushSync(() => root.render(<>
    <Popover><PopoverTrigger>筛选</PopoverTrigger><PopoverContent><Button>选择</Button></PopoverContent></Popover>
    <Button>其他操作</Button>
  </>))
  const [filter, next] = host.querySelectorAll('button')
  filter.click()
  await until(() => document.querySelector('.zx-popover')?.contains(document.activeElement), '非模态浮层允许移出焦点')
  next.focus()
  await until(() => !document.querySelector('.zx-popover'), '聚焦其他控件关闭浮层')
  await new Promise(requestAnimationFrame)
  check(document.activeElement === next, '非模态浮层关闭后不抢回焦点')
}

async function verifyMarkers(root, host, check, until, reduced) {
  const options = [{ value: 'all', label: '全部' }, { value: 'saved', label: '收藏' }]
  const render = pressed => flushSync(() => root.render(<div style={{ width: 480 }}>
    <FilterGroup options={options} defaultValue="all" />
    <Pagination total={35} />
    <Toolbar aria-label="图片"><ToolbarButton aria-pressed={pressed} aria-label="收藏" /></Toolbar>
  </div>))
  render(false)
  const [first, second] = host.querySelectorAll('[role=radio]')
  const page = host.querySelector('button[data-page="2"]')
  const tool = host.querySelector('[aria-pressed]')
  const marked = node => getComputedStyle(node).backgroundColor !== 'rgba(0, 0, 0, 0)' && getComputedStyle(node).backgroundImage === 'none'
  check(marked(first) && !marked(tool), '筛选组和工具栏只标出当前项')
  flushSync(() => { second.click(); page.click() })
  render(true)
  for (const node of [first, second, page, tool]) {
    const style = getComputedStyle(node)
    check(reduced ? !node.getAnimations().length : style.transitionProperty.includes('background-color'),
      '切换标记遵守动效偏好 ' + node.dataset.slot)
  }
  await until(() => !marked(first) && [second, page, tool].every(marked), '筛选、分页和工具栏显示新标记')
  check(!marked(first), '原选中标记收起')
}

async function verifyNavigation(root, host, check, until, key) {
  const links = [
    { label: '指南', group: '入门', href: '/docs' },
    { label: '示例', group: '入门', href: '/examples' },
    { label: '组件', group: '参考', href: '/components', active: true },
  ]
  const actions = (
    <DropdownMenu>
      <DropdownMenuTrigger asChild><Button size="sm" variant="ghost">更多</Button></DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={18}>
        <DropdownMenuItem>设计规范</DropdownMenuItem>
        <DropdownMenuItem>更新日志</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
  const render = ({ width = 560, dir = 'ltr', brand = '手册', items = links } = {}) => flushSync(() =>
    root.render(<div style={{ width }}>
      <TopNav brand={brand} dir={dir} items={items} collapseAt="sm" actions={actions} />
    </div>))
  render()
  const row = host.querySelector('.zx-nav-row')
  const menu = host.querySelector('.zx-top-nav-menu')
  const marker = getComputedStyle(row, '::before')
  await until(() => row.hasAttribute('data-indicator'), '导航指示器定位')
  check(row.offsetWidth && !menu.offsetWidth, '宽容器显示横排导航')
  const x = new DOMMatrix(marker.transform).m41
  render({ dir: 'rtl' })
  await until(() => {
    const active = row.querySelector('[aria-current]')
    return active.offsetLeft !== x && Math.abs(new DOMMatrix(marker.transform).m41 - active.offsetLeft) < .1
  }, '顶部导航动态改变方向后只重新定位')

  render()
  const container = host.querySelector('.zx-top-nav-inner')
  const more = container.querySelector('[aria-haspopup=menu]')
  const panel = () => document.querySelector('[data-slot=dropdown-menu-content]')
  more.focus()
  key(more, 'Enter')
  await until(() => panel()?.querySelector('[data-highlighted]'), '键盘展开更多菜单')
  const panelStyle = getComputedStyle(panel())
  check(panel().dataset.side === 'bottom' && panelStyle.getPropertyValue('--zx-panel-start').includes('translateY(-') &&
    parseFloat(panelStyle.transformOrigin.split(' ')[1]) <= 0, '菜单从触发器一侧展开')
  await Promise.allSettled(panel().getAnimations().map(animation => animation.finished))
  check(panel().getBoundingClientRect().top > container.getBoundingClientRect().bottom, '下拉菜单与顶栏留出间距')
  key(document, 'Escape')
  await until(() => !panel() && document.activeElement === more, '关闭下拉菜单后回到更多按钮')

  // Resize the same host without changing the browser viewport.
  render({ width: 320, brand: '千与千寻的神隐之旅动画电影原画展' })
  const title = container.querySelector('.zx-layout-brand')
  check(title.scrollWidth > title.clientWidth && getComputedStyle(title).textOverflow === 'ellipsis' &&
    more.getBoundingClientRect().right < container.getBoundingClientRect().right, '长站点名省略并保留右侧操作')
  check(!row.offsetWidth && menu.offsetWidth, '窄容器显示折叠菜单')
  menu.focus()
  menu.click()
  const sheet = () => document.querySelector('.zx-nav-sheet')
  await until(() => document.activeElement === sheet()?.querySelector('[aria-current]'), '折叠菜单聚焦当前页')
  const groups = Array.from(sheet().querySelectorAll('.zx-nav-group'), group => group.textContent)
  check(groups.join('/') === '入门/参考', '折叠菜单保留分组且相邻标题不重复')
  key(document, 'Escape')
  await until(() => !sheet() && document.activeElement === menu, '菜单关闭后焦点回到触发器')

  render({ width: 320, items: [] })
  check(!host.querySelector('.zx-top-nav-menu, .zx-nav-row') && more.offsetWidth, '无项目时省略导航，保留右侧操作')
}

function point(type, source, x, y = 0) {
  source.dispatchEvent(new PointerEvent(type, {
    pointerType: 'mouse', isPrimary: true, pointerId: 9, clientX: x, clientY: y, bubbles: true, button: 0,
  }))
}

async function verifyBottomNav(root, host, check, until, key) {
  const selected = []
  const items = ['图书馆', '最近', '我收藏的影片'].map((label, i) => ({
    label, active: i === 1, onClick: () => selected.push(i),
  }))
  const render = props => flushSync(() => root.render(<div data-liquid="" style={{ width: 320 }}>
    <BottomNav items={items} position="inline" {...props} />
  </div>))
  render({})
  const bar = host.querySelector('.zx-bottom-nav')
  const nav = bar.querySelector('nav')
  const layer = bar.firstElementChild
  const lens = () => layer.style.getPropertyValue('--zx-lens')
  await until(() => nav.hasAttribute('data-indicator'), '独立底栏就绪')
  const [first, source, last] = nav.children
  check(nav.ariaLabel === '底部导航' && getComputedStyle(bar).position === 'relative', '底栏可以独立嵌入')
  const glass = !!getComputedStyle(nav).getPropertyValue('--zx-light')
  if (glass) {
    await until(lens, '独立底栏按需加载折射')
    const filter = getComputedStyle(layer).backdropFilter
    check(filter.includes('url(') && (!filter.includes('blur(') || filter.includes('blur(0px)')), '液态玻璃默认不模糊')
    const map = document.querySelector(lens().match(/#[\w-]+/)[0] + ' feImage')
    check(map.getAttribute('href').startsWith('data:image/png'), '使用圆角底栏的位移贴图')
  }
  const box = source.getBoundingClientRect()
  for (const target of [first, last]) {
    const left = target === first
    const edge = left ? box.left + 2 : box.right - 2
    const end = target.getBoundingClientRect()
    const drop = left ? end.right - 4 : end.left + 4
    point('pointerdown', source, edge)
    if (glass) {
      const grip = parseFloat(nav.dataset.held)
      const marker = getComputedStyle(nav, '::before')
      check((left ? grip < 10 : grip > 90) && marker.backgroundImage.includes('radial-gradient'),
        '反光从按住的一侧开始')
      if (CSS.supports('width: attr(data-held type(<percentage>))')) {
        check(Math.abs(parseFloat(marker.getPropertyValue('--zx-grip')) - grip) < .01, '反光位置跟随实际触点')
      }
    }
    point('pointermove', source, drop)
    await until(() => target.hasAttribute('data-preview'), '从边缘按住时预览指针所在项')
    document.body.dispatchEvent(new Event('scroll'))
    check(nav.hasAttribute('data-sliding'), '其他区域的惯性滚动不打断底栏拖动')
    point('pointerup', source, drop)
  }
  check(selected.join() === '0,2', '不等宽标签按实际松手位置切换一次')
  render({ variant: 'liquid', refraction: 0 })
  check(!lens(), '折射距离为 0 时立即释放贴图')
  render({ variant: 'glass', blur: 9, draggable: false })
  const filter = getComputedStyle(layer).backdropFilter
  check(!lens() && !nav.hasAttribute('data-slide') && (!glass || filter.includes('blur(9px)')), '毛玻璃不使用折射')
  render({ variant: 'solid', position: 'fixed' })
  point('pointerdown', source, box.x + box.width / 2)
  check(!layer.offsetWidth && getComputedStyle(nav, '::before').backdropFilter === 'none' &&
    getComputedStyle(bar).position === 'fixed', '显式实色覆盖全局玻璃与按压效果')
  key(source, 'Escape')
  source.focus()
  key(source, 'End')
  check(document.activeElement === last && source.ariaCurrent, '键盘只移动焦点')
}

async function verifySelectionDrag(root, host, check, until, key) {
  const options = [
    { value: 'first', label: '收藏' }, { value: 'off', label: '归档', disabled: true }, { value: 'last', label: '最近' },
  ]
  for (const orientation of ['horizontal', 'vertical']) {
    for (const variant of ['default', 'line', 'filter']) {
      const filter = variant === 'filter'
      const manual = variant === 'line'
      const wrapped = filter && orientation === 'horizontal'
      const items = wrapped ? [...options, { value: 'next', label: '已下载的影片' }] : options
      const label = (filter ? 'FilterGroup' : 'Tabs ' + variant) + ' ' + orientation
      const changes = []
      const props = { orientation, defaultValue: 'first', onValueChange: value => changes.push(value) }
      const render = draggable => flushSync(() => root.render(<div data-liquid="" style={{ width: wrapped ? 200 : 400 }}>
        {filter ? <FilterGroup {...props} options={items} draggable={draggable} /> :
          <Tabs {...props} activationMode={manual ? 'manual' : 'automatic'}>
            <TabsList variant={variant} aria-label="片单" draggable={draggable}>
              {options.map(item => <TabsTrigger key={item.value} value={item.value} disabled={item.disabled}>{item.label}</TabsTrigger>)}
            </TabsList>
            <TabsContent value="first">收藏的影片</TabsContent>
            <TabsContent value="last">最近看的影片</TabsContent>
          </Tabs>}
      </div>))

      render()
      const list = host.querySelector('[role=tablist], [role=radiogroup]')
      const [first, , last, nextRow] = list.querySelectorAll('[role=tab], [role=radio]')
      const selected = item => (filter ? item.ariaChecked : item.ariaSelected) === 'true'
      const idle = () => !list.matches('[data-held], [data-sliding]') && !list.querySelector('[data-preview]') &&
        !list.style.getPropertyValue('--zx-drag') && !list.style.getPropertyValue('--zx-lens')
      const lens = () => getComputedStyle(list, '::before')
      const ready = async () => {
        // Let the initial ResizeObserver measurement finish before starting a gesture.
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
        check(list.hasAttribute('data-slide') && (filter || list.hasAttribute('data-indicator')), label + ' 可拖动')
      }
      first.focus({ preventScroll: true })
      await ready()
      const start = first.getBoundingClientRect()
      const end = last.getBoundingClientRect()
      if (wrapped) check(start.y === end.y && nextRow.getBoundingClientRect().y > start.y, '筛选组换行')
      const send = (type, fraction = 0) => point(type, first,
        start.x + start.width / 2 + fraction * (end.x - start.x),
        start.y + start.height / 2 + fraction * (end.y - start.y))

      const glass = !!getComputedStyle(list).getPropertyValue('--zx-light')
      if (glass) {
        check(restingSelection(lens()), label + ' 静止时只绘制选中底色')
      }
      send('pointerdown')
      check(list.hasAttribute('data-held') && !list.hasAttribute('data-sliding'), label + ' 原地按住立即浮起')
      await until(() => {
        const style = lens()
        return parseFloat(style.paddingTop) > 0 && parseFloat(style.width) >= start.width - 1 &&
          parseFloat(style.height) >= start.height - 1
      }, label + ' 放大完整底板')
      if (getComputedStyle(list).getPropertyValue('--zx-light')) {
        await until(() => lens().backdropFilter.includes('url('), label + ' 按住时启用折射')
      } else check(!lens().backdropFilter.includes('url('), label + ' 降低透明度时无折射')
      // Nearest to the disabled middle item, but past halfway to the last enabled one.
      const origin = new DOMMatrix(lens().transform)
      send('pointermove', .65)
      await until(() => last.hasAttribute('data-preview'), label + ' 预览跳过禁用项')
      const moved = new DOMMatrix(lens().transform)
      check(Math.abs(moved.m41 - origin.m41 - .65 * (end.x - start.x)) < 1 &&
        Math.abs(moved.m42 - origin.m42 - .65 * (end.y - start.y)) < 1, label + ' 底板跟随指针')
      check(selected(first) && !changes.length && (filter || host.querySelector('[role=tabpanel]').textContent === '收藏的影片'),
        label + ' 松手前选中项和面板不变')
      key(first, 'Escape')
      send('pointerup', 1)
      check(idle() && selected(first) && !changes.length, label + ' Esc 取消预览')

      send('pointerdown')
      send('pointermove', .8)
      send('pointerup', .32)
      check(idle() && selected(first) && !changes.length, label + ' 折返后按松手位置就近选择')
      send('pointerdown')
      send('pointermove', .2)
      send('pointerup', .68)
      first.dispatchEvent(new MouseEvent('click', { detail: 1, bubbles: true, cancelable: true }))
      await until(() => selected(last) && changes.length, label + ' 松手提交')
      check(idle() && document.activeElement === last && changes.join() === 'last', label + ' 焦点跟随且只提交一次')
      const arrow = orientation === 'vertical' ? 'ArrowUp' : 'ArrowLeft'
      key(last, arrow)
      await until(() => document.activeElement === first, label + ' 方向键跳过禁用项')
      first.dispatchEvent(new KeyboardEvent('keyup', { key: arrow, bubbles: true }))
      if (manual) {
        check(selected(last), label + ' 手动模式方向键只移动焦点')
        key(first, 'Enter')
      }
      await until(() => selected(first) && changes.length === 2, label + ' 键盘切换')
      render(false)
      send('pointerdown')
      send('pointermove', 1)
      check(idle() && !list.hasAttribute('data-slide'), label + ' 禁用拖动')
      send('pointerup', 1)
      for (const type of ['mousedown', 'mouseup', 'click']) {
        last.dispatchEvent(new MouseEvent(type, { detail: 1, bubbles: true, cancelable: true }))
      }
      await until(() => selected(last) && changes.join() === 'last,first,last', label + ' 禁用拖动后仍可单击')
      if (glass) {
        await until(() => {
          const position = new DOMMatrix(lens().transform)
          return Math.abs(position.m41 - last.offsetLeft) < 1 && Math.abs(position.m42 - last.offsetTop) < 1
        }, label + ' 禁用拖动后指示器仍跟随点击')
      }
      render(true)
      await ready()
      point('pointerdown', last, end.x + end.width / 2, end.y + end.height / 2)
      point('pointermove', last, start.x + start.width / 2, start.y + start.height / 2)
      await until(() => first.hasAttribute('data-preview'), label + ' 反向预览')
      flushSync(() => root.render(null))
      check(idle() && changes.length === 3, label + ' 卸载清理未完成的拖动')
    }
  }
}

async function verifyLocalNavigation(root, host, check, until, key) {
  const items = [{ value: 'all', label: '所有照片', children: [{ value: 'recent', label: '最近' }] }]
  flushSync(() => root.render(<div style={{ width: 320 }} role="group">
    <TopNav brand="相册" actions={<Menu items={items} defaultExpandedKeys={['all']} />} />
  </div>))
  const group = host.querySelector('[data-slot=menu]')
  const trigger = group.querySelector('[aria-expanded]')
  check(trigger.offsetWidth > 0, '窄屏顶栏的操作区可嵌入独立菜单')
  trigger.focus()
  key(trigger, 'ArrowDown')
  check(document.activeElement === document.getElementById(trigger.getAttribute('aria-controls'))?.querySelector('button'),
    '外部分组不拦截子菜单方向键')

  const choices = [
    { value: 'today', label: '今日' },
    { value: 'draft', label: '草稿', disabled: true },
    { value: 'group', label: '目录', children: [{ value: 'all', label: '所有' }] },
    { value: 'week', label: '本周更新' },
  ]
  const changes = []
  const renderMenu = (draggable, dir) => flushSync(() => root.render(
    <Menu data-liquid="" items={choices} draggable={draggable} defaultValue="today" dir={dir} onValueChange={v => changes.push(v)} />
  ))
  const center = item => {
    const { x, width } = item.getBoundingClientRect()
    return x + width / 2
  }
  function drag(source, x) {
    point('pointerdown', source, center(source))
    point('pointermove', source, x)
  }
  renderMenu(true)
  const row = host.querySelector('.zx-nav-row')
  const [first, , , last] = row.children
  const marker = () => new DOMMatrix(getComputedStyle(row, '::before').transform)
  await until(() => row.hasAttribute('data-indicator'), '菜单玻璃板就绪')
  const lens = () => getComputedStyle(row, '::before')
  const width = () => parseFloat(lens().width)
  const initialWidth = width()
  const start = marker().m41 + initialWidth / 2
  const before = first.getBoundingClientRect()
  const raised = list => parseFloat(getComputedStyle(list, '::before').paddingTop) >= 6
  const transparent = !!getComputedStyle(row).getPropertyValue('--zx-light')
  await until(() => row.hasAttribute('data-fit'), '横排菜单预留浮起空间')
  point('pointerdown', last, center(last))
  check(!row.hasAttribute('data-held'), '按住未选中项不浮起')
  point('pointerup', last, center(last))
  point('pointerdown', first, center(first))
  check(row.hasAttribute('data-held') && !row.hasAttribute('data-sliding'), '无须移动就有按压反馈')
  await until(() => raised(row), '按住选中板放大')
  if (transparent) await until(() => lens().backdropFilter.includes('url('), '液态玻璃按需启用折射')
  const pressed = first.getBoundingClientRect()
  check(before.x === pressed.x && before.y === pressed.y && before.width === pressed.width &&
    lens().backdropFilter.includes('url(') === transparent && !changes.length, '浮起时文字和内容保持原位，遵循透明度偏好')
  point('pointerup', first, center(first))
  await until(() => !parseFloat(lens().paddingTop), '原地松手平稳复位')
  check(!row.hasAttribute('data-held') && !row.style.getPropertyValue('--zx-lens') && !changes.length, '轻触释放玻璃且不切换')
  point('pointerdown', first, center(first))
  point('pointercancel', first, center(first))
  check(!row.hasAttribute('data-held'), '纵向滚动中断按住')

  const scope = row.closest('[data-liquid]')
  if (transparent) {
    scope.dataset.liquid = 'soft'
    point('pointerdown', first, center(first))
    await until(() => raised(row), '柔和档仍提供按压反馈')
    check(!lens().backdropFilter.includes('url(') && lens().boxShadow.includes('inset'), '柔和档保留亮边，跳过按压折射')
    point('pointerup', first, center(first))
    scope.dataset.liquid = ''
  }

  const dx = (center(last) - center(first)) * .65
  first.focus()
  drag(first, center(first) + dx)
  await until(() => last.hasAttribute('data-preview'), '拖动时跳过禁用项和展开按钮')
  const dragging = getComputedStyle(row, '::before')
  check(width() === initialWidth && !dragging.backdropFilter.includes('url('), '移动期间不改布局宽度、不重新折射')
  check(dragging.boxShadow.includes('inset') === transparent, '只在启用液态玻璃时保留玻璃边缘')
  const [rx, ry] = dragging.borderTopLeftRadius.split(' ').map(parseFloat)
  check(Math.abs(rx * marker().m11 - (ry || rx)) < 1, '移动中补偿横向缩放，圆角保持正圆')
  check(dragging.backgroundColor === 'rgba(0, 0, 0, 0)' &&
    getComputedStyle(last).backgroundColor === 'rgba(0, 0, 0, 0)', '拖动时底板跟随玻璃设置，选项保持透明')
  check(Math.abs(marker().m41 + width() / 2 - start - dx) < 1 && width() * marker().m11 > before.width &&
    !changes.length && first.ariaCurrent && !last.ariaCurrent, '玻璃板连续跟手、宽度自适应，松手前保持选中和内容')
  key(first, 'Escape')
  point('pointerup', first, center(last))
  check(!changes.length && !row.hasAttribute('data-held') && !row.hasAttribute('data-sliding') && !row.querySelector('[data-preview]'), 'Esc 取消滑动')
  drag(first, center(last))
  point('pointercancel', first, center(last))
  check(!changes.length && first.ariaCurrent && !row.style.getPropertyValue('--zx-drag'), '系统中断滑动恢复原位')
  drag(first, center(last))
  point('pointerup', first, center(last))
  first.dispatchEvent(new MouseEvent('click', { detail: 1, bubbles: true, cancelable: true }))
  await until(() => last.ariaCurrent && changes.length, '松手后切换')
  check(changes.join() === 'week' && document.activeElement === last && row.firstElementChild === first &&
    row.lastElementChild === last, '固定原顺序，只触发一次，焦点跟随')
  await until(() => Math.abs(marker().m41 - last.offsetLeft) < 1 && !parseFloat(lens().paddingTop), '不同宽度吸附回落')
  point('pointerdown', last, center(last))
  await until(() => raised(row), '拖到末项后再次按住仍可放大')
  renderMenu(false)
  check(!row.hasAttribute('data-held') && !row.style.getPropertyValue('--zx-lens'), '禁用拖动移除未结束的按压状态')
  drag(last, center(first))
  point('pointerup', last, center(first))
  check(changes.length === 1 && last.ariaCurrent, '关闭滑动')
  renderMenu(true)
  await until(() => row.hasAttribute('data-fit'), '重新启用滑动时重新预留空间')
  renderMenu(true, 'rtl')
  await until(() => center(first) > center(last) && Math.abs(marker().m41 - last.offsetLeft) < 1, '运行时改为从右向左，选中板跟随')

  drag(last, center(first))
  point('pointerup', last, center(first))
  await until(() => first.ariaCurrent && changes.join() === 'week,today', '从右向左的菜单按视觉位置吸附')

  flushSync(() => root.render(<Menu items={choices} value={null} draggable={false} />))
  await until(() => !row.hasAttribute('data-indicator'), '同时关闭滑动并清空选中项，玻璃板消失')

  flushSync(() => root.render(<Menu key="nested" items={[{ value: 'stories', label: '故事', children: [choices[0], choices[3]] }]}
    defaultExpandedKeys={['stories']} value="today" />))
  const sub = host.querySelector('[role=group]')
  await until(() => sub.hasAttribute('data-indicator'), '子菜单准备就绪')
  const [from, to] = sub.children
  from.focus()
  drag(from, center(to))
  key(from, 'Escape')
  point('pointerup', from, center(to))
  check(sub.isConnected && from.ariaCurrent && !sub.hasAttribute('data-sliding'), '拖动时 Esc 只取消拖动')
  key(from, 'Escape')
  await until(() => !sub.isConnected, '再次按 Esc 收起子菜单')

  const narrow = Array.from({ length: 5 }, (_, index) => ({ label: '章节 ' + index, value: String(index) }))
  const inRow = item => {
    const box = item.getBoundingClientRect()
    const bounds = item.parentElement.getBoundingClientRect()
    return box.left >= bounds.left && box.right <= bounds.right
  }
  for (const dir of ['ltr', 'rtl']) {
    flushSync(() => root.render(<div style={{ width: 150 }} key={dir}>
      <Menu items={narrow} dir={dir} defaultValue="0" data-liquid="" floating />
    </div>))
    const strip = host.querySelector('.zx-nav-row')
    const [start, , end] = strip.children
    await until(() => strip.hasAttribute('data-indicator'), '窄屏菜单可用')
    check(!inRow(end), '目标初始被裁切')
    const checkInset = () => {
      const style = getComputedStyle(strip, '::before')
      const matrix = new DOMMatrix(style.transform)
      const width = parseFloat(style.width)
      const center = matrix.m41 - strip.scrollLeft + width / 2
      const half = width * matrix.m11 / 2 + parseFloat(style.paddingLeft)
      check(Math.min(center, strip.clientWidth - center) - half >= .5 &&
        parseFloat(style.paddingTop) <= 2.5 && matrix.m22 === 1, '选中板左右边缘保留空间 ' + dir + ' ' + (Math.min(center, strip.clientWidth - center) - half))
      check(getComputedStyle(strip, '::after').content === 'none' && getComputedStyle(strip).translate === 'none',
        '拖动时没有跟手光层或整栏位移 ' + dir)
    }
    const viewport = strip.getBoundingClientRect()
    const edge = dir === 'ltr' ? viewport.right - 6 : viewport.left + 6
    drag(start, edge)
    await until(() => strip.scrollLeft !== 0, '滚动到屏幕边缘 ' + dir)
    const hit = [...strip.children].find(item => Math.abs(center(item) - edge) <= item.offsetWidth / 2)
    check(hit?.hasAttribute('data-preview'), '横向滚动后预览指针下的选项 ' + dir)
    const beyond = edge + (dir === 'ltr' ? 7 : -7)
    point('pointermove', start, beyond)
    await new Promise(resolve => requestAnimationFrame(resolve))
    check(hit?.hasAttribute('data-preview'), '指针越过可见边缘一像素时不回退 ' + dir)
    point('pointercancel', start, beyond)
    const outside = center(end)
    drag(start, outside)
    await until(() => end.hasAttribute('data-preview') && inRow(end), '预览视口外的目标 ' + dir)
    checkInset()
    point('pointercancel', start, outside)
    check(start.ariaCurrent && strip.scrollLeft === 0 && inRow(start), '取消后恢复原来的视口 ' + dir)
    drag(start, outside)
    await until(() => end.hasAttribute('data-preview') && inRow(end), '拖动时露出目标文字 ' + dir)
    checkInset()
    point('pointermove', start, center(start) + (dir === 'ltr' ? -300 : 300))
    await until(() => start.hasAttribute('data-preview'), '反向拖过首项 ' + dir)
    checkInset()
    point('pointerup', start, center(end))
    await until(() => end.ariaCurrent && inRow(end), '窄屏切换后只滚动本行以露出选中项 ' + dir)

    // Only two pixels of slack. A fixed four-pixel gutter would clip the opposite side.
    const wrapper = strip.closest('nav').parentElement
    wrapper.style.width = end.offsetWidth + 2 + 'px'
    await until(() => strip.clientWidth === end.offsetWidth + 2 && inRow(end), '极窄行完整露出目标 ' + dir)
    const bounds = strip.getBoundingClientRect()
    check(Math.abs(center(end) - (bounds.left + bounds.width / 2)) <= 1, '极窄行平分余量 ' + dir)
    point('pointerdown', end, center(end))
    await until(() => parseFloat(getComputedStyle(strip, '::before').paddingTop) >= 1.9, '极窄行按住')
    checkInset()
    point('pointerup', end, center(end))

    // Mount below a scrollable viewport so scrollIntoView on the tab would move its parent.
    const requests = []
    const renderTabs = value => flushSync(() => root.render(
      <div key={'tabs-' + dir} style={{ width: 170, height: 64, overflow: 'auto' }}>
        <Tabs dir={dir} value={value} onValueChange={next => requests.push(next)}
          animateContent={false} style={{ paddingBlockStart: 80 }}>
          <TabsList aria-label="章节">
            {narrow.map(item => <TabsTrigger key={item.value} value={item.value}>{item.label}</TabsTrigger>)}
          </TabsList>
          <TabsContent value={value}>章节 {value}</TabsContent>
        </Tabs>
      </div>
    ))
    renderTabs('4')
    const outer = host.firstElementChild
    const tabs = outer.querySelector('[role=tablist]')
    const [firstTab, , , adjacent, lastTab] = tabs.children
    const revealed = tab => tab.ariaSelected === 'true' && inRow(tab)
    await until(() => revealed(lastTab) && !inRow(firstTab), '首次显示末项时滚动选项卡 ' + dir)
    check(outer.scrollTop === 0 && tabs.scrollLeft !== 0, '初始化只滚动标签栏 ' + dir)
    renderTabs('0')
    await until(() => revealed(firstTab) && !inRow(lastTab), '受控切换到首项后末项移出视口 ' + dir)
    renderTabs('4')
    await until(() => revealed(lastTab) && !inRow(firstTab), '受控切换后露出末项 ' + dir)
    check(outer.scrollTop === 0 && !requests.length, '受控更新不移动外层或触发回调 ' + dir)

    // Radix focuses the trigger during mousedown. Keep value controlled until the parent accepts it.
    outer.scrollTop = 80
    lastTab.focus()
    const clickAdjacent = () => {
      for (const type of ['mousedown', 'mouseup', 'click']) {
        adjacent.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, button: 0, detail: 1 }))
      }
    }
    clickAdjacent()
    await Promise.resolve()
    check(document.activeElement === adjacent && requests.join() === '3' && lastTab.ariaSelected === 'true',
      '单击受控选项卡时聚焦与按下只请求一次切换 ' + dir)
    clickAdjacent()
    check(requests.join() === '3,3', '上一次切换未获确认时仍可再次点击 ' + dir)
  }

  const scaled = value => flushSync(() => root.render(<div style={{ width: 400, transform: 'scale(.75)' }}>
    <Menu items={choices} value={value} onValueChange={v => changes.push(v)} />
  </div>))
  scaled('today')
  const small = host.querySelector('.zx-nav-row')
  await until(() => small.hasAttribute('data-indicator'), '缩放容器玻璃板就绪')
  const xPos = () => {
    const lens = getComputedStyle(small, '::before')
    return new DOMMatrix(lens.transform).m41 + parseFloat(lens.width) / 2
  }
  const initialX = xPos()
  const source = small.firstElementChild
  drag(source, center(source) + 75)
  await until(() => small.querySelector('[data-preview]'), '拖动缩放容器中的选中项')
  check(Math.abs((xPos() - initialX) * .75 - 75) < 1, '缩放容器内玻璃板与指针移动相同距离')
  scaled('week')
  await until(() => !small.hasAttribute('data-held'), '外部受控值变化立即取消拖动并清除原偏移')
  check(!small.style.getPropertyValue('--zx-drag') && !small.querySelector('[data-preview]'), '外部切换后清理临时状态')
  scaled(null)
  point('pointerup', source, center(small.lastElementChild))
  check(changes.length === 2, '外部清空选中项后松手不会覆盖新值')

  const visits = []
  flushSync(() => root.render(<div style={{ width: 960 }}><TopNav brand="目录" items={[
    { label: '开篇', active: true, onClick: () => visits.push(1) },
    { label: '索引', onClick: () => visits.push(2) },
  ]} /></div>))
  const nav = host.querySelector('.zx-nav-row')
  await until(() => nav.hasAttribute('data-indicator'), '站点导航玻璃板就绪')
  const [a, b] = nav.children
  point('pointerdown', a, center(a))
  const underline = getComputedStyle(nav, '::before')
  check(underline.backgroundImage.includes('linear-gradient') && underline.borderRadius === '0px' &&
    underline.boxShadow === 'none' && underline.backdropFilter === 'none', 'TopNav 普通模式按住只移动细线')
  point('pointermove', a, center(b))
  point('pointerup', a, center(b))
  check(visits.join() === '2', '站点导航复用滑动切换')

  const rows = Array.from({ length: 30 }, (_, i) => ({ label: '第 ' + i + ' 章', value: String(i) }))
  flushSync(() => root.render(<div style={{ width: 130 }}>
    <Tree items={rows} defaultValue="29" style={{ height: 120 }} />
    <Menu orientation="vertical" items={[{ value: 'long', label: 'VeryLongProjectNameWithNoSpaces' }]} />
  </div>))
  const tree = host.querySelector('[role=tree]')
  const list = host.querySelector('[data-slot=menu]')
  check(list.scrollWidth <= list.clientWidth, '侧栏长标题在可用宽度内换行')
  tree.focus()
  check(tree.scrollTop > 0, '进入树形目录时定位到可见选中项')

  const suggest = (options, loading = false) => flushSync(() =>
    root.render(<AutoComplete options={options} loading={loading} filter={false} aria-label="站点" />))
  suggest(['甲', '乙'])
  const input = host.querySelector('input')
  input.focus()
  await until(() => input.ariaExpanded === 'true', '远程建议已打开')
  key(input, 'ArrowDown')
  await until(() => input.hasAttribute('aria-activedescendant'), '定位第一行')
  key(input, 'ArrowDown')
  await until(() => input.getAttribute('aria-activedescendant')?.endsWith('-1'), '定位第二行')
  suggest([], true)
  suggest(['丙', '丁'])
  key(input, 'Enter')
  check(!input.hasAttribute('aria-activedescendant') && !input.value, '异步结果替换后不会提交旧行号上的新值')

  const chapters = [{ id: 'one', label: '上' }, { id: 'two', label: '下' }]
  const reader = ready => flushSync(() => root.render(
    <ScrollArea height={100} header={<Anchor items={chapters} smooth={false} />}>
      {ready ? chapters.map(({ id, label }) => <div id={id} key={id} style={{ height: 160 }}>{label}</div>) : '正在加载'}
    </ScrollArea>))
  reader(false)
  await new Promise(requestAnimationFrame)
  reader(true)
  const second = host.querySelector('[href="#two"]')
  second.click()
  await until(() => second.ariaCurrent === 'location', '章节异步挂载后局部目录跟随滚动')
}
