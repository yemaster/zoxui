import { ScrollArea, Scrollbar, Stack, Text } from 'zoxui'
import type { Values } from '../controls'

const native = { scrollbar: ['auto', 'thin', 'none'] } as const

export const controls = {
  height: { label: '区域高度', initial: 180, min: 100, max: 280, step: 20 },
  scrollbar: {
    label: '滚动条', initial: 'custom', options: ['custom', 'auto', 'thin', 'none'],
    names: ['自绘', '系统', '细', '隐藏'],
  },
  visibility: {
    label: '显示方式', prop: 'Scrollbar.visibility', initial: 'always', disabledWhen: native,
    options: ['always', 'auto'], names: ['常驻', '自动隐藏'],
  },
  size: { label: '滑块宽度', prop: 'Scrollbar.size', initial: 6, min: 4, max: 12, step: 1, disabledWhen: native },
  minThumbSize: {
    label: '滑块最小长度', prop: 'Scrollbar.minThumbSize', initial: 28, min: 16, max: 80,
    step: 4, disabledWhen: native, advanced: true,
  },
  variant: { label: '外观', initial: 'inset', options: ['plain', 'inset'], names: ['透明', '带底色'] },
  contain: { label: '阻止滚动传递', initial: true },
  label: { label: '区域名称', prop: 'aria-label', initial: '放映时间表', required: true, advanced: true },
} as const

export const presets = [
  { label: '自动隐藏', values: { visibility: 'auto' } },
  { label: '大滑块', values: { height: 120, size: 10, minThumbSize: 64 } },
  { label: '系统滚动条', values: { height: 240, scrollbar: 'auto' } },
] as const

export default function Example(p: Values<typeof controls>) {
  const scrollbars = {
    custom: <Scrollbar visibility={p.visibility} size={p.size} minThumbSize={p.minThumbSize} />,
    auto: 'auto', thin: 'thin', none: 'none',
  } as const
  return (
    <ScrollArea height={p.height} variant={p.variant} scrollbar={scrollbars[p.scrollbar]}
      contain={p.contain} aria-label={p.label} header={<Text weight="semibold">周六放映时间表</Text>}>
      <Stack gap={5}>
        {schedule.map(([time, title]) => (
          <Stack key={time} direction="row" align="center" gap={4}>
            <Text tone="muted" size="sm">{time}</Text>
            <Text>{title}</Text>
          </Stack>
        ))}
      </Stack>
    </ScrollArea>
  )
}

const schedule = [
  ['09:00', '龙猫'], ['10:30', '魔女宅急便'], ['12:30', '红猪'], ['14:30', '侧耳倾听'],
  ['16:30', '猫的报恩'], ['18:00', '天空之城'], ['20:30', '千与千寻'], ['23:00', '幽灵公主'],
]
