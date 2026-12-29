#!/usr/bin/env node
import { constants, lstatSync } from 'node:fs'
import { copyFile, mkdir, readFile, unlink, writeFile } from 'node:fs/promises'
import { makeImporter } from './imports.mjs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const args = process.argv.slice(2)
const example = args.find(arg => arg.startsWith('--example='))?.slice('--example='.length)
const onDemand = args.includes('--on-demand')
const json = args.includes('--json')
const [action, ...names] = args.filter(arg => !arg.startsWith('--'))
const at = path => fileURLToPath(new URL('../' + path, import.meta.url))
const print = (data, message) => console.log(json ? JSON.stringify(data) : message)
const help = `zoxui list [--json]
zoxui show <name...> [--code] [--example=id] [--on-demand] [--json]
zoxui add <name> [file.tsx] [--example=id] [--on-demand]
zoxui skill
zoxui check <file.tsx...> [--json]`

// Check the full set before writing. Different templates may share identical photos.
async function addExample(source, target, assets = [], rewrite) {
  const files = [[source, target]]
  const conflicts = lstatSync(target, { throwIfNoEntry: false }) ? [target] : []
  const reused = []
  for (const file of assets) {
    const from = at('dist/media/' + file)
    const dest = resolve('public', file)
    if (dest === target) throw new Error('示例文件和图片不能共用路径 ' + dest)
    const existing = lstatSync(dest, { throwIfNoEntry: false })
    if (!existing) files.push([from, dest])
    else if (existing.isFile() && (await readFile(from)).equals(await readFile(dest))) reused.push(dest)
    else conflicts.push(dest)
  }
  if (conflicts.length) throw new Error('目标已存在，未写入任何文件。请检查 ' + conflicts.join('、'))
  if (assets.length) await mkdir(resolve('public'), { recursive: true })
  const created = []
  try {
    for (const [from, dest] of files) {
      if (dest === target && rewrite) {
        await writeFile(dest, rewrite(await readFile(from, 'utf8')), { flag: 'wx' })
      } else await copyFile(from, dest, constants.COPYFILE_EXCL)
      created.push(dest)
    }
  } catch (error) {
    await Promise.all(created.map(file => unlink(file)))
    throw error
  }
  return { created, reused }
}

async function main() {
  if (!action || args.includes('--help')) return console.log(help)
  if (action === 'skill') {
    const target = resolve('.agents/skills/zoxui')
    await mkdir(resolve('.agents/skills'), { recursive: true })
    await mkdir(target)
    await mkdir(resolve(target, 'agents'))
    for (const file of ['SKILL.md', 'agents/openai.yaml']) {
      await copyFile(at('skills/zoxui/' + file), resolve(target, file), constants.COPYFILE_EXCL)
    }
    return print({ target }, '已安装 ' + target + '。在项目中新建 Codex 会话，使用 $zoxui。')
  }
  if (action === 'check' && names.length) {
    const { check } = await import('./check.mjs')
    const issues = await check(names)
    if (issues.length) process.exitCode = 1
    return print({ files: names.length, issues }, issues.map(i =>
      i.file + ':' + i.line + ':' + i.column + ' [' + i.rule + '] ' + i.message
    ).join('\n') || names.length + ' 个文件通过检查。')
  }
  const registry = JSON.parse(await readFile(at('dist/registry.json'), 'utf8'))
  const previousTitles = new Map([['登录与注册', 'auth'], ['落地页', 'landing']])
  const get = key => {
    const requested = previousTitles.get(key) ?? key.toLowerCase()
    for (const item of registry) {
      const matches = alias => alias?.toLowerCase() === requested
      const byName = [item.name, item.component?.title, ...item.aliases ?? []].some(matches)
      if (!byName && ![item.slug, item.title, item.block].some(matches)) continue
      // The original template slug still installs the page. Component names and
      // explicit lessons never pull in page styles or the gallery's photo set.
      if (item.component && (byName || example)) {
        const { slug, name, description, props, keyboard, tips, lessons } = item
        return { slug, name, description, props, keyboard, tips, lessons, ...item.component }
      }
      return item
    }
    throw new Error('未知组件或布局 ' + key + '。运行 zoxui list 查看名称。')
  }
  const rewrite = onDemand ? makeImporter(registry) : null
  const source = item => {
    const id = example ?? item.example
    if (!id) return at('examples/' + item.slug + '.tsx')
    const lesson = item.lessons?.find(entry => entry.id === id)
    if (!lesson) throw new Error('未知示例 ' + id + '，运行 zoxui show ' + item.slug + ' 查看可用名称。')
    return at('dist/lessons/' + item.slug + '/' + lesson.id + '.tsx')
  }
  if (action === 'list') {
    const list = registry.map(({ slug, group, name, title, block, styles, component }) => ({ slug, group, name, title, block, styles, component }))
    return print(list, list.map(item =>
      [item.group, item.slug, item.name, item.title, item.block, item.styles?.join(' → '), item.component?.title].filter(Boolean).join('  ')
    ).join('\n'))
  }
  if (action === 'show' && names.length) {
    const items = names.map(get)
    if (args.includes('--code') || example || onDemand) for (const item of items) {
      const code = await readFile(source(item), 'utf8')
      item.code = rewrite ? rewrite(code) : code
      if (rewrite) item.styles = []
    }
    return print(items, items.map(item => [
      item.name + ' · ' + item.title, item.slots ?? item.description,
      ...(item.block ? [item.block + ' · ' + item.propsList, ...(onDemand ? [] : item.styles.map(file => "import '" + file + "'"))] : []),
      ...item.assets?.map(file => 'public/' + file) ?? [],
      ...item.lessons?.map(lesson => '--example=' + lesson.id + '  ' + lesson.title) ?? [],
      ...item.props?.map(prop => [
        prop.name, prop.required && '必填', prop.type, prop.default && '默认 ' + prop.default, prop.description,
      ].filter(Boolean).join('  ')) ?? [],
      ...item.keyboard?.map(([keys, action]) => keys + '  ' + action) ?? [],
      ...item.tips ?? [], item.code ?? '',
    ].join('\n')).join('\n'))
  }
  if (action === 'add' && names.length && names.length <= 2) {
    const item = get(names[0])
    const target = resolve(names[1] || item.slug + '.tsx')
    const external = item.externalAssets ? item.assets.map(name => 'public/' + name) : []
    const { created, reused } = await addExample(source(item), target, external.length ? [] : item.assets, rewrite)
    const styles = rewrite ? [] : item.styles ?? ['zoxui/styles.css']
    const hint = rewrite ? '浏览器打包时自动引入组件所需样式。' : '请在应用入口引入 ' + styles.join('，再引入 ') + '。'
    return print({ target, hint, created, reused, external, styles }, [
      '已写入 ' + created.join('、'),
      reused.length && '已复用 ' + reused.join('、'),
      external.length && '轻量包不含示例图片。请替换模板中的图片地址，或自行准备 ' + external.join('、'),
      hint,
    ].filter(Boolean).join('\n'))
  }
  throw new Error(help)
}

main().catch(error => {
  const message = error.code === 'EEXIST' ? '目标已存在，未覆盖。' : error.message
  if (json) console.log(JSON.stringify({ error: message }))
  else console.error(message)
  process.exitCode = 1
})
