import assert from 'node:assert/strict'
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { test } from 'node:test'
import { pathToFileURL } from 'node:url'
import { transform } from 'esbuild'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import ts from 'typescript'
import { makeImporter } from '../bin/imports.mjs'
import { initialValues } from '../site/catalog/controls.ts'
import { componentData } from '../site/catalog/data.ts'
import { createSnippet } from '../site/catalog/snippet.ts'

test('the component directory renders each section just once', () => {
  const headings = componentData.filter((entry, i) => entry.group !== componentData[i - 1]?.group)
    .map(entry => entry.group)
  assert.deepEqual(headings, [...new Set(headings)])
})

const folder = 'site/catalog/play'
const specialText = 'A "quoted" value &amp; <div> {test} \\ p.size $& 中文'

function alternatives(field) {
  if (field.options) return field.options
  if (typeof field.initial === 'boolean') return [true, false]
  if (typeof field.initial === 'number') return [field.min, field.max]
  return field.required ? [specialText] : [specialText, '']
}

function validate(field, value, name) {
  if (value === undefined) {
    assert.equal(typeof field.automatic, 'function', name)
    return
  }
  if (field.options) {
    assert.ok(field.options.includes(value), name)
    if (field.names) assert.equal(field.options.length, field.names.length, name)
  } else if (typeof field.initial === 'number') {
    assert.ok(value >= field.min && value <= field.max, name)
    assert.equal((value - field.min) % (field.step ?? 1), 0, name)
  } else {
    assert.equal(typeof value, typeof field.initial, name)
    if (field.required) assert.ok(value.trim(), name)
  }
}

// Build the examples as independent consumer files against the published declarations.
// Compare their rendered output to the actual playground, including user-entered TSX characters.
test('playground controls, presets and copied TSX stay in sync', async t => {
  // Keep relative imports of shared configuration modules at the same depth as play/.
  const dir = await mkdtemp(resolve(folder, '..', '.render-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const files = []
  const expected = []
  const registry = JSON.parse(await readFile('dist/registry.json', 'utf8'))
  const rewrite = makeImporter(registry)
  let fieldCount = 0
  let presetCount = 0
  assert.deepEqual((await readdir(folder)).sort(), componentData.map(i => i.slug + '.tsx').sort())

  for (const { slug, props } of componentData) {
    const source = await readFile(folder + '/' + slug + '.tsx', 'utf8')
    const snippet = createSnippet(source)
    const byEntry = createSnippet(rewrite(source))
    const { code } = await transform(source, { loader: 'tsx', jsx: 'automatic', format: 'esm' })
    const module = resolve(dir, slug + '.js')
    await writeFile(module, code)
    const { controls, presets, default: Demo } = await import(pathToFileURL(module))
    const defaults = initialValues(controls)
    const cases = [defaults, ...presets.map(({ values }) => ({ ...defaults, ...values }))]
    const names = new Set(props.map(prop => prop.name))
    assert.equal(names.size, props.length, slug)
    assert.ok(Object.keys(controls).length >= 2 && presets.length >= 2, slug)
    assert.equal(new Set(presets.map(p => p.label)).size, presets.length, slug)
    presetCount += presets.length
    for (const [name, field] of Object.entries(controls)) {
      fieldCount++
      assert.ok(names.has(field.prop ?? name), slug + ' 未记录 ' + (field.prop ?? name))
      assert.match(source, new RegExp('\\bp\\.' + name + '\\b'), slug + ' 未使用 ' + name)
      for (const [other, options] of Object.entries(field.disabledWhen ?? {})) {
        assert.ok(controls[other], slug + ' 未声明 ' + other)
        for (const value of options) validate(controls[other], value, slug + '.' + other)
      }
      for (const value of alternatives(field)) {
        if (value !== defaults[name]) cases.push({ ...defaults, [name]: value })
      }
    }

    const seen = new Set()
    for (const values of cases) {
      for (const [key, value] of Object.entries(values)) {
        assert.ok(controls[key], slug + ' 未声明 ' + key)
        validate(controls[key], value, slug + '.' + key)
      }
      const tsx = snippet(values)
      if (seen.has(tsx)) continue
      seen.add(tsx)
      assert.doesNotMatch(tsx, /from ['"]\.\.?\/|typeof controls|\bstyle=|\bclassName=/)
      const file = resolve(dir, slug + '-' + seen.size + '.tsx')
      await writeFile(file, seen.size === 1 ? tsx : byEntry(values))
      files.push(file)
      expected.push(renderToStaticMarkup(createElement(Demo, values)))
    }
  }

  const scenarios = []
  for (const { slug, lessons = [] } of registry) {
    for (const { id } of [...lessons, { id: null }]) {
      const input = id ? 'dist/lessons/' + slug + '/' + id + '.tsx' : 'examples/' + slug + '.tsx'
      const file = resolve(dir, 'example-' + slug + '-' + (id ?? 'default') + '.tsx')
      const source = rewrite(await readFile(input, 'utf8'))
      assert.match(source, /from 'zoxui\/(ui|blocks)\//, input)
      assert.doesNotMatch(source, /from 'zoxui'|\bstyle=|\bclassName=/, input)
      await writeFile(file, source)
      scenarios.push(file)
    }
  }

  const materials = resolve(dir, 'materials.ts')
  await writeFile(materials, `import type { MaterialProps } from 'zoxui/ui/card'
import type { MaterialProps as ToolbarMaterial } from 'zoxui/ui/toolbar'
export const optics: MaterialProps & ToolbarMaterial = { shine: 0, blur: 0, refraction: 0 }
`)
  const program = ts.createProgram([...files, ...scenarios, materials], {
    target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler, jsx: ts.JsxEmit.ReactJSX,
    strict: true, noUnusedLocals: true, skipLibCheck: true, types: [],
  })
  const diagnostics = ts.getPreEmitDiagnostics(program)
  assert.equal(diagnostics.length, 0, ts.formatDiagnostics(diagnostics.slice(0, 8), ts.createCompilerHost({})))
  assert.ok(!program.emit().emitSkipped)
  for (const [index, file] of files.entries()) {
    const { default: Copied } = await import(pathToFileURL(file.slice(0, -4) + '.js'))
    assert.equal(renderToStaticMarkup(createElement(Copied)), expected[index], file)
  }
  for (const file of scenarios) {
    const example = await import(pathToFileURL(file.slice(0, -4) + '.js'))
    const component = example.default ?? Object.values(example)[0]
    assert.ok(renderToStaticMarkup(createElement(component)).length > 0, file)
  }
  t.diagnostic(`${scenarios.length} on-demand examples`)
  t.diagnostic(`${fieldCount} controls, ${presetCount} presets, ${files.length} standalone examples`)
})
