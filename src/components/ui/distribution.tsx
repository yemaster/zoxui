import { memo, type ComponentProps } from 'react'
import { Text } from '../foundations/index.js'
import { cn } from '../../lib/utils.js'

export type DistributionSegment = {
  label: string
  value: number
  tone?: 'primary' | 'success' | 'warning' | 'destructive' | 'muted'
}

export type DistributionProps = Omit<ComponentProps<'span'>, 'children'> & {
  segments: readonly DistributionSegment[]
  label?: string
  showLegend?: boolean
  emptyText?: string
}

const tones = ['primary', 'success', 'warning', 'destructive', 'muted'] as const

export const Distribution = memo(function Distribution({
  segments, label = '分布', showLegend = true, emptyText = '暂无数据', className, ...props
}: DistributionProps) {
  const items = segments.filter(({ value }) => Number.isFinite(value) && value >= 0)
  // Scaling by the largest item fills the track even if the sum is below one.
  const largest = items.reduce((max, item) => Math.max(max, item.value), 0)
  const summary = largest ? items.map(item => item.label + ' ' + item.value).join('，') : emptyText

  return (
    <span data-slot="distribution" className={cn('zx-distribution', className)}
      role="img" aria-label={label + '，' + summary} {...props}>
      {largest === 0 ? <Text size="sm" tone="muted">{emptyText}</Text> : (
        <>
          <span className="zx-distribution-track">
            {items.map((item, index) => (
              <span key={item.label} style={{ flexGrow: item.value / largest, background: color(item, index) }} />
            ))}
          </span>
          {showLegend && items.map((item, index) => (
            <Text key={item.label} size="sm">
              <span className="zx-distribution-dot" style={{ background: color(item, index) }} />
              {item.label} {item.value}
            </Text>
          ))}
        </>
      )}
    </span>
  )
})

function color(item: DistributionSegment, index: number) {
  const tone = item.tone ?? tones[index % tones.length]
  return tone === 'muted' ? 'var(--muted-foreground)' : 'var(--' + tone + ')'
}
