// 查看表单提交的日期
// `format` 只改变日期的显示方式。设置 `name` 后，表单会按 `YYYY-MM-DD` 格式提交本地日期。
import { useId, useState } from 'react'
import { Button, DatePicker, Label, Stack, Text } from 'zoxui'

export default function Example() {
  const id = useId()
  const [result, setResult] = useState('')
  return (
    <form onSubmit={event => {
      event.preventDefault()
      const day = new FormData(event.currentTarget).get('deadline')
      setResult(day ? String(day) : '未设置截止日期')
    }}>
      <Stack gap={2}>
        <Label htmlFor={id}>截止日期</Label>
        <DatePicker id={id} name="deadline" format={date => date.toLocaleDateString('zh-CN')} />
        <Button type="submit" size="sm">查看提交的日期</Button>
        <Text role="status" size="sm">{result}</Text>
      </Stack>
    </form>
  )
}
