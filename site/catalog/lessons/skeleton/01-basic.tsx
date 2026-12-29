// 一行和多行
// 用 `lines` 设置行数。预留多行文字时，最后一行会短一些。
import { Skeleton, Stack } from 'zoxui'

export default function Example() {
  return (
    <Stack width="full" gap={5}>
      <Skeleton lines={1} />
      <Skeleton lines={3} />
    </Stack>
  )
}
