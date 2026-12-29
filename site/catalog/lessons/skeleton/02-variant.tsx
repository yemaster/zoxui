// 头像和缩略图
// `variant="avatar"` 给头像留出圆形位置，`variant="image"` 给缩略图留出矩形位置。
import { Skeleton, Stack } from 'zoxui'

export default function Example() {
  return (
    <Stack width="full" gap={6}>
      <Skeleton variant="avatar" lines={2} />
      <Skeleton variant="image" lines={3} />
    </Stack>
  )
}
