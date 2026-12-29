import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

// Keep the example viewable from disk, including its font, icons and calendar.
const root = fileURLToPath(new URL('.', import.meta.url))
const { outputFiles } = await build({
  absWorkingDir: root,
  entryPoints: ['src/main.tsx'],
  bundle: true,
  jsx: 'automatic',
  minify: true,
  loader: { '.woff2': 'dataurl' },
  outfile: 'meeting.js',
  write: false,
  define: { 'process.env.NODE_ENV': '"production"' }
})
const asset = ext => outputFiles.find(file => file.path.endsWith(ext)).text
const source = await readFile(new URL('index.html', import.meta.url), 'utf8')
const page = source
  .replace('</head>', () => '<style>' + asset('.css') + '</style></head>')
  .replace(/<script[^>]+><\/script>/, () =>
    '<script>' + asset('.js').replace(/<\/script/gi, '<\\/script') + '</script>')
const directory = new URL('../output/', import.meta.url)
await mkdir(directory, { recursive: true })
await writeFile(new URL('Zox-UI-Meeting.html', directory), page)
