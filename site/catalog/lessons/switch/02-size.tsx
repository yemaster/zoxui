// 开关大小
// `size="sm"` 是小号，`size="lg"` 是大号。省略 `size` 时用中号。
import { Label, Stack, Switch } from 'zoxui'

export default function Example() {
  return (
    <Stack gap={4}>
      <Label><Switch size="sm" defaultChecked />小号</Label>
      <Label><Switch defaultChecked />中号</Label>
      <Label><Switch size="lg" defaultChecked />大号</Label>
    </Stack>
  )
}
