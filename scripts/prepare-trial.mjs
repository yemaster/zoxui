import { execFileSync } from 'node:child_process'
import { copyFile, mkdtemp, mkdir, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const pkg = JSON.parse(await readFile('package.json', 'utf8'))
const directory = await mkdtemp(join(tmpdir(), 'zoxui-codex-'))
const archive = 'zoxui-' + pkg.version + '.tgz'
const dev = pkg.devDependencies
const project = {
  name: 'zoxui-trial', private: true, type: 'module',
  scripts: { dev: 'vite', build: 'tsc --noEmit && vite build' },
  dependencies: { zoxui: 'file:./' + archive, 'lucide-react': pkg.dependencies['lucide-react'], react: dev.react, 'react-dom': dev['react-dom'] },
  devDependencies: Object.fromEntries(['typescript', 'vite', '@types/react', '@types/react-dom'].map(name => [name, dev[name]])),
}
const config = { compilerOptions: {
  strict: true, target: 'ES2022', module: 'ESNext', moduleResolution: 'bundler',
  jsx: 'react-jsx', types: ['vite/client'], skipLibCheck: true,
}, include: ['src'] }
const write = (name, content) => writeFile(join(directory, name), content)
await mkdir(join(directory, 'src'))
await copyFile('public/' + archive, join(directory, archive))
await write('package.json', JSON.stringify(project, null, 2))
await write('tsconfig.json', JSON.stringify(config, null, 2))
await write('index.html', '<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>应用</title><style>body{margin:0}</style></head><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>\n')
await write('src/main.tsx', "import { createRoot } from 'react-dom/client'\nimport App from './App'\n\ncreateRoot(document.getElementById('root')!).render(<App />)\n")
await write('src/App.tsx', 'export default function App() { return null }\n')
execFileSync('npm', ['install', '--no-audit', '--no-fund'], { cwd: directory })
execFileSync(process.execPath, ['node_modules/zoxui/bin/zoxui.mjs', 'skill'], { cwd: directory })
console.log(directory)
