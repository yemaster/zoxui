import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import {
  Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  side: {
    label: '弹出位置', prop: 'DropdownMenuContent.side', initial: 'bottom',
    options: ['top', 'right', 'bottom', 'left'], names: ['上方', '右侧', '下方', '左侧'],
  },
  align: {
    label: '对齐方式', prop: 'DropdownMenuContent.align', initial: 'center',
    options: ['start', 'center', 'end'], names: ['起始', '居中', '末尾'],
  },
  sideOffset: { label: '间距（像素）', prop: 'DropdownMenuContent.sideOffset', initial: 6, min: 0, max: 24, step: 2 },
  inset: { label: '预留标记位置', prop: 'DropdownMenuItem.inset', initial: true },
  loop: { label: '循环导航', prop: 'DropdownMenuContent.loop', initial: false, advanced: true },
  modal: { label: '模态菜单', initial: true, advanced: true },
  disabled: { label: '禁用触发器', prop: 'DropdownMenuTrigger.disabled', initial: false, advanced: true },
  alignOffset: { label: '对齐偏移', prop: 'DropdownMenuContent.alignOffset', initial: 0, min: -24, max: 24, step: 2, advanced: true },
} as const

export const presets = [
  { label: '向上展开', values: { side: 'top', align: 'end' } },
  { label: '侧边菜单', values: { side: 'right', align: 'start', sideOffset: 10, inset: false } },
] as const

export default function Example(p: Values<typeof controls>) {
  const [order, setOrder] = useState('最新优先')

  return (
    <DropdownMenu modal={p.modal}>
      <DropdownMenuTrigger asChild disabled={p.disabled}>
        <Button variant="secondary">{order}<ChevronDown aria-hidden /></Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side={p.side}
        align={p.align}
        sideOffset={p.sideOffset}
        alignOffset={p.alignOffset}
        loop={p.loop}
      >
        <DropdownMenuLabel inset={p.inset}>评论排序</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={order} onValueChange={setOrder}>
          <DropdownMenuRadioItem value="最新优先">最新优先</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="最早优先">最早优先</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="点赞最多">点赞最多</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          inset={p.inset}
          disabled={order === '最新优先'}
          onSelect={() => setOrder('最新优先')}
        >
          恢复默认
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
