// 标题和正文
// 这里用 `as` 把片名设为标题、把台词设为段落。想单独改变字号，可以调整 `size`。
import { Stack, Text } from 'zoxui'

export default function Example() {
  return (
    <Stack gap={2}>
      <Text as="h4" size="xl">名侦探柯南</Text>
      <Text as="p">「我叫江户川柯南，是个侦探。」</Text>
    </Stack>
  )
}
