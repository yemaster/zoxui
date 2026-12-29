import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import {
  Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from 'zoxui'

export default function DropdownMenuDemo() {
  const [view, setView] = useState('按名称排序')

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary">{view}<ChevronDown aria-hidden /></Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuLabel>文件顺序</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={view} onValueChange={setView}>
          <DropdownMenuRadioItem value="按名称排序">按名称排序</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="按大小排序">按大小排序</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="按日期排序">按日期排序</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          disabled={view === '按名称排序'}
          onSelect={() => setView('按名称排序')}
        >
          恢复默认
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
