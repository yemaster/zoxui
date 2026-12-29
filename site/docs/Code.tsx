import { lazy, memo, Suspense, useDeferredValue, useEffect, useState } from 'react'
import { Check, ChevronDown, CodeXml, Copy } from 'lucide-react'
import { Button } from 'zoxui'
import { useNearViewport } from './visibility'
import { useDisclosure } from './use-disclosure'

const HighlightedCode = lazy(() => import('./HighlightedCode'))

export function CopyButton({ value, label, title }: { value: string | (() => string); label?: string; title?: string }) {
  const [state, setState] = useState<'ready' | 'copied' | 'failed'>('ready')
  useEffect(() => {
    if (state === 'ready') return
    const timeout = window.setTimeout(() => setState('ready'), 1800)
    return () => window.clearTimeout(timeout)
  }, [state])

  async function copy() {
    try {
      await navigator.clipboard.writeText(typeof value === 'function' ? value() : value)
      setState('copied')
    } catch {
      setState('failed')
    }
  }
  const status = state === 'copied' ? '已复制' : state === 'failed' ? '请手动复制' : label
  return (
    <Button variant={label ? 'secondary' : 'ghost'} size={label || state !== 'ready' ? 'sm' : 'icon-sm'}
      title={status ?? title ?? '复制代码'} aria-label={status ?? title ?? '复制代码'} aria-live="polite" onClick={copy}>
      {state === 'copied' ? <Check /> : <Copy />}{status}
    </Button>
  )
}

type CodeProps = { children: string; lang?: 'tsx' | 'css' | 'text'; filename?: string; collapsible?: boolean }

export const Source = memo(function Source({ children, lang = 'tsx', filename, collapsible }: CodeProps) {
  const [ref, visible] = useNearViewport<HTMLPreElement>(lang !== 'text')

  const plain = <code>{children}</code>
  return (
    <pre ref={ref} tabIndex={0} aria-label={filename ?? '示例代码'}>
      {visible && lang !== 'text' ? (
        <Suspense fallback={plain}>
          <HighlightedCode source={children} lang={lang} live={collapsible} />
        </Suspense>
      ) : plain}
    </pre>
  )
})

function LiveCode({ children }: { children: string }) {
  const { expanded, mounted, trigger, panel } = useDisclosure()
  const deferred = useDeferredValue(mounted ? children : '')
  return (
    <div className="live-code">
      <div className="live-actions">
        <Button variant="ghost" size="sm" {...trigger}>
          <CodeXml aria-hidden />{expanded ? '收起代码' : '查看代码'}<ChevronDown aria-hidden />
        </Button>
        <CopyButton label="复制代码" value={children} />
      </div>
      <div className="code-view" {...panel}>
        {mounted && <Source collapsible>{deferred || children}</Source>}
      </div>
    </div>
  )
}

export function Code(props: CodeProps) {
  const { children, filename } = props
  if (props.collapsible) return <LiveCode>{children}</LiveCode>
  return (
    <div className={filename ? 'code-view' : 'code-view code-inline'}>
      <div className="code-actions">{filename && <span>{filename}</span>}<CopyButton value={children} /></div>
      <Source {...props} />
    </div>
  )
}
