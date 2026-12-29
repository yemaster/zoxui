// 没有头像时显示图标
// 用 `AvatarFallback` 显示默认图标。旁边已经写了姓名，给图标加上 `aria-hidden`，读屏软件就会略过它。
import { UserRound } from 'lucide-react'
import { Avatar, AvatarFallback, Stack, Text } from 'zoxui'

export default function Example() {
  return (
    <Stack direction="row" align="center">
      <Avatar>
        <AvatarFallback><UserRound aria-hidden /></AvatarFallback>
      </Avatar>
      <Text>江户川柯南</Text>
    </Stack>
  )
}
