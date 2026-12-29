// 清空选择
// 点击「清空」后，`value` 会变成空字符串，选择框会重新显示「不限」。每个 `SelectItem` 都要有非空的值。
import { useId, useState } from 'react'
import { Button, Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Stack } from 'zoxui'

export default function Example() {
  const id = useId()
  const [priority, setPriority] = useState('high')
  return (
    <Stack width="full" gap={2}>
      <Label htmlFor={id}>优先级</Label>
      <Stack direction="row" align="center" gap={2}>
        <Select value={priority} onValueChange={setPriority}>
          <SelectTrigger id={id}><SelectValue placeholder="不限" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="high">高</SelectItem>
            <SelectItem value="normal">普通</SelectItem>
            <SelectItem value="low">低</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="ghost" size="sm" disabled={!priority}
          onClick={() => setPriority('')}>清空</Button>
      </Stack>
    </Stack>
  )
}
