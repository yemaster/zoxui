import { useState } from 'react'
import { Pin, PinOff } from 'lucide-react'
import { Button, Tooltip, TooltipContent, TooltipTrigger } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  side: {
    label: '弹出位置', prop: 'TooltipContent.side', initial: 'top',
    options: ['top', 'right', 'bottom', 'left'], names: ['上方', '右侧', '下方', '左侧'],
  },
  align: {
    label: '对齐方式', prop: 'TooltipContent.align', initial: 'center',
    options: ['start', 'center', 'end'], names: ['起始', '居中', '末尾'],
  },
  sideOffset: { label: '间距（像素）', prop: 'TooltipContent.sideOffset', initial: 6, min: 0, max: 24, step: 2 },
  delayDuration: { label: '悬停延迟（毫秒）', initial: 300, min: 0, max: 1000, step: 50 },
  alignOffset: { label: '对齐偏移', prop: 'TooltipContent.alignOffset', initial: 0, min: -24, max: 24, step: 2, advanced: true },
  avoidCollisions: { label: '避免超出屏幕', prop: 'TooltipContent.avoidCollisions', initial: true, advanced: true },
  collisionPadding: {
    label: '边界留白', prop: 'TooltipContent.collisionPadding', initial: 8, min: 0, max: 32, step: 2,
    disabledWhen: { avoidCollisions: [false] }, advanced: true,
  },
  disableHoverableContent: { label: '移出按钮时隐藏', initial: false, advanced: true },
} as const

export const presets = [
  { label: '即时提示', values: { side: 'right', delayDuration: 0 } },
  { label: '延迟提示', values: { side: 'bottom', sideOffset: 10, delayDuration: 700 } },
] as const

export default function Example(p: Values<typeof controls>) {
  const [pinned, setPinned] = useState(false)

  return (
    <Tooltip delayDuration={p.delayDuration} disableHoverableContent={p.disableHoverableContent}>
      <TooltipTrigger asChild>
        <Button
          size="icon"
          variant={pinned ? 'default' : 'secondary'}
          aria-label="置顶群聊"
          aria-pressed={pinned}
          onClick={() => setPinned(!pinned)}
        >
          {pinned ? <PinOff aria-hidden /> : <Pin aria-hidden />}
        </Button>
      </TooltipTrigger>
      <TooltipContent
        side={p.side}
        align={p.align}
        sideOffset={p.sideOffset}
        alignOffset={p.alignOffset}
        avoidCollisions={p.avoidCollisions}
        collisionPadding={p.collisionPadding}
      >
        {pinned ? '取消置顶' : '置顶群聊'}
      </TooltipContent>
    </Tooltip>
  )
}
