// Load the optional theme before components here. The documentation iframe
// uses the opposite order, as it would with the full library stylesheet.
import 'zoxui/liquid.css'
import { durationMs } from '../src/lib/duration.ts'
import { checkMenuGeometry, checkPageStyles, restingSelection } from './visual-consistency.mjs'
import { verifyExample } from './examples.mjs'
import { verifyFields } from './fields.jsx'
import { verifyMotion } from './motion.jsx'
import axeURL from 'axe-core/axe.min.js?url'
import { componentData } from '../site/catalog/data.ts'
import { layouts } from '../site/app/links.ts'

const frame = document.querySelector('iframe')
const report = document.querySelector('#report')
const doc = () => frame.contentDocument
const find = selector => doc().querySelector(selector)
const frameReady = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
const failures = []
const params = new URLSearchParams(location.search)
const isolated = params.has('isolated')
let checks = 0, pages = 0, presetsChecked = 0
const log = line => report.textContent += line + '\n'

function check(condition, message) {
  checks++
  if (!condition) {
    failures.push(message)
    log('失败 ' + message)
  }
}

async function until(predicate, message) {
  const start = performance.now()
  while (!predicate()) {
    if (performance.now() - start > 7000) throw new Error(message)
    await frameReady()
  }
}

async function visit(path, target) {
  const win = frame.contentWindow
  win.history.pushState(null, '', path)
  win.dispatchEvent(new win.PopStateEvent('popstate'))
  win.scrollTo(0, 0)
  await until(() => find(target) && !find('.pending'), path + ' 渲染超时')
  await doc().fonts.ready
  await frameReady()
}

async function responsive(path) {
  pages++
  for (const width of [1280, 768, 375, 320]) {
    frame.width = width
    await frameReady()
    const root = doc().documentElement
    check(root.scrollWidth <= root.clientWidth, path + ' 超宽 ' + width + ' → ' + root.scrollWidth)
    checkPageStyles(doc(), path, width, check)
    if (['/components/menu', '/components/tabs', '/design'].includes(path) || path.startsWith('/preview/')) {
      await checkMenuGeometry(doc(), path + ' ' + width, check)
    }
    if (path === '/components/menu') {
      const main = find('.main-head .zx-nav-row')
      if (main.clientWidth) {
        const bounds = main.getBoundingClientRect()
        const header = find('.main-head').getBoundingClientRect()
        check(Math.abs(bounds.left + bounds.right - header.left - header.right) < 1, '站点导航居中 ' + width)
      }
      for (const list of doc().querySelectorAll('.example-demo .zx-nav-row, .play-stage .zx-nav-row')) {
        check(list.scrollWidth <= list.clientWidth + 1, '菜单示例完整可见 ' + width + ' ' + list.textContent)
        const selected = list.querySelector('[aria-current]')
        if (!selected) continue
        const pill = frame.contentWindow.getComputedStyle(list, '::before')
        const position = new DOMMatrix(pill.transform)
        const center = selected.getBoundingClientRect()
        const row = list.getBoundingClientRect()
        check(Math.abs(center.x + center.width / 2 - row.x - position.m41 - parseFloat(pill.width) / 2) < .6 &&
          Math.abs(center.y + center.height / 2 - row.y - position.m42 - parseFloat(pill.height) / 2) < .6,
        '选中背景对齐 ' + width + ' ' + selected.textContent)
      }
    }
  }
  frame.width = 1280
  await frameReady()
}

function checkExitMotion(animation, duration, label) {
  check(animation?.effect.getTiming().duration === duration, label + '使用约定的退出时长')
  if (!animation) return
  animation.currentTime = duration / 4
  const timing = animation.effect.getComputedTiming()
  const distance = timing.direction === 'reverse' ? 1 - timing.progress : timing.progress
  check(distance > .3, label + '前四分之一时间内已有明显位移')
}

async function checkTabGlass(win, width) {
  const root = doc().documentElement
  const nav = find('.zx-bottom-nav nav')
  const glass = find('.zx-bottom-nav > span')
  const lens = () => glass.style.getPropertyValue('--zx-lens')
  const reduced = win.matchMedia('(prefers-reduced-transparency: reduce), (forced-colors: active), (prefers-contrast: more)').matches
  const enabled = width < 768 && !reduced && win.CSS.supports('backdrop-filter', 'blur(5px)')
  await until(() => !!lens() === enabled, '底栏折射跟随视口和系统设置')
  if (!enabled) {
    check(!glass.offsetWidth && !lens(), '隐藏或降低透明度时不保留底栏折射')
    return
  }
  check(win.getComputedStyle(nav).borderRadius === win.getComputedStyle(nav.parentElement).borderRadius,
    '手机导航滚动区沿整片底板的圆角裁切')
  const layer = win.getComputedStyle(glass)
  const filter = lens()
  const bounds = glass.getBoundingClientRect()
  const row = nav.getBoundingClientRect()
  check(bounds.x === row.x && bounds.y === row.y && bounds.width === row.width && bounds.height === row.height &&
    layer.backdropFilter.includes('url(') && layer.boxShadow.includes('inset'), '整条底栏共用玻璃和边缘高光')
  check(win.getComputedStyle(nav).backdropFilter === 'none' && win.getComputedStyle(nav, '::before').boxShadow === 'none',
    '选中项静止时不叠加滤镜和投影')
  const item = nav.querySelector('[aria-current]')
  const point = (type, x) => item.dispatchEvent(new win.PointerEvent(type, {
    isPrimary: true, bubbles: true, pointerId: 46, clientX: x, clientY: row.top + 24,
  }))
  point('pointerdown', row.left + 32)
  await until(() => nav.style.getPropertyValue('--zx-lens'), '选中项按住时单独折射')
  point('pointermove', row.left + 105)
  await until(() => nav.querySelector('[data-preview]'), '底板跟随指针')
  check(lens() === filter && layer.backdropFilter.includes('url(') && win.getComputedStyle(nav, '::before').backdropFilter === 'none',
    '移动时只保留整条底栏的折射')
  point('pointercancel', row.left + 105)
  check(lens() === filter && !nav.style.getPropertyValue('--zx-lens'), '取消拖动后释放临时镜片')
  root.removeAttribute('data-liquid')
  await until(() => !lens(), '关闭液态玻璃释放整栏镜片')
  check(!glass.offsetWidth && win.getComputedStyle(nav.parentElement).backgroundColor !== 'rgba(0, 0, 0, 0)',
    '关闭后底栏使用主题实色')
  root.toggleAttribute('data-liquid', true)
  await until(lens, '重新启用整栏玻璃')
}

async function checkNavigationResize(path, trigger) {
  const win = frame.contentWindow
  frame.width = 375
  await frameReady()
  check(trigger.offsetWidth > 0, path + ' 小屏导航按钮可见')
  trigger.focus()
  trigger.click()
  await until(() => find('.zx-nav-sheet')?.contains(doc().activeElement), path + ' 菜单展开并接收焦点')
  frame.width = 1280
  await until(() => !find('.zx-nav-sheet') && !find('.zx-overlay') &&
    doc().activeElement.matches('.zx-nav-entry, .zx-drawer-toggle'), path + ' 放宽后回到桌面导航')
  check(!trigger.offsetWidth && doc().activeElement.offsetWidth > 0 &&
    win.getComputedStyle(doc().body).pointerEvents !== 'none', path + ' 聚焦可见控件，恢复页面交互')
}

async function accessibility(path) {
  await Promise.allSettled(doc().getAnimations().filter(a => a.effect?.getTiming().iterations === 1).map(a => a.finished))
  const { violations } = await frame.contentWindow.axe.run(doc(), {
    runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
    iframes: false,
  })
  for (const rule of violations) {
    const examples = rule.nodes.slice(0, 3).map(item => item.target.join(' ') + ' ' + item.failureSummary)
    check(false, path + ' ' + rule.id + ' ' + examples.join(', '))
  }
}

// Use the same theme path as a second tab so React and the DOM agree.
// Keep these test preferences in memory, separate from the user's settings.
async function applyTheme(theme) {
  const win = frame.contentWindow
  win.dispatchEvent(new win.StorageEvent('storage', {
    key: 'zox.theme', newValue: JSON.stringify(theme),
  }))
  await frameReady()
}

async function checkAppearance() {
  const win = frame.contentWindow
  const root = doc().documentElement
  const theme = {
    dark: root.classList.contains('dark'), radius: parseInt(root.style.getPropertyValue('--radius')),
    accent: root.dataset.accent, motion: root.dataset.motion, shadow: root.dataset.shadow, liquid: root.hasAttribute('data-liquid'),
    glassStrength: root.dataset.liquid || 'standard',
  }
  const apply = next => applyTheme({ ...theme, ...next })
  const strength = () => Number(win.getComputedStyle(root).getPropertyValue('--zx-alpha'))
  try {
    const reduce = win.matchMedia('(prefers-reduced-motion: reduce)').matches
    for (const [motion, duration] of [['off', 0], ['subtle', 120], ['expressive', 200], ['standard', 160]]) {
      await apply({ motion })
      check(durationMs(win.getComputedStyle(root), 'normal') === (reduce ? 0 : duration),
        '全局动效与系统偏好 ' + motion)
    }
    await apply({ liquid: true, glassStrength: 'standard', shadow: 'none', lighting: 'strong' })
    check(root.dataset.liquid === '', '旧主题只保留玻璃开关')
    check(strength() === 0, '全局关闭投影')
    const inner = find('.main-head > .zx-top-nav-inner')
    const header = win.getComputedStyle(inner, '::before')
    const sample = find('#material .zx-card[data-variant=liquid]')
    const card = win.getComputedStyle(sample)
    const mark = win.getComputedStyle(find('.main-head .zx-nav[data-indicator]'), '::before')
    const frosted = win.getComputedStyle(find('#material [data-variant=glass]'))
    const frost = frosted.boxShadow
    const active = card.backdropFilter !== 'none'
    check(root.hasAttribute('data-liquid') && header.backdropFilter.includes('blur') === active, '导航材质遵循降低透明度设置')
    if (active) {
      check(header.boxShadow === 'none' && header.borderRadius === '0px' && header.maskImage.includes('linear-gradient'),
        '顶栏内容在下沿淡出，没有通栏圆框和阴影')
    }
    const thumb = win.getComputedStyle(find('#material [role=slider]'))
    check(thumb.boxShadow.includes('inset') === active, '滑块高光与导航材质一致')
    check(thumb.backgroundColor.startsWith('rgb('), '滑块底色遮住进度条')
    check(header.translate === 'none' && win.getComputedStyle(inner, '::after').content === 'none',
      '吸顶导航底板固定，不渲染跟手光层')
    const plain = () => mark.backgroundImage.includes('linear-gradient') &&
      mark.backgroundColor === 'rgba(0, 0, 0, 0)' && mark.boxShadow === 'none' && mark.borderRadius === '0px'
    check(active ? restingSelection(mark) && mark.borderRadius === '999px' : plain(),
      '导航根据透明度偏好显示玻璃板或细线')
    check(win.getComputedStyle(sample, '::after').content === 'none' && !card.backdropFilter.includes('saturate'),
      '玻璃保留原色，不覆盖动态高光')
    const depths = []
    for (const glassStrength of ['soft', 'standard', 'strong']) {
      await apply({ liquid: true, glassStrength })
      const expected = glassStrength === 'standard' ? '' : glassStrength
      check(root.dataset.liquid === expected, '切换玻璃强度 ' + glassStrength)
      depths.push(header.backdropFilter)
    }
    check(active ? depths[0] === 'none' && new Set(depths).size === 3 : depths.every(value => value === 'none'),
      '三档强度随系统透明度偏好降级')
    await apply({ liquid: false, shadow: 'none' })
    check(frosted.boxShadow === frost && strength() === 0, '开关不改变毛玻璃和投影')
    await apply({ liquid: false, shadow: 'soft' })
    const soft = strength()
    await Promise.allSettled(doc().getAnimations().filter(a => a.effect?.target?.matches('.main-head .zx-nav')).map(a => a.finished))
    check(!root.hasAttribute('data-liquid') && header.backdropFilter === 'none' && plain(), '关闭全局液态玻璃后只保留细线')
    await apply({ shadow: 'standard' })
    const standard = strength()
    await apply({ shadow: 'strong' })
    check(soft > 0 && soft < standard && standard < strength(), '投影逐档增强')
  } finally {
    await apply({})
  }
}

async function checkDocNavigation() {
  const win = frame.contentWindow
  const sidebar = find('.zx-docs-sidebar')
  const groups = Array.from(sidebar.querySelectorAll('.zx-nav-group'), node => node.textContent)
  check(groups.length === new Set(groups).size, '文档侧栏分组不重复')
  check(sidebar.querySelectorAll('[href="/components/menu"]').length === 1 &&
    !sidebar.querySelector('[href="/components/top-nav"]'), '组件目录只列出一个导航菜单')
  const link = sidebar.querySelector('a[href="/components/textarea"]')
  sidebar.scrollTop = link.offsetTop - 160
  await frameReady()
  const original = sidebar.scrollTop
  const broken = () => !sidebar.isConnected || !sidebar.getClientRects().length || !!find('.pending')
  let hidden = false, blank = false
  const observer = new win.MutationObserver(() => {
    hidden ||= broken()
    blank ||= !find('.zx-docs-main > article')
  })
  observer.observe(find('#root'), { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'style'] })
  try {
    link.focus({ preventScroll: true })
    link.click()
    await until(() => find('[data-demo=textarea] textarea'), '切换到多行输入框')
    check(!hidden && !broken() && sidebar === find('.zx-docs-sidebar'), '加载时保持同一侧栏可见')
    check(!blank, '正文就绪前保留当前文章')
    check(original > 0 && sidebar.scrollTop === original, '切换可见项时不重置侧栏滚动位置')
    check(link === doc().activeElement && link.getAttribute('aria-current') === 'page', '切页保留侧栏焦点和选中项')
    const excerpt = find('#example-basic textarea')
    check(excerpt?.value.includes('三井寿「教练，我想打篮球。」') && !excerpt.readOnly, '加载可编辑的台词摘录')
    const heading = find('.component-intro h1')
    const typography = win.getComputedStyle(heading)
    check(typography.fontSize === '30px' && typography.letterSpacing === 'normal', '桌面文档标题使用自然字距')
    check(win.getComputedStyle(link).fontSize === '14px', '文档导航字号')
  } finally {
    observer.disconnect()
  }
}

function checkTypeScale() {
  const samples = doc().querySelectorAll('.type-samples > div > [data-slot=text]:first-child')
  const scale = [[30, 40], [22, 32], [18, 26], [16, 24], [14, 22], [12, 18]]
  check(samples.length === scale.length, '展示完整字号表')
  samples.forEach((node, index) => {
    const style = frame.contentWindow.getComputedStyle(node)
    const [size, lineHeight] = scale[index]
    check(parseFloat(style.fontSize) === size && Math.round(parseFloat(style.lineHeight)) === lineHeight,
      '字号与行高 ' + node.dataset.size)
  })
}

function checkNestedGrid() {
  const outer = doc().createElement('div')
  outer.className = 'zx-grid'
  outer.dataset.minWidth = 'lg'
  outer.style.width = '512px'
  outer.innerHTML = '<div class="zx-grid" data-gap="4"><div></div><div></div></div>'
  doc().body.append(outer)
  const [a, b] = outer.firstElementChild.children
  check(b.offsetLeft > a.offsetLeft, '内层默认网格在 512px 下应排成两列')
  outer.remove()
}

async function run() {
  await verifyMotion(check, until)
  await verifyFields(check, until, isolated)
  log('控件与动效')
  await new Promise(resolve => {
    frame.onload = resolve
    frame.src = '/'
  })
  await until(() => find('.date-picker'), '首页启动失败')
  const script = doc().createElement('script')
  script.src = axeURL
  await new Promise((resolve, reject) => {
    script.onload = resolve
    script.onerror = reject
    doc().head.append(script)
  })
  const mode = params.get('theme')
  const liquid = params.has('liquid')
  if (mode || liquid) await applyTheme({ dark: mode === 'dark', liquid })
  log('首页 ' + (doc().documentElement.classList.contains('dark') ? '深色' : '浅色'))
  checkNestedGrid()
  await responsive('/')
  await accessibility('/')
  find('.favorite').click()
  await frameReady()
  check(find('.favorite').getAttribute('aria-pressed') === 'true', '收藏照片')
  find('.tasks button').click()
  await until(() => find('.tasks form input[aria-label="新待办"]'), '添加待办')
  const win = frame.contentWindow
  const key = (target, key, props) => target.dispatchEvent(new win.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...props }))
  const tools = find('.photo-actions')
  const first = tools.querySelector('.favorite')
  first.focus()
  key(first, 'ArrowRight')
  await until(() => doc().activeElement === tools.children[1], '照片工具栏方向键')
  const slider = find('.photo [role=slider]')
  key(slider, 'ArrowRight')
  await until(() => slider.getAttribute('aria-valuenow') === '101', '键盘调整照片亮度')
  const toggle = find('.photo [role=switch]')
  toggle.click()
  await until(() => toggle.getAttribute('aria-checked') === 'false', '关闭色彩增强')
  const mono = find('.tones [role=tab]:last-child')
  key(mono, 'Enter')
  await until(() => find('.photo-view img').style.filter.includes('grayscale'), '切换黑白')
  check(!find('.photo-view').getAnimations().length, '色调切换只改变滤镜和指示器')
  tools.children[1].click()
  await until(() => slider.getAttribute('aria-valuenow') === '100' &&
    toggle.getAttribute('aria-checked') === 'true' && !find('.photo-view img').style.filter.includes('grayscale'), '重置照片')
  const month = find('.rdp-caption_label').textContent
  find('.rdp-button_next').click()
  await until(() => find('.rdp-caption_label').textContent !== month &&
    !find('.rdp-month[aria-hidden]'), '翻页后移除旧月份')
  key(doc(), 'k', { ctrlKey: true })
  await until(() => find('[role=combobox]'), '键盘打开搜索')
  const search = find('[role=combobox]')
  const setter = Object.getOwnPropertyDescriptor(win.HTMLInputElement.prototype, 'value').set
  setter.call(search, 'button')
  search.dispatchEvent(new win.Event('input', { bubbles: true }))
  await until(() => doc().querySelectorAll('[role=option]').length === 1, '搜索结果')
  key(search, 'Enter')
  await until(() => find('[data-demo=button] button') && !find('[role=dialog]'), '键盘跳转')
  const button = find('[data-demo=button] button')
  button.click()
  await frameReady()
  check(button.textContent === '已收藏', '组件交互')
  find('button[aria-label="重置示例"]').click()
  await frameReady()
  check(find('[data-demo=button] button').textContent === '收藏', '重置示例')
  log('交互配置')
  const edit = (input, value) => {
    setter.call(input, value)
    input.dispatchEvent(new win.Event('input', { bubbles: true }))
  }
  function checkTransition(changing, stable) {
    const reduced = win.matchMedia('(prefers-reduced-motion: reduce)').matches
    const fades = selector => find(selector).getAnimations().some(animation =>
      animation.effect.getKeyframes().some(frame => 'opacity' in frame))
    check(fades(changing) !== reduced && !fades(stable), changing + ' 仅变化区域淡入，遵守减少动效设置')
  }
  const currentCode = () => find('.live-code code')?.textContent || ''
  find('.live-actions [aria-expanded]').click()
  const changeImports = () => find('.entry-mode [role=switch]').click()
  await until(() => currentCode().includes("from 'zoxui/ui/button'"), '按需引入当前组件')
  changeImports()
  await until(() => currentCode().includes("from 'zoxui'"), '切换到统一入口')
  changeImports()
  await until(() => currentCode().includes("from 'zoxui/ui/button'"), '切换回按需引入')
  const label = find('[data-control=label] input')
  edit(label, '标记 <草稿> & "发布"')
  await until(() => currentCode().includes('标记 <草稿>') &&
    find('[data-demo=button] button').textContent === label.value, '预览与代码同步')
  find('[data-control=disabled] [role=switch]').click()
  await until(() => find('[data-demo=button] button').disabled && currentCode().includes('disabled={true}'), '开关与源码联动')
  key(find('.play-presets [role=tab]:nth-child(3)'), 'Enter')
  await until(() => find('[data-demo=button] .zx-button-icon') && currentCode().includes('variant="outline"'), '切换预设')
  checkTransition('[data-demo=button]', '.config-panel')
  check(!find('[data-demo=button] button').disabled && label.value === '收藏', '预设不继承其他配置')
  check(find('[data-control=icon] [role=switch]').disabled, '纯图标预设锁定图标开关')
  find('button[aria-label="重置示例"]').click()
  await until(() => find('[data-demo=button] button').textContent === '收藏' &&
    currentCode().includes('variant="default"'), '重置预设与代码')
  const codeButton = find('.live-actions [aria-expanded]')
  const codePanel = doc().getElementById(codeButton.getAttribute('aria-controls'))
  codeButton.click()
  await until(() => codePanel.inert, '收起源码时立即移出焦点顺序')
  codeButton.click()
  await until(() => !codePanel.inert && currentCode(), '快速反向展开源码')
  codeButton.click()
  await until(() => codePanel.hidden, '收起后移除高亮内容')
  check(!currentCode(), '无滞留的源码节点')
  const filter = find('#api input[type=search]')
  edit(filter, 'click')
  await until(() => doc().querySelectorAll('.api-table tbody tr').length === 1, '搜索回调')
  check(find('.api-table tbody strong')?.textContent === 'onClick', '查找事件名称')
  edit(filter, '未登记的属性')
  await until(() => find('#api .no-results button'), '属性搜索空结果')
  find('#api .no-results button').click()
  await until(() => !filter.value, '清除属性搜索')
  key(doc(), 'k', { metaKey: true })
  await until(() => find('.quick-search input'), '从配置页打开快捷搜索')
  const propertySearch = find('.quick-search input')
  edit(propertySearch, '没有这项 zzx')
  await until(() => find('.quick-search .zx-empty'), '搜索无结果')
  key(propertySearch, 'Escape')
  await until(() => !propertySearch.value && doc().activeElement === propertySearch &&
    find('.quick-search')?.dataset.state === 'open', 'Esc 清空并保留搜索焦点')
  edit(propertySearch, 'TabsList.')
  const props = () => doc().querySelectorAll('.quick-search [role=option]')
  await until(() => props().length > 1, '查找同一组件的多个属性')
  key(propertySearch, 'ArrowDown')
  await until(() => props()[1].ariaSelected === 'true', '同名结果可以逐项选择')
  edit(propertySearch, 'TabsList.variant')
  await until(() => find('.quick-search [role=option] span')?.textContent === 'TabsList.variant', '按子组件查找属性')
  key(propertySearch, 'Enter')
  await until(() => !find('.quick-search') && find('[data-demo=tabs]'), '跳转属性')
  const target = doc().getElementById('api-TabsList.variant')
  await until(() => target?.contains(doc().activeElement), '搜索关闭后聚焦属性')
  const rect = target.getBoundingClientRect()
  check(rect.top > 66 && rect.bottom < win.innerHeight && target.hasAttribute('data-current'), '定位并突出匹配行')
  await checkDocNavigation()
  log('文档导航与组件文档')
  for (const item of componentData) {
    const path = '/components/' + item.slug
    const selector = '[data-demo="' + item.slug + '"]'
    await visit(path, selector)
    await until(() => !find(selector).textContent.includes('正在加载') && find('#usage .code-view:last-child code'), '示例加载 ' + path)
    await responsive(path)
    await accessibility(path)
    check(find('#usage .code-view:last-child code')?.textContent.includes("from 'zoxui/ui/"), '示例源码 ' + item.name)
    check(doc().querySelectorAll('[data-control]').length >= 2, '可配置参数 ' + item.name)
    check(doc().querySelectorAll('.play-presets [role=tab]').length >= 3, '预设示例 ' + item.name)
    check(doc().querySelectorAll('.api-table tbody tr').length === item.props.length, '属性表完整 ' + item.name)
    check(doc().querySelectorAll('#keyboard kbd').length >= (item.keyboard?.length ?? 0), '快捷键 ' + item.name)
    check(doc().querySelectorAll('.example-grid .example').length >= 2, '分场景示例 ' + item.name)
    if (item.slug === 'tabs' || item.slug === 'menu') {
      const strip = find('#example-floating [data-floating]')
      const plate = win.getComputedStyle(strip, '::after')
      check((plate.content === 'none' || (plate.inset === '0px' && plate.zIndex === '-2' && plate.backgroundImage === 'none')) &&
        win.getComputedStyle(strip).translate === 'none',
        '悬浮栏无触点光层或整栏位移 ' + item.name)
    }
    if (item.slug === 'tabs') {
      const editor = find('#example-controlled input')
      const split = find('#example-controlled [role=tablist]')
      check(split.offsetWidth === editor.offsetWidth &&
        Math.abs(split.children[0].offsetWidth - split.children[1].offsetWidth) <= 1, '等分两项并对齐输入框')
      edit(editor, '真相')
      key(split.children[1], 'Enter')
      await until(() => split.children[1].ariaSelected === 'true', '切换搜索范围')
      check(find('#example-controlled input') === editor && editor.value === '真相' &&
        !editor.closest('[role=tabpanel]').getAnimations().length, '复用编辑器、保留输入且不重播淡入')

      const list = find('#example-vertical [role=tablist]')
      const [first, , last] = list.children
      const marker = win.getComputedStyle(list, '::before')
      const aligned = tab => {
        const { m42, m22 } = new win.DOMMatrix(marker.transform)
        const liquid = win.getComputedStyle(list).getPropertyValue('--zx-light')
        return Math.abs(m42 - tab.offsetTop) < .5 && (liquid
          ? m22 === 1 && Math.abs(parseFloat(marker.width) - tab.offsetWidth) < 1
          : m22 > .4 && m22 < .9 && parseFloat(marker.width) === 3)
      }
      first.focus()
      for (const [keyName, target] of [['ArrowDown', last], ['ArrowUp', first]]) {
        key(doc().activeElement, keyName)
        await until(() => doc().activeElement === target && target.ariaSelected === 'true' && aligned(target), '跳过禁用标签并移动指示线 ' + keyName)
        const focus = win.getComputedStyle(target)
        if (target.matches(':focus-visible')) {
          check(parseFloat(focus.outlineOffset) <= -parseFloat(focus.outlineWidth) &&
            parseFloat(focus.borderRadius) > 0, '竖排选项卡键盘焦点框完整收在标签内 ' + keyName)
        }
        const range = doc().createRange()
        range.selectNodeContents(find('#example-vertical [role=tabpanel][data-state=active] [data-slot=text]'))
        const text = range.getBoundingClientRect()
        const label = first.getBoundingClientRect()
        check(Math.abs(text.top + text.height / 2 - label.top - label.height / 2) <= 2, '垂直标签与正文首行对齐')
      }
    }
    if (item.slug === 'menu') {
      const local = find('#example-basic [data-slot=menu]')
      const header = find('.main-head')
      const active = find('.zx-docs-sidebar [aria-current]')
      const url = win.location.href
      const row = local.querySelectorAll('button')
      const otherTitle = find('#example-bottom [role=status]').textContent
      row[1].click()
      await until(() => row[1].ariaCurrent && find('#example-basic [role=status]').textContent.includes('七里滨'),
        '局部菜单与预览正文联动')
      check(find('.main-head') === header && find('.zx-docs-sidebar [aria-current]') === active &&
        win.location.href === url && find('#example-bottom [role=status]').textContent === otherTitle,
        '示例互相独立且不会改变站点导航和网址')
      const collapsed = find('#example-collapsed [data-slot=menu]')
      const icons = collapsed.querySelectorAll('button')
      icons[0].focus()
      key(icons[0], 'ArrowDown')
      check(doc().activeElement === icons[2] && icons[2].ariaLabel === '收藏', '收起时图标保留名称并跳过禁用项')
      key(icons[2], 'ArrowDown')
      check(doc().activeElement === icons[0], '循环聚焦')
      const parent = find('#example-sidebar [aria-expanded=false]')
      parent.click()
      await until(() => parent.ariaExpanded === 'true' && doc().querySelectorAll('#example-sidebar [role=group]').length === 1, '手风琴只展开一组')
      const branch = find('#example-submenu [aria-expanded=true]')
      branch.focus()
      key(branch, 'ArrowDown')
      const child = find('#example-submenu [role=group] button')
      check(doc().activeElement === child, '方向键进入子菜单')
      key(child, 'Escape')
      await until(() => branch.ariaExpanded === 'false' && doc().activeElement === branch && !child.isConnected, '收起子菜单后焦点回到父级')
      const slide = find('#example-drag .zx-nav-row')
      slide.scrollIntoView({ block: 'center', behavior: 'instant' })
      await frameReady()
      const [show, talk, studio] = slide.children
      const activity = find('#example-drag [role=status]')
      const point = (type, target) => {
        const rect = target.getBoundingClientRect()
        show.dispatchEvent(new win.PointerEvent(type, {
          pointerType: 'touch', pointerId: 1, isPrimary: true, bubbles: true, clientX: rect.x + rect.width / 2,
        }))
      }
      point('pointerdown', show)
      point('pointermove', studio)
      await until(() => studio.hasAttribute('data-preview'), '移动玻璃板预览目标')
      check(talk.disabled && show.ariaCurrent && activity.textContent.includes('纸上的海'), '手指未松开时保留原栏目内容')
      point('pointerup', studio)
      await until(() => studio.ariaCurrent && activity.textContent.includes('植物拓印'), '手指松开后切换栏目')
      check(slide.firstElementChild === show && slide.lastElementChild === studio && !slide.hasAttribute('data-sliding'),
        '栏目顺序保持不变，释放后清理手势')
      await frameReady()
      await checkMenuGeometry(doc(), '拖动后', check)
      const split = find('#example-split .zx-nav-row')
      const gap = split.children[2].getBoundingClientRect().left - split.children[1].getBoundingClientRect().right
      check(gap > 100, '分栏菜单两端分开')
      const mark = find('#example-brand [aria-pressed]')
      mark.click()
      await until(() => mark.ariaPressed === 'true', '操作区可收藏当前路线')
      find('#example-brand [data-key=sea]').click()
      await until(() => mark.ariaPressed === 'false', '不同路线分别保存收藏状态')
      check(!find('.example-grid [data-slot=top-nav]') && !find('.example-grid .zx-nav-sheet'), '预览不创建站点顶栏或窗口抽屉')
    }
    if (item.slug === 'auto-complete') {
      const input = find('#example-disabled input')
      input.focus()
      await until(() => input.ariaExpanded === 'true' && find('[role=listbox]'), '聚焦显示建议')
      key(input, 'ArrowDown')
      await until(() => find('[role=option][aria-selected=true]')?.textContent === '东京', '首项建议')
      key(input, 'ArrowDown')
      await until(() => find('[role=option][aria-selected=true]')?.textContent === '京都', '跳过禁用建议')
      key(input, 'Enter')
      await until(() => input.value === '京都' && input.ariaExpanded === 'false' && doc().activeElement === input, '自动完成回填且保留输入焦点')
      const email = find('#example-email input')
      email.focus()
      edit(email, 'sora')
      await until(() => find('[role=listbox]')?.textContent.includes('sora@icloud.com'), '外部筛选更新建议')
      key(email, 'Escape')
      await until(() => email.ariaExpanded === 'false', '关闭邮箱建议')
      email.click()
      await until(() => email.ariaExpanded === 'true', '再次点击打开建议')
      email.blur()
      const title = find('#example-basic input')
      title.focus()
      title.dispatchEvent(new win.CompositionEvent('compositionstart', { bubbles: true }))
      edit(title, 'cheng')
      await until(() => title.ariaExpanded === 'false', '中文输入过程中暂不弹出建议')
      edit(title, '城')
      title.dispatchEvent(new win.CompositionEvent('compositionend', { bubbles: true, data: '城' }))
      await until(() => title.ariaExpanded === 'true' && find('[role=listbox]')?.textContent.includes('天空之城'), '中文输入结束刷新建议')
      title.blur()
    }
    if (item.slug === 'tree') {
      const tree = find('#example-basic [role=tree]')
      const cursor = () => doc().getElementById(tree.getAttribute('aria-activedescendant'))
      const focusedName = () => cursor()?.firstElementChild?.textContent
      tree.focus()
      key(tree, 'ArrowDown')
      await until(() => focusedName() === '新宿御苑', '树形目录移动焦点')
      check(cursor().ariaSelected === 'false', '移动焦点不改变树形目录选择')
      key(tree, 'Enter')
      await until(() => cursor().ariaSelected === 'true', '键盘选中树节点')
      key(tree, 'ArrowLeft')
      await until(() => focusedName() === '新宿', '回到上一级目录')
      key(tree, 'ArrowLeft')
      const duration = durationMs(win.getComputedStyle(tree), 'fast')
      if (duration) {
        await until(() => cursor().ariaExpanded === 'false', '收起树节点')
        const fold = cursor().getAnimations({ subtree: true }).find(a => a.effect.getKeyframes().some(frame => frame.height))
        checkExitMotion(fold, duration, '收起子树')
      }
      await until(() => cursor().ariaExpanded === 'false' && !tree.textContent.includes('新宿御苑'), '收起时卸载子树')
    }
    if (item.slug === 'anchor' || item.slug === 'back-top' || item.slug === 'scroll-area') {
      const area = find('#example-basic [data-slot=scroll-area]')
      const top = win.scrollY
      const url = win.location.href
      if (item.slug === 'anchor') {
        const link = find('#example-basic [data-slot=anchor] a:last-child')
        link.click()
        await until(() => area.scrollTop > 0 && link.ariaCurrent === 'location', '锚点滚动并同步当前章节')
      } else {
        check(!find('#example-basic [data-slot=back-top]'), '滚动前不显示返回按钮')
        area.scrollTop = area.scrollHeight
        if (item.slug === 'back-top') {
          await until(() => find('#example-basic [data-slot=back-top]'), '超过阈值显示返回按钮')
          find('#example-basic [data-slot=back-top]').click()
          await until(() => area.scrollTop === 0 && !find('#example-basic [data-slot=back-top]'), '局部返回顶部')
        } else check(area.scrollTop > 0, '正文可以独立滚动')
      }
      check(win.scrollY === top && win.location.href === url, '局部滚动不移动页面或修改地址 ' + item.slug)
    }
    if (item.slug === 'search-input') {
      const field = find('#example-basic [role=combobox]')
      const options = id => doc().querySelectorAll('#example-' + id + ' [role=option]')
      field.focus()
      const top = field.getBoundingClientRect().top
      edit(field, '篮球')
      await until(() => options('basic').length === 1, '按台词筛选')
      key(field, 'ArrowDown')
      await until(() => field.getAttribute('aria-activedescendant') === options('basic')[0].id, '方向键高亮结果')
      key(field, 'Enter')
      await until(() => field.value === '教练，我想打篮球。', '确认选中台词')
      key(field, 'Escape')
      await until(() => options('basic').length === 3, '恢复台词列表')
      edit(field, '爱瑠')
      await until(() => options('basic').length === 1, '按角色查找')
      options('basic')[0].click()
      await until(() => field.value === '我很好奇！', '点击回填台词')
      check(doc().activeElement === field && Math.abs(field.getBoundingClientRect().top - top) < 1, '搜索时保持位置和焦点')
      const box = find('#example-photo input')
      box.focus()
      edit(box, '雪山')
      await until(() => options('photo').length === 1 && options('photo')[0].querySelector('strong').textContent === '雪山日出', '在相册中搜索照片')
      key(box, 'Escape')
      await until(() => !box.value && options('photo').length === 3, '清空后恢复相册')
      check(doc().activeElement === box, '清空后搜索框保留焦点')
    }
    if (item.slug === 'card' || item.slug === 'toolbar') {
      const preset = label => Array.from(doc().querySelectorAll('.play-presets [role=tab]'))
        .find(tab => tab.textContent === label)
      key(preset('液态玻璃'), 'Enter')
      const surface = selector + ' [data-variant=liquid]'
      await until(() => find(surface) && find('[data-control=refraction] [role=slider]'), '切换到液态玻璃')
      const css = win.getComputedStyle(find(surface))
      const reduced = win.matchMedia('(prefers-reduced-transparency: reduce), (forced-colors: active), (prefers-contrast: more)').matches
      const value = name => find('[data-control=' + name + '] [role=slider]')?.getAttribute('aria-valuenow')
      const dark = doc().documentElement.classList.contains('dark')
      const blur = '0.25'
      const filter = 'blur(' + blur + 'px)'
      await until(() => reduced ? css.backdropFilter === 'none' : css.backdropFilter.includes(filter), '玻璃滤镜')
      check(!find(surface).style.getPropertyValue('--zx-shine') && !find(surface).style.getPropertyValue('--zx-backdrop'),
        '演示沿用默认玻璃参数')
      check(value('refraction') === '8', '默认折射距离')
      check(find('[data-control=refraction] [role=slider]').getAttribute('aria-valuetext') === '自动', '未固定折射距离')
      find('#playground .config-disclose').click()
      await until(() => find('[data-control=shine] [role=slider]'), '打开高光配置')
      check(Array.from(doc().querySelectorAll('.config-range')).every(row => row.scrollWidth <= row.clientWidth + 1),
        '自动值和数值留在滑块行内')
      check(value('shine') === '70', '静态亮边的默认强度')
      check(value('saturation') === '100', '保留原图饱和度')
      key(find('[data-control=shine] [role=slider]'), 'Home')
      await until(() => find(surface).style.getPropertyValue('--zx-shine') === '0', '手动关闭高光')
      if (!reduced) check(Number(css.getPropertyValue('--zx-shine')) === 0, '可关闭静态亮边')
      find('#playground .config-disclose').click()
      check(value('tint') === (dark ? '7' : '4') && !find(surface).style.getPropertyValue('--zx-tint'), '底色跟随主题')
      check(value('blur') === blur, '默认模糊半径')
      key(preset('照片背景'), 'Enter')
      await until(() => value('blur') === '6' && value('tint') === '18', '照片背景预设')
      check(!find(surface).style.getPropertyValue('--zx-shine'), '照片预设沿用默认亮边')
      key(preset('全透'), 'Enter')
      await until(() => value('tint') === '0' && value('blur') === '0', '全透预设')
      const clear = win.getComputedStyle(find(surface))
      check(!find(surface).style.getPropertyValue('--zx-shine'), '切换预设恢复默认亮边')
      check(reduced ? clear.backdropFilter === 'none' :
        clear.backdropFilter.includes('blur(0px)') && clear.backgroundImage === 'none' &&
        clear.getPropertyValue('--zx-backdrop').includes('saturate(100%)'), '全透预设保留原色和清晰度')
      const slider = find('[data-control=refraction] [role=slider]')
      key(slider, 'End')
      const currentFilter = () => {
        const id = find(surface).style.getPropertyValue('--zx-lens').match(/#([\w-]+)/)?.[1]
        return id && doc().getElementById(id)
      }
      await until(() => value('refraction') === '24', '调整折射强度')
      if (reduced) check(!currentFilter(), '实色模式不创建不可见的折射滤镜')
      else await until(() => currentFilter()?.querySelector('feDisplacementMap')?.getAttribute('scale') === '48', '折射距离生效')
      const lens = currentFilter()
      key(preset('毛玻璃'), 'Enter')
      await until(() => find(selector + ' [data-variant=glass]') && !find('[data-control=refraction]'), '切换到毛玻璃')
      check(value('tint') === (dark ? '77' : '73'), '毛玻璃底色跟随主题')
      check(!lens?.isConnected && !find(selector + ' [data-variant=glass]').style.getPropertyValue('--zx-lens'), '切换到毛玻璃释放折射滤镜')
    }
    if (item.slug === 'number-input') {
      const group = find('#example-step')
      const input = group.querySelector('input')
      const plus = group.querySelector('button[aria-label=增加]')
      plus.click()
      check(input.value === '2', '小数步长')
      for (let i = 0; i < 6; i++) plus.click()
      check(input.value === '4', '步进不超过上限')
      const controlled = find('#example-controlled')
      controlled.querySelector('button[aria-label=减少]').click()
      await until(() => controlled.querySelector('[role=status]').textContent.includes('10'), '数字步进更新受控值')
      edit(controlled.querySelector('input'), '')
      await until(() => controlled.textContent.includes('不提醒'), '数字清空返回空值')
    }
    if (item.slug === 'date-picker') {
      const trigger = find('#example-form [data-slot=date-picker]')
      const submitted = () => new win.FormData(trigger.closest('form')).get('deadline')
      trigger.focus()
      trigger.click()
      await until(() => find('.zx-popover .rdp-day_button:focus'), '日期选择聚焦日历')
      find('.zx-popover .rdp-day_button:focus').click()
      await until(() => !find('.zx-popover') && doc().activeElement === trigger, '选完日期恢复焦点')
      check(/^\d{4}-\d\d-\d\d$/.test(submitted()), '日期表单使用本地日期')
      trigger.click()
      await until(() => find('.zx-popover > .zx-button'), '重新打开已选日期')
      find('.zx-popover > .zx-button').click()
      await until(() => !find('.zx-popover') && submitted() === '', '清空已选日期')
    }
    if (item.slug === 'motion') {
      const demo = find('#example-detail')
      const rows = demo.querySelectorAll('.example-demo button')
      const panel = () => demo.querySelector('[role=region]')
      const reduced = win.matchMedia('(prefers-reduced-motion: reduce)').matches
      for (const row of [rows[1], rows[2]]) {
        row.click()
        await until(panel, '从选中项展开详情')
        const animation = panel().getAnimations().find(a => a.effect.getKeyframes().some(frame => frame.clipPath))
        check((reduced ? !animation : animation?.effect.getTiming().duration === durationMs(win.getComputedStyle(panel()), 'slow')) && panel().ariaLabel === row.textContent &&
          doc().activeElement === panel() && !!row.closest('[inert]'), '仅详情层按来源展开并接管焦点')
        if (row === rows[1]) {
          await animation?.finished
          key(panel(), 'Escape', { isComposing: true })
          await frameReady()
          check(!!panel() && !panel().getAnimations().length, '输入法取消选字时保留详情')
          panel().querySelector('button').click()
          if (!reduced) {
            const exit = panel().getAnimations().find(a => a.effect.getKeyframes().some(frame => frame.clipPath))
            checkExitMotion(exit, durationMs(win.getComputedStyle(panel()), 'normal'), '详情返回')
            check(exit?.effect.getKeyframes().at(-1).opacity === '0', '详情移除前已显露原条目')
          }
        } else key(panel(), 'Escape')
        await until(() => !panel() && doc().activeElement === row && !row.closest('[inert]'), '详情收回原条目，恢复焦点')
      }
    }
    if (item.slug === 'breadcrumb') {
      const nav = find('#example-compact nav')
      const links = () => nav.querySelectorAll('a').length
      check(links() === 1 && nav.querySelector('[aria-current=page]'), '面包屑保留首页和当前页')
      nav.querySelector('button').click()
      await until(() => links() === 3, '展开中间路径')
    }
    if (item.slug === 'steps') {
      const steps = find('#example-change [data-slot=steps]')
      const buttons = steps.querySelectorAll('button')
      buttons[0].click()
      await until(() => buttons[0].getAttribute('aria-current') === 'step', '切换当前步骤')
      check(buttons[2].disabled, '禁止跳转到未开放的步骤')
    }
    if (item.slug === 'alert') {
      find(selector + ' [aria-label=关闭提示]').click()
      await until(() => !find(selector + ' [role=status]'), '关闭提示')
    }
    if (item.slug === 'spinner') {
      check(find(selector + ' [role=status]').getAttribute('aria-label'), '加载指示有可访问名称')
      find('[data-control=animate] [role=switch]').click()
      await until(() => !find(selector + ' .zx-spinner'), '关闭加载动效')
    }
    if (item.slug === 'popconfirm') {
      const trigger = find(selector + ' button')
      for (const action of ['Escape', '取消', '确认']) {
        trigger.focus()
        trigger.click()
        await until(() => find('[data-slot=popconfirm] button') === doc().activeElement, '优先聚焦取消操作')
        if (action === 'Escape') key(doc(), 'Escape')
        else find('[data-slot=popconfirm] button:' + (action === '确认' ? 'last-child' : 'first-child')).click()
        await until(() => !find('[data-slot=popconfirm]') && doc().activeElement === trigger, '确认浮层焦点回退')
        if (action !== 'Escape') check(find(selector).textContent.includes('已' + action), '确认浮层 ' + action)
      }
    }
    if (item.slug === 'empty') {
      find(selector + ' .zx-empty button').click()
      await until(() => find(selector).textContent.includes('恢复筛选'), '清除筛选')
      find(selector + ' button').click()
      await until(() => find(selector + ' .zx-empty-icon'), '恢复空状态')
    }
    if (item.slug === 'select') {
      const trigger = find('#example-basic .zx-select-trigger')
      const base = win.getComputedStyle(trigger).backgroundColor
      trigger.focus()
      key(trigger, 'Enter')
      await until(() => find('[role=option][data-highlighted]'), '键盘打开选择器')
      const option = find('[role=option][data-highlighted]')
      const highlight = win.getComputedStyle(option)
      await Promise.allSettled([...option.getAnimations(), ...trigger.getAnimations()].map(a => a.finished))
      const idle = win.getComputedStyle(find('[role=option]:not([data-highlighted])'))
      check(highlight.backgroundColor === 'rgba(0, 0, 0, 0)' && highlight.color !== idle.color &&
        highlight.fontWeight === idle.fontWeight, '键盘高亮强调文字，保持底色和字宽')
      check(highlight.outlineStyle === 'none' || highlight.outlineColor === 'rgba(0, 0, 0, 0)', '普通模式无额外描边')
      const css = win.getComputedStyle(trigger)
      check(css.backgroundColor === base, '选择器展开保持底色')
      check(css.borderTopWidth === '0px' && !css.boxShadow.includes('inset'), '选择器展开时无内描边')
      key(option, 'Escape')
      await until(() => !find('[role=listbox]') && doc().activeElement === trigger, '关闭后聚焦选择器')
    }
    if (item.slug === 'input') {
      frame.width = 1440
      await frameReady()
      check(find('#example-basic').offsetTop === find('#example-controlled').offsetTop, '宽屏同排显示两个输入示例')
      for (const id of ['basic', 'controlled', 'basic']) {
        const link = find('.zx-outline a[href="#example-' + id + '"]')
        link.click()
        await until(() => link.ariaCurrent === 'location', '同排定位 ' + id)
      }
      frame.width = 1280
      await frameReady()
      const open = find('.example-heading button[aria-expanded]')
      open.click()
      await until(() => find('.example-grid pre code')?.textContent.includes('zoxui/ui/input'), '单独查看输入框代码')
      check(doc().querySelectorAll('.example-grid pre').length === 1, '只挂载展开的代码')
      open.click()
      check(!find('[data-control=readOnly]'), '默认收起进阶选项')
      find('.config-disclose').click()
      await until(() => find('[data-control=readOnly] [role=switch]'), '展开更多配置')
      find('[data-control=readOnly] [role=switch]').click()
      await until(() => find(selector + ' input').readOnly, '切换只读')
    }
    if (item.slug === 'pagination') {
      const example = find('#example-composition')
      const field = example.querySelector('input')
      example.querySelector('button[aria-label=下一页]').click()
      await until(() => example.textContent.includes('夜景摄影'), '本地翻页')
      edit(field, '基础')
      await until(() => example.textContent.includes('色彩基础'), '搜索后回到第一页')
      edit(field, '不存在的课程')
      await until(() => example.textContent.includes('没有匹配的课程'), '筛选空结果')
      example.querySelector('[data-slot=empty] button').click()
      await until(() => !field.value && doc().activeElement === field, '清除筛选并返回输入框')
    }
    if (item.slug === 'progress') {
      const thumb = find('[data-control=value] [role=slider]')
      key(thumb, 'ArrowRight')
      await until(() => find(selector + ' [role=progressbar]').getAttribute('aria-valuenow') === '61', '配置进度值')
      find('[data-control=pending] [role=switch]').click()
      await until(() => !find(selector + ' [role=progressbar]').hasAttribute('aria-valuenow'), '切换未知进度')
    }
    if (item.slug === 'settings-group') {
      const toggle = find(selector + ' [role=switch]')
      find(selector + ' .zx-setting > span').click()
      await until(() => toggle.getAttribute('aria-checked') === 'false', '整行切换设置')
    }
    if (item.slug === 'dialog') {
      find(selector + ' button').click()
      await until(() => find('[role=dialog] input'), '打开对话框')
      key(doc(), 'Escape')
      await until(() => !find('[role=dialog]'), '关闭对话框')
    }
    await verifyExample(item.slug, { doc: doc(), find, check, until, key, frameReady })
    // Exercise the live controls at the narrowest viewport, including all presets.
    frame.width = 320
    await frameReady()
    const presets = Array.from(doc().querySelectorAll('.play-presets [role=tab]'))
    for (const tab of presets) {
      presetsChecked++
      key(tab, 'Enter')
      await until(() => tab.ariaSelected === 'true', path + ' 切换预设 ' + tab.textContent)
      await frameReady()
      const stage = find('.play-stage')
      const preview = find(selector)
      const context = path + ' ' + tab.textContent
      check(stage?.scrollWidth <= stage?.clientWidth + 1 && preview?.scrollWidth <= preview?.clientWidth + 1,
        context + ' 预览和配置不超宽')
      const bounds = tab.parentElement.getBoundingClientRect()
      const rect = tab.getBoundingClientRect()
      check(rect.left >= bounds.left - .5 && rect.right <= bounds.right + .5 &&
        rect.top >= bounds.top - .5 && rect.bottom <= bounds.bottom + .5, context + ' 选中的预设完整可见')
    }
    frame.width = 1280
    await frameReady()
  }
  log('设计、安装与使用指南')
  for (const path of ['/docs', '/docs/installation', '/agent', '/design', '/components', '/layouts']) {
    await visit(path, path === '/docs' ? '#overview' : 'a[aria-current][href="' + path + '"]')
    if (path === '/docs/installation') {
      const lite = find('#install [role=switch]')
      lite.click()
      await until(() => find('#install a[download]').href.endsWith('-lite.tgz') && find('#install code').textContent.includes('-lite.tgz'), '轻量包下载与安装命令同步')
      lite.click()
      await until(() => !find('#install a[download]').href.endsWith('-lite.tgz'), '切回完整包')
    }
    if (path === '/design') {
      await until(() => find('#animation .zx-badge'), '动效示例就绪')
      checkTypeScale()
      find('.zx-outline a[href="#controls"]').click()
      await until(() => find('.zx-outline [aria-current="location"]')?.hash === '#controls', '目录切换到控件尺寸')
      for (const [index, height] of [[2, 48], [0, 32], [1, 40]]) {
        const select = find('#controls [role=combobox]')
        key(select, 'Enter')
        await until(() => find('[role=listbox] [role=option]'), '打开控件尺寸')
        await checkMenuGeometry(doc(), '选择尺寸', check)
        key(doc().querySelectorAll('[role=listbox] [role=option]')[index], 'Enter')
        await until(() => !find('[role=listbox]') && select.offsetHeight === height, '应用尺寸 ' + height)
        const controls = doc().querySelectorAll('#controls .zx-field, #controls .zx-button')
        check(controls.length === 3 && Array.from(controls).every(item => item.offsetHeight === height), '同一行控件高度一致 ' + height)
      }
      await checkAppearance()
      const glass = find('#material [data-variant=liquid]')
      glass.scrollIntoView({ block: 'center' })
      const slider = find('#material [role=slider]')
      if (win.getComputedStyle(glass).backdropFilter !== 'none') {
        await until(() => find('#material img').naturalWidth, '加载背景图片')
        key(slider, 'Home')
        await until(() => glass.dataset.zxInk === 'light', '照片变暗后文字变亮')
        check(glass.style.getPropertyValue('--zx-lens'), '照片保留边缘折射')
        key(slider, 'End')
        await until(() => glass.dataset.zxInk === 'dark', '照片变亮后文字变暗')
        const [photo, white, gray, dark] = doc().querySelectorAll('#material [role=tab]')
        for (const background of [dark, white, gray]) {
          key(background, 'Enter')
          const ink = background === dark ? 'light' : 'dark'
          await until(() => background.ariaSelected === 'true' && glass.isConnected &&
            glass.dataset.zxInk === ink && !glass.style.getPropertyValue('--zx-lens'),
            '纯色背景更新文字并移除折射 ' + background.textContent)
          if (background === white) {
            check(win.getComputedStyle(find('.material-scene')).backgroundColor === 'rgb(255, 255, 255)' &&
              !find('#material img'), '纯白预览移除底图')
            const surface = win.getComputedStyle(glass)
            check(surface.boxShadow.includes('inset') && surface.backgroundImage === 'none' &&
              win.getComputedStyle(glass, '::after').content === 'none', '纯白底保留静态边缘，中心不铺渐变')
          }
        }
        key(photo, 'Enter')
        await until(() => glass.style.getPropertyValue('--zx-lens'), '切回照片恢复折射')
        check(find('#material [role=slider]').ariaValueNow === slider.ariaValueNow, '切换背景保留照片亮度')
      }
      check(slider.getAttribute('aria-valuetext') === slider.getAttribute('aria-valuenow') + '%', '亮度滑块读出百分比')
      win.scrollTo(0, 0)
    }
    if (path === '/layouts') await until(() => find('.layout-browser'), '模板目录就绪')
    await responsive(path)
    await accessibility(path)
  }
  log('布局页面')
  await until(() => find('.frame-box iframe'), '布局浏览器启动')
  const galleryFrame = find('.frame-box iframe')
  await until(() => galleryFrame.contentDocument?.querySelector('[data-example="landing"]'), '预览启动')
  const context = galleryFrame.contentDocument
  const panel = find('.layout-tabs [role=tabpanel]')
  for (const index of [1, 2, 0]) {
    key(doc().querySelectorAll('.layout-tabs [role=tab]')[index], 'Enter')
    const slug = layouts[index].slug
    await until(() => galleryFrame.contentDocument?.querySelector('[data-example="' + slug + '"]'), '预览切换 ' + slug)
    check(find('.frame-box iframe') === galleryFrame && context === galleryFrame.contentDocument, '模板复用浏览上下文 ' + slug)
    check(panel === find('.layout-tabs [role=tabpanel]') && !panel.getAnimations().length &&
      !galleryFrame.getAnimations().length, '模板切换保留预览和外框，不播放整块动画 ' + slug)
  }
  find('[aria-label="手机预览"]').click()
  await until(() => galleryFrame.offsetWidth === 390, '切换手机预览')
  find('[aria-label="桌面预览"]').click()
  await until(() => galleryFrame.offsetWidth > 900, '切换桌面预览')
  find('button[aria-label="源码"]').click()
  const templateCode = () => find('.layout-code')?.textContent ?? ''
  await until(() => templateCode().includes("from 'zoxui/blocks/landing'"), '按需引入模板')
  find('.layout-code [role=switch]').click()
  await until(() => templateCode().includes('zoxui/blocks/landing.css') && templateCode().includes("from 'zoxui'"), '切回统一入口')
  find('button[aria-label="预览"]').click()
  await until(() => galleryFrame.offsetWidth > 900, '回到预览')
  check(galleryFrame.contentDocument === context, '查看源码保留预览状态')
  find('button[aria-label="设计参考"]').click()
  await until(() => find('.layout-sources a'), '查看设计参考')
  key(doc(), 'Escape')
  await until(() => !find('.layout-sources'), '关闭设计参考')
  for (const { slug } of layouts) {
    const detail = '/layouts/' + slug
    await visit(detail, '.frame-box iframe[src="/preview/' + slug + '"]')
    await responsive(detail)
    await accessibility(detail)
    const path = '/preview/' + slug
    await visit(path, '[data-example="' + slug + '"] [data-slot=' + (slug === 'top-nav' ? 'top-nav' : slug + '-layout') + ']')
    if (mode) doc().documentElement.classList.toggle('dark', mode === 'dark')
    await responsive(path)
    await accessibility(path)
    for (const trigger of doc().querySelectorAll('.zx-drawer-menu, .zx-docs-menu, .zx-top-nav-menu')) {
      await checkNavigationResize(path, trigger)
    }
    if (slug === 'landing') {
      check(doc().querySelectorAll('.zx-product-photo img').length === 1, '首屏只加载当前材质')
      for (const [label, file] of [['沙丘金', 'sand'], ['原色银', 'sona'], ['午夜蓝', 'navy'], ['沙丘金', 'sand']]) {
        find('[aria-label="' + label + '"]').click()
        await until(() => find('.zx-product-photo img[aria-hidden=false]').src.endsWith(file + '.webp'), '切换材质 ' + label)
        check(doc().querySelectorAll('.zx-product-photo img').length <= 2, '只保留过渡所需图片')
      }
      const photo = find('.zx-product-photo img[aria-hidden=false]')
      photo.dispatchEvent(new win.Event('error'))
      await until(() => find('.zx-product-error button') && !find('.zx-product-photo img'), '图片失败不展示其他款式')
      find('.zx-product-error button').click()
      await until(() => find('.zx-product-photo img[aria-hidden=false]')?.naturalWidth, '重新加载产品图')
      find('.zx-product-purchase button').click()
      await until(() => find('.zx-bag-item'), '加购物袋')
      find('[aria-label="增加一件沙丘金"]').click()
      await until(() => find('.zx-bag-total').textContent.includes('4,998'), '更新小计')
      key(doc(), 'Escape')
      await until(() => !find('.zx-bag'), '关闭购物袋')
      find('.zx-nav-row .zx-nav-entry:last-child').click()
      await until(() => find('.zx-product dl'), '查看技术规格')
      checkTransition('.zx-product-details', '.zx-product-photo')
    }
    if (slug === 'top-nav') {
      find('.zx-photo-cell .zx-photo-heart').click()
      await until(() => find('.zx-photo-heart[aria-pressed=true]'), '收藏图库照片')
      find('.zx-photo-open').click()
      await until(() => find('.zx-lightbox img'), '查看大图')
      find('[aria-label="下一张"]').click()
      await until(() => find('.zx-lightbox img').src.endsWith('daybreak.webp'), '下一张')
      key(doc(), 'Escape')
      await until(() => !find('.zx-lightbox'), '关闭大图')
      find('.zx-nav-row .zx-nav-entry:last-child').click()
      await until(() => doc().querySelectorAll('.zx-photo-cell').length === 1, '只看收藏')
      checkTransition('.zx-photo-grid', '.zx-top-nav')
      find('.zx-photo-open').click()
      await until(() => find('.zx-lightbox .zx-photo-heart'), '打开收藏照片')
      find('.zx-lightbox .zx-photo-heart').click()
      await until(() => !find('.zx-photo-open'), '取消最后一张收藏')
      key(doc(), 'Escape')
      await until(() => doc().activeElement === find('.zx-photo-search input'), '原触发器卸载后回到搜索框')
    }
    if (slug === 'admin') {
      const current = () => find('.zx-sales-metrics strong').textContent
      const chart = find('.zx-sales canvas')
      for (const [period, amount] of [[30, '106,815'], [7, '30,676']]) {
        find('.zx-sales-period [value="' + period + '"]').click()
        await until(() => current().includes(amount), '营业额 ' + period)
        check(chart === find('.zx-sales canvas'), '图表保留画布 ' + period)
      }
      find('.zx-order-open').click()
      await until(() => find('.zx-order-dialog'), '展开订单')
      key(doc(), 'Escape')
      await until(() => !find('.zx-order-dialog'), '关闭订单')
    }
    if (slug === 'docs' || slug === 'drawer') {
      const root = doc().documentElement
      const restore = root.hasAttribute('data-liquid')
      root.toggleAttribute('data-liquid', true)
      for (const width of [1440, 375]) {
        frame.width = width
        await frameReady()
        if (slug === 'docs') {
          const inner = find('.zx-top-nav-inner')
          const glass = win.getComputedStyle(inner, '::before')
          if (glass.content !== 'none') {
            const bounds = inner.getBoundingClientRect()
            const start = bounds.left + parseFloat(glass.left)
            const end = bounds.right - parseFloat(glass.right)
            check(find('.zx-layout-brand').getBoundingClientRect().left > start &&
              find('.zx-layout-actions').getBoundingClientRect().right < end, '顶栏内容位于玻璃内 ' + width)
          }
        } else {
          const heading = find('.zx-layout-heading')
          await checkTabGlass(win, width)
          const gap = find('.zx-mail-find').getBoundingClientRect().top - heading.getBoundingClientRect().bottom
          check(gap >= 8 && win.getComputedStyle(heading).boxShadow === 'none', '邮件工具区与列表留出间距 ' + width)
        }
      }
      root.toggleAttribute('data-liquid', restore)
      frame.width = 1280
      await frameReady()
    }
    if (slug === 'docs') {
      key(find('.zx-handbook-code [role=tab]:last-child'), 'Enter')
      await until(() => find('.zx-handbook-code [aria-selected=true]').textContent === 'TypeScript', '切换语言')
      find('.zx-search-trigger').click()
      await until(() => find('.zx-handbook-finder input'), '打开文档搜索')
      const search = find('.zx-handbook-finder input')
      Object.getOwnPropertyDescriptor(win.HTMLInputElement.prototype, 'value').set.call(search, '多值')
      search.dispatchEvent(new win.Event('input', { bubbles: true }))
      await until(() => find('.zx-handbook-finder [role=option]')?.textContent.includes('多值'), '搜索多值')
      key(search, 'Enter')
      await until(() => find('h1')?.textContent.includes('多值'), '搜索结果跳转')
    }
    if (slug === 'auth') {
      const cover = find('.zx-auth-cover')
      check(cover.offsetWidth >= 600 && cover.offsetWidth <= 690, '登录封面桌面宽度')
      if (isolated) find('form').inert = true
      const height = frame.height
      frame.height = 420
      await frameReady()
      const main = find('.zx-auth-main')
      const before = cover.getBoundingClientRect()
      find('.zx-card-footer button').click()
      await frameReady()
      check(find('h1').textContent === '注册', '注册切换')
      check(find('form').checkValidity() === false, '验证必填字段')
      await Promise.allSettled(main.getAnimations({ subtree: true }).map(a => a.finished))
      main.scrollTop = main.scrollHeight
      const after = cover.getBoundingClientRect()
      check(main.scrollTop > 0 && after.y === before.y && after.height === before.height && win.scrollY === 0 &&
        doc().documentElement.scrollHeight <= win.innerHeight + 1, '矮窗口仅表单滚动，左图和页面固定')
      frame.width = 390
      await frameReady()
      check(main.scrollHeight <= main.clientHeight + 1 && doc().documentElement.scrollHeight > win.innerHeight,
        '手机端登录注册使用单栏页面滚动')
      frame.width = 1280
      frame.height = height
      await frameReady()
    }
    if (slug === 'drawer') {
      const toggle = find('.zx-drawer-toggle')
      const compactTitle = () => {
        const size = parseFloat(win.getComputedStyle(find('.zx-layout-title')).fontSize)
        return size >= 16 && size <= 18
      }
      check(compactTitle(), '桌面邮箱标题使用紧凑字号')
      toggle.click()
      await until(() => find('.zx-drawer-sidebar').inert, '折叠后侧栏不接受焦点')
      check(!find('.zx-bottom-nav').offsetHeight, '桌面不显示第二组导航')
      toggle.click()
      await until(() => !find('.zx-drawer-sidebar').inert, '恢复侧栏')
      const bottom = find('.zx-bottom-nav nav')
      const entries = bottom.querySelectorAll('.zx-nav-entry')
      const list = find('.zx-mail-list')
      const rows = doc().querySelectorAll('.zx-mail-row')
      const last = rows[rows.length - 1]
      const hit = rect => doc().elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)
      const reading = () => find('.zx-inbox').dataset.reading === 'true'
      const height = frame.height
      frame.height = 568
      for (const width of [320, 375]) {
        frame.width = width
        await frameReady()
        const bar = bottom.getBoundingClientRect()
        check(compactTitle() && !find('.zx-drawer-sidebar').offsetHeight && !toggle.offsetHeight &&
          entries.length > 1 && bar.height > 0 && bar.bottom < win.innerHeight, '手机邮箱标题和悬浮导航 ' + width)
        check(find('.zx-drawer-main').getBoundingClientRect().bottom >= win.innerHeight - 1 &&
          list.getBoundingClientRect().bottom >= bar.bottom && bottom.contains(hit(bar)), '列表延伸到可点击的导航下方 ' + width)
        list.scrollTop = list.scrollHeight
        await frameReady()
        const scroll = list.scrollTop
        const row = last.getBoundingClientRect()
        check(scroll > 0 && Math.abs(bottom.getBoundingClientRect().top - bar.top) < 1 &&
          row.bottom <= bar.top && last.contains(hit(row)),
          '滚到底时导航固定，末封邮件完整可点 ' + width)
        last.click()
        await until(() => reading() && doc().activeElement === find('.zx-mail-back'), '手机读信时焦点进入正文')
        find('.zx-mail-back').click()
        await until(() => !reading() && doc().activeElement === last, '从正文返回原邮件')
        check(list.scrollTop === scroll, '返回邮件列表时保留滚动位置 ' + width)
        list.scrollTop = 0
      }
      rows[0].click()
      await until(() => reading() && doc().activeElement === find('.zx-mail-back'), '打开带附件的邮件')
      await Promise.allSettled(find('.zx-mail-pane').getAnimations().map(a => a.finished))
      find('.zx-mail-detail button').click()
      await until(() => doc().activeElement === find('.zx-mail-reply textarea'), '聚焦回复草稿')
      const send = find('.zx-mail-reply button')
      check(send.getBoundingClientRect().bottom <= bottom.getBoundingClientRect().top && hit(send.getBoundingClientRect()) === send,
        '输入时回复操作可见且可点')
      find('.zx-mail-back').click()
      await until(() => !reading() && doc().activeElement === rows[0], '返回带附件的邮件')
      list.scrollTop = list.scrollHeight
      last.click()
      await until(() => reading() && doc().activeElement === find('.zx-mail-back'), '从列表底部打开邮件')
      last.focus({ preventScroll: true })
      check(doc().activeElement === find('.zx-mail-back'), '展开期间列表不接受焦点')
      find('.zx-mail-archive').click()
      await until(() => !reading() && doc().activeElement.matches('.zx-mail-row'), '归档末封后聚焦其他邮件')
      const focused = doc().activeElement.getBoundingClientRect()
      check(focused.top >= list.getBoundingClientRect().top && focused.bottom <= bottom.getBoundingClientRect().top,
        '归档末封后焦点在底栏上方的可见区域内')
      frame.height = height
      await frameReady()
      rows[2].click()
      await until(() => reading() && doc().activeElement === find('.zx-mail-back'), '快速改选另一封邮件')
      check(find('.zx-mail-detail h2').textContent === '内页排版调整', '新邮件的内容与所选行一致')
      find('.zx-mail-archive').click()
      await until(() => !reading() && doc().activeElement.matches('.zx-mail-row'), '归档后焦点回到可见列表')
      const bounds = bottom.getBoundingClientRect()
      entries[0].focus()
      key(entries[0], 'ArrowRight')
      check(doc().activeElement === entries[1], '底部标签方向键切换焦点')
      entries[1].click()
      await until(() => entries[1].ariaCurrent && find('h1').textContent === '星标邮件', '手机切换到星标邮件')
      check(!find('[role=dialog]') && Math.abs(bottom.getBoundingClientRect().top - bounds.top) < 1, '底部切换未打开抽屉或移动底栏')
    }
  }
}

try {
  await run()
} catch (error) {
  check(false, error.stack)
}
report.dataset.result = failures.length ? 'failed' : 'passed'
log(pages + ' 个页面，' + presetsChecked + ' 组预设，' + checks + ' 项检查')
log('结束，' + failures.length + ' 项未通过')
import.meta.hot?.send('zox:checks', { result: report.dataset.result, text: report.textContent })
