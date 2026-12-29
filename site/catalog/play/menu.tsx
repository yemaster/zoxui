import { useMemo, useState } from 'react'
import { Camera, Heart, Images, Mountain, Star } from 'lucide-react'
import { Button, Menu, Motion, Stack, Text } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  position: {
    label: '位置', prop: 'orientation', initial: 'top', options: ['top', 'side', 'bottom'], names: ['上方', '侧边', '下方'],
  },
  align: {
    label: '对齐', initial: 'center', options: ['start', 'center', 'end'], names: ['靠左', '居中', '靠右'],
    disabledWhen: { position: ['side'], split: [true], grow: [true] },
  },
  floating: { label: '悬浮底板', initial: false, disabledWhen: { position: ['side'] } },
  draggable: { label: '拖动切换', initial: true, disabledWhen: { position: ['side'], disabled: [true] } },
  split: { label: '左右分栏', prop: 'splitAt', initial: false, disabledWhen: { position: ['side'] } },
  logo: { label: '站点标志', initial: true },
  brand: { label: '站点名称', initial: '山行', placeholder: '留空可隐藏' },
  actions: { label: '操作区', initial: true },
  size: { label: '尺寸', initial: 'sm', options: ['sm', 'default'], names: ['小', '默认'] },
  icons: { label: '显示图标', prop: 'MenuItem.icon', initial: true },
  collapsed: { label: '只看图标', initial: false, disabledWhen: { icons: [false] } },
  grow: { label: '等宽排列', initial: false, disabledWhen: { position: ['side'], split: [true] } },
  loop: { label: '方向键循环', initial: true, advanced: true },
  locked: { label: '禁用收藏', prop: 'MenuItem.disabled', initial: false, advanced: true },
  disabled: { label: '禁用全部栏目', initial: false, advanced: true },
  label: { label: '菜单名称', prop: 'aria-label', initial: '照片分类', required: true, advanced: true },
} as const

export const presets = [
  { label: '侧栏', values: { position: 'side', size: 'default' } },
  { label: '左右分栏', values: { split: true, actions: false, brand: '', logo: false } },
  { label: '底部', values: { position: 'bottom', grow: true, actions: false, brand: '', logo: false } },
  { label: '只看图标', values: { position: 'side', collapsed: true, size: 'default' } },
] as const

export default function Example(p: Values<typeof controls>) {
  const [choice, setChoice] = useState('recent')
  const value = p.locked && choice === 'liked' ? 'recent' : choice
  const [stars, setStars] = useState<string[]>([])
  const marked = stars.includes(value)
  const position: string = p.position
  const vertical = position === 'side'
  const bottom = position === 'bottom'
  const items = useMemo(() => albums.map(({ value, label, Icon }) => ({
    value, label, icon: p.icons ? <Icon aria-hidden /> : undefined,
    disabled: p.locked && value === 'liked',
  })), [p.icons, p.locked])
  const selected = albums.find(item => item.value === value)!
  const menu = (
    <Menu
      aria-label={p.label}
      items={items}
      logo={p.logo && <Mountain aria-hidden />}
      brand={p.brand}
      actions={p.actions && (
        <Button size="icon-sm" variant="ghost" aria-label="标记相册" aria-pressed={marked}
          onClick={() => setStars(marked ? stars.filter(id => id !== value) : [...stars, value])}>
          <Star aria-hidden fill={marked ? 'currentColor' : 'none'} />
        </Button>
      )}
      align={p.align}
      splitAt={!vertical && p.split ? 'liked' : undefined}
      floating={p.floating}
      draggable={p.draggable}
      orientation={vertical ? 'vertical' : 'horizontal'}
      value={value}
      onValueChange={setChoice}
      size={p.size}
      collapsed={p.collapsed}
      grow={p.grow}
      loop={p.loop}
      disabled={p.disabled}
    />
  )
  return (
    <Stack width="full" direction={vertical ? 'row' : 'column'} gap={3}>
      {!bottom && menu}
      <Stack gap={1} role="status">
        <Motion key={value} duration="fast">
          <Stack gap={1}>
            <Text weight="semibold" size="xl">{selected.title}</Text>
            <Text size="sm" tone="muted">{selected.count} 张照片</Text>
          </Stack>
        </Motion>
      </Stack>
      {bottom && menu}
    </Stack>
  )
}

const albums = [
  { value: 'recent', label: '最近', title: '山间日出', count: 12, Icon: Camera },
  { value: 'albums', label: '相册', title: '沿海公路', count: 28, Icon: Images },
  { value: 'liked', label: '收藏', title: '群山之巅', count: 9, Icon: Heart },
]
