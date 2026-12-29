import { Skeleton, Stack } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  variant: {
    label: '内容类型', initial: 'text', options: ['text', 'avatar', 'image'],
    names: ['纯文本', '头像', '图文'],
  },
  lines: { label: '文本行数', initial: 3, min: 1, max: 10, step: 1 },
  animate: { label: '脉冲动效', initial: true },
} as const

export const presets = [
  { label: '个人资料', values: { variant: 'avatar', lines: 2 } },
  { label: '图文摘要', values: { variant: 'image' } },
  { label: '静态单行', values: { lines: 1, animate: false } },
] as const

export default function Example(p: Values<typeof controls>) {
  return (
    <Stack width="full" maxWidth="sm">
      <Skeleton variant={p.variant} lines={p.lines} animate={p.animate} />
    </Stack>
  )
}
