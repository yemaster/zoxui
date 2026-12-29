// 提交订单号
// 省略 `onSearch` 后，输入 0812 并按回车就能提交表单。给搜索框指定 `name`，就能用 `FormData` 读取订单号。
import { useId, useState } from 'react'
import { Label, SearchInput, Stack, Text } from 'zoxui'

const orders = ['0812', '0813', '0814']

export default function Example() {
  const id = useId()
  const [result, setResult] = useState('')
  return (
    <form onSubmit={event => {
      event.preventDefault()
      const data = new FormData(event.currentTarget)
      const match = orders.includes(String(data.get('order')))
      setResult(match ? '已找到订单' : '没找到订单，请核对订单号')
    }}>
      <Stack gap={2}>
        <Label htmlFor={id}>订单号（必填）</Label>
        <SearchInput id={id} name="order" required placeholder="例如 0812" />
        <Text role="status" size="sm">{result}</Text>
      </Stack>
    </form>
  )
}
