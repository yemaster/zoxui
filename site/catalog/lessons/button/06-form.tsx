// 提交表单
// 给按钮设置 `type="submit"`。填好相册名称后，点击「保存」或按回车都能提交。
import { useState } from 'react'
import { Button, Input, Stack, Text } from 'zoxui'

export default function Example() {
  const [title, setTitle] = useState('')
  return (
    <form onSubmit={event => {
      event.preventDefault()
      setTitle(String(new FormData(event.currentTarget).get('title')))
    }}>
      <Stack gap={2}>
        <Stack direction="row" gap={2}>
          <Input name="title" aria-label="相册名称" placeholder="相册名称" required />
          <Button type="submit">保存</Button>
        </Stack>
        <Text role="status" size="sm">{title}</Text>
      </Stack>
    </form>
  )
}
