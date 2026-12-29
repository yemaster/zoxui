import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { preparePages, publicFiles } from '../scripts/pages.mjs'
import { guides, layouts } from '../site/app/links.ts'
import { componentData } from '../site/catalog/data.ts'

async function fixture(t, base) {
  const root = await mkdtemp(join(tmpdir(), 'zoxui-pages-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const put = (file, data) => writeFile(join(root, file), data)
  await mkdir(join(root, 'assets'))
  for (const file of new Set([...publicFiles, 'assets/main.js', 'assets/main.css'])) await put(file, 'asset')
  const html = '<link rel="icon" href="data:,"><link href="' + base + 'assets/main.css">' +
    '<script type="module" src="' + base + 'assets/main.js"></script>'
  await put('index.html', html)
  for (const name of ['north', 'ledger']) {
    await mkdir(join(root, 'trials', name), { recursive: true })
    await put('trials/' + name + '/index.html', html + name)
  }
  return { root, html, read: file => readFile(join(root, file), 'utf8') }
}

test('Pages serves direct links, legacy bookmarks and fallback without overwriting trial apps', async t => {
  const { root, html, read } = await fixture(t, '/zoxui/')
  await preparePages(root, '/zoxui/')
  const paths = [
    '/components', '/components/top-nav', '/layouts', ...guides.map(item => item.href),
    ...componentData.map(item => '/components/' + item.slug),
    ...layouts.flatMap(item => ['/layouts/' + item.slug, '/preview/' + item.slug]),
  ]
  for (const path of paths) assert.equal(await read(path + '/index.html'), html, path)
  assert.equal(await read('404.html'), html)
  for (const name of ['ledger', 'north']) assert.equal(await read('trials/' + name + '/index.html'), html + name)
})

test('Pages checks build URLs and downloads before generating routes, including at the site root', async t => {
  const { root, read } = await fixture(t, '/')
  await assert.rejects(preparePages(root, '/zoxui/'), /outside/)
  await rm(join(root, 'ledger.zip'))
  await assert.rejects(preparePages(root), /ledger\.zip/)
  await assert.rejects(read('docs/index.html'), { code: 'ENOENT' })
  await writeFile(join(root, 'ledger.zip'), 'example')
  await preparePages(root)
  assert.equal(await read('docs/index.html'), await read('index.html'))
})
