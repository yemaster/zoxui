import { memo, useContext, useId, type ReactNode, type Ref } from 'react'
import { CodeXml } from 'lucide-react'
import { Button } from 'zoxui'
import type { ComponentDoc, Lesson } from '../catalog'
import { byComponent, OnDemand } from './imports'
import { CopyButton, Source } from './Code'
import { useDisclosure } from './use-disclosure'

const sources = new WeakMap<Lesson, string>()

// Most examples stay collapsed. Rewrite a static snippet only when it is opened or copied.
function onDemandSource(lesson: Lesson) {
  let source = sources.get(lesson)
  if (source === undefined) {
    source = byComponent(lesson.source)
    sources.set(lesson, source)
  }
  return source
}

// The menu needs a small page around it. Keep that surface outside the copied component.
export function DemoFrame({ slug, id, children, ref }: {
  slug: string; id?: string; children: ReactNode; ref?: Ref<HTMLDivElement>
}) {
  const content = slug === 'menu'
    ? <div className="menu-page" data-photo={!id || id === 'basic'}>{children}</div>
    : children
  return id
    ? <div className="example-demo" data-example-component={slug}>{content}</div>
    : <div className="preview-area" data-demo={slug} ref={ref}>{content}</div>
}

const Preview = memo(function Preview({ lesson }: { lesson: Lesson }) {
  const { description, Demo, slug } = lesson
  return <>
    <p className="example-note">{description.split('`').map((part, index) =>
      index % 2 ? <code key={index}>{part}</code> : part)}</p>
    <DemoFrame slug={slug} id={lesson.id}><Demo /></DemoFrame>
  </>
})

function Example({ lesson }: { lesson: Lesson }) {
  const { title, id } = lesson
  const onDemand = useContext(OnDemand)
  const source = () => onDemand ? onDemandSource(lesson) : lesson.source
  const { expanded, mounted, trigger, panel } = useDisclosure()
  const heading = useId()
  return (
    <section className="example" id={'example-' + id} aria-labelledby={heading}>
      <div className="example-heading">
        <h3 id={heading}><a href={'#example-' + id}>{title}</a></h3>
        <CopyButton value={source} title={'复制' + title + '的代码'} />
        <Button variant={expanded ? 'secondary' : 'ghost'} size="icon-sm" {...trigger}
          aria-label={(expanded ? '收起' : '查看') + title + '的代码'}
          title={expanded ? '收起代码' : '查看代码'}>
          <CodeXml aria-hidden />
        </Button>
      </div>
      <Preview lesson={lesson} />
      <div className="code-view" {...panel}>
        {mounted && <Source filename={title + '的代码'}>{source()}</Source>}
      </div>
    </section>
  )
}

export function Examples({ item, lessons }: { item: ComponentDoc; lessons: Lesson[] }) {
  if (!lessons.length) return null
  return (
    <section id="examples">
      <div className="examples-title">
        <h2>演示</h2>
        <a href="#playground">交互配置</a>
        <a href="#api">API 参考</a>
      </div>
      <div className="example-grid" data-component={item.slug}>
        {lessons.map(lesson => <Example key={lesson.id} lesson={lesson} />)}
      </div>
    </section>
  )
}
