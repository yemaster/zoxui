import { agentGuide } from './agent-index.mjs'
import { execFileSync } from 'node:child_process'
import { copyFile, cp, mkdtemp, readFile, realpath, rm, stat, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { extname, join, resolve } from 'node:path'

const manifest = JSON.parse(await readFile('package.json', 'utf8'))
const base = manifest.name + '-' + manifest.version
const cache = resolve('node_modules/.cache/npm')

function pack(cwd, ...options) {
  return execFileSync(process.execPath, [
    process.env.npm_execpath, 'pack', '--cache', cache, '--ignore-scripts',
    '--loglevel=error', ...options,
  ], { cwd })
}

// Keep related files inside gzip's sliding window. Use npm's own file list
// and tar settings so sorting doesn't change the package contents or modes.
async function packLite(cwd, file) {
  const npm = createRequire(await realpath(process.env.npm_execpath))
  const [{ files }] = JSON.parse(pack(cwd, '--dry-run', '--json'))
  const paths = files.map(entry => entry.path)
  paths.sort((a, b) => extname(a).localeCompare(extname(b)) || a.localeCompare(b))
  const options = npm('pacote').DirFetcher.tarCreateOptions({ ...manifest, _resolved: cwd })
  await npm('tar').create({ ...options, file }, paths)
}

// Stage a second tarball. Sources and the full package stay untouched.
const stage = await mkdtemp(join(tmpdir(), 'zoxui-package-'))
try {
  const media = resolve('dist/media')
  await cp('docs/README-lite.md', join(stage, 'README.md'))
  await Promise.all(['package.json', ...manifest.files].map(file =>
    cp(resolve(file), join(stage, file), { recursive: true, filter: path => path !== media })
  ))
  const registry = join(stage, 'dist/registry.json')
  const entries = JSON.parse(await readFile(registry, 'utf8'))
  for (const item of entries) {
    if (item.assets?.length) item.externalAssets = true
  }
  await writeFile(registry, JSON.stringify(entries))
  await writeFile(join(stage, 'llms.txt'), agentGuide(entries, true))
  const lite = join(stage, base + '.tgz')
  await packLite(stage, lite)
  const bytes = (await stat(lite)).size
  if (bytes > 256 * 1024) throw new Error('轻量包为 ' + bytes + ' 字节，超过 256 KiB，检查示例图片和发布文件')
  await copyFile(lite, resolve('public/' + base + '-lite.tgz'))
  pack(process.cwd(), '--pack-destination', resolve('public'))
  console.log('Lite', bytes, 'bytes · Full', (await stat('public/' + base + '.tgz')).size, 'bytes')
} finally {
  await rm(stage, { recursive: true, force: true })
}
