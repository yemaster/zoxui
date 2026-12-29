// 查看台词
// 点击按钮查看台词，点击气泡外的空白处关闭。用 `aria-labelledby` 关联标题，方便读屏软件读出作品和角色名。
import { useId } from 'react'
import { Button, Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from 'zoxui'

export default function Example() {
  const title = useId()

  return (
    <Popover>
      <PopoverTrigger asChild><Button variant="secondary">查看台词</Button></PopoverTrigger>
      <PopoverContent aria-labelledby={title}>
        <PopoverHeader>
          <PopoverTitle id={title}>《新世纪福音战士》碇真嗣</PopoverTitle>
          <PopoverDescription>「不能逃避。」</PopoverDescription>
        </PopoverHeader>
      </PopoverContent>
    </Popover>
  )
}
