// 展开台词
// 用 `open` 控制展开和收起。收起过程中再次点击，台词会从当前位置展开。
import { useState } from 'react'
import { Button, Motion, Stack, Text } from 'zoxui'

export default function Example() {
  const [open, setOpen] = useState(false)

  return (
    <Stack align="center">
      <Button variant="secondary" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? '收起' : '查看台词'}
      </Button>
      <Motion open={open}><Text>岸边露伴「但是我拒绝。」</Text></Motion>
    </Stack>
  )
}
