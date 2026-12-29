import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { componentData } from './site/catalog/data.ts'
import { parseLesson } from './site/catalog/lesson.ts'
import { layouts } from './site/app/links.ts'

const referenceBySlug = new Map(componentData.map(item => [item.slug, item]))

// The site runs the same TSX that the CLI copies into other projects. Only
// rebase links and public images in the runnable copy, never in code samples.
function previewUrls(source: string, base: string) {
  if (base === '/') return source
  return source
    .replace(/(\bhref\s*[:=]\s*['"])\/(?!\/)/g, (_, start) => start + base)
    .replace(/(['"])\/([\w-]+\.webp)\1/g, (_, quote, file) => quote + base + file + quote)
}

export default defineConfig({
  define: {
    __ZOX_COMPONENT_LINKS__: JSON.stringify(componentData.map(({ slug, name, title, group, aliases }) =>
      ({ slug, name, title, group, aliases })
    )),
    __ZOX_SEARCH_PROPS__: JSON.stringify(Object.fromEntries(
      componentData.map(({ slug, props }) => [slug, props.map(prop => prop.name)])
    )),
  },
  plugins: [
    {
      name: 'zox-lesson-source',
      enforce: 'pre',
      transform(source, id) {
        const path = id.split('?')[0]
        // One lazy import per reference page. The gallery still imports the
        // ordinary demo without any API data, controls or lesson code.
        if (id.includes('?reference')) {
          const slug = path.match(/\/site\/catalog\/demos\/([a-z0-9-]+)\.tsx$/)?.[1]
          if (!slug) return
          const info = referenceBySlug.get(slug)
          if (!info) throw new Error('未登记的组件 ' + slug)
          return `
            export const info = ${JSON.stringify(info)}
            export const source = ${JSON.stringify(source.trimEnd())}
            export * as recipe from '../play/${slug}.tsx'
            export { default as recipeSource } from '../play/${slug}.tsx?raw'
            export const examples = import.meta.glob('../lessons/${slug}/*.tsx', { eager: true })
          `
        }
        if (!path.endsWith('.tsx') || id.includes('?raw')) return
        if (!/\/(?:site\/(?:catalog|examples)|trials\/[^/]+\/src)\//.test(path)) return
        const preview = previewUrls(source, this.environment.config.base)
        if (!path.includes('/site/catalog/lessons/')) return preview
        const lesson = parseLesson(path, source)
        return preview + '\nexport const lesson = ' + JSON.stringify(lesson)
      },
    },
    react(),
    {
      name: 'zox-preview-cache',
      configurePreviewServer(server) {
        server.middlewares.use((request, response, next) => {
          const path = request.url?.split('?')[0] ?? ''
          if (/^\/assets\/.+-[\w-]{8}\.(?:css|js|woff2|png)$/.test(path)) {
            response.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
          } else if (path.endsWith('.webp')) {
            response.setHeader('Cache-Control', 'public, max-age=3600')
          }
          next()
        })
      },
    },
  ],
  server: { host: '127.0.0.1', port: 4174, strictPort: true },
  preview: { host: '127.0.0.1', port: 4173, strictPort: true },
  resolve: {
    alias: {
      ...Object.fromEntries(['styles', 'blocks', 'liquid', 'shadows'].map(name => [
        'zoxui/' + name + '.css', fileURLToPath(new URL('./src/' + name + '.css', import.meta.url)),
      ])),
      ...Object.fromEntries(layouts.map(item => [
        'zoxui/blocks/' + item.slug + '.css',
        fileURLToPath(new URL('./src/blocks/' + item.module + '.css', import.meta.url)),
      ])),
      zoxui: fileURLToPath(new URL('./src/index.ts', import.meta.url)),
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    outDir: 'website',
    target: 'es2022',
    rolldownOptions: {
      input: { docs: 'index.html', ledger: 'trials/ledger/index.html', north: 'trials/north/index.html' },
    },
  },
})
