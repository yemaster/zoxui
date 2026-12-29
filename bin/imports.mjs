// Only our own examples use this small, named-import-only format. Never edit user files.
export function makeImporter(components) {
  const groups = components.slice().sort((a, b) => b.name.length - a.name.length)
  const entries = new Map([
    ['usePageTransition', 'ui/motion'],
    ['SearchList', 'ui/search-input'], ['SearchListProps', 'ui/search-input'], ['SearchListItem', 'ui/search-input'],
    ['ScrollTarget', 'ui/scroll-area'], ['Scrollbar', 'ui/scroll-area'], ['ScrollbarProps', 'ui/scroll-area'],
    ['LayoutNavItem', 'ui/top-nav'], ['SettingsRow', 'ui/settings-group'], ['StepItem', 'ui/steps'], ['toast', 'ui/toast'],
    ['SalesOrder', 'blocks/admin'], ['InboxMessage', 'blocks/drawer'], ['HandbookChapter', 'blocks/docs'],
  ])
  for (const item of components) {
    if (item.block) entries.set(item.block, 'blocks/' + item.slug)
  }
  function owner(symbol) {
    if (!entries.has(symbol)) {
      const group = groups.find(item => symbol.startsWith(item.name))
      if (!group) throw new Error('没有对应的按需入口 ' + symbol)
      entries.set(symbol, 'ui/' + group.slug)
    }
    return entries.get(symbol)
  }

  return source => source.replace(/^import \{([^}]+)\} from 'zoxui'$/gm, (_, names) => {
    const byModule = new Map()
    for (const name of names.split(',').map(part => part.trim()).filter(Boolean)) {
      const slug = owner(name.replace(/^type\s+/, '').split(' ')[0])
      if (!byModule.has(slug)) byModule.set(slug, [])
      byModule.get(slug).push(name)
    }
    return [...byModule].map(([slug, symbols]) =>
      "import { " + symbols.join(', ') + " } from 'zoxui/" + slug + "'"
    ).join('\n')
  })
}
