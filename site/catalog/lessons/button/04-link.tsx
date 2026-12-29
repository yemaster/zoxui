// 把链接显示为按钮
// `asChild` 会把按钮样式应用到链接上。点击「查看 API」就能跳到本页的 API 参考。
import { ArrowDown } from 'lucide-react'
import { Button } from 'zoxui'

export default function Example() {
  return (
    <Button asChild variant="link">
      <a href="#api">查看 API <ArrowDown aria-hidden /></a>
    </Button>
  )
}
