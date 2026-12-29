import { useState } from 'react'
import { Heart } from 'lucide-react'
import { Button, Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from 'zoxui'
import type { Values } from '../controls'
import { clearPreset, liquidPreset, materialControls, materials, photoPreset } from '../materials.ts'

export const controls = {
  variant: {
    label: '材质', initial: 'glass',
    options: ['default', 'flat', ...materials], names: ['投影', '平面', '毛玻璃', '液态玻璃'],
  },
  ...materialControls,
  title: { label: '标题', prop: 'CardTitle.children', initial: '湖上的白帆', required: true },
  description: { label: '说明', prop: 'CardDescription.children', initial: '清晨 5:00' },
  action: { label: '收藏按钮', prop: 'CardAction.children', initial: false },
  body: { label: '正文', prop: 'CardContent.children', initial: '', placeholder: '可选', advanced: true },
} as const

export const defaultLabel = '毛玻璃'
export const presets = [
  { label: '液态玻璃', values: liquidPreset },
  { label: '照片背景', values: photoPreset },
  { label: '全透', values: clearPreset },
  { label: '投影', values: { variant: 'default' } },
  { label: '平面', values: { variant: 'flat' } },
  { label: '仅标题', values: { description: '' } },
] as const

export default function Example(p: Values<typeof controls>) {
  const [saved, setSaved] = useState(false)
  const description = p.description
  const showAction = p.action
  const body = p.body
  return (
    <Card variant={p.variant} shadow={p.shadow} foreground={p.foreground}
      blur={p.blur} tint={p.tint} saturation={p.saturation}
      shine={p.shine} refraction={p.refraction}>
      <CardHeader>
        <CardTitle>{p.title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
        {showAction && (
          <CardAction>
            <Button variant={saved ? 'secondary' : 'ghost'} size="icon-sm" aria-label="收藏照片"
              aria-pressed={saved} onClick={() => setSaved(!saved)}>
              <Heart aria-hidden fill={saved ? 'currentColor' : 'none'} />
            </Button>
          </CardAction>
        )}
      </CardHeader>
      {body && <CardContent>{body}</CardContent>}
    </Card>
  )
}
