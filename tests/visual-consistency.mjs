// Run inside the real pages so page-level overrides cannot hide behind isolated demos.
export function restingSelection(style) {
  return style.display !== 'none' && style.backgroundColor !== 'rgba(0, 0, 0, 0)' &&
    style.backgroundImage === 'none' && style.boxShadow === 'none' && style.backdropFilter === 'none'
}

export function checkPageStyles(doc, path, width, check) {
  const win = doc.defaultView
  const context = path + ' ' + width
  const radius = win.getComputedStyle(doc.documentElement).getPropertyValue('--radius').trim()
  for (const demo of doc.querySelectorAll('.example-demo, .play-stage, .play-stage .preview-area, .config-range')) {
    const label = demo.closest('.example')?.id || demo.className
    check(demo.scrollWidth <= demo.clientWidth + 1, context + ' 示例或配置项超宽 ' + (demo.dataset.demo || label) + ' ' + demo.scrollWidth + '/' + demo.clientWidth)
  }
  const presets = doc.querySelector('.play-presets')
  if (presets) check(presets.scrollWidth <= presets.clientWidth + 1,
    context + ' 预设在窄屏换行，末项完整可见')
  for (const node of doc.querySelectorAll('.zx-field:not(textarea)')) {
    if (!node.offsetHeight) continue
    const size = node.dataset.size
    const height = size === 'sm' ? 32 : size === 'lg' ? 48 : 40
    const style = win.getComputedStyle(node)
    check(node.offsetHeight === height && style.borderRadius === radius && style.borderTopWidth === '0px',
      context + ' 字段高度、圆角和边缘 ' + node.dataset.slot)
  }
  for (const list of doc.querySelectorAll('.zx-search-list')) {
    const icon = list.querySelector('.zx-search-submit svg')?.getBoundingClientRect()
    const first = list.querySelector('[role=option] > svg:first-child')?.getBoundingClientRect()
    if (icon?.width && first?.width) check(Math.abs(icon.left - first.left) < 1, context + ' 放大镜与结果图标对齐')
  }
  for (const current of doc.querySelectorAll([
    '.zx-nav-entry[aria-current]', '.zx-pagination [aria-current]', '.zx-tree [aria-selected=true] > .zx-tree-row',
    '.zx-filter-group [aria-checked=true]', '.zx-record:is([aria-current],[aria-pressed=true])',
    '.zx-table-row[data-state=selected] .zx-table-cell', '.zx-toolbar .zx-button-ghost[aria-pressed=true]',
    '.zx-search-list:not(.zx-card:is([data-variant=glass], [data-variant=liquid]) *) [aria-selected=true]',
  ].join(','))) {
    if (!current.offsetHeight) continue
    const style = win.getComputedStyle(current)
    const filter = current.closest('.zx-filter-group[data-indicator]')
    const glass = filter && win.getComputedStyle(filter).getPropertyValue('--zx-light')
    const filled = !glass && current.matches('.zx-nav-list .zx-button-icon, .zx-filter-group *, .zx-toolbar .zx-button-ghost, .zx-pagination *')
    if (glass) check(restingSelection(win.getComputedStyle(filter, '::before')), context + ' 筛选组只有一层选中底色')
    const transparent = style.backgroundColor === 'rgba(0, 0, 0, 0)'
    check(filled ? !transparent && style.backgroundImage === 'none' : transparent,
      context + (filled ? ' 紧凑选项使用浅色底 ' : ' 列表选中项保持透明 ') + current.className)
  }
  for (const brand of doc.querySelectorAll('.zx-top-nav .zx-layout-brand, .zx-menu-brand')) {
    const style = win.getComputedStyle(brand)
    check(style.fontSize === '18px' && style.fontWeight === '600', context + ' 品牌字号与字重')
  }
  const title = doc.querySelector('.index-heading h1, .reference h1, .layout-heading h1, h1.zx-layout-title')
  if (title && !title.closest('.zx-landing-hero')) {
    const style = win.getComputedStyle(title)
    const size = title.closest('.zx-inbox') ? '18px' : width < 768 ? '26px' : '30px'
    check(style.fontSize === size && style.fontWeight === '600', context + ' 页面标题')
  }
}

// A DOM Range returns the font's ink box, not the line box. For example, a
// 19px fallback font in a 20px line can sit half a pixel off the line centre.
// Calibrate against a plain line with the same font, never against the menu.
function fontOffsets(doc, range) {
  const offsets = new Map()
  return (row, text) => {
    const style = doc.defaultView.getComputedStyle(row)
    const sample = /\p{Script=Han}/u.test(text) ? '菜单' : 'Menu'
    const key = style.font + sample
    if (!offsets.has(key)) {
      const line = doc.createElement('div')
      line.style.cssText = 'position:fixed;inset:0 auto auto 0;visibility:hidden;white-space:nowrap'
      line.style.font = style.font
      line.textContent = sample
      doc.body.append(line)
      range.selectNodeContents(line.firstChild)
      const ink = range.getBoundingClientRect()
      const box = line.getBoundingClientRect()
      offsets.set(key, ink.top + ink.height / 2 - box.top - box.height / 2)
      line.remove()
    }
    return offsets.get(key)
  }
}

export async function checkMenuGeometry(doc, context, check) {
  // Element.getAnimations() alone omits the sliding ::before in Chromium.
  await Promise.allSettled(doc.getAnimations()
    .filter(a => a.effect?.target?.matches('.zx-nav[data-indicator], .zx-tabs-list[data-indicator]'))
    .map(a => a.finished))
  const range = doc.createRange()
  const fontOffset = fontOffsets(doc, range)
  for (const row of doc.querySelectorAll('.zx-nav-entry, .zx-tabs-trigger, .zx-menu-item')) {
    const box = row.getBoundingClientRect()
    if (!box.height) continue
    const center = box.top + box.height / 2
    const label = context + ' ' + (row.textContent || row.ariaLabel)
    const bottom = row.closest('.zx-bottom-nav')
    let top = Infinity, end = -Infinity
    // Measure actual text, including anonymous flex items, independently of SVGs.
    for (const node of row.childNodes) {
      if (node.nodeType !== 1 && (node.nodeType !== 3 || !node.textContent.trim())) continue
      range.selectNodeContents(node)
      const content = node.nodeType === 3 ? range.getBoundingClientRect() : node.getBoundingClientRect()
      if (!content.height) continue
      if (bottom) {
        top = Math.min(top, content.top)
        end = Math.max(end, content.bottom)
        check(Math.abs(content.left + content.width / 2 - box.left - box.width / 2) < .5, label + ' 底部图标和文字水平居中')
        continue
      }
      const offset = node.nodeType === 3 ? fontOffset(row, node.textContent) : 0
      const dy = Math.abs(content.top + content.height / 2 - center - offset)
      check(dy < .25, label + ' 文字或图标纵向偏移 ' + dy + 'px')
    }
    if (bottom) check(Math.abs((top + end) / 2 - center) < 1.5, label + ' 底部标签组合垂直居中')
    if (row.matches('.zx-menu-item, .zx-tabs-trigger')) {
      check(doc.defaultView.getComputedStyle(row).backgroundColor === 'rgba(0, 0, 0, 0)', label + ' 选项底色透明')
      continue
    }
    const list = row.closest('.zx-nav')
    const bounds = list.getBoundingClientRect()
    if (list.matches('.zx-nav-row')) {
      check(Math.abs(center - bounds.top - bounds.height / 2) < .25, label + ' 菜单项在整行居中')
    }
    if (!row.ariaCurrent || !list.hasAttribute('data-indicator')) continue
    const item = doc.defaultView.getComputedStyle(row)
    if (row.matches('.zx-nav-list .zx-button-icon')) check(item.backgroundImage === 'none' && item.backgroundColor !== 'rgba(0, 0, 0, 0)', label + ' 图标菜单使用浅色底')
    else check(item.backgroundColor === 'rgba(0, 0, 0, 0)',
      label + ' 移动指示器下不重复绘制背景')
    const style = doc.defaultView.getComputedStyle(list, '::before')
    if (list.matches('.zx-nav-list')) {
      check(style.backgroundImage === 'none' && style.boxShadow === 'none', label + ' 侧栏不绘制横向指示器')
    } else if (bottom && bottom.dataset.variant !== 'glass' && bottom.querySelector(':scope > span')?.offsetWidth) {
      const alpha = parseFloat(style.backgroundColor.split(',')[3])
      check(alpha > 0 && alpha <= .15 && style.boxShadow === 'none' && style.backdropFilter === 'none',
        label + ' 玻璃底栏选中项只保留浅色底')
    } else if (!bottom && doc.defaultView.getComputedStyle(list).getPropertyValue('--zx-light')) {
      check(restingSelection(style), label + ' 静止选中项没有第二层玻璃')
    } else {
      check(style.backgroundColor === 'rgba(0, 0, 0, 0)' && style.boxShadow === 'none' &&
        (bottom || (style.borderRadius === '0px' && style.backgroundImage.includes('linear-gradient'))),
        label + ' 普通导航没有选中胶囊')
    }
    const dy = bounds.top - list.scrollTop + new DOMMatrix(style.transform).m42 + parseFloat(style.height) / 2 - center
    check(Math.abs(dy) <= .5 && Math.abs(parseFloat(style.height) - box.height) <= .5, label + ' 选中底板纵向偏移 ' + dy + 'px')
  }
}
