import { useRef } from 'react'
import { Anchor, ScrollArea, Stack, Text } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  orientation: { label: '目录方向', initial: 'horizontal', options: ['horizontal', 'vertical'], names: ['横向', '纵向'] },
  offset: { label: '顶部留白', initial: 16, min: 0, max: 48, step: 4 },
  smooth: { label: '平滑滚动', initial: true },
  label: { label: '导航名称', prop: 'aria-label', initial: '海边拍摄路线', required: true, advanced: true },
} as const

export const presets = [
  { label: '侧栏目录', values: { orientation: 'vertical' } },
  { label: '预留顶栏', values: { offset: 40 } },
  { label: '立即跳转', values: { smooth: false, offset: 0 } },
] as const

export default function Example(p: Values<typeof controls>) {
  const area = useRef<HTMLDivElement>(null)
  const direction = { horizontal: 'column', vertical: 'row' } as const
  return (
    <Stack width="full" direction={direction[p.orientation]} align="start">
      <Anchor target={area} items={stops} orientation={p.orientation}
        offset={p.offset} smooth={p.smooth} aria-label={p.label} />
      <ScrollArea ref={area} height={168} variant="inset" aria-label="海边拍摄笔记">
        <Stack gap={6}>
          {stops.map(({ id, label, time, note }) => (
            <Stack key={id} id={id} gap={2}>
              <Text weight="semibold">{label}</Text>
              <Text size="sm" tone="muted">{time}</Text>
              <Text size="sm">{note}</Text>
            </Stack>
          ))}
        </Stack>
      </ScrollArea>
    </Stack>
  )
}

const stops = [
  { id: 'coast-pier', label: '码头', time: '清晨 05:30', note: '站在栈桥北侧，等第一艘渔船出港。' },
  { id: 'coast-beach', label: '沙滩', time: '傍晚 17:40', note: '退潮后把镜头放低，拍下浅滩上的云影。' },
  { id: 'coast-light', label: '灯塔', time: '入夜 19:10', note: '沿石阶走到坡顶，等灯塔亮起来再拍全景。' },
]
