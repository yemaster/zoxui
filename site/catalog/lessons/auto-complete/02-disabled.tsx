// 跳过暂停预订的车站
// 给暂停预订的镰仓站加上 `disabled`。用向下方向键选择车站时，会从东京直接跳到京都。
import { useId } from 'react'
import { AutoComplete, Label, Stack } from 'zoxui'

const stations = ['东京', { value: '镰仓', label: '镰仓（暂停预订）', disabled: true }, '京都', '大阪']

export default function Example() {
  const id = useId()
  return (
    <Stack width="full" maxWidth="xs" gap={2}>
      <Label htmlFor={id}>目的地</Label>
      <AutoComplete id={id} options={stations} placeholder="输入车站名" />
    </Stack>
  )
}
