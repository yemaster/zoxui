import { useId } from 'react'
import {
  Label, Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue, Stack,
} from 'zoxui'

export default function SelectDemo() {
  const id = useId()

  return (
    <Stack gap={2} width="full" maxWidth="xs">
      <Label htmlFor={id}>提醒频率</Label>
      <Select name="frequency">
        <SelectTrigger id={id}>
          <SelectValue placeholder="选择频率" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="daily">每天</SelectItem>
          <SelectItem value="weekly">每周</SelectItem>
          <SelectItem value="monthly">每月</SelectItem>
        </SelectContent>
      </Select>
    </Stack>
  )
}
