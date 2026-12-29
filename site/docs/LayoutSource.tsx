import { lazy, Suspense, useState } from 'react'
import { Label, Stack, Switch } from 'zoxui'
import { siteUrl } from '../app/router'
import { OnDemand, useExampleSource } from './imports'
import { Code } from './Code'
import type { LayoutItem } from '../app/links'
import './docs.css'

const sources = import.meta.glob<string>('../examples/*Example.tsx', { query: '?raw', import: 'default' })
const examples = new Map(Object.entries(sources).map(([path, load]) => {
  const file = path.split('/').pop()!
  return [file, lazy(async () => {
    const source = (await load()).trimEnd()
    return { default: function Example() {
      const code = useExampleSource(source)
      return <Code filename={file}>{code}</Code>
    } }
  })]
}))

export default function LayoutSource({ item }: { item: LayoutItem }) {
  const [onDemand, setOnDemand] = useState(true)
  const file = item.name.replace('Layout', '') + 'Example.tsx'
  const ExampleSource = examples.get(file)!
  return (
    <section className="layout-code" aria-label="模板源码">
      <Stack direction="row" align="center" justify="between" wrap>
        <h2>{item.block}</h2>
        <Label><Switch size="sm" checked={onDemand} onCheckedChange={setOnDemand} />按需引入</Label>
      </Stack>
      {onDemand ? <p><a href={siteUrl('/docs/installation#styles')}>按需引入</a>时，打包器会自动加载模板样式。</p> : <>
        <p><a href={siteUrl('/docs/installation')}>安装 Zox UI</a> 后，在应用入口引入以下样式。如果已引入 zoxui/blocks.css，可省略第二行。</p>
        <Code>{`import 'zoxui/styles.css'
import 'zoxui/blocks/${item.slug}.css'`}</Code>
      </>}
      <p>在项目根目录运行下面的命令，生成 {file}。{item.assets.length ? '完整包会将示例图片复制到 public 目录。使用轻量包时，请按命令提示替换图片。' : ''}</p>
      <Code lang="text">{'npx --no-install zoxui add ' + item.slug + ' ' + file + (onDemand ? ' --on-demand' : '')}</Code>
      <Suspense fallback={<p role="status">正在载入源码</p>}>
        <OnDemand value={onDemand}><ExampleSource /></OnDemand>
      </Suspense>
      <p>{item.block} 支持 {item.propsList} 等属性。</p>
      <p>只需要布局时，可使用 {item.name}。常用属性有 {item.slots}。</p>
    </section>
  )
}
