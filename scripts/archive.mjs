import { readFile, readdir, writeFile } from 'node:fs/promises'
import { strToU8, zipSync } from 'fflate'
import { layouts } from '../site/app/links.ts'

const pkg = JSON.parse(await readFile('package.json', 'utf8'))
const archive = pkg.name + '-' + pkg.version + '.tgz'

export async function templateArchive(item) {
  const example = item.name.replace('Layout', '') + 'Example'
  const readme = [
    '# ' + item.title + ' · ' + item.block,
    '',
    '从 Zox UI 安装页下载 ' + archive + '，放到 React 19 项目根目录，在该目录运行以下命令。',
    '',
    '```sh',
    'npm install ./' + archive + ' lucide-react',
    '```',
    '',
    '在应用入口按顺序引入以下样式，每个文件只需引入一次。',
    '',
    '```tsx',
    "import 'zoxui/styles.css'",
    "import 'zoxui/blocks.css'",
    '```',
    '',
    '只使用这一套模板时，第二行可以换成 `import \'zoxui/blocks/' + item.slug + '.css\'`。',
    '',
    '将 ' + example + '.tsx 放入 src/，在页面中导入并渲染 `<' + example + ' />`。',
  ]
  if (item.assets.length) readme.push('将随附的 public/ 图片复制到项目的 public/ 目录，保留原文件名。')
  const files = {
    [example + '.tsx']: await readFile('examples/' + item.slug + '.tsx'),
    'README.md': strToU8(readme.join('\n') + '\n'),
  }
  for (const file of item.assets) files['public/' + file] = [await readFile('dist/media/' + file), { level: 0 }]
  return zipSync(files)
}

if (import.meta.main) {
  for (const item of layouts) {
    await writeFile('public/zoxui-' + item.slug + '.zip', await templateArchive(item))
  }

  const ledger = 'trials/ledger/'
  const trial = JSON.parse(await readFile(ledger + 'package.json', 'utf8'))
  trial.dependencies.zoxui = 'file:./' + archive
  const sources = {}
  for (const name of await readdir(ledger + 'src')) {
    if (/\.tsx?$/.test(name)) sources[name] = await readFile(ledger + 'src/' + name)
  }
  const skill = {
    'SKILL.md': await readFile('skills/zoxui/SKILL.md'),
    'agents/openai.yaml': await readFile('skills/zoxui/agents/openai.yaml'),
  }
  await writeFile('public/zoxui-skill.zip', zipSync({ zoxui: skill }))
  await writeFile('public/ledger.zip', zipSync({ ledger: {
    'index.html': await readFile(ledger + 'index.html'),
    'tsconfig.json': await readFile(ledger + 'tsconfig.json'),
    'package.json': strToU8(JSON.stringify(trial, null, 2)),
    [archive]: await readFile('public/' + archive),
    src: sources,
    '.agents/skills/zoxui': skill,
    'README.md': strToU8('# 个人账本\n\n在本目录执行 npm install 和 npm run dev。\n\n本项目使用随附的 Zox UI 本地包和项目级 Skill。数据仅写入本机浏览器。\n'),
  } }))
}
