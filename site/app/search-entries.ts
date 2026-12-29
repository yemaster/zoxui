import { BookOpen, Box, LayoutTemplate, SlidersHorizontal } from 'lucide-react'
import { directory } from '../docs/directory'
import { guides, layouts } from './links'

declare const __ZOX_SEARCH_PROPS__: Record<string, string[]>

const pages = [
  ...guides.map(item => ({ ...item, aliases: undefined, icon: BookOpen, group: '文档' })),
  ...directory.map(item => ({
    ...item, label: item.title, icon: Box, href: '/components/' + item.slug,
  })),
  ...layouts.map(item => ({
    ...item, aliases: undefined, label: item.title, icon: LayoutTemplate, href: '/layouts/' + item.slug, group: '布局',
  })),
].map(entry => ({
  ...entry, description: entry.name,
  keywords: [entry.label, entry.name, entry.group, entry.href, 'block' in entry ? entry.block : '',
    ...entry.aliases ?? []].join(' ').toLowerCase(),
}))

// Most searches end on a page. Build the property links only for a more specific query.
function indexProperties() {
  const names = __ZOX_SEARCH_PROPS__
  return directory.flatMap(item => names[item.slug].map(prop => {
    const name = prop.includes('.') ? prop : item.name + '.' + prop
    return {
      label: item.title, description: name, icon: SlidersHorizontal, href: '/components/' + item.slug + '#api-' + name,
      keywords: name.toLowerCase(),
    }
  }))
}

let properties: ReturnType<typeof indexProperties> | undefined

// Prefer page names. Only show the more detailed property matches for specific queries.
export function findEntries(term: string) {
  if (!term) return pages
  const matches = pages.filter(page => page.keywords.includes(term))
  if (matches.length || term.length < 2) return matches
  properties ??= indexProperties()
  return properties.filter(prop => prop.keywords.includes(term))
}
