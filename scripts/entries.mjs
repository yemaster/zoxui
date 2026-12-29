import { mkdir, writeFile } from 'node:fs/promises'

// Each CSS module has one canonical URL, shared even across lazy user routes.
const stack = ['stack', 'layout']
const button = ['button', 'mark', 'spinner']
const field = ['field']
const input = [...field, 'file']
const actions = [...field, ...button, 'field-actions']
const choice = ['touch-targets', 'toggle', 'choice', 'contrast']
const dialog = [...button, 'dialog', 'description', 'fade', 'overlay-motion']
const floating = ['floating', 'overlay-motion']
const menu = [...floating, 'menu', 'mark']
const nav = [...dialog, 'indicator', 'navigation', 'page-base', 'page-sticky', 'page-navigation']
const slidingNav = [...button, 'indicator', 'indicator-floating', 'navigation', 'indicator-drag']
const bottomNav = [...slidingNav, 'bottom-nav']
const parts = {
  stack, grid: ['grid', 'layout'], text: ['text'], motion: ['motion'],
  button, toolbar: [...button, 'toolbar', 'option-mark', 'glass'], card: ['card', 'glass', 'glass-controls'],
  menu: [...slidingNav, 'navigation-line', 'navigation-menu'], 'bottom-nav': bottomNav,
  'auto-complete': [...field, ...menu],
  anchor: [...stack, ...button], 'back-top': button, 'scroll-area': [],
  input, textarea: [...field, 'textarea'], 'search-input': actions, 'password-input': actions,
  label: ['label', 'touch-targets'], 'settings-group': ['label', 'touch-targets', 'settings'],
  checkbox: choice, switch: ['touch-targets', 'toggle', 'switch', 'contrast'], 'radio-group': choice,
  slider: ['touch-targets', 'range', 'slider', 'contrast'], progress: ['range', 'progress', 'contrast'],
  'number-input': [...stack, ...field, 'number-input', ...button],
  'date-picker': [...field, 'select-trigger', ...floating, 'popover', ...button, 'fade', 'calendar'],
  select: [...field, 'select-trigger', ...menu], tabs: ['indicator', 'indicator-floating', 'tabs', 'indicator-drag'],
  calendar: [...button, 'calendar', 'fade', 'overlay-motion'], dialog, sheet: dialog, 'dropdown-menu': menu, tooltip: [...floating, 'tooltip'],
  popover: [...floating, 'popover', 'description'], toast: ['spinner', 'toast'],
  empty: [...stack, 'text', 'empty'], skeleton: [...stack, 'skeleton'], distribution: ['text', 'distribution'],
  pagination: [...stack, 'text', ...button, 'pagination', 'option-mark', 'fade'], 'filter-group': [...stack, ...button, 'filter-group', 'option-mark', 'indicator', 'indicator-drag'],
  breadcrumb: [...stack, 'text', ...button], steps: [...stack, 'text', 'badge', ...button],
  alert: [...stack, 'text', ...button], spinner: [...stack, 'text', 'spinner'],
  popconfirm: [...stack, ...button, ...floating, 'popover', 'description'],
  'top-nav': [...nav, 'indicator-drag', 'navigation-line'], drawer: [...bottomNav, 'page-base', 'page-sticky', 'page-drawer'], docs: [...nav, 'page-docs'],
  admin: ['page-base', 'page-admin'], landing: ['page-base', 'page-landing'],
  auth: ['card', 'page-base', 'page-auth'],
}

// Page blocks compose the same component CSS files as the public UI entries.
const blockParts = {
  'top-nav': ['top-nav', 'search-input', 'empty'],
  auth: ['auth', 'label', 'password-input', 'checkbox'],
  landing: ['landing', 'top-nav', 'sheet'],
  admin: ['admin', 'top-nav', 'badge', 'card', 'search-input', 'progress', 'select', 'table', 'filter-group', 'pagination', 'empty'],
  drawer: ['drawer', 'fade', 'motion', 'search-input', 'textarea', 'toolbar', 'empty'],
  docs: ['docs', 'top-nav', 'search-input', 'tabs', 'card', 'empty'],
}

const cssFolders = {
  'src/styles': ['shared'],
  'src/components/foundations': ['text', 'grid', 'stack', 'layout', 'indicator', 'indicator-floating', 'navigation', 'navigation-line', 'indicator-drag', 'motion'],
  'src/components/ui': ['calendar', 'empty', 'skeleton', 'distribution', 'pagination', 'filter-group', 'field-actions'],
  'src/layouts': ['page-base', 'page-sticky', 'page-navigation', 'page-drawer', 'page-docs', 'page-admin', 'page-landing', 'page-auth'],
}
const paths = new Map(Object.entries(cssFolders).flatMap(([folder, names]) => names.map(name => [name, folder])))
const sourceFor = name => (paths.get(name) ?? 'src/components/ui/styles') + '/' + name + '.css'

// Keep text defaults and control states out of unrelated imports.
const textDefaults = new Set(['badge', 'card', 'table', 'label', 'tabs', 'accordion', 'floating', 'dialog', 'calendar'])
const disableable = new Set(['button', 'field', 'toggle', 'slider', 'calendar', 'tabs', 'accordion'])
const interactive = new Set(['button', 'label', 'badge', 'tabs', 'toggle', 'slider', 'accordion', 'dialog', 'menu', 'calendar'])
const foundations = new Set(['stack', 'grid', 'text', 'motion'])
function exportsFor({ slug, name, block }) {
  if (block) {
    const file = { 'top-nav': 'navigation', drawer: 'drawer-layout', docs: 'docs-layout' }[slug] ?? 'pages'
    return `export { ${name} } from '../layouts/${file}.js'`
  }
  if (slug === 'motion') return "export { Motion } from '../components/foundations/index.js'\nexport { usePageTransition } from '../components/foundations/use-page-transition.js'"
  if (foundations.has(slug)) return `export { ${name} } from '../components/foundations/index.js'`
  return `export * from '../components/ui/${slug === 'toast' ? 'sonner' : slug}.js'`
}

// No additional wrappers on the React tree. Node can also render the JS-only entry.
export async function writeEntries(items) {
  await Promise.all(['dist/ui', 'dist/pages', 'dist/server'].map(dir => mkdir(dir, { recursive: true })))
  const styles = Object.fromEntries(['shared', 'reset', 'disabled', 'interactive'].map(name => ['css/' + name, sourceFor(name)]))
  const css = slug => parts[slug] ?? [slug]
  const styleImports = names => {
    const entries = new Set(['shared'])
    if (names.some(name => textDefaults.has(name))) entries.add('reset')
    if (names.some(name => disableable.has(name))) entries.add('disabled')
    if (names.some(name => interactive.has(name))) entries.add('interactive')
    for (const name of names) entries.add(name)
    return [...entries].map(name => `import '../css/${name}.css'`).join('\n')
  }
  await Promise.all(items.map(async item => {
    const { slug, name, block } = item
    const names = css(slug)
    for (const name of names) styles['css/' + name] = sourceFor(name)
    const imports = styleImports(names)
    if (block) {
      const pageStyles = styleImports(blockParts[slug].flatMap(css))
      const exports = `export * from '../blocks/${item.module}.js'\n`
      await Promise.all([
        writeFile('dist/pages/' + slug + '.js', `${pageStyles}\nimport '../blocks/${slug}.css'\n${exports}`),
        writeFile('dist/pages/' + slug + '.d.ts', exports),
        writeFile('dist/server/page-' + slug + '.js', exports),
      ])
    }
    const reexport = exportsFor(item)
    const types = block || foundations.has(slug)
      ? reexport.replace(' }', ', type ' + name + 'Props' + (slug === 'top-nav' ? ', type LayoutNavItem' : '') + ' }')
      : reexport
    await Promise.all([
      writeFile('dist/ui/' + slug + '.js', imports + '\n' + reexport + '\n'),
      writeFile('dist/ui/' + slug + '.d.ts', types + '\n'),
      writeFile('dist/server/' + slug + '.js', reexport + '\n'),
    ])
  }))
  return styles
}
