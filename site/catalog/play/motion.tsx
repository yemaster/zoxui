import { useState } from 'react'
import { RotateCw } from 'lucide-react'
import { Badge, Button, Motion, Stack, Text } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  effect: { label: '动效', options: ['fade', 'slide-up', 'scale', 'slide-in', 'slide-down'], names: ['淡入', '上移', '放大', '右移', '下移'], initial: 'slide-up', reset: true },
  duration: { label: '时长', options: ['fast', 'normal', 'slow'], names: ['140 ms', '220 ms', '320 ms'], initial: 'slow', reset: true },
  message: { label: '内容', prop: 'children', initial: '小智「就决定是你了！」', required: true },
  count: { label: '统计完成次数', prop: 'onAnimationEnd', initial: false, reset: true, advanced: true },
} as const

export const presets = [
  { label: '淡入', values: { effect: 'fade' } },
  { label: '缩放', values: { effect: 'scale' } },
  { label: '滑入', values: { effect: 'slide-in', duration: 'normal' } },
] as const

export default function Example(p: Values<typeof controls>) {
  const count = p.count
  const [replay, setReplay] = useState(0)
  const [completed, setCompleted] = useState(0)
  return (
    <Stack align="center" gap={5}>
      <Motion effect={p.effect} duration={p.duration} key={replay}
        onAnimationEnd={count ? () => setCompleted(n => n + 1) : undefined}>
        <Badge variant="success">{p.message}</Badge>
      </Motion>
      {count && <Text size="sm">已播放 {completed} 次</Text>}
      <Button size="sm" variant="ghost" onClick={() => setReplay(replay + 1)}>
        <RotateCw aria-hidden />重播
      </Button>
    </Stack>
  )
}
