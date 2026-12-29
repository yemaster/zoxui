// 选择出发日期
// 选好出发日期后再次打开日历，默认会显示出发当月。设置 `clearable={false}` 可以隐藏清空按钮。
import { useId } from 'react'
import { DatePicker, Label, Stack } from 'zoxui'

export default function Example() {
  const id = useId()
  return (
    <Stack width="full" gap={2}>
      <Label htmlFor={id}>出发日期</Label>
      <DatePicker id={id} name="departure" />
    </Stack>
  )
}
