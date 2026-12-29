import { createRequire } from 'node:module'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const controls = new Map([
  ['button', 'Button'], ['input', 'Input'], ['textarea', 'Textarea'], ['select', 'Select'],
  ['label', 'Label'], ['dialog', 'Dialog'], ['svg', 'Lucide'], ['style', '统一主题'],
])

// Inspect JSX syntax instead of matching comments, string literals or example copy.
export async function check(files) {
  let ts
  try {
    ts = createRequire(resolve('package.json'))('typescript')
  } catch {
    throw new Error('检查器需要项目的 TypeScript。请先安装 TypeScript 再执行 check。')
  }
  const issues = []
  for (const file of files) {
    if (!/\.[jt]sx?$/.test(file)) throw new Error('请传入明确的 JS、TS、JSX 或 TSX 文件。')
    const source = ts.createSourceFile(file, await readFile(file, 'utf8'), ts.ScriptTarget.Latest, true)
    function report(node, rule, message) {
      const location = source.getLineAndCharacterOfPosition(node.getStart())
      issues.push({ file, line: location.line + 1, column: location.character + 1, rule, message })
    }
    function visit(node) {
      if (ts.isImportDeclaration(node)) {
        const path = node.moduleSpecifier.text
        if (/\.(?:s?css|less|styl)$/.test(path) && !/^zoxui\/(?:styles|tokens|liquid|shadows|blocks(?:\/[a-z-]+)?)\.css$/.test(path)) {
          report(node, 'styles', '核对页面样式导入，优先使用共享主题。')
        }
        if (/^(?:@fontsource|@heroicons|react-icons|@phosphor-icons|@tabler\/icons|@fortawesome|@mui\/icons)/.test(path)) {
          report(node, 'assets', '图标使用 lucide-react，字体沿用内置字体栈。')
        }
      }
      if (ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node)) {
        const tag = node.tagName.getText()
        const attrs = node.attributes.properties.filter(ts.isJsxAttribute)
        const attr = key => attrs.find(item => item.name.getText() === key)
        const value = key => attr(key)?.initializer?.text
        if (controls.has(tag) && !(tag === 'input' && (attr('hidden') || value('type') === 'hidden'))) {
          report(node.tagName, 'control', '优先使用 ' + controls.get(tag) + '。')
        }
        for (const name of ['style', 'className']) {
          if (attr(name)) report(attr(name), 'override', '请用布局、间距、字色或已有变体替代 ' + name + '。')
        }
        const iconButton = (tag === 'Button' && value('size')?.startsWith('icon')) ||
          (tag === 'ToolbarButton' && (!attr('size') || value('size')?.startsWith('icon')))
        if (iconButton && !attr('aria-label') && !attr('aria-labelledby')) {
          report(node.tagName, 'name', '图标按钮需提供可访问名称。')
        }
      }
      if (ts.isJsxText(node) && /\p{Extended_Pictographic}/u.test(node.text)) {
        report(node, 'icon', '检查是否以 emoji 代替了 Lucide 图标。')
      }
      ts.forEachChild(node, visit)
    }
    visit(source)
  }
  return issues
}
