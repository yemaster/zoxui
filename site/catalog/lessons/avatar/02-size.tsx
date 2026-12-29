// 头像大小
// 小号、默认和大号头像的直径分别是 28、36 和 48 像素，可以用 `size` 切换。
import { UserRound } from 'lucide-react'
import { Avatar, AvatarFallback, Stack } from 'zoxui'

export default function Example() {
  return (
    <Stack direction="row" align="center">
      {(['sm', 'default', 'lg'] as const).map(size => (
        <Avatar key={size} size={size} role="img" aria-label={size + ' 尺寸'}>
          <AvatarFallback><UserRound aria-hidden /></AvatarFallback>
        </Avatar>
      ))}
    </Stack>
  )
}
