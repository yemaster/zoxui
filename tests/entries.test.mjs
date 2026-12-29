import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { test } from 'node:test'
import * as ui from 'zoxui'
import { durationMs } from '../dist/lib/duration.js'
import { measureEntries } from '../scripts/size.mjs'

// The three nondefault motion profiles are shared across all visible controls.
// Budget them once per bundle, including combinations and on-demand imports.
const motionCSS = 160
const cornersJS = 256
const foldJS = 700
const read = path => readFile(path, 'utf8')
const registry = JSON.parse(await read('dist/registry.json'))

test('all on-demand entries resolve to the same public React components with no Node CSS loader', async () => {
  for (const { slug, name, block, lessons } of registry) {
    const entry = await import('zoxui/ui/' + slug)
    assert.equal(entry[name], ui[name], slug)
    if (block) {
      const page = await import('zoxui/blocks/' + slug)
      assert.equal(page[block], ui[block], slug)
    }
    if (lessons) {
      const files = await readdir('dist/lessons/' + slug)
      assert.ok(lessons.length >= 2, slug)
      assert.deepEqual(lessons.map(x => x.id + '.tsx').sort(), files.sort())
    }
  }
})

test('single entries keep unrelated controls out and share one copy of the theme, animations and font', async () => {
  const button = await measureEntries({ 'ui/button': 'Button' })
  const input = await measureEntries({ 'ui/input': 'Input' })
  const combined = await measureEntries({ 'ui/button': 'Button', 'ui/input': 'Input', 'ui/search-input': 'SearchInput' })
  const list = await measureEntries({ 'ui/search-input': 'SearchList' })
  assert.doesNotMatch(combined.modules.join('\n'), /search-list\.js/)
  assert.ok(list.js < 6800 && list.css < 3072 + motionCSS, 'Search list budget')
  for (const output of [button, input, combined, list]) {
    assert.doesNotMatch(output.modules.join('\n'), /day-picker|date-fns|sonner|react-select|prismjs|dist\/(?:lessons|blocks|layouts)\//)
    assert.doesNotMatch(output.styles, /\.zx-table-container|\.rdp-|\.zx-admin-layout|\.zx-sales-/)
    assert.equal(output.fonts.length, 1)
    assert.equal(output.styles.match(/@font-face/g)?.length, 1)
    assert.equal(output.styles.match(/--font-system:/g)?.length, 1)
  }
  assert.doesNotMatch(button.styles, /\.zx-nav-entry\.zx-button-icon/)
  assert.ok(button.css < 2600 + motionCSS && button.js < 3900, 'Button budget')
  assert.ok(input.css < 2250 + motionCSS && input.js < 300, 'Input budget')
  assert.ok(combined.css < 3072 + motionCSS && combined.js < 4608, 'Search form budget')
  assert.doesNotMatch(input.modules.join('\n'), /material\.js|clsx|radix-ui/)
  assert.doesNotMatch(input.styles, /\.zx-button-primary|\.zx-textarea|\.zx-progress-indicator|\.zx-switch-thumb/)
  const grid = await measureEntries({ 'ui/grid': 'Grid' })
  const empty = await measureEntries({ 'ui/empty': 'Empty' })
  assert.match(grid.styles, /content-visibility:auto/)
  assert.doesNotMatch(grid.styles, /\.zx-stack\[data-direction/)
  assert.doesNotMatch(empty.styles, /grid-template-columns|content-visibility:auto/)
  assert.ok(grid.js < 350 && grid.css < 2048, 'Grid budget')
  const progress = await measureEntries({ 'ui/progress': 'Progress' })
  const toggle = await measureEntries({ 'ui/switch': 'Switch' })
  assert.doesNotMatch(progress.styles, /\.zx-slider-track\[|\.zx-slider:active/)
  assert.doesNotMatch(toggle.styles, /\.zx-radio-group|\.zx-checkbox-indicator>/)
  assert.doesNotMatch(button.styles, /\.zx-field\[data-variant/)
  assert.equal(combined.styles.match(/@keyframes zx-mark\{/g)?.length, 1)
  assert.match(combined.styles, /\.zx-field-actions/)
})

test('tabs and filters share dragging without importing Menu or the optional glass styles', async () => {
  const tabs = { 'ui/tabs': 'Tabs, TabsList, TabsTrigger, TabsContent' }
  const filters = { 'ui/filter-group': 'FilterGroup' }
  for (const entry of [tabs, filters, { ...tabs, ...filters, 'ui/menu': 'Menu' }]) {
    const { js, css, styles, modules, lazy } = await measureEntries(entry, true)
    if (entry === tabs) assert.ok(js < 12800 + cornersJS && css < 3072 + motionCSS, js + ' JS / ' + css + ' CSS')
    if (entry === filters) assert.ok(js < 14200 + cornersJS && css < 3350 + motionCSS, js + ' JS / ' + css + ' CSS')
    if (!entry['ui/menu']) {
      assert.doesNotMatch(styles, /data-liquid|\.zx-nav-row|\.zx-slider-track/)
      assert.doesNotMatch(modules.join('\n'), /react-dialog|react-dropdown-menu|navigation\.js/)
    }
    assert.equal(modules.filter(path => path.endsWith('/indicator-drag.js')).length, 1)
    assert.equal(styles.match(/--zx-drag,/g)?.length, 1)
    assert.match(styles, /data-held/)
    assert.equal(lazy.length, 1)
    assert.ok(lazy[0] < 900)
  }
})

test('TopNav ships the responsive menu without gallery, landing or global glass styles', async () => {
  const nav = await measureEntries({ 'ui/top-nav': 'TopNav' }, true)
  assert.match(nav.styles, /\.zx-nav-row\{--secondary-foreground:/)
  assert.ok(nav.js < 21 * 1024 + cornersJS && nav.css < 4 * 1024 + motionCSS + 96, 'TopNav ' + nav.js + ' JS / ' + nav.css + ' CSS')
  assert.match(nav.styles, /\.zx-top-nav-menu/)
  assert.match(nav.styles, /data-sliding/)
  const docs = await measureEntries({ 'ui/docs': 'DocsLayout' })
  assert.doesNotMatch(docs.modules.join('\n'), /indicator-drag/)
  assert.doesNotMatch(docs.styles, /data-sliding|\.zx-nav-row\{--secondary-foreground:/)
  assert.doesNotMatch(nav.styles, /\.zx-gallery|\.zx-product|\.zx-photo-|\.zx-bottom-nav|\[data-liquid\]|\.rdp-/)
  assert.doesNotMatch(nav.modules.join('\n'), /dist\/blocks\/|react-day-picker|\.webp/)
})

test('BottomNav works alone and shares its styles, gestures and lenses with DrawerLayout', async () => {
  const bottom = { 'ui/bottom-nav': 'BottomNav' }
  const drawer = { 'ui/drawer': 'DrawerLayout' }
  const bar = await measureEntries(bottom, true)
  const workspace = await measureEntries(drawer, true)
  const both = await measureEntries({ ...bottom, ...drawer }, true)
  assert.doesNotMatch(bar.styles, /\.zx-nav-row\{--secondary-foreground:|\.zx-drawer-|\.zx-layout-|\.zx-navigation-menu|\.zx-top-nav/)
  assert.doesNotMatch(bar.modules.join('\n'), /drawer-layout\.js|dist\/blocks\//)
  assert.match(workspace.styles, /\.zx-drawer-sidebar/)
  assert.ok(both.styles === workspace.styles, 'DrawerLayout reuses the complete BottomNav stylesheet')
  for (const output of [bar, workspace, both]) {
    assert.match(output.styles, /\.zx-bottom-nav/)
    assert.match(output.styles, /data-sliding/)
    assert.doesNotMatch(output.styles, /data-zx-collapse|\.zx-top-nav-menu|\[data-liquid\]/)
    assert.doesNotMatch(output.modules.join('\n'), /sheet\.js|react-dialog|lens\.js|liquid-(contrast|backdrop)\.js/)
    for (const module of ['ui/bottom-nav.js', 'foundations/indicator-drag.js']) {
      assert.equal(output.modules.filter(file => file.endsWith('/components/' + module)).length, 1, module)
    }
    assert.equal(output.lazy.length, 2, 'One bottom lens and one press lens')
    assert.ok(output.chunkBytes < 1536, output.chunkBytes + ' bytes across lens chunks')
  }
  assert.ok(bar.js < 7600 && bar.css < 3600, bar.js + ' JS / ' + bar.css + ' CSS')
  assert.ok(workspace.js < 8192 && workspace.css < 4096, workspace.js + ' JS / ' + workspace.css + ' CSS')
  // The new full-width lens adds only its map generator to the unsplit drawer.
  const combined = await measureEntries({ ...bottom, ...drawer })
  assert.ok(combined.js < 8500 + 512, combined.js + ' bytes including both lenses')
})

test('JS animations use milliseconds even when the CSS bundler emits seconds', async () => {
  const tokens = await read('dist/tokens.css')
  for (const [speed, ms] of [['fast', 100], ['normal', 160], ['slow', 240]]) {
    const key = '--duration-' + speed
    const built = tokens.match(new RegExp(key + ':([^;}]+)'))[1]
    for (const value of [built, ms + 'ms', ' ' + ms / 1000 + 's ']) {
      assert.equal(durationMs({ getPropertyValue: name => name === key ? value : '' }, speed), ms)
    }
  }
  assert.equal(durationMs({ getPropertyValue: () => '0s' }, 'normal'), 0)
})

test('page transitions are opt-in and share the disclosure implementation', async () => {
  const entry = await import('zoxui/ui/motion')
  assert.equal(entry.usePageTransition, ui.usePageTransition)
  const { js, css, styles, modules } = await measureEntries({ 'ui/motion': 'Motion, usePageTransition' })
  assert.ok(js < 1800 && css < 1900, js + ' JS / ' + css + ' CSS')
  assert.match(styles, /data-motion=expressive/)
  assert.doesNotMatch(modules.join('\n'), /react-dialog|indicator-drag/)
  const basic = await measureEntries({ 'ui/grid': 'Grid', 'ui/text': 'Text' })
  assert.doesNotMatch(basic.modules.join('\n'), /use-page-transition|fold\.js/)
  const together = await measureEntries({ 'ui/menu': 'Menu', 'ui/tree': 'Tree', 'ui/motion': 'Motion' })
  assert.equal(together.modules.filter(path => path.endsWith('/fold.js')).length, 1)
})

test('composed controls stay small and only the date picker loads a calendar', async () => {
  for (const [slug, js, css] of [
    ['alert', 6000, 3200], ['spinner', 2300, 2400], ['popconfirm', 39000, 3500],
    ['number-input', 5400, 3300], ['date-picker', 62000, 4900],
    ['breadcrumb', 6100, 3200], ['steps', 6600, 3600],
    ['tree', 3850 + foldJS, 2200], ['anchor', 5150, 2850],
    ['back-top', 4600, 2550], ['scroll-area', 750, 1650],
  ]) {
    const { name } = registry.find(entry => entry.slug === slug)
    const result = await measureEntries({ ['ui/' + slug]: name })
    assert.ok(result.js < js && result.css < css + motionCSS, slug + ' ' + result.js + ' JS / ' + result.css + ' CSS')
    assert.equal(result.styles.includes('.rdp-day_button'), slug === 'date-picker')
    assert.doesNotMatch(result.styles, /\.zx-menu-item\[data-highlighted\]|::file-selector-button/)
    assert.doesNotMatch(result.styles, /\[data-liquid\]|\.zx-admin-|\.zx-table-container|\.zx-docs-/)
  }
})

test('custom scrollbars share ScrollArea styles and shake out of native scrolling', async () => {
  const native = await measureEntries({ 'ui/scroll-area': 'ScrollArea' })
  const custom = await measureEntries({ 'ui/scroll-area': 'ScrollArea, Scrollbar' })
  assert.doesNotMatch(native.modules.join('\n'), /scrollbar\.js/)
  assert.equal(native.styles, custom.styles)
  assert.ok(custom.js < 2700, 'ScrollArea + Scrollbar ' + custom.js + ' JS')
  assert.equal((await import('zoxui/ui/scroll-area')).Scrollbar, ui.Scrollbar)
})

test('Menu and TopNav only defer the shared press lens, without importing bottom navigation', async () => {
  const menu = { 'ui/menu': 'Menu' }
  const nav = { 'ui/top-nav': 'TopNav' }
  for (const entry of [menu, nav, { ...menu, ...nav }]) {
    const { js, css, lazy, modules, styles } = await measureEntries(entry, true)
    assert.doesNotMatch(styles, /\.zx-bottom-nav/)
    assert.doesNotMatch(modules.join('\n'), /bottom-nav\.js|lens\.js|material\.js|liquid-(contrast|backdrop)\.js/)
    assert.equal(lazy.length, 1)
    assert.ok(lazy[0] < 900, lazy[0] + ' deferred lens bytes')
    if (entry === menu) assert.ok(js < 7900 + foldJS + cornersJS && css < 3780 + motionCSS, js + ' JS / ' + css + ' CSS')
  }
  // Also bound both complete, unsplit bundles with the lens included.
  assert.ok((await measureEntries(menu)).js < 8400 + foldJS + cornersJS)
  assert.ok((await measureEntries(nav)).js < 22 * 1024)
})

test('menu and completion only ship the interaction primitives they use', async () => {
  const menu = await measureEntries({ 'ui/menu': 'Menu' })
  const controls = await measureEntries({ 'ui/menu': 'Menu', 'ui/toolbar': 'Toolbar' })
  assert.equal(controls.styles.match(/\.zx-nav-entry\.zx-button-icon\[aria-current\]/g)?.length, 1)
  const completion = await measureEntries({ 'ui/auto-complete': 'AutoComplete' })
  assert.match(menu.styles, /data-sliding/)
  assert.doesNotMatch(menu.modules.join('\n'), /sheet\.js|react-dialog|react-dropdown-menu|react-popover/)
  assert.doesNotMatch(menu.styles, /\.zx-top-nav|\.zx-sheet\{|\.zx-tree|\.zx-dialog\{/)
  assert.ok(completion.js < 28500 && completion.css < 3100 + motionCSS, completion.js + ' JS / ' + completion.css + ' CSS')
  assert.match(completion.styles, /\.zx-menu-item/)
  assert.doesNotMatch(completion.styles, /\.zx-nav-entry|\.zx-select-trigger\{|\.zx-sheet\{|\.zx-tree/)
})

test('the default card entry can defer all backdrop sampling until liquid glass is used', async () => {
  const { js, lazy, modules, styles } = await measureEntries({ 'ui/card': 'Card' }, true)
  assert.match(styles, /--zx-shine/)
  assert.doesNotMatch(styles, /--zx-point|data-zx-hit/)
  assert.doesNotMatch(styles, /\[data-liquid\]/)
  assert.doesNotMatch(modules.join('\n'), /liquid-(contrast|backdrop)\.js/)
  assert.equal(lazy.length, 1)
  assert.ok(js < 1850 && lazy[0] < 2400, js + ' initial + ' + lazy[0] + ' deferred')
})

test('each page bundles only the requested block and all entry animations have keyframes', async () => {
  const checkAnimations = (css, label) => {
    for (const [, animation] of css.matchAll(/animation(?:-name)?:\s*(zx-[\w-]+)/g)) {
      assert.ok(css.includes('@keyframes ' + animation + '{'), label + ' missing ' + animation)
    }
  }
  const full = await read('dist/styles.css')
  for (const { slug, block, module } of registry) {
    if (block) {
      const page = await measureEntries({ ['blocks/' + slug]: block })
      checkAnimations(page.styles, slug)
      assert.ok(page.css < 10240, slug)
      const pageRules = {
        auth: '.zx-auth-cover', drawer: '.zx-drawer-sidebar', docs: '.zx-docs-body',
        admin: '.zx-admin-metrics', landing: '.zx-landing-hero',
      }
      for (const [name, selector] of Object.entries(pageRules)) {
        assert.equal(page.styles.includes(selector), name === slug, slug + ' ' + selector)
      }
      for (const item of registry.filter(item => item.block)) {
        assert.equal(page.modules.some(path => path.endsWith('/blocks/' + item.module + '.js')), item.module === module, slug)
      }
    }
    // Read the static entry's style graph without launching a bundler for every control.
    const entry = await read('dist/ui/' + slug + '.js')
    const files = [...entry.matchAll(/import '\.\.\/(css\/.+?\.css)'/g)].map(match => match[1])
    assert.equal(files[0], 'css/shared.css', slug)
    assert.equal(files.length, new Set(files).size)
    const styles = (await Promise.all(files.map(path => read('dist/' + path)))).join('\n')
    checkAnimations(styles, slug)
    const component = entry.match(/export \* from '\.\.\/(components\/ui\/.+\.js)'/)?.[1]
    if (!component) continue
    const source = await read('dist/' + component)
    for (const name of new Set(source.match(/\bzx-[\w-]+/g))) {
      // Some modifiers, e.g. the ghost toolbar button, only acquire a rule inside a parent.
      if (full.includes('.' + name + '{')) assert.ok(styles.includes('.' + name), slug + ' missing ' + name)
    }
  }
})

test('CLI delivers standalone component and page examples with automatic styles', async t => {
  const cwd = await mkdtemp(join(tmpdir(), 'zoxui-entry-'))
  t.after(() => rm(cwd, { recursive: true, force: true }))
  function run(...args) {
    const proc = spawnSync(process.execPath, [resolve('bin/zoxui.mjs'), ...args, '--json', '--on-demand'], { cwd, encoding: 'utf8' })
    return { status: proc.status, data: JSON.parse(proc.stdout) }
  }
  const nav = run('add', 'top-nav', 'Nav.tsx', '--example=basic')
  assert.equal(nav.status, 0)
  assert.deepEqual(await readdir(cwd), ['Nav.tsx'])
  assert.match(await read(join(cwd, 'Nav.tsx')), /from 'zoxui\/ui\/top-nav'/)
  assert.match(run('show', 'top-nav', '--code').data[0].code, /from 'zoxui\/blocks\/top-nav'/)
  const [bottom] = run('show', 'BottomNav', '--code').data
  assert.equal(bottom.slug, 'bottom-nav')
  assert.equal(bottom.group, '导航')
  assert.match(bottom.code, /from 'zoxui\/ui\/bottom-nav'/)
  assert.doesNotMatch(bottom.code, /DrawerLayout|zoxui\/(?:ui|blocks)\/drawer/)
  const add = run('add', 'pagination', 'List.tsx', '--example=composition')
  assert.equal(add.status, 0)
  assert.deepEqual(add.data.styles, [])
  const source = await read(join(cwd, 'List.tsx'))
  assert.match(source, /from 'zoxui\/ui\/pagination'/)
  assert.match(source, /from 'zoxui\/ui\/search-input'/)
  assert.doesNotMatch(source, /from 'zoxui'|\.css'/)
  assert.equal(run('show', 'pagination', '--example=composition').data[0].code, source)
  assert.equal(run('add', 'pagination', 'List.tsx').status, 1)
  assert.equal(run('show', 'pagination', '--example=unknown').status, 1)
  const page = run('show', 'admin', '--code').data[0]
  assert.deepEqual(page.styles, [])
  assert.match(page.code, /SalesDashboard, type SalesOrder \} from 'zoxui\/blocks\/admin'/)
})
