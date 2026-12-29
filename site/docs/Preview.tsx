import { lazy, memo, useDeferredValue, useLayoutEffect, type ComponentType } from 'react'
import { siteUrl } from '../app/router'
import { layouts } from '../app/links'

const modules = import.meta.glob<Record<string, ComponentType>>('../examples/*Example.tsx')
const styles = import.meta.glob('../../src/blocks/*.css')
const examples = new Map(layouts.map(({ slug, module, name }) => {
  const component = name.replace('Layout', '') + 'Example'
  const Example = memo(lazy(async () => {
    const [exports] = await Promise.all([
      modules['../examples/' + component + '.tsx'](),
      styles['../../src/blocks/' + module + '.css'](),
    ])
    return { default: exports[component] }
  }))
  return [slug, Example]
}))

export default function Preview({ slug }: { slug: string }) {
  // Retain the previous view until the selected module and styles are ready.
  const ready = useDeferredValue(slug)
  const item = layouts.find(layout => layout.slug === ready)
  useLayoutEffect(() => {
    document.title = (item?.title ?? '布局') + ' · Zox UI'
    if (!location.hash) window.scrollTo(0, 0)
  }, [item])
  const Example = examples.get(ready)
  return Example ? <div data-example={ready}><Example /></div> : <a href={siteUrl('/layouts')}>查看布局</a>
}
