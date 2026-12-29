// 清空后继续输入
// 清空台词时，先把 `value` 设为空字符串，再调用 `focus()`。这样无需再点输入框，就能接着输入。
import { useId, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { Button, Input, Label, Stack } from 'zoxui'

export default function Example() {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const [line, setLine] = useState('我是要成为海贼王的男人！')

  return (
    <Stack gap={2} width="full">
      <Label htmlFor={id}>《海贼王》蒙奇·D·路飞</Label>
      <Stack direction="row" align="center" gap={2}>
        <Input id={id} ref={input} value={line}
          onChange={event => setLine(event.currentTarget.value)} />
        <Button variant="secondary" size="icon" aria-label="清空台词"
          disabled={!line} onClick={() => {
            setLine('')
            input.current?.focus()
          }}>
          <X aria-hidden />
        </Button>
      </Stack>
    </Stack>
  )
}
