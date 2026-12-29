import { memo, useContext, useLayoutEffect } from 'react'
import { ArrowRight } from 'lucide-react'
import { Button, Label, Stack, Switch } from 'zoxui'
import { siteUrl } from '../app/router'
import type { ComponentDoc } from '../catalog'
import { layouts } from '../app/links'
import { directory } from './directory'
import { ApiReference, KeyboardGuide } from './ApiReference'
import { Code } from './Code'
import { OnDemand, useExampleSource } from './imports'
import { Examples } from './Examples'
import { Playground } from './Playground'

const nextPage = new Map(directory.map((item, i) => [item.slug, directory[i + 1]]))

function Usage({ item }: { item: ComponentDoc }) {
  const onDemand = useContext(OnDemand)
  // Slugs shared with page templates need an explicit component lesson in the CLI.
  const layout = layouts.find(layout => layout.slug === item.slug)
  const example = layout && item.lessons[0]
  const source = useExampleSource(example?.source ?? item.source)
  return (
    <section id="usage">
      <h2>用法示例</h2>
      {layout && <p>整页示例见<a href={siteUrl('/layouts/' + layout.slug)}>{layout.title}</a>。下面的命令只添加{item.title}。</p>}
      <Code lang="text">{'npx --no-install zoxui add ' + item.slug + ' ' + item.name + 'Demo.tsx' +
        (example ? ' --example=' + example.id : '') + (onDemand ? ' --on-demand' : '')}</Code>
      <Code filename={item.name + 'Demo.tsx'}>{source}</Code>
    </section>
  )
}

type PageProps = { item: ComponentDoc; setOnDemand: (value: boolean) => void }

export function ComponentPage({ item, setOnDemand }: PageProps) {
  const onDemand = useContext(OnDemand)
  return (
    <>
      <header className="component-intro">
        <div className="intro-row">
          <h1>{item.title} <span>{item.name}</span></h1>
          <Label className="entry-mode"><Switch size="sm" checked={onDemand} onCheckedChange={setOnDemand} />按需引入</Label>
        </div>
        <p>{item.description}</p>
      </header>
      <ComponentDetails item={item} />
    </>
  )
}

// Only the source controls subscribe to import-mode changes. Keep the demos and API mounted.
const ComponentDetails = memo(function ComponentDetails({ item }: { item: ComponentDoc }) {
  const next = nextPage.get(item.slug)
  useLayoutEffect(() => {
    const { hash } = location
    if (hash && !hash.startsWith('#api-')) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [item])
  return (
    <>
      <Examples item={item} lessons={item.lessons} />
      <Playground item={item} />
      <ApiReference item={item} />
      {item.keyboard && <KeyboardGuide bindings={item.keyboard} />}
      <Usage item={item} />
      {item.tips?.length && <section id="tips">
        <h2>使用建议</h2>
        <ul>{item.tips.map(tip => <li key={tip}>{tip}</li>)}</ul>
      </section>}
      <Stack direction="row" justify="end">
        <Button asChild variant="secondary">
          <a href={siteUrl(next ? '/components/' + next.slug : '/layouts')}>{next?.title ?? '页面布局'}<ArrowRight /></a>
        </Button>
      </Stack>
    </>
  )
})
