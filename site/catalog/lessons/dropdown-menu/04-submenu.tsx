// 打开子菜单
// 把「设计」和「开发」放进 `DropdownMenuSub`。焦点在「移至文件夹」上时，按右方向键就能打开子菜单。
import { useState } from 'react'
import {
  Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuPortal,
  DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger,
} from 'zoxui'

export default function Example() {
  const [folder, setFolder] = useState('收件箱')

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary">所在文件夹 · {folder}</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>移至文件夹</DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent>
              <DropdownMenuItem onSelect={() => setFolder('设计')}>设计</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setFolder('开发')}>开发</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>
        <DropdownMenuItem disabled={folder === '收件箱'} onSelect={() => setFolder('收件箱')}>
          移回收件箱
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
