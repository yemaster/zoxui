// 调整阴影
// 打开「加深阴影」，卡片的 `shadow` 会从 `sm` 变成 `md`。
import { useState } from 'react'
import { Card, CardContent, Label, Switch } from 'zoxui'

export default function Example() {
  const [selected, setSelected] = useState(false)
  return (
    <Card shadow={selected ? 'md' : 'sm'}>
      <CardContent>
        <Label><Switch checked={selected} onCheckedChange={setSelected} />加深阴影</Label>
      </CardContent>
    </Card>
  )
}
