import { useMemo, useState } from 'react'
import { Mountain, Sunrise, Waves } from 'lucide-react'
import { BottomNav } from 'zoxui'
import type { Values } from '../controls'
import type { Controls } from '../controls'
import { materialControls } from '../materials.ts'

export const controls = {
  variant: {
    label: '材质', initial: 'auto', options: ['auto', 'liquid', 'glass', 'solid'],
    names: ['跟随外观', '液态玻璃', '毛玻璃', '实色'],
  },
  position: {
    label: '位置', initial: 'fixed', options: ['fixed', 'absolute', 'inline'],
    names: ['屏幕底部', '容器底部', '单独一行'],
  },
  draggable: { label: '拖动切换', initial: true },
  icons: { label: '显示图标', prop: 'LayoutNavItem.icon', initial: true },
  refraction: { ...materialControls.refraction, initial: 10, automatic: () => 10 },
  blur: { ...materialControls.blur, automatic: (_, { variant }) => variant === 'liquid' ? 0 : 22 },
  tint: {
    ...materialControls.tint,
    automatic: (theme, values) => values.variant === 'liquid' ? 40 : materialControls.tint.automatic(theme, values),
  },
  label: { label: '导航名称', prop: 'aria-label', initial: '风景照片', required: true, advanced: true },
} as const satisfies Controls

export const defaultLabel = '跟随外观'
export const presets = [
  { label: '液态玻璃', values: { variant: 'liquid' } },
  { label: '毛玻璃', values: { variant: 'glass' } },
  { label: '实色', values: { variant: 'solid' } },
] as const

export default function Example(p: Values<typeof controls>) {
  const [current, setCurrent] = useState(0)
  const icons = p.icons
  const items = useMemo(() => albums.map(({ label, Icon }, i) => ({
    label, icon: icons && <Icon aria-hidden />, active: current === i, onClick: () => setCurrent(i),
  })), [current, icons])
  return (
    <BottomNav items={items} aria-label={p.label} position={p.position}
      variant={p.variant} draggable={p.draggable}
      refraction={p.refraction} blur={p.blur} tint={p.tint} />
  )
}

const albums = [
  { label: '海岸', Icon: Waves },
  { label: '山间', Icon: Mountain },
  { label: '晨光', Icon: Sunrise },
]
