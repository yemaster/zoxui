import { execFileSync } from 'node:child_process'
import { copyFile, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { build } from 'esbuild'
import { transform } from 'lightningcss'
import topNav from '../site/catalog/additions/top-nav.ts'
import { componentData as documented } from '../site/catalog/data.ts'
import { agentGuide } from './agent-index.mjs'
import { writeEntries } from './entries.mjs'
import { parseLesson } from '../site/catalog/lesson.ts'
import { layouts } from '../site/app/links.ts'

await rm('dist', { recursive: true, force: true })
execFileSync(process.execPath, ['node_modules/typescript/bin/tsc', '-p', 'tsconfig.lib.json', '--emitDeclarationOnly'], { stdio: 'inherit' })

// Preserve each import boundary, exported names and client directives. Only compact
// runtime code. The declaration files and copyable examples stay readable.
await build({
  entryPoints: ['src/**/*.ts', 'src/**/*.tsx'],
  outbase: 'src', outdir: 'dist', format: 'esm', target: 'es2022', jsx: 'automatic',
  minify: true,
})

// Keep the layout's CLI examples available without duplicating Menu in the sidebar.
const componentData = [...documented, topNav]
const components = new Map(componentData.map(item => [item.slug, item]))
const templates = new Set(layouts.map(item => item.slug))
const standalone = componentData.filter(item => !templates.has(item.slug))

// Keep ES modules separate for tree shaking, bundle CSS and the single Latin font locally.
const { outputFiles } = await build({
  entryPoints: {
    ...await writeEntries([...standalone, ...layouts]),
    styles: 'src/styles.css',
    liquid: 'src/liquid.css',
    shadows: 'src/shadows.css',
    blocks: 'src/blocks.css',
    tokens: 'src/styles/tokens.css',
    ...Object.fromEntries(layouts.map(item => ['blocks/' + item.slug, 'src/blocks/' + item.module + '.css'])),
  },
  outdir: 'dist',
  entryNames: '[dir]/[name]',
  assetNames: '[name]',
  loader: { '.woff2': 'file' },
  bundle: true,
  write: false,
  target: ['es2022'],
})

// Resolve @imports, URLs and the shared font once above. Use the same CSS
// minifier as the site, including for individual on-demand entries.
const directories = new Set(outputFiles.map(file => dirname(file.path)))
await Promise.all([...directories].map(path => mkdir(path, { recursive: true })))
await Promise.all(outputFiles.map(({ path, contents }) => {
  const data = path.endsWith('.css') ? transform({ filename: path, code: contents, minify: true }).code : contents
  return writeFile(path, data)
}))

// Templates opt into the additional block styles and only ship the media they use.
const styles = ['zoxui/styles.css', 'zoxui/blocks.css']
await Promise.all(componentData.map(async item => {
  const folder = 'site/catalog/lessons/' + item.slug
  const files = (await readdir(folder)).filter(file => file.endsWith('.tsx')).sort()
  await mkdir('dist/lessons/' + item.slug, { recursive: true })
  item.lessons = await Promise.all(files.map(async file => {
    const path = folder + '/' + file
    const { id, title, description, source } = parseLesson(path, await readFile(path, 'utf8'))
    await writeFile('dist/lessons/' + item.slug + '/' + id + '.tsx', source + '\n')
    return { id, title, description }
  }))
}))
const catalog = [
  ...layouts.map(item => {
    const info = components.get(item.slug)
    return {
      ...info, ...item, group: '布局', styles, pageStyle: 'zoxui/blocks/' + item.slug + '.css',
      component: info && { title: info.title, group: info.group, example: info.lessons[0].id, styles: ['zoxui/styles.css'] },
    }
  }),
  ...standalone,
]
await writeFile('dist/registry.json', JSON.stringify(catalog))
await mkdir('dist/media', { recursive: true })
for (const file of new Set(layouts.flatMap(item => item.assets))) {
  await copyFile('public/' + file, 'dist/media/' + file)
}

await mkdir('examples', { recursive: true })
await Promise.all([
  ...layouts.map(item => copyFile('site/examples/' + item.name.replace('Layout', '') + 'Example.tsx', 'examples/' + item.slug + '.tsx')),
  ...standalone.map(item => copyFile('site/catalog/demos/' + item.slug + '.tsx', 'examples/' + item.slug + '.tsx')),
  writeFile('llms.txt', agentGuide(componentData)),
])
const notices = await readFile('THIRD_PARTY_NOTICES.md', 'utf8')
const geistLicense = await readFile('node_modules/@fontsource-variable/geist/LICENSE', 'utf8')
await writeFile('dist/Geist-LICENSE.txt', geistLicense)
await writeFile('public/THIRD_PARTY_NOTICES.md', notices + '\n\n' + geistLicense)
for (const file of ['AGENTS.md', 'DESIGN.md', 'llms.txt']) await copyFile(file, 'public/' + file)
