// 默认打开
// 给 `Switch` 加上 `defaultChecked`，打开页面时「自动保存」就已经开启了。
import { Label, Switch } from 'zoxui'

export default function Example() {
  return <Label><Switch defaultChecked />自动保存</Label>
}
