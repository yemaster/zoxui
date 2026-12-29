import type { Control, Controls } from './controls'

export const materials = ['glass', 'liquid'] as const

const liquid = { blur: 0.25, saturation: 100, shine: 70 }
const frosted = { blur: 22, saturation: 100, shine: 25 }

function inherit(key: keyof typeof frosted): NonNullable<Control['automatic']> {
  return (_, { variant }) => (variant === 'liquid' ? liquid : frosted)[key]
}

export const materialControls = {
  shadow: {
    label: '阴影', initial: 'auto', options: ['auto', 'none', 'xs', 'sm', 'md', 'lg'],
    names: ['自动', '无', '微小', '小', '中', '大'],
  },
  foreground: {
    label: '文字与图标', initial: 'auto', variants: ['liquid'],
    options: ['auto', 'light', 'dark'], names: ['自动', '浅色', '深色'],
  },
  blur: { label: '模糊 (px)', initial: 22, automatic: inherit('blur'), min: 0, max: 40, step: 0.25, variants: materials },
  tint: {
    label: '不透明度 (%)', initial: 73, min: 0, max: 100, variants: materials,
    automatic: ({ dark }, { variant }) => variant === 'liquid' ? (dark ? 7 : 4) : (dark ? 77 : 73),
  },
  refraction: { label: '边缘折射 (px)', initial: 8, automatic: () => 8, min: 0, max: 24, variants: ['liquid'] },
  saturation: { label: '饱和度 (%)', initial: 100, automatic: inherit('saturation'), min: 0, max: 200, variants: materials, advanced: true },
  shine: { label: '边缘高光 (%)', initial: 25, automatic: inherit('shine'), min: 0, max: 100, variants: materials, advanced: true },
} as const satisfies Controls

export const liquidPreset = { variant: 'liquid' } as const
export const photoPreset = { ...liquidPreset, blur: 6, tint: 18 } as const
export const clearPreset = { ...liquidPreset, blur: 0, tint: 0, saturation: 100 } as const
