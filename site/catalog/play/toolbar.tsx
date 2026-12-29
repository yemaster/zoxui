import { useState } from 'react'
import { TextAlignCenter, TextAlignEnd, TextAlignStart } from 'lucide-react'
import { Stack, Text, Toolbar, ToolbarButton } from 'zoxui'
import type { Values } from '../controls'
import { clearPreset, liquidPreset, materialControls, materials, photoPreset } from '../materials.ts'

export const controls = {
  variant: {
    label: '外观', initial: 'default',
    options: ['default', ...materials, 'plain'], names: ['默认', '毛玻璃', '液态玻璃', '无底色'],
  },
  ...materialControls,
  size: {
    label: '按钮尺寸', prop: 'ToolbarButton.size', initial: 'icon-sm',
    options: ['icon-sm', 'icon', 'icon-lg'], names: ['小', '中', '大'],
  },
  orientation: { label: '排列方向', options: ['horizontal', 'vertical'], names: ['水平', '垂直'], initial: 'horizontal' },
  loop: { label: '方向键循环导航', initial: true },
  dir: { label: '阅读方向', initial: 'ltr', options: ['ltr', 'rtl'], names: ['从左到右', '从右到左'], advanced: true },
  disabled: { label: '禁用居中', prop: 'ToolbarButton.disabled', initial: false, advanced: true },
} as const

export const presets = [
  { label: '毛玻璃', values: { variant: 'glass', size: 'icon' } },
  { label: '液态玻璃', values: { ...liquidPreset, size: 'icon' } },
  { label: '照片背景', values: { ...photoPreset, size: 'icon' } },
  { label: '全透', values: { ...clearPreset, size: 'icon' } },
  { label: '垂直', values: { orientation: 'vertical', size: 'icon', loop: false } },
  { label: '紧凑', values: { variant: 'plain' } },
] as const

export default function Example(p: Values<typeof controls>) {
  const disableCenter = p.disabled
  const [align, setAlign] = useState<'start' | 'center' | 'end'>('center')

  return (
    <Stack width="full" maxWidth="xs" align="center" gap={4}>
      <Toolbar aria-label="文本对齐" variant={p.variant} shadow={p.shadow} foreground={p.foreground}
        orientation={p.orientation} loop={p.loop} dir={p.dir}
        blur={p.blur} tint={p.tint} saturation={p.saturation}
        shine={p.shine} refraction={p.refraction}>
        {alignments.map(({ value, label, Icon }) => (
          <ToolbarButton
            key={value}
            size={p.size}
            disabled={disableCenter && value === 'center'}
            aria-label={label}
            aria-pressed={align === value}
            onClick={() => setAlign(value)}
          >
            <Icon aria-hidden />
          </ToolbarButton>
        ))}
      </Toolbar>
      <Stack width="full" align={align}>
        <Text>「不能逃避。」</Text>
      </Stack>
    </Stack>
  )
}

const alignments = [
  { value: 'start', label: '左对齐', Icon: TextAlignStart },
  { value: 'center', label: '居中', Icon: TextAlignCenter },
  { value: 'end', label: '右对齐', Icon: TextAlignEnd },
] as const
