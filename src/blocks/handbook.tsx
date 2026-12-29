'use client'

import {
  memo, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState,
  type ReactNode,
} from 'react'
import {
  ArrowLeft, ArrowRight, ArrowUpRight, Check, Copy, FileText,
} from 'lucide-react'
import { Text } from '../components/foundations/index.js'
import { useContentTransition } from '../components/foundations/use-content-transition.js'
import { Button } from '../components/ui/button.js'
import { Card, CardContent } from '../components/ui/card.js'
import { SectionOutline } from './outline.js'
import { SearchPanel } from './search-panel.js'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs.js'
import { DocsLayout } from '../layouts/docs-layout.js'
import { TopNav } from '../layouts/navigation.js'

export type HandbookSection = {
  id: string
  title: string
  body: string
  code?: Readonly<Record<string, string>>
  example?: ReactNode
  note?: string
}

export type HandbookChapter = {
  id: string
  group: string
  title: string
  label?: string
  icon?: ReactNode
  summary: string
  sections: readonly HandbookSection[]
}

export type HandbookBlockProps = {
  brand: ReactNode
  chapters: readonly HandbookChapter[]
  defaultChapter?: string
  reference?: { label: string; href: string }
  /** Opt in to shareable #prefix/chapter/section URLs. */
  anchorPrefix?: string
  onNavigate?: (chapter: string, section?: string) => void
}

type Destination = { chapter: string; section?: string }
type Hit = Destination & { label: string; description: string; icon: typeof FileText }

function reveal(root: HTMLElement, section?: string) {
  const heading = section
    ? root.querySelector<HTMLElement>('[data-section="' + CSS.escape(section) + '"]')
    : null
  const target = heading ?? root.querySelector('h1')
  const smooth = heading && document.documentElement.dataset.motion !== 'off' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  target?.focus({ preventScroll: true })
  target?.scrollIntoView({ behavior: smooth ? 'smooth' : 'instant', block: 'start' })
}

// Keep the search index local to this set of pages. No body text is processed until the first query.
function createSearch(chapters: readonly HandbookChapter[]) {
  const entries = chapters.map(({ id, title, group }) => ({ chapter: id, label: title, description: group, icon: FileText }))
  const pages = chapters.map((chapter, index) => {
    const heading = [chapter.title, chapter.label, chapter.group].join(' ').toLowerCase()
    const summary = chapter.summary.toLowerCase()
    let sections: string[] | undefined
    return (query: string): Hit[] => {
      if (heading.includes(query)) return [entries[index]]
      sections ??= chapter.sections.map(part =>
        [part.title, part.body, part.note, ...Object.values(part.code ?? {})].join(' ').toLowerCase(),
      )
      const hits: Hit[] = []
      sections.forEach((text, i) => {
        if (!text.includes(query)) return
        const part = chapter.sections[i]
        hits.push({ chapter: chapter.id, section: part.id, label: part.title, description: chapter.title, icon: FileText })
      })
      if (!hits.length && summary.includes(query)) hits.push(entries[index])
      return hits
    }
  })
  return (query: string) => query ? pages.flatMap(find => find(query)) : entries
}

const Source = memo(function Source({ language, code }: { language: string; code: string }) {
  if (language !== 'JavaScript' && language !== 'TypeScript') return code
  return code.split(/(\/\/[^\n]*|'[^'\n]*'|"[^"\n]*"|\b(?:const|let|new|function|return|if|for|of|true|false|null)\b)/g)
    .map((part, index) => {
      if (index % 2 === 0) return part
      const token = part.startsWith('//') ? 'comment' : /^['"]/.test(part) ? 'value' : 'word'
      return <span key={index} data-token={token}>{part}</span>
    })
})

const CodeSample = memo(function CodeSample({ samples }: { samples: NonNullable<HandbookSection['code']> }) {
  const names = useMemo(() => Object.keys(samples), [samples])
  const [selected, setSelected] = useState(names[0])
  const [status, setStatus] = useState('')
  const language = names.includes(selected) ? selected : names[0]

  useEffect(() => {
    if (!status) return
    const timer = setTimeout(() => setStatus(''), 1800)
    return () => clearTimeout(timer)
  }, [status])

  if (!language) return null
  async function copy() {
    try {
      await navigator.clipboard.writeText(samples[language])
      setStatus('已复制')
    } catch {
      setStatus('请手动复制')
    }
  }

  const tools = (
    <div className="zx-handbook-code-tools">
      {names.length === 1 ? <span>{language}</span> : (
        <TabsList variant="line" size="sm" aria-label="示例语言">
          {names.map(name => <TabsTrigger value={name} key={name}>{name}</TabsTrigger>)}
        </TabsList>
      )}
      <Button size="icon-sm" variant="ghost" onClick={copy} aria-label="复制代码" title="复制代码">
        {status === '已复制' ? <Check aria-hidden /> : <Copy aria-hidden />}
      </Button>
      <span role="status">{status}</span>
    </div>
  )
  if (names.length === 1) {
    return (
      <div className="zx-handbook-code">
        {tools}
        <pre tabIndex={0} aria-label={language}><code><Source language={language} code={samples[language]} /></code></pre>
      </div>
    )
  }
  return (
    <Tabs value={language} onValueChange={value => { setSelected(value); setStatus('') }}
      className="zx-handbook-code">
      {tools}
      {names.map(name => (
        <TabsContent key={name} value={name}>
          <pre><code><Source language={name} code={samples[name]} /></code></pre>
        </TabsContent>
      ))}
    </Tabs>
  )
})

const ChapterSearch = memo(function ChapterSearch({ chapters, onSelect }: {
  chapters: readonly HandbookChapter[]
  onSelect: (item: Destination) => void
}) {
  const destination = useRef<Destination | null>(null)
  const [open, setOpen] = useState<boolean>()
  const initialized = open !== undefined
  const lookup = useMemo(() => initialized ? createSearch(chapters) : undefined, [chapters, initialized])

  function choose(item: Destination) {
    destination.current = item
    setOpen(false)
  }

  return (
    <SearchPanel open={open ?? false} onOpenChange={setOpen}
      className="zx-handbook-finder" label="搜索章节" placeholder="输入标题、关键词或方法名"
      find={lookup} choose={choose} onCloseAutoFocus={event => {
        if (destination.current) {
          event.preventDefault()
          onSelect(destination.current)
          destination.current = null
        }
      }} />
  )
})

export function HandbookBlock({
  brand, chapters, defaultChapter, reference, anchorPrefix, onNavigate,
}: HandbookBlockProps) {
  const [destination, setDestination] = useState<Destination>()
  const indices = useMemo(() => new Map(chapters.map((chapter, i) => [chapter.id, i])), [chapters])
  const initial = chapters[indices.get(defaultChapter ?? '') ?? 0]
  const index = indices.get(destination?.chapter ?? initial?.id) ?? 0
  const chapter = chapters[index]
  const article = useContentTransition<HTMLElement>(chapter?.id)
  const prefix = useId()
  const outline = useMemo(() => chapter?.sections.map(({ title }, i) => ({ id: prefix + '-' + i, title })) ?? [], [chapter, prefix])
  const previous = chapters[index - 1]
  const next = chapters[index + 1]

  const navigate = useCallback(({ chapter, section }: Destination) => {
    if (anchorPrefix) {
      const parts = section ? [anchorPrefix, chapter, section] : [anchorPrefix, chapter]
      const hash = '#' + parts.map(encodeURIComponent).join('/')
      if (hash !== location.hash) history.pushState(history.state, '', hash)
    }
    if (article.current?.dataset.chapter === chapter) reveal(article.current, section)
    else setDestination({ chapter, section })
    onNavigate?.(chapter, section)
  }, [anchorPrefix, onNavigate])

  const items = useMemo(() => chapters.map(item => ({
    label: item.label ?? item.title,
    group: item.group,
    icon: item.icon,
    active: item === chapter,
    onClick: () => navigate({ chapter: item.id }),
  })), [chapters, chapter, navigate])

  useEffect(() => {
    if (!anchorPrefix || article.current?.closest('[inert]')) return
    const followHash = () => {
      const [prefix, slug, id] = location.hash.slice(1).split('/')
      if (prefix && prefix !== encodeURIComponent(anchorPrefix)) return
      const item = chapters.find(page => encodeURIComponent(page.id) === slug) ?? initial
      if (!item) return
      const section = item.sections.find(part => encodeURIComponent(part.id) === id)
      setDestination({ chapter: item.id, section: section?.id })
    }
    if (location.hash) followHash()
    window.addEventListener('hashchange', followHash)
    return () => window.removeEventListener('hashchange', followHash)
  }, [anchorPrefix, chapters, initial])

  useLayoutEffect(() => {
    if (article.current && destination) reveal(article.current, destination.section)
  }, [destination])

  if (!chapter) return null
  return (
    <DocsLayout className="zx-handbook"
      header={
        <TopNav brand={brand}
          actions={
            <>
              <ChapterSearch chapters={chapters} onSelect={navigate} />
              {reference && (
                <Button asChild variant="ghost" size="sm" className="zx-handbook-ref">
                  <a href={reference.href} target="_blank" rel="noreferrer" aria-label={reference.label}>
                    <span>{reference.label}</span><ArrowUpRight aria-hidden />
                  </a>
                </Button>
              )}
            </>
          }
        />
      }
      items={items}
      toc={<SectionOutline items={outline} onSelect={i => navigate({ chapter: chapter.id, section: chapter.sections[i].id })} />}
    >
      <article ref={article} className="zx-handbook-article" data-chapter={chapter.id}>
        <h1 className="zx-layout-title" tabIndex={-1}>{chapter.title}</h1>
        <Text as="p">{chapter.summary}</Text>
        {chapter.sections.map((section, i) => (
          <section key={chapter.id + '/' + section.id}>
            <Text as="h2" id={outline[i].id} size="xl" weight="medium" data-section={section.id} tabIndex={-1}>{section.title}</Text>
            <Text as="p">{section.body}</Text>
            {section.code && <CodeSample samples={section.code} />}
            {section.example && <Card className="zx-handbook-demo"><CardContent>{section.example}</CardContent></Card>}
            {section.note && <Text as="p" size="sm" tone="muted">{section.note}</Text>}
          </section>
        ))}
        <nav className="zx-handbook-pages" aria-label="相邻章节">
          {previous && (
            <Button variant="link" onClick={() => navigate({ chapter: previous.id })}>
              <ArrowLeft aria-hidden /><span>{previous.label ?? previous.title}</span>
            </Button>
          )}
          {next && (
            <Button variant="link" onClick={() => navigate({ chapter: next.id })}>
              <span>{next.label ?? next.title}</span><ArrowRight aria-hidden />
            </Button>
          )}
        </nav>
      </article>
    </DocsLayout>
  )
}
