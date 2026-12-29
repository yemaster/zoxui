// 在导航栏里放下拉菜单
// 把 `DropdownMenu` 放进 `actions`。即使主导航已经折叠，也能直接打开「更多」。
import { ChevronDown } from 'lucide-react'
import { Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, TopNav } from 'zoxui'

const links = [
  { label: '文档', href: '/docs' },
  { label: '组件', href: '/components', active: true },
  { label: '布局', href: '/layouts' },
]

export default function Example() {
  return (
    <TopNav
      brand="Zox UI"
      navigationLabel="文档栏目"
      collapseAt="sm"
      items={links}
      actions={
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="sm" variant="ghost">更多<ChevronDown aria-hidden /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" sideOffset={18}>
            <DropdownMenuItem asChild><a href="/design">设计规范</a></DropdownMenuItem>
            <DropdownMenuItem asChild><a href="/agent">Agent 指南</a></DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      }
    />
  )
}
