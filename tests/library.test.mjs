import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { pathToFileURL } from 'node:url'
import { join, resolve } from 'node:path'
import { test } from 'node:test'
import { gzipSync } from 'node:zlib'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { build } from 'esbuild'
import { transform } from 'lightningcss'
import { strFromU8, unzipSync } from 'fflate'
import * as ui from 'zoxui'
import { componentData } from '../site/catalog/data.ts'
import { layouts } from '../site/app/links.ts'
import { templateArchive } from '../scripts/archive.mjs'
import { createLedger } from '../dist/blocks/sales-model.js'
import { measure } from '../scripts/size.mjs'

const templateStyles = ['zoxui/styles.css', 'zoxui/blocks.css']

test('build exports named, typed components and all template sources', async () => {
  const files = await readdir('examples')
  const docs = await readFile('llms.txt', 'utf8')
  for (const { name, slug } of [...componentData, ...layouts]) {
    assert.ok(ui[name], name)
    assert.ok(files.includes(slug + '.tsx'), slug)
    assert.ok(docs.includes('examples/' + slug + '.tsx'))
  }
  assert.equal(new Set([...componentData, ...layouts].map(item => item.slug)).size, files.length)
  const dts = await readFile('dist/index.d.ts', 'utf8')
  assert.match(dts, /components\/ui\/index.js/)
})

test('block styles are opt-in and each template archive contains exactly its source and media', async () => {
  const docs = await readFile('llms.txt', 'utf8')
  const [core, blocks] = await Promise.all(templateStyles.map(id =>
    readFile(new URL(import.meta.resolve(id)), 'utf8')))
  for (const selector of ['.zx-account', '.zx-sales', '.zx-product', '.zx-handbook', '.zx-inbox', '.zx-gallery']) {
    assert.ok(blocks.includes(selector), selector)
    assert.ok(!core.includes(selector), selector)
  }
  assert.doesNotMatch(blocks, /@font-face|https?:\/\//)
  assert.ok(docs.includes("import 'zoxui/blocks.css'"))
  const media = [...new Set(layouts.flatMap(item => item.assets))]
  assert.deepEqual((await readdir('dist/media')).sort(), media.sort())
  for (const item of layouts) {
    assert.ok(ui[item.block], item.block)
    const css = await readFile(new URL(import.meta.resolve('zoxui/blocks/' + item.slug + '.css')), 'utf8')
    assert.ok(css.length < blocks.length && css.includes('.zx-') && !css.includes('@font-face'))
    assert.ok(gzipSync(css).length < 3 * 1024, item.slug)
    assert.ok(docs.includes(item.block) && docs.includes(item.propsList), item.block)
    const filename = item.name.replace('Layout', '') + 'Example.tsx'
    const source = await readFile('site/examples/' + filename, 'utf8')
    assert.ok(source.includes(item.block), filename)
    const files = unzipSync(await templateArchive(item))
    assert.deepEqual(Object.keys(files).sort(), [filename, 'README.md', ...item.assets.map(file => 'public/' + file)].sort())
    assert.equal(strFromU8(files[filename]), source)
    const instructions = strFromU8(files['README.md'])
    assert.match(instructions, /npm install .*\.tgz lucide-react/)
    assert.match(instructions, /import 'zoxui\/styles\.css'\nimport 'zoxui\/blocks\.css'/)
    for (const asset of item.assets) {
      assert.ok(source.includes('/' + asset), filename + ' ' + asset)
      assert.deepEqual(Buffer.from(files['public/' + asset]), await readFile('public/' + asset))
    }
  }
})

test('each example renders through the built package and keeps styling in the library', async t => {
  const files = await readdir('examples')
  // Keep one shared React instance for server rendering hook-based examples.
  const entry = files.map((name, i) => 'export * as item' + i + ' from "./examples/' + name + '"').join('\n')
  const temp = await mkdtemp(resolve('tests/.render-'))
  t.after(() => rm(temp, { recursive: true, force: true }))
  const outfile = join(temp, 'examples.mjs')
  await build({
    stdin: { contents: entry, resolveDir: process.cwd() }, outfile, format: 'esm',
    bundle: true, jsx: 'automatic', platform: 'node', packages: 'external',
  })
  const output = await import(pathToFileURL(outfile).href)
  for (const [i, file] of files.entries()) {
    const component = Object.values(output['item' + i])[0]
    const html = renderToStaticMarkup(createElement(component))
    assert.ok(html.length > 15, file)
    const source = await readFile('examples/' + file, 'utf8')
    assert.doesNotMatch(source, /\b(?:style|className)=|\.css['"]|#[0-9a-f]{6}/i, file)
    assert.doesNotMatch(source, /\p{Extended_Pictographic}/u, file)
  }
})

test('button semantics, slots, loading state and variants', () => {
  const button = renderToStaticMarkup(createElement(ui.Button, { loading: true }, '保存'))
  assert.match(button, /aria-busy="true"/)
  assert.match(button, /disabled/)
  assert.match(button, /type="button"/)
  const link = renderToStaticMarkup(createElement(ui.Button, { asChild: true }, createElement('a', { href: '/docs' }, '文档')))
  assert.match(link, /^<a /)
  assert.doesNotMatch(link, /<button/)
  const card = renderToStaticMarkup(createElement(ui.Card, { variant: 'glass' }))
  assert.match(card, /data-variant="glass"/)
})

test('BottomNav renders native navigation without a drawer or client-side filters during SSR', () => {
  const items = [
    { label: '首页', href: '/', active: true },
    { label: '收藏', onClick() {} },
  ]
  const render = props => renderToStaticMarkup(createElement(ui.BottomNav, { items, ...props }))
  assert.equal(render({ items: [] }), '')
  const html = render({ 'aria-label': '片单', position: 'inline', draggable: false })
  assert.match(html, /<nav [^>]*aria-label="片单"/)
  assert.match(html, /<a [^>]*href="\/"/)
  assert.match(html, /aria-current="page"/)
  assert.match(html, /<button [^>]*type="button"/)
  assert.doesNotMatch(html, /zx-drawer|data-slide|<aside/)
  const glass = render({ variant: 'liquid', blur: NaN, tint: Infinity, refraction: 10 })
  assert.match(glass, /data-slide/)
  assert.doesNotMatch(glass, /<filter|feDisplacementMap|NaN|Infinity| (blur|tint|refraction)=/)
  const layout = renderToStaticMarkup(createElement(ui.DrawerLayout, {
    items, title: '相册', brand: '照片', draggable: false,
  }))
  assert.equal(layout.match(/data-slot="bottom-nav"/g)?.length, 1)
  assert.doesNotMatch(layout, /data-slide/)
})

test('glass parameters are bounded, opt-in and do not leak to the DOM', () => {
  const options = { blur: 0, tint: 102, saturation: 275, shine: -4, refraction: 32 }
  for (const Component of [ui.Card, ui.Toolbar]) {
    const render = props => renderToStaticMarkup(createElement(Component, { ...options, ...props }))
    const plain = render({})
    assert.doesNotMatch(plain, /--zx-|<svg| (blur|tint|saturation|shine|refraction)=/)
    const glass = render({ variant: 'glass' })
    assert.match(glass, /blur\(0px\) saturate\(200%\)/)
    assert.match(glass, /--zx-shine:0/)
    assert.match(glass, /100%, transparent/)
    assert.doesNotMatch(glass, /<filter|feImage/)
    const liquid = render({ variant: 'liquid', blur: 85, style: { width: 200 } })
    const defaults = props => renderToStaticMarkup(createElement(Component, { variant: 'liquid', ...props }))
    assert.doesNotMatch(defaults({ foreground: 'auto', shadow: 'auto' }), /--zx-|data-zx-ink|foreground=|shadow=/)
    assert.match(defaults({ foreground: 'light' }), /data-zx-ink="light"/)
    assert.match(defaults({ shadow: 'none' }), /--zx-shadow:0 0 transparent/)
    assert.match(render({ shadow: 'md' }), /--zx-shadow:var\(--shadow-md\)/)
    assert.doesNotMatch(render({ foreground: 'dark', shadow: 'xs' }), /data-zx-ink|--zx-tint|--zx-backdrop/)
    assert.match(defaults({ saturation: 90 }), /blur\(0\.25px\) saturate\(90%\)/)
    assert.match(defaults({ blur: 0 }), /blur\(0px\) saturate\(100%\)/)
    assert.match(liquid, /width:200px/)
    assert.match(liquid, /blur\(40px\)/)
    assert.doesNotMatch(liquid, /<svg|feDisplacementMap|url\(/)
    assert.doesNotMatch(render({ variant: 'liquid', refraction: 0 }), /<svg|url\(/)
    assert.doesNotMatch(render({ variant: 'liquid', blur: NaN, shine: Infinity }), /NaN|Infinity/)
  }
  const pair = renderToStaticMarkup(createElement('div', null,
    createElement(ui.Card, { variant: 'liquid' }), createElement(ui.Toolbar, { variant: 'liquid' })))
  assert.doesNotMatch(pair, /<svg|--zx-lens/)
  assert.doesNotMatch(pair, /style="[^"]*--zx-/)
})

test('global appearance presets are opt-in and preserve the component CSS budget', async () => {
  const [base, liquid, shadows] = await Promise.all(['styles', 'liquid', 'shadows'].map(name =>
    readFile(new URL(import.meta.resolve(`zoxui/${name}.css`)), 'utf8')))
  assert.doesNotMatch(base, /\[data-liquid\]|\[data-shadow=/)
  assert.match(liquid, /prefers-reduced-transparency/)
  assert.match(liquid, /prefers-reduced-motion/)
  assert.match(liquid, /\[data-liquid\]/)
  for (const name of ['soft', 'strong']) assert.ok(liquid.includes('[data-liquid=' + name + ']'))
  assert.doesNotMatch(liquid, /@keyframes|will-change|filter:.*url\(/)
  for (const name of ['none', 'soft', 'strong']) assert.ok(shadows.includes('[data-shadow=' + name + ']'))
  // Shared interaction, surface and selection rules stay in the opt-in file.
  assert.doesNotMatch(base, /--zx-edge|--zx-filter|--zx-rim/)
  assert.match(liquid, /--zx-edge/)
  assert.ok(gzipSync(liquid).length < 2 * 1024)
  assert.ok(gzipSync(shadows).length < 200)
})

test('Grid opts into deferred layout with one finite height on the container', () => {
  const grid = estimatedItemHeight => renderToStaticMarkup(createElement(ui.Grid, {
    estimatedItemHeight, style: { width: 450 }, className: 'results',
  }, 'item'))
  for (const value of [undefined, -2, 0, Infinity, NaN]) {
    assert.doesNotMatch(grid(value), /zx-grid-auto|--zx-row|estimatedItemHeight/)
  }
  assert.match(grid(90), /zx-grid zx-grid-auto results/)
  assert.match(grid(90), /--zx-row:90px;width:450px/)
})

test('empty states omit blank regions and keep custom content', () => {
  const empty = props => renderToStaticMarkup(createElement(ui.Empty, { title: '没有结果', ...props }))
  assert.doesNotMatch(empty({ description: '', icon: false, children: false }), /zx-empty-icon|data-direction="row"/)
  const action = empty({ icon: createElement('svg', { width: 36 }), description: '更换日期', children: '重试' })
  assert.match(action, /aria-hidden="true"><svg width="36"/)
  assert.match(action, /更换日期.*重试/)
})

test('settings rows and toolbars keep native label and button semantics', () => {
  const settings = renderToStaticMarkup(createElement(ui.SettingsGroup, { variant: 'inset' },
    createElement(ui.SettingsRow, { label: '同步' }, createElement(ui.Switch, { defaultChecked: true }))))
  assert.match(settings, /role="group"/)
  assert.match(settings, /<label[^>]*>.*同步.*role="switch".*<\/label>/)
  const toolbar = renderToStaticMarkup(createElement(ui.Toolbar, { 'aria-label': '编辑', variant: 'glass' },
    createElement(ui.ToolbarButton, { 'aria-label': '撤销' })))
  assert.match(toolbar, /role="toolbar"/)
  assert.match(toolbar, /data-variant="glass"/)
  assert.match(toolbar, /<button[^>]+type="button"/)
})

test('add copies local media, reuses identical images and rejects conflicts before writing', async t => {
  const cwd = await mkdtemp(join(tmpdir(), 'zoxui-template-'))
  t.after(() => rm(cwd, { force: true, recursive: true }))
  const run = (name, file) => spawnSync(process.execPath, [resolve('bin/zoxui.mjs'), 'add', name, file, '--json'],
    { cwd, encoding: 'utf8' })
  const auth = run('auth', 'Page.tsx')
  assert.equal(auth.status, 0, auth.stdout)
  assert.deepEqual(JSON.parse(auth.stdout).styles, templateStyles)
  assert.equal(run('admin', 'Page.tsx').status, 1)
  assert.equal(run('../package', 'Page.tsx').status, 1)
  assert.equal(await readFile(join(cwd, 'Page.tsx'), 'utf8'), await readFile('site/examples/AuthExample.tsx', 'utf8'))
  assert.deepEqual(await readdir(join(cwd, 'public')), ['coast.webp'])
  const gallery = run('PhotoGallery', 'Gallery.tsx')
  assert.equal(gallery.status, 0, gallery.stdout)
  assert.match(JSON.parse(gallery.stdout).reused[0], /coast\.webp$/)
  for (const asset of layouts.find(item => item.slug === 'top-nav').assets) {
    assert.deepEqual(await readFile(join(cwd, 'public', asset)), await readFile('public/' + asset))
  }
  const conflict = join(cwd, 'public/navy.webp')
  await writeFile(conflict, 'custom')
  const landing = run('LandingLayout', 'Showcase.tsx')
  assert.equal(landing.status, 1)
  assert.match(JSON.parse(landing.stdout).error, /navy\.webp/)
  assert.equal(await readFile(conflict, 'utf8'), 'custom')
  await assert.rejects(readFile(join(cwd, 'Showcase.tsx')), { code: 'ENOENT' })
  await assert.rejects(readFile(join(cwd, 'public/sona.webp')), { code: 'ENOENT' })
})

test('sales windows reuse summaries and lazy search keys until order data changes', () => {
  let reads = 0
  const order = {
    id: 'AX9', product: '杯子', date: '2026-06-30', status: 'paid', amount: 10.01,
    get customer() { reads++; return '林' },
  }
  const ledger = createLedger([
    order,
    { ...order, date: '2026-06-23', amount: 5.2 },
    { ...order, date: '2026-06-01', amount: 8 },
    { ...order, date: '2026-06-29', status: 'refunded' },
  ])
  const before = reads
  const week = ledger.period(7)
  const month = ledger.period(30)
  assert.deepEqual(week.metrics[0].values, [5.2, 10.01])
  assert.deepEqual(month.metrics[0].values, [0, 23.21])
  assert.equal(week.rows.length, 2)
  assert.equal(ledger.period(7), week)
  assert.equal(ledger.period(30), month)
  assert.equal(reads, before)
  assert.ok(ledger.matches(order, 'ax'))
  assert.ok(ledger.matches(order, '林'))
  assert.equal(reads, before + 1)
  assert.equal(createLedger([{ ...order, amount: 1 }]).period(7).metrics[0].values[1], 1)
})

test('sales ranking keeps five products, totals cents and preserves ties', () => {
  const orders = [8.25, 6, 8, 6, 9, 6, 6, 0.25].map((amount, i) => ({
    id: String(i), date: '2026-03-01', product: i === 7 ? '2' : String(i), amount, status: 'paid',
  }))
  const expected = [['4', 900], ['0', 825], ['2', 825], ['1', 600], ['3', 600]]
  assert.deepEqual(createLedger(orders).period(30).products, expected)
})

test('overlapping periods aggregate each paid amount once with stable day ordering', () => {
  let reads = 0
  const sale = (id, date, product, value) => ({
    id, date, product, status: 'paid', get amount() { reads++; return value },
  })
  const ledger = createLedger([
    sale(1, '2026-02-18', 'B', 9), sale(2, '2026-03-01', 'A', 8),
    sale(3, '2026-01-10', 'X', 2), sale(4, '2026-02-23', 'B', 8),
    sale(5, '2026-02-02', 'A', 9), sale(6, '2026-01-01', 'X', 1),
  ])
  const month = ledger.period(30)
  const week = ledger.period(7)
  assert.deepEqual(month.rows.map(row => row.id), [2, 4, 1, 5])
  assert.deepEqual(week.rows.map(row => row.id), [2, 4])
  assert.deepEqual(week.products, [['A', 800], ['B', 800]])
  assert.deepEqual(month.products, [['A', 1700], ['B', 1700]])
  assert.deepEqual(week.metrics[0].values, [9, 16])
  assert.deepEqual(month.metrics[0].values, [3, 34])
  assert.equal(reads, 6)
})

test('variant helpers retain defaults, null overrides and class composition', () => {
  assert.equal(ui.buttonVariants(), 'zx-button zx-button-primary')
  assert.equal(ui.buttonVariants({ variant: null, size: null }), 'zx-button')
  assert.equal(ui.buttonVariants({ variant: 'link', size: 'icon-sm', class: ['extra'], className: 'more' }),
    'zx-button zx-button-link zx-button-icon zx-button-sm extra more')
  assert.equal(ui.badgeVariants(), 'zx-badge zx-badge-primary')
  assert.equal(ui.badgeVariants({ variant: null, class: { active: true } }), 'zx-badge active')
})

test('Button shakes out unrelated controls and keeps JS and CSS within budget', async () => {
  const { bytes, modules } = await measure(['Button'])
  assert.doesNotMatch(modules.join('\n'), /react-day-picker|date-fns|sonner|react-dialog|react-select|prismjs|dist\/blocks\//)
  assert.ok(bytes < 5 * 1024, 'Button ' + bytes)
  const css = await readFile('dist/styles.css', 'utf8')
  // Keep the 256 B shared motion and mobile layout allowance. The former
  // extra 64 B for positioning now belongs to the standalone bar budget.
  const bottom = await readFile('dist/css/bottom-nav.css', 'utf8')
  const rule = await readFile('dist/css/navigation-line.css', 'utf8')
  assert.ok(gzipSync(rule).length < 192 && css.includes(rule))
  const barBytes = gzipSync(bottom).length
  assert.ok(barBytes < 512, barBytes + ' bytes of BottomNav rules')
  assert.ok(css.includes(bottom), 'Full entry includes BottomNav styles')
  const { outputFiles } = await build({
    entryPoints: ['src/core.css'], outdir: 'dist', bundle: true, target: ['es2022'], write: false,
    assetNames: '[name]', loader: { '.woff2': 'file' },
  })
  const core = outputFiles.find(file => file.path.endsWith('.css'))
  const base = transform({ filename: core.path, code: core.contents, minify: true }).code.toString()
  for (const [bundle, budget] of [[base, 10 * 1024], [css, 11 * 1024]]) {
    const common = gzipSync(bundle.replace(bottom, '').replace(rule, '')).length
    const added = gzipSync(bundle).length - gzipSync(bundle.replace(bottom, '')).length
    assert.ok(gzipSync(bundle).length - gzipSync(bundle.replace(rule, '')).length < 96, 'Sliding navigation underline')
    assert.ok(common < budget + 256, common + ' bytes excluding BottomNav and the navigation underline')
    assert.ok(added < 256, added + ' additional BottomNav bytes')
  }
  assert.doesNotMatch(css, /https?:\/\//)
  assert.match(css, /prefers-reduced-motion/)
  assert.match(css, /prefers-reduced-transparency/)
})

const luminance = hex => {
  const rgb = hex.slice(1).match(/../g).map(value => parseInt(value, 16) / 255)
  const [r, g, b] = rgb.map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)
  return .2126 * r + .7152 * g + .0722 * b
}

test('all six accent presets meet text contrast in light and dark modes', async () => {
  const css = await readFile('src/styles/tokens.css', 'utf8')
  const presets = [...css.matchAll(/([^{}]+)\{([^{}]*?--primary:\s*#[a-f\d]{6};[^{}]+)\}/gi)]
  assert.equal(presets.length, 12)
  for (const [, selector, block] of presets) {
    const dark = selector.includes('.dark')
    for (const [, color] of block.matchAll(/--primary(?:-hover)?:\s*(#[a-f\d]{6})/gi)) {
      const primary = luminance(color)
      for (const base of dark ? ['#0c1421', '#1c1c1e'] : ['#ffffff', '#f5f5f7']) {
        const other = luminance(base)
        const ratio = (Math.max(primary, other) + .05) / (Math.min(primary, other) + .05)
        assert.ok(ratio >= 4.5, selector + ' ' + color + ' on ' + base + ' ratio ' + ratio)
      }
    }
  }
})

test('Codex project installer is scoped and preserves customizations', async t => {
  const cwd = await mkdtemp(join(tmpdir(), 'zoxui-skill-'))
  t.after(() => rm(cwd, { recursive: true, force: true }))
  const install = () => spawnSync(process.execPath, [resolve('bin/zoxui.mjs'), 'skill'], { cwd })
  assert.equal(install().status, 0)
  const skill = join(cwd, '.agents/skills/zoxui/SKILL.md')
  assert.equal(await readFile(skill, 'utf8'), await readFile('skills/zoxui/SKILL.md', 'utf8'))
  await writeFile(skill, 'custom')
  assert.equal(install().status, 1)
  assert.equal(await readFile(skill, 'utf8'), 'custom')
})

test('CLI returns live metadata and source, diagnoses JSX, ignores commented examples', async t => {
  const run = (...args) => spawnSync(process.execPath, ['bin/zoxui.mjs', ...args, '--json'], { encoding: 'utf8' })
  const catalog = JSON.parse(run('list').stdout)
  const slugs = new Set([...componentData, ...layouts].map(item => item.slug))
  assert.equal(catalog.length, slugs.size)
  assert.deepEqual(new Set(catalog.map(item => item.slug)), slugs)
  assert.equal(catalog.filter(item => item.group === '布局').length, layouts.length)
  const [menu, gallery, bar] = JSON.parse(run('show', '顶部菜单', 'top-nav', 'TopNav', '--on-demand').stdout)
  assert.equal(menu.group, '导航')
  assert.match(menu.code, /from 'zoxui\/ui\/top-nav'/)
  assert.equal(menu.code, bar.code)
  assert.equal(menu.assets, undefined)
  assert.match(gallery.code, /from 'zoxui\/blocks\/top-nav'/)
  const [topNav] = JSON.parse(run('show', '顶部导航', '--example=basic').stdout)
  assert.ok(topNav.props.some(prop => prop.name === 'collapseAt'))
  assert.deepEqual(topNav.styles, ['zoxui/styles.css'])
  assert.match(topNav.code, /<TopNav /)
  assert.equal(topNav.block, undefined)
  assert.equal(JSON.parse(run('show', '照片图库').stdout)[0].block, 'PhotoGallery')
  assert.deepEqual(JSON.parse(run('show', '登录与注册', '落地页').stdout).map(item => item.slug), ['auth', 'landing'])
  const blocks = JSON.parse(run('show', ...layouts.map(item => item.block.toLowerCase())).stdout)
  for (const [index, layout] of layouts.entries()) {
    const entry = catalog.find(item => item.slug === layout.slug)
    assert.equal(entry.name, layout.name)
    assert.equal(entry.block, layout.block)
    assert.deepEqual(entry.styles, templateStyles)
    assert.equal(blocks[index].name, layout.name)
    assert.equal(blocks[index].propsList, layout.propsList)
    assert.deepEqual(blocks[index].assets, layout.assets)
  }
  const [dialog, admin] = JSON.parse(run('show', 'Dialog', 'admin', '--code').stdout)
  assert.equal(dialog.code, await readFile('site/catalog/demos/dialog.tsx', 'utf8'))
  assert.match(admin.slots, /metrics/)
  const dir = await mkdtemp(join(tmpdir(), 'zoxui-check-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const file = join(dir, 'App.tsx')
  await writeFile(file, [
    "import { Icon } from 'react-icons'",
    "import './page.css'",
    '// <input className="field" />',
    'const demo = <button style={{ color: "blue" }}><Icon /></button>',
    'const another = <Button size="icon" />',
    'const toolbar = <ToolbarButton />',
  ].join('\n'))
  const bad = run('check', file)
  assert.equal(bad.status, 1)
  const { issues } = JSON.parse(bad.stdout)
  assert.deepEqual(issues.map(i => i.rule), ['assets', 'styles', 'control', 'override', 'name', 'name'])
  assert.deepEqual(issues.map(i => i.line), [1, 2, 4, 4, 5, 6])
  await writeFile(file, templateStyles.map(id => "import '" + id + "'").join('\n'))
  assert.equal(run('check', file, ...catalog.map(i => 'examples/' + i.slug + '.tsx')).status, 0)
})
