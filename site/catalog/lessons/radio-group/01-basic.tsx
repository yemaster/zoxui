// 默认选中一项
// 「浅色」的 `value` 是 `light`。把 `defaultValue` 也设为 `light`，就能默认选中它。
import { Label, RadioGroup, RadioGroupItem } from 'zoxui'

export default function Example() {
  return (
    <RadioGroup defaultValue="light" aria-label="页面外观">
      <Label><RadioGroupItem value="system" />跟随系统</Label>
      <Label><RadioGroupItem value="light" />浅色</Label>
      <Label><RadioGroupItem value="dark" />深色</Label>
    </RadioGroup>
  )
}
