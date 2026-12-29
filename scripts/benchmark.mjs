import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { build } from 'esbuild'

// This is a separate production consumer. Neither the runner nor its fixtures
// enter the library, the documentation build, or the installable archives.
const path = process.argv[2] ?? 'dist'
const label = process.argv[3] ?? 'render'
if (!/^[a-z0-9-]+$/.test(label)) throw new Error('Invalid benchmark directory')
const outdir = 'artifacts/' + label
await mkdir(outdir, { recursive: true })
await build({
  entryPoints: { run: 'tests/render-bench.jsx' },
  alias: { zoxui: resolve(path, 'index.js'), 'zoxui/styles.css': resolve(path, 'styles.css'),
    'zoxui/blocks.css': resolve(path, 'blocks.css'), 'zoxui/liquid.css': resolve(path, 'liquid.css') },
  loader: { '.woff2': 'file' }, format: 'iife', platform: 'browser', jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"' }, bundle: true, minify: true, outdir,
})
await writeFile(outdir + '/index.html', `<!doctype html>
<html lang="zh-CN" data-font="system"><meta charset="utf-8">
<title>Zox UI 渲染测试</title><link rel="stylesheet" href="./run.css">
<body><pre id="report">测试中</pre><main></main><script src="./run.js"></script></body></html>`)
console.log('http://127.0.0.1:4174/' + outdir + '/index.html')
