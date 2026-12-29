import { Button, Toaster, toast } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  kind: {
    label: '通知类型', prop: 'toast', initial: 'success',
    options: ['success', 'info', 'warning', 'error'], names: ['成功', '信息', '警告', '错误'],
  },
  position: {
    label: '位置', initial: 'bottom-right',
    options: ['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right'],
    names: ['左上', '上方居中', '右上', '左下', '下方居中', '右下'],
  },
  duration: { label: '停留时间（毫秒）', initial: 4000, min: 1000, max: 10000, step: 500 },
  visibleToasts: { label: '最多显示几条', initial: 3, min: 1, max: 5, step: 1 },
  expand: { label: '同时展开', initial: false, advanced: true },
  gap: { label: '通知间距', initial: 14, min: 4, max: 32, step: 2, advanced: true },
  description: { label: '补充说明', prop: 'ExternalToast.description', initial: '', advanced: true },
  closeButton: { label: '显示关闭按钮', initial: false },
} as const

export const presets = [
  { label: '简短提示', values: { kind: 'info', position: 'bottom-center', duration: 2000, visibleToasts: 1 } },
  { label: '错误通知', values: { kind: 'error', position: 'top-right', duration: 8000, closeButton: true } },
] as const

export default function Example(p: Values<typeof controls>) {
  const kind = p.kind
  return (
    <>
      <Button variant="secondary" onClick={() => toast[kind](messages[kind], { description: p.description })}>
        显示通知
      </Button>
      <Toaster
        position={p.position}
        duration={p.duration}
        visibleToasts={p.visibleToasts}
        closeButton={p.closeButton}
        expand={p.expand}
        gap={p.gap}
      />
    </>
  )
}

const messages = {
  success: '照片已保存',
  info: '正在同步相册',
  warning: '相册空间快满了',
  error: '保存失败，请检查网络后重试',
}
