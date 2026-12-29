import { Breadcrumb } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  current: { label: '当前页', prop: 'BreadcrumbItem.label', initial: '安装', required: true },
  compact: { label: '收起路径', initial: false, reset: true },
  separator: {
    label: '分隔符', initial: '', options: ['', '/', '·'], names: ['箭头', '斜线', '圆点'],
  },
  dir: { label: '阅读方向', initial: 'ltr', options: ['ltr', 'rtl'], names: ['从左到右', '从右到左'], advanced: true },
  label: { label: '导航名称', prop: 'aria-label', initial: '文档路径', required: true, advanced: true },
} as const

export const presets = [
  { label: '收起路径', values: { compact: true } },
  { label: '斜线', values: { separator: '/', current: '设计规范' } },
] as const

export default function Example(p: Values<typeof controls>) {
  const separator = p.separator
  return (
    <Breadcrumb
      items={[
        { label: '首页', href: '/' },
        { label: '文档', href: '/docs' },
        { label: p.current },
      ]}
      aria-label={p.label}
      compact={p.compact}
      separator={separator || undefined}
      dir={p.dir}
    />
  )
}
