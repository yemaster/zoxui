// 勾选后修改文件名
// 勾选「导出时重命名」后就能修改文件名。这里用 `onCheckedChange` 决定输入框能否编辑。
import { useId, useState } from 'react'
import { Checkbox, Input, Label, Stack } from 'zoxui'

export default function Example() {
  const id = useId()
  const [rename, setRename] = useState(false)
  return (
    <Stack width="full" gap={4}>
      <Label>
        <Checkbox checked={rename} onCheckedChange={value => setRename(value === true)} />
        导出时重命名
      </Label>
      <Stack gap={2}>
        <Label htmlFor={id}>文件名</Label>
        <Input id={id} defaultValue="吉卜力放映时间表" disabled={!rename} />
      </Stack>
    </Stack>
  )
}
