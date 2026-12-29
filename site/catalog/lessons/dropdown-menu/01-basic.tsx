// 切换在线状态
// 点击「忙碌」，或用方向键选中「忙碌」再按回车，都能通过 `onSelect` 更新状态。
import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from 'zoxui'

export default function Example() {
  const [status, setStatus] = useState('在线')

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary">{status}<ChevronDown aria-hidden /></Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onSelect={() => setStatus('在线')}>在线</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => setStatus('忙碌')}>忙碌</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
