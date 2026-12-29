import { SectionOutline } from '../../src/blocks/outline'
import { memo, use, useMemo } from 'react'
import { loadComponent } from '../catalog'
import { ComponentPage } from './Components'
import { OnDemand } from './imports'
import './docs.css'
import './component-reference.css'

export function Outline({ path }: { path: string }) {
  const item = use(loadComponent(path))
  const items = useMemo(() => {
    const sections = [
      { id: 'examples', title: '演示' },
      ...item.lessons.map(({ id, title }) => ({ id: 'example-' + id, title })),
      { id: 'playground', title: '交互配置' },
      { id: 'api', title: 'API 参考' },
    ]
    if (item.keyboard) sections.push({ id: 'keyboard', title: '键盘操作' })
    sections.push({ id: 'usage', title: '用法示例' })
    if (item.tips?.length) sections.push({ id: 'tips', title: '使用建议' })
    return sections
  }, [item])
  return <SectionOutline items={items} />
}

type ReaderProps = { path: string; onDemand: boolean; setOnDemand: (value: boolean) => void }

export default memo(function Reader({ path, onDemand, setOnDemand }: ReaderProps) {
  const item = use(loadComponent(path))
  return (
    <article key={path}>
      <OnDemand value={onDemand}>
        <ComponentPage item={item} setOnDemand={setOnDemand} />
      </OnDemand>
    </article>
  )
})
