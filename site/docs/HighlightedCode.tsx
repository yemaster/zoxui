import { memo } from 'react'
import Prism from 'prismjs'
import 'prismjs/components/prism-jsx'
import 'prismjs/components/prism-typescript'
import 'prismjs/components/prism-tsx'

// Demo snippets are static. Keep a bounded cache across tab changes and route visits.
const snippets = new Map<string, string>()
function highlight(lang: string, source: string) {
  const key = lang + '\n' + source
  const prior = snippets.get(key)
  if (prior !== undefined) return prior
  const markup = Prism.highlight(source, Prism.languages[lang], lang)
  if (snippets.size >= 48) snippets.delete(snippets.keys().next().value!)
  snippets.set(key, markup)
  return markup
}

type Props = { lang: 'tsx' | 'css'; source: string; live?: boolean }

export default memo(function HighlightedCode({ lang, source, live }: Props) {
  // User-entered text must never enter the shared cache.
  const markup = live ? Prism.highlight(source, Prism.languages[lang], lang) : highlight(lang, source)
  return <code dangerouslySetInnerHTML={{ __html: markup }} />
})
