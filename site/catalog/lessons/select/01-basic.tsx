// 默认选项
// 把 `defaultValue` 设为 `conan`，就会默认选中《名侦探柯南》。换一部动画，`SelectValue` 会显示新的片名。
import { useId } from 'react'
import { Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Stack } from 'zoxui'

export default function Example() {
  const id = useId()
  return (
    <Stack width="full" gap={2}>
      <Label htmlFor={id}>选择番剧</Label>
      <Select defaultValue="conan">
        <SelectTrigger id={id}><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="conan">名侦探柯南</SelectItem>
          <SelectItem value="slam-dunk">灌篮高手</SelectItem>
          <SelectItem value="naruto">火影忍者</SelectItem>
        </SelectContent>
      </Select>
    </Stack>
  )
}
