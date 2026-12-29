import { Spinner } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  size: { label: '尺寸', initial: 'default', options: ['sm', 'default', 'lg'], names: ['小', '中', '大'] },
  label: { label: '说明', initial: '正在同步照片', placeholder: '留空只显示图标' },
  animate: { label: '旋转动效', initial: true },
} as const

export const presets = [
  { label: '小图标', values: { size: 'sm', label: '' } },
  { label: '导出中', values: { size: 'lg', label: '正在导出相册' } },
  { label: '静态', values: { animate: false } },
] as const

export default function Example(p: Values<typeof controls>) {
  return <Spinner size={p.size} label={p.label} animate={p.animate} />
}
