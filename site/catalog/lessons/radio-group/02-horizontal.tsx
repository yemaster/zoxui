// 横向排列
// 把 `orientation` 设为 `horizontal`，就能用左右方向键切换纸张尺寸。这里会跳过已禁用的 A5。
import { Label, RadioGroup, RadioGroupItem } from 'zoxui'

export default function Example() {
  return (
    <RadioGroup orientation="horizontal" aria-label="纸张尺寸" defaultValue="a4">
      <Label><RadioGroupItem value="a3" />A3</Label>
      <Label><RadioGroupItem value="a4" />A4</Label>
      <Label><RadioGroupItem value="a5" disabled />A5</Label>
    </RadioGroup>
  )
}
