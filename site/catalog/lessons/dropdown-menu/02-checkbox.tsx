// 连续勾选多项
// 在 `onSelect` 里调用 `event.preventDefault()`，就能连续调整「网格」和「标尺」，不用反复打开菜单。
import { useState } from 'react'
import {
  Button, DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuTrigger,
} from 'zoxui'

export default function Example() {
  const [grid, setGrid] = useState(true)
  const [ruler, setRuler] = useState(false)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary">辅助工具 · {Number(grid) + Number(ruler)}</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuCheckboxItem checked={grid} onCheckedChange={setGrid}
          onSelect={event => event.preventDefault()}>
          网格
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem checked={ruler} onCheckedChange={setRuler}
          onSelect={event => event.preventDefault()}>
          标尺
        </DropdownMenuCheckboxItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
