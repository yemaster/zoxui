import { useState } from 'react'
import { Alert, Button } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  tone: {
    label: '类型', initial: 'info', options: ['info', 'success', 'warning', 'destructive'],
    names: ['信息', '成功', '警告', '错误'],
  },
  title: { label: '标题', initial: '只有你能看到这个相册', required: true },
  description: { label: '说明', initial: '之前发出的分享链接已失效。' },
  showIcon: { label: '状态图标', initial: true },
  dismissible: { label: '允许关闭', prop: 'onDismiss', initial: true, reset: true },
  dismissLabel: {
    label: '关闭按钮名称', initial: '关闭提示', required: true, advanced: true,
    disabledWhen: { dismissible: [false] },
  },
} as const

export const presets = [
  { label: '同步成功', values: { tone: 'success', title: '照片已同步', description: '' } },
  { label: '空间不足', values: { tone: 'warning', title: '可用空间不足', description: '再腾出 200 MB 就能继续同步。' } },
  { label: '上传失败', values: { tone: 'destructive', title: '上传失败', description: '请选择不超过 20 MB 的文件。', dismissible: false } },
] as const

export default function Example(p: Values<typeof controls>) {
  const [visible, setVisible] = useState(true)
  const dismissible = p.dismissible

  if (!visible) return <Button size="sm" variant="secondary" onClick={() => setVisible(true)}>重新显示</Button>
  return (
    <Alert tone={p.tone} title={p.title} description={p.description} showIcon={p.showIcon}
      dismissLabel={p.dismissLabel} onDismiss={dismissible ? () => setVisible(false) : undefined} />
  )
}
