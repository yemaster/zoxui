import { useState } from 'react'
import { Button, Popconfirm, Stack, Text } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  title: { label: '标题', initial: '要用这张照片做封面吗？', required: true },
  description: { label: '说明', initial: '你可以随时更换封面。' },
  confirmText: { label: '确认文字', initial: '设为封面', required: true },
  cancelText: { label: '取消文字', initial: '取消', required: true },
  variant: { label: '确认按钮', initial: 'default', options: ['default', 'destructive'], names: ['默认', '危险操作'] },
  side: {
    label: '弹出方向', initial: 'top', options: ['top', 'right', 'bottom', 'left'],
    names: ['上方', '右侧', '下方', '左侧'],
  },
  align: {
    label: '对齐方式', initial: 'center', options: ['start', 'center', 'end'],
    names: ['起始', '居中', '末尾'], advanced: true,
  },
  sideOffset: { label: '间距（像素）', initial: 6, min: 0, max: 24, step: 2, advanced: true },
  modal: { label: '限制焦点', initial: false, advanced: true },
  loading: { label: '提交中', initial: false, advanced: true },
} as const

export const presets = [
  { label: '移出相册', values: { title: '要把这张照片移出相册吗？', description: '你仍然可以在图库里找到原图。', confirmText: '移出', variant: 'destructive' } },
  { label: '停止分享', values: { title: '要停止分享这张照片吗？', description: '别人将无法再通过原链接查看照片。', confirmText: '停止分享', side: 'bottom' } },
] as const

export default function Example(p: Values<typeof controls>) {
  const [result, setResult] = useState('')

  return (
    <Stack align="center">
      <Popconfirm title={p.title} description={p.description}
        confirmText={p.confirmText} cancelText={p.cancelText} variant={p.variant} loading={p.loading}
        side={p.side} align={p.align} sideOffset={p.sideOffset} modal={p.modal}
        onOpenChange={open => { if (open) setResult('') }}
        onConfirm={() => setResult('已确认')} onCancel={() => setResult('已取消')}>
        <Button variant="secondary">{p.confirmText}</Button>
      </Popconfirm>
      <Text size="sm" tone="muted" role="status">{result || '\u00a0'}</Text>
    </Stack>
  )
}
