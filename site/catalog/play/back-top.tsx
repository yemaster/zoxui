import { BackTop, ScrollArea, Stack, Text } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  threshold: { label: '显示距离', initial: 0, min: 0, max: 200, step: 20 },
  placement: { label: '按钮位置', initial: 'end', options: ['start', 'end'], names: ['左下', '右下'] },
  smooth: { label: '平滑滚动', initial: true },
  variant: { label: '按钮外观', initial: 'default', options: ['default', 'secondary', 'outline'], names: ['强调', '次要', '描边'] },
  size: { label: '按钮尺寸', initial: 'icon', options: ['icon-sm', 'icon', 'icon-lg'], names: ['小', '中', '大'] },
  inset: { label: '边缘距离', initial: 16, min: 4, max: 32, step: 4, advanced: true },
  label: { label: '按钮名称', prop: 'aria-label', initial: '回到片单开头', required: true, advanced: true },
} as const

export const presets = [
  { label: '滚动后显示', values: { threshold: 80 } },
  { label: '左下角', values: { placement: 'start', size: 'icon-sm', inset: 8 } },
  { label: '立即返回', values: { smooth: false, variant: 'secondary' } },
] as const

export default function Example(p: Values<typeof controls>) {
  return (
    <ScrollArea height={200} variant="inset" aria-label="周末片单"
      floating={<BackTop threshold={p.threshold} placement={p.placement} smooth={p.smooth}
        variant={p.variant} size={p.size} inset={p.inset} aria-label={p.label} />}>
      <Stack gap={5}>
        {films.map(([year, title]) => (
          <Stack key={title} direction="row" justify="center" align="center">
            <Text size="sm" tone="muted">{year}</Text>
            <Text weight="medium">{title}</Text>
          </Stack>
        ))}
      </Stack>
    </ScrollArea>
  )
}

const films = [
  ['1986', '天空之城'], ['1988', '龙猫'], ['1989', '魔女宅急便'], ['1992', '红猪'],
  ['1995', '侧耳倾听'], ['1997', '幽灵公主'], ['2001', '千与千寻'], ['2002', '猫的报恩'],
  ['2004', '哈尔的移动城堡'], ['2008', '悬崖上的金鱼姬'], ['2013', '起风了'], ['2023', '你想活出怎样的人生'],
]
