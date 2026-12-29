import { gzipSync } from 'node:zlib'
import { readFile } from 'node:fs/promises'
import { basename } from 'node:path'
import { build } from 'esbuild'
import { layouts } from '../site/app/links.ts'

export async function measure(names) {
  const { outputFiles, metafile } = await build({
    stdin: { contents: 'export { ' + names.join(',') + ' } from "zoxui"', resolveDir: process.cwd() },
    format: 'esm',
    minify: true,
    bundle: true,
    external: ['react', 'react-dom'],
    write: false,
    metafile: true,
  })
  return {
    bytes: gzipSync(outputFiles[0].contents).length,
    modules: Object.keys(metafile.outputs['stdin.js'].inputs),
  }
}

// Bundle the actual browser entry. Keep the one shared font separate from code budgets.
export async function measureEntries(entries, splitting = false) {
  const contents = Object.entries(entries).map(([path, symbols]) =>
    'export { ' + symbols + ' } from "zoxui/' + path + '"'
  ).join('\n')
  const { outputFiles, metafile } = await build({
    stdin: { contents, resolveDir: process.cwd() },
    platform: 'browser', format: 'esm', bundle: true, minify: true, splitting,
    external: ['react', 'react-dom'], loader: { '.woff2': 'file' },
    write: false, outdir: 'out', metafile: true,
  })
  const file = ext => outputFiles.find(f => f.path.endsWith(ext))
  const main = file('stdin.js')
  const entry = metafile.outputs['out/stdin.js']
  // A shared filter helper can be extracted to a separate chunk. Count that
  // code once alongside the dynamic entries, even when an entry is a re-export.
  const chunks = new Map(outputFiles.filter(f => f !== main && f.path.endsWith('.js'))
    .map(f => [basename(f.path), gzipSync(f.contents).length]))
  return {
    js: gzipSync(main.contents).length,
    lazy: entry.imports.filter(i => i.kind === 'dynamic-import' && !i.external).map(i => chunks.get(basename(i.path))),
    chunkBytes: [...chunks.values()].reduce((total, bytes) => total + bytes, 0),
    css: gzipSync(file('.css').contents).length,
    styles: file('.css').text,
    modules: Object.keys(entry.inputs),
    fonts: outputFiles.filter(f => f.path.endsWith('.woff2')).map(f => f.contents.length),
  }
}

if (import.meta.main) {
  for (const entries of [
    { 'ui/input': 'Input' }, { 'ui/button': 'Button' },
    { 'ui/input': 'Input', 'ui/button': 'Button', 'ui/search-input': 'SearchInput' },
    { 'ui/search-input': 'SearchList' }, { 'ui/grid': 'Grid' }, { 'ui/card': 'Card' }, { 'ui/toolbar': 'Toolbar, ToolbarButton' }, { 'ui/empty': 'Empty' },
    { 'ui/menu': 'Menu' }, { 'ui/tree': 'Tree' }, { 'ui/auto-complete': 'AutoComplete' },
    { 'ui/anchor': 'Anchor' }, { 'ui/back-top': 'BackTop' }, { 'ui/scroll-area': 'ScrollArea' },
    { 'ui/scroll-area': 'ScrollArea, Scrollbar' },
    { 'ui/top-nav': 'TopNav' }, { 'ui/bottom-nav': 'BottomNav' }, { 'ui/drawer': 'DrawerLayout' },
    { 'ui/tabs': 'Tabs, TabsList, TabsTrigger, TabsContent' },
    { 'ui/filter-group': 'FilterGroup' }, { 'ui/slider': 'Slider' },
    { 'ui/pagination': 'Pagination' }, { 'blocks/admin': 'SalesDashboard' },
  ]) {
    const { js, css, fonts } = await measureEntries(entries)
    console.log(Object.values(entries).join(' + '), 'on demand, gzip without React/DOM', { js, css, fontBytes: fonts })
  }
  const { js, lazy } = await measureEntries({ 'ui/card': 'Card' }, true)
  console.log('Card with splitting, gzip excluding React/DOM', { entry: js, contrast: lazy[0] })
  for (const [slug, name] of [['menu', 'Menu'], ['top-nav', 'TopNav'], ['bottom-nav', 'BottomNav'], ['drawer', 'DrawerLayout'],
    ['tabs', 'Tabs, TabsList, TabsTrigger, TabsContent'], ['filter-group', 'FilterGroup']]) {
    const { js, chunkBytes } = await measureEntries({ ['ui/' + slug]: name }, true)
    console.log(name + ' with splitting, gzip excluding React/DOM', { entry: js, chunks: chunkBytes })
  }
  for (const names of [['Button'], ['Card'], ['Stack', 'Text', 'Card', 'Button'], ['Toolbar', 'ToolbarButton'], ['SettingsGroup', 'SettingsRow', 'Switch'], ['Calendar']]) {
    const { bytes } = await measure(names)
    console.log(names.join(' + '), bytes, 'bytes gzip excluding React and React DOM')
  }
  for (const name of ['styles', 'shadows', 'liquid', 'blocks', ...layouts.map(item => 'blocks/' + item.slug)]) {
    console.log(name + '.css', gzipSync(await readFile('dist/' + name + '.css')).length, 'bytes gzip excluding font')
  }
}
