import { Bookmark, Check, Play } from 'lucide-react'
import { Progress, Stack, Tabs, TabsContent, TabsList, TabsTrigger, Text } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  variant: {
    label: '外观', prop: 'TabsList.variant', initial: 'default',
    options: ['default', 'line'], names: ['分段', '下划线'],
  },
  size: { label: '尺寸', prop: 'TabsList.size', options: ['sm', 'default'], names: ['紧凑', '默认'], initial: 'default' },
  orientation: { label: '排列方向', options: ['horizontal', 'vertical'], names: ['水平', '垂直'], initial: 'horizontal' },
  activationMode: { label: '切换方式', options: ['automatic', 'manual'], names: ['自动', '手动'], initial: 'automatic' },
  defaultValue: { label: '初始选项', options: ['watching', 'saved', 'finished'], names: ['在看', '想看', '看过'], initial: 'watching', reset: true },
  floating: { label: '悬浮显示', prop: 'TabsList.floating', initial: false },
  draggable: { label: '拖动切换', prop: 'TabsList.draggable', initial: true },
  grow: { label: '等分整行', prop: 'TabsList.grow', initial: true, disabledWhen: { orientation: ['vertical'] } },
  icons: { label: '显示图标', prop: 'TabsTrigger.children', initial: false, advanced: true },
  dir: { label: '阅读方向', initial: 'ltr', options: ['ltr', 'rtl'], names: ['从左到右', '从右到左'], advanced: true },
  animateContent: { label: '面板淡入', initial: true, advanced: true },
  loop: { label: '首尾循环', prop: 'TabsList.loop', initial: true, advanced: true },
  disabled: { label: '禁用「看过」', prop: 'TabsTrigger.disabled', initial: false, reset: true, advanced: true },
} as const

export const presets = [
  { label: '紧凑', values: { size: 'sm', grow: false, defaultValue: 'saved' } },
  { label: '短线', values: { variant: 'line', grow: false, icons: true } },
  { label: '垂直', values: { orientation: 'vertical', grow: false, activationMode: 'manual', defaultValue: 'finished', icons: true } },
] as const

export default function Example(p: Values<typeof controls>) {
  const selected: string = p.defaultValue
  const initial = p.disabled && selected === 'finished' ? 'watching' : selected
  return (
    <Stack width="full" maxWidth="sm">
      <Tabs dir={p.dir} defaultValue={initial} orientation={p.orientation} activationMode={p.activationMode} animateContent={p.animateContent}>
        <TabsList aria-label="追番进度" floating={p.floating} draggable={p.draggable}
          loop={p.loop} variant={p.variant} size={p.size} grow={p.grow}>
          <TabsTrigger value="watching">{p.icons && <Play aria-hidden />}在看</TabsTrigger>
          <TabsTrigger value="saved">{p.icons && <Bookmark aria-hidden />}想看</TabsTrigger>
          <TabsTrigger value="finished" disabled={p.disabled}>{p.icons && <Check aria-hidden />}看过</TabsTrigger>
        </TabsList>
        {shows.map(({ value, title, watched, episodes }) => (
          <TabsContent key={value} value={value}>
            <Stack gap={2}>
              <Text weight="semibold">{title}</Text>
              <Text size="sm" tone="muted">已看 {watched} 集，共 {episodes} 集</Text>
              <Progress aria-label="观看进度" value={watched} max={episodes} />
            </Stack>
          </TabsContent>
        ))}
      </Tabs>
    </Stack>
  )
}

const shows = [
  { value: 'watching', title: '葬送的芙莉莲 第一季', watched: 12, episodes: 28 },
  { value: 'saved', title: '夏目友人帐 第一季', watched: 0, episodes: 13 },
  { value: 'finished', title: '冰菓', watched: 22, episodes: 22 },
]
