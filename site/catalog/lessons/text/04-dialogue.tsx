// 台词和出处
// 台词沿用正文字号。给出处设置 `size="sm"` 和 `tone="muted"`，让片名和角色名小一点、淡一点。
import { Stack, Text } from 'zoxui'

export default function Example() {
  return (
    <Stack gap={2}>
      <Text as="p">「一度发生过的事并不会遗忘，而是一时间想不起而已。」</Text>
      <Text size="sm" tone="muted">《千与千寻》钱婆婆</Text>
    </Stack>
  )
}
