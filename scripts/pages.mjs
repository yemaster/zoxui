import { mkdir, readFile, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import pkg from '../package.json' with { type: 'json' }
import { guides, layouts, nav } from '../site/app/links.ts'
import { componentData } from '../site/catalog/data.ts'

// Pages resolves a directory index before consulting 404.html. Keep the
// old TopNav link so bookmarked examples can follow the client redirect.
const routes = new Set([
  ...[...guides, ...nav].map(item => item.href),
  ...componentData.map(item => '/components/' + item.slug),
  '/components/top-nav',
  ...layouts.flatMap(item => ['/layouts/' + item.slug, '/preview/' + item.slug]),
])

export const publicFiles = [
  'AGENTS.md', 'DESIGN.md', 'llms.txt', 'THIRD_PARTY_NOTICES.md',
  'ledger.zip', 'zoxui-skill.zip', 'alpine-sm.webp', 'ribbon.webp',
  pkg.name + '-' + pkg.version + '.tgz', pkg.name + '-' + pkg.version + '-lite.tgz',
  ...layouts.flatMap(item => ['zoxui-' + item.slug + '.zip', ...item.assets]),
]

export async function preparePages(root, base = '/') {
  if (!base.endsWith('/')) base += '/'
  if (!/^\/(?:[\w.-]+\/)*$/.test(base) || /\/\.{1,2}\//.test(base)) throw new Error('Invalid Pages base ' + base)

  const files = new Set(publicFiles)
  const entries = ['index.html', 'trials/ledger/index.html', 'trials/north/index.html']
  const [html] = await Promise.all(entries.map(async entry => {
    const source = await readFile(join(root, entry), 'utf8')
    if (!/<script\b[^>]*\ssrc=/.test(source)) throw new Error('Missing entry script in ' + entry)
    for (const [, url] of source.matchAll(/<(?:script|link)\b[^>]*?\s(?:src|href)=["']([^"']+)["']/g)) {
      if (url.startsWith('data:')) continue
      if (!url.startsWith(base) || url.startsWith('//') || url.includes('/../')) {
        throw new Error(entry + ' references ' + url + ' outside ' + base)
      }
      files.add(url.slice(base.length).split(/[?#]/)[0])
    }
    return source
  }))
  for (const file of files) {
    const info = await stat(join(root, file))
    if (!info.isFile() || !info.size) throw new Error('Invalid Pages asset ' + file)
  }

  await Promise.all([...routes].map(async path => {
    const folder = join(root, path)
    await mkdir(folder, { recursive: true })
    await writeFile(join(folder, 'index.html'), html)
  }))
  await writeFile(join(root, '404.html'), html)
  return routes.size
}

if (import.meta.main) {
  const count = await preparePages('website', process.argv[2])
  console.log('GitHub Pages · ' + count + ' route directories and 404.html')
}
