// 点击文字勾选
// 把复选框放进 `Label`，点击「显示字幕」也能勾选或取消勾选。这样写可以省略 `htmlFor` 和 `id`。
import { Checkbox, Label } from 'zoxui'

export default function Example() {
  return (
    <Label>
      <Checkbox />
      显示字幕
    </Label>
  )
}
