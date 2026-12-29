import type { Options } from './controls'

// Only the typed example body and its public imports belong in the copied file.
// Substitute from the original template in one pass so user text stays literal.
export function createSnippet(source: string) {
  const marker = "import type { Values } from '../controls'"
  const signature = 'export default function Example(p: Values<typeof controls>)'
  const imports = source.indexOf(marker)
  const body = source.indexOf(signature)
  if (imports < 0 || body <= imports) throw new Error('示例需要声明 controls 并导出 Example')

  const template = source.slice(0, imports) + '\nexport default function Example()' +
    source.slice(body + signature.length).trimEnd()
  return (values: Partial<Options>) => template.replace(
    /(\s+[\w-]+=)\{p\.(\w+)\}|\bp\.(\w+)\b/g,
    (_, prefix, attr, key) => {
      const name = attr ?? key
      if (!Object.hasOwn(values, name)) throw new Error('未声明的配置项 ' + name)
      const value = values[name]
      if (attr && value === undefined) return ''
      const literal = JSON.stringify(value)
      if (!attr) return literal
      if (typeof value === 'string' && !/["<&\\\u0000-\u001f]/.test(value)) return prefix + literal
      return prefix + '{' + literal + '}'
    },
  )
}
