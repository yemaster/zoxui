import { Text } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  text: { label: '内容', prop: 'children', initial: '「真相永远只有一个！」', required: true },
  as: { label: '语义标签', options: ['span', 'p', 'small', 'strong', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'], initial: 'p' },
  size: { label: '字号', options: ['xs', 'sm', 'md', 'lg', 'xl', '2xl'], initial: 'xl' },
  weight: { label: '字重', options: ['regular', 'medium', 'semibold', 'bold'], initial: 'medium' },
  tone: { label: '颜色', options: ['default', 'muted', 'primary', 'success', 'destructive'], initial: 'default' },
} as const

export const presets = [
  { label: '标题', values: { as: 'h2', size: '2xl', weight: 'semibold' } },
  { label: '正文', values: { size: 'md', weight: 'regular' } },
  { label: '图注', values: { size: 'sm', as: 'small', tone: 'muted', weight: 'regular' } },
] as const

export default function Example(p: Values<typeof controls>) {
  return (
    <Text as={p.as} size={p.size} weight={p.weight} tone={p.tone}>
      {p.text}
    </Text>
  )
}
