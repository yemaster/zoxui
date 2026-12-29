// 默认勾选
// 《名侦探柯南》这一项设置了 `defaultChecked`，打开片单时就已勾选。
import { Checkbox, Label, Stack } from 'zoxui'

export default function Example() {
  return (
    <Stack gap={3} role="group" aria-label="加入片单">
      <Label><Checkbox defaultChecked />名侦探柯南</Label>
      <Label><Checkbox />灌篮高手</Label>
      <Label><Checkbox />冰菓</Label>
    </Stack>
  )
}
