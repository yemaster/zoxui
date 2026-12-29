// The live demos render their portals into the preview document, outside the example.
export async function verifyExample(slug, { doc, find, check, until, key, frameReady }) {
  const win = doc.defaultView
  const demo = find(`#playground [data-demo="${slug}"]`)
  const example = id => find(`#example-${id} .example-demo`)
  const focus = async node => {
    node.scrollIntoView({ block: 'center', behavior: 'instant' })
    await frameReady()
    node.focus({ preventScroll: true })
  }
  const open = async (trigger, selector) => {
    await focus(trigger)
    trigger.click()
    await until(() => find(selector)?.contains(doc.activeElement), slug + ' 打开后聚焦面板')
    return find(selector)
  }
  const closed = async (trigger, selector) => {
    await until(() => !find(selector) && doc.activeElement === trigger, slug + ' 关闭后焦点回到触发器')
    check(!find('.zx-overlay') && win.getComputedStyle(doc.body).pointerEvents !== 'none', slug + ' 关闭后恢复页面交互')
  }

  // A centered trigger masks focus-induced scrolling near the sticky header.
  if (['dialog', 'sheet', 'dropdown-menu', 'popover', 'popconfirm', 'date-picker', 'select'].includes(slug)) {
    const trigger = demo.querySelector('button')
    const selector = slug === 'select' ? '[role=listbox]' : slug === 'dropdown-menu' ? '[role=menu]' : '[role=dialog]'
    const thumb = find('#root > [data-slot=scrollbar] [data-slot=scrollbar-thumb]')
    for (const edge of [66, win.innerHeight - 32]) {
      win.scrollBy({ top: trigger.getBoundingClientRect().top - edge, behavior: 'instant' })
      await frameReady()
      trigger.focus({ preventScroll: true })
      const top = win.scrollY
      const x = trigger.getBoundingClientRect().x
      const y = thumb.getBoundingClientRect().y
      const stable = () => win.scrollY === top && trigger.getBoundingClientRect().x === x &&
        Math.abs(thumb.getBoundingClientRect().y - y) < .5
      if (slug === 'select' || slug === 'dropdown-menu') key(trigger, 'ArrowDown')
      else trigger.click()
      await until(() => find(selector)?.contains(doc.activeElement), slug + ' 在视口边缘打开')
      check(stable(), slug + ' 打开后页面、触发器和滑块位置不变 ' + edge)
      key(doc.activeElement, 'Escape')
      await closed(trigger, selector)
      await frameReady()
      check(stable() && !doc.body.hasAttribute('data-scroll-locked'), slug + ' 关闭后解锁并保持所有位置 ' + edge)
    }
  }

  if (slug === 'avatar') {
    const photo = find('[data-control=photo] [role=switch]')
    const image = () => demo.querySelector('img')
    await until(() => image()?.naturalWidth, '头像图片加载完成')
    const name = image().alt
    photo.click()
    await until(() => !image() && demo.querySelector('[data-slot=avatar-fallback] [role=img]')?.ariaLabel === name,
      '关闭图片后占位图标保留头像名称')
    photo.click()
    await until(() => image()?.naturalWidth && !demo.querySelector('[data-slot=avatar-fallback]'), '恢复照片后移除占位图标')
  }

  if (slug === 'badge') {
    const group = example('count')
    const mark = group.querySelector('button')
    mark.click()
    await until(() => !group.querySelector('.zx-badge'), '全部已读后移除未读标记')
    mark.click()
    await until(() => group.querySelector('.zx-badge')?.textContent === '3 封未读', '恢复未读数量')
  }

  if (slug === 'button') {
    const group = example('loading')
    const submit = group.querySelector('.zx-button')
    group.querySelector('[role=switch]').click()
    await until(() => !submit.disabled && !submit.querySelector('.zx-spinner'), '导出结束后恢复操作')
    submit.click()
    await until(() => submit.disabled && submit.ariaBusy === 'true' && submit.querySelector('.zx-spinner'), '再次导出时阻止重复点击')
  }

  if (slug === 'distribution') {
    const group = example('update')
    const chart = group.querySelector('[role=img]')
    const [passed, pending] = chart.querySelector('.zx-distribution-track').children
    group.querySelector('button').click()
    await until(() => chart.ariaLabel.includes('通过 4，待审 2') && chart.textContent.includes('待审 2'), '占比图例和读屏摘要同步')
    await until(() => pending.offsetWidth > 0 && Math.abs(passed.offsetWidth - pending.offsetWidth * 2) <= 1,
      '复用原有分段，按更新后的数量分配宽度')
  }

  if (slug === 'grid') {
    const group = example('gap')
    const grid = group.querySelector('.zx-grid')
    const style = win.getComputedStyle(grid)
    check(style.gap === '24px', '网格初始行列间距')
    group.querySelector('[role=switch]').click()
    await until(() => style.rowGap === '8px' && style.columnGap === '8px', '切换紧凑排列同时调整行距和列距')
  }

  if (slug === 'skeleton') {
    const skeleton = demo.querySelector('.zx-skeleton')
    const pulse = () => win.getComputedStyle(skeleton).animationName !== 'none'
    check(skeleton.ariaHidden === 'true' && pulse() !== win.matchMedia('(prefers-reduced-motion: reduce)').matches,
      '骨架不被重复朗读，脉冲遵循减少动效偏好')
    find('[data-control=animate] [role=switch]').click()
    key(find('[data-control=lines] [role=slider]'), 'ArrowLeft')
    await until(() => !pulse() && skeleton.querySelectorAll('span').length === 2, '关闭脉冲并减少文本行数')
    const [first, last] = skeleton.querySelectorAll('span')
    check(last.offsetWidth > 0 && last.offsetWidth < first.offsetWidth, '多行骨架末行缩短')
  }

  if (slug === 'stack') {
    const group = example('between')
    const label = group.querySelector('label')
    const toggle = group.querySelector('[role=switch]')
    const center = node => node.getBoundingClientRect().top + node.offsetHeight / 2
    check(Math.abs(center(label) - center(toggle)) < 1, '两端对齐时文字和开关垂直居中')
    const tags = example('wrap').querySelectorAll('.zx-badge')
    check(tags[tags.length - 1].offsetTop > tags[0].offsetTop, '受限宽度下标签自动换行')
  }

  if (slug === 'table') {
    const [first, second] = example('selection').querySelectorAll('tbody tr')
    second.querySelector('[role=checkbox]').click()
    await until(() => [first, second].every(row => row.ariaSelected === 'true' && row.dataset.state === 'selected'),
      '勾选第二行保留首行，选中样式与读屏状态一致')
    first.querySelector('[role=checkbox]').click()
    await until(() => first.ariaSelected === 'false' && !first.dataset.state && second.ariaSelected === 'true', '取消选中仅影响当前行')
    const table = example('sort').querySelector('table')
    const header = table.querySelector('[aria-sort]')
    for (const direction of ['descending', 'ascending']) {
      header.querySelector('button').click()
      await until(() => header.getAttribute('aria-sort') === direction, '表头更新排序方向 ' + direction)
      const pages = Array.from(table.tBodies[0].rows, row => row.cells[1].textContent)
      check(pages.join() === (direction === 'descending' ? '128,96,64' : '64,96,128'), '行顺序与页数排序一致')
    }
  }

  if (slug === 'text') {
    const basic = example('basic')
    const style = selector => win.getComputedStyle(basic.querySelector(selector))
    check(parseFloat(style('h4').fontSize) > parseFloat(style('p').fontSize), '标题和正文保留语义标签与字号层次')
    const weights = example('weight').querySelectorAll('[data-weight]')
    check(Array.from(weights, node => win.getComputedStyle(node).fontWeight).join() === '400,500,600,700', '四档字重与示例一致')
  }

  if (slug === 'sheet') {
    const trigger = example('controlled').querySelector('button')
    const original = trigger.textContent
    const sheet = await open(trigger, '.zx-sheet')
    sheet.querySelector('[role=checkbox]').click()
    await until(() => sheet.querySelector('[role=checkbox]').ariaChecked === 'true', '抽屉内勾选未读')
    key(doc.activeElement, 'Escape')
    await closed(trigger, '.zx-sheet')
    check(trigger.textContent === original, '取消抽屉不提交筛选')
    const next = await open(trigger, '.zx-sheet')
    const box = next.querySelector('[role=checkbox]')
    check(box.ariaChecked === 'false', '打开抽屉恢复已提交的筛选')
    box.click()
    await until(() => new win.FormData(next.querySelector('form')).has('unread'), '抽屉复选框写入表单')
    next.querySelector('[type=submit]').click()
    await closed(trigger, '.zx-sheet')
    check(trigger.textContent === '仅未读邮件', '应用抽屉筛选')
  }

  if (slug === 'dialog') {
    const trigger = example('outside').querySelector('button')
    const panel = await open(trigger, '.zx-dialog')
    const overlay = find('[data-slot=dialog-overlay]')
    await frameReady()
    for (const type of ['pointerdown', 'pointerup', 'click']) {
      overlay.dispatchEvent(new win.PointerEvent(type, { bubbles: true, cancelable: true, pointerType: 'mouse' }))
    }
    await frameReady()
    check(panel.dataset.state === 'open' && panel.contains(doc.activeElement), '防止误关时点击遮罩保留对话框和焦点')
    key(doc.activeElement, 'Escape')
    await closed(trigger, '.zx-dialog')
  }

  if (slug === 'popover') {
    const trigger = demo.querySelector('button')
    const panel = await open(trigger, '.zx-popover')
    const today = panel.querySelector('[role=radio]')
    today.click()
    await until(() => today.ariaChecked === 'true', '浮层内选择时间范围')
    panel.querySelector('button:not([role=radio])').click()
    await closed(trigger, '.zx-popover')
    check(trigger.textContent === '今天', '关闭浮层后显示所选范围')
  }

  if (slug === 'dropdown-menu') {
    const trigger = example('submenu').querySelector('button')
    await focus(trigger)
    key(trigger, 'ArrowDown')
    const parent = '[data-slot=dropdown-menu-sub-trigger]'
    const child = '[data-slot=dropdown-menu-sub-content] [role=menuitem]'
    await until(() => find(parent) === doc.activeElement, '下拉菜单聚焦可用的父项')
    const enter = async () => {
      key(doc.activeElement, 'ArrowRight')
      await until(() => find(child) === doc.activeElement, '右键进入子菜单首项')
    }
    await enter()
    key(doc.activeElement, 'ArrowLeft')
    await until(() => !find(child) && find(parent) === doc.activeElement, '左键关闭子菜单并回到父项')
    await enter()
    key(doc.activeElement, 'Enter')
    await closed(trigger, '[role=menu]')
    check(trigger.textContent.includes('设计'), '选择子菜单项更新文件夹')
  }

  if (slug === 'tooltip') {
    const trigger = demo.querySelector('button')
    await focus(trigger)
    await until(() => find('[role=tooltip]')?.textContent === '置顶群聊', '键盘聚焦显示提示')
    check(trigger.getAttribute('aria-describedby') === find('[role=tooltip]').id, '图标按钮关联提示')
    key(trigger, 'Escape')
    await closed(trigger, '[role=tooltip]')
    trigger.click()
    await until(() => trigger.ariaPressed === 'true', '关闭提示后仍可置顶')
  }

  if (slug === 'toast') {
    const trigger = example('action').querySelector('button')
    await focus(trigger)
    trigger.click()
    const action = '[data-sonner-toast] [data-action]'
    await until(() => find(action)?.textContent === '撤销' && trigger.textContent === '移回收件箱', '归档后提供撤销操作')
    check(doc.activeElement === trigger, '通知出现时保留原焦点')
    find(action).click()
    await until(() => trigger.textContent === '归档邮件' && !find(action), '撤销归档并关闭通知')
  }

  if (slug === 'accordion') {
    const [first, second] = doc.querySelectorAll('#example-basic .zx-accordion-trigger')
    first.click()
    await until(() => first.ariaExpanded === 'true', '展开第一项')
    first.focus()
    key(first, 'ArrowDown')
    await until(() => doc.activeElement === second, '方向键切换折叠面板焦点')
    second.click()
    await until(() => second.ariaExpanded === 'true' && first.ariaExpanded === 'false', '单项展开自动收起上一项')
    second.click()
    await until(() => !find('#example-basic .zx-accordion-body'), '收起最后一项后移除内容')
  }

  if (slug === 'motion') {
    const replay = demo.querySelector('button')
    const previous = demo.querySelector('.zx-motion')
    replay.click()
    await until(() => !previous.isConnected && demo.querySelector('.zx-motion'), '重播时只替换动效内容')
    const current = demo.querySelector('.zx-motion')
    const reduced = win.matchMedia('(prefers-reduced-motion: reduce)').matches
    check(win.getComputedStyle(current).animationName === (reduced ? 'none' : 'zx-appear'), '重播遵循减少动效偏好')
    check(replay === demo.querySelector('button') && !demo.getAnimations().length, '重播按钮和外层保持静止')
  }

  if (slug === 'checkbox') {
    const [all, photos, videos] = example('indeterminate').querySelectorAll('[role=checkbox]')
    check(all.ariaChecked === 'mixed', '子项部分选中时全选框显示混合状态')
    all.click()
    await until(() => [all, photos, videos].every(box => box.ariaChecked === 'true'), '从部分选中切换到全选')
    photos.click()
    await until(() => all.ariaChecked === 'mixed' && videos.ariaChecked === 'true', '取消单项恢复混合状态')
  }

  if (slug === 'radio-group' || slug === 'filter-group') {
    const filter = slug === 'filter-group'
    const group = example(filter ? 'controlled' : 'clear')
    const items = [...group.querySelectorAll('[role=radio]')]
    const clear = group.querySelector('button:not([role=radio])')
    items.at(-1).click()
    await until(() => items.at(-1).ariaChecked === 'true', slug + ' 选择最后一项')
    check(items.filter(item => item.ariaChecked === 'true').length === 1, slug + ' 只能选中一项')
    clear.click()
    await until(() => clear.disabled, slug + ' 清空后禁用重复操作')
    check(group.querySelector('[aria-checked=true]') === (filter ? items[0] : null), slug + ' 恢复初始筛选或空选择')
  }

  if (slug === 'switch') {
    const group = example('controlled')
    group.querySelector('label').click()
    await until(() => group.querySelector('[role=switch]').ariaChecked === 'false' &&
      group.querySelector('[role=status]').textContent.includes('1 条新消息'), '点击标签关闭消息预览')
  }

  if (slug === 'toolbar') {
    const group = example('basic')
    const [prev, next] = group.querySelectorAll('button')
    check(prev.disabled && !next.disabled, '第一页禁用上一页')
    next.focus()
    next.click()
    await until(() => !prev.disabled && group.textContent.includes('2 / 5'), '翻页启用上一页')
    key(next, 'ArrowLeft')
    await until(() => doc.activeElement === prev, '工具栏允许移动到刚启用的按钮')
    prev.click()
    await until(() => prev.disabled && group.textContent.includes('1 / 5'), '翻回第一页')
  }

  if (slug === 'slider') {
    const group = example('commit')
    const thumb = group.querySelector('[role=slider]')
    thumb.focus()
    key(thumb, 'ArrowRight')
    await until(() => thumb.ariaValueNow === '76' && group.querySelector('[role=status]').textContent.includes('76%'),
      '滑块按键同步预览和提交值')
    const [lower, upper] = demo.querySelectorAll('[role=slider]')
    lower.focus()
    key(lower, 'ArrowRight')
    await until(() => lower.ariaValueNow === '35' && upper.ariaValueNow === '70', '双端滑块仅调整当前端点')
  }

  if (slug === 'calendar') {
    const group = example('multiple')
    const days = group.querySelectorAll('[data-day]:not([data-outside],[data-disabled]) .rdp-day_button')
    const selected = () => group.querySelectorAll('[data-day][data-selected]').length
    for (let i = 0; i < 3; i++) {
      days[i].click()
      await until(() => selected() === i + 1, '日历添加工作日 ' + (i + 1))
    }
    check(group.querySelector('.zx-text[role=status]').textContent.includes('3 / 3'), '日历显示多选上限')
    days[3].click()
    await until(() => selected() === 1 && days[3].closest('[data-selected]'), '达到上限后从新日期开始选择')
    days[3].click()
    await until(() => selected() === 0, '再次点击取消已选日期')
  }

  if (slug === 'label') {
    const group = example('basic')
    group.querySelector('label').click()
    check(doc.activeElement === group.querySelector('input'), '点击文字聚焦关联的输入框')
  }

  if (slug === 'textarea') {
    const field = example('limit').querySelector('textarea')
    const remaining = doc.getElementById(field.getAttribute('aria-describedby'))
    Object.getOwnPropertyDescriptor(win.HTMLTextAreaElement.prototype, 'value').set.call(field, '冰菓')
    field.dispatchEvent(new win.Event('input', { bubbles: true }))
    await until(() => remaining.textContent.includes('58 / 60'), '编辑多行文本同步剩余字数')
  }
}
