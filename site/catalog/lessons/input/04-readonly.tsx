// 只读和禁用
// 订单编号设为只读，可以选中、复制，也会随表单提交。物流单号已禁用，不能获得焦点，也不会随表单提交。
import { useId } from 'react'
import { Input, Label, Stack } from 'zoxui'

export default function Example() {
  const id = useId()
  return (
    <Stack width="full" gap={4}>
      <Stack gap={2}>
        <Label htmlFor={id}>订单编号</Label>
        <Input id={id} name="order" value="582614" readOnly />
      </Stack>
      <Stack gap={2}>
        <Label htmlFor={id + '-tracking'}>物流单号</Label>
        <Input id={id + '-tracking'} name="tracking" placeholder="等待发货" disabled />
      </Stack>
    </Stack>
  )
}
