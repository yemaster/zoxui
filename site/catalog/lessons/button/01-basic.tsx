// 保存和撤销
// 「保存」用默认样式，「撤销」用 `variant="secondary"`。保存后才能撤销。
import { useState } from 'react'
import { Button, Stack } from 'zoxui'

export default function Example() {
  const [saved, setSaved] = useState(false)
  return (
    <Stack direction="row" gap={3}>
      <Button disabled={saved} onClick={() => setSaved(true)}>
        {saved ? '已保存' : '保存'}
      </Button>
      <Button variant="secondary" disabled={!saved} onClick={() => setSaved(false)}>
        撤销
      </Button>
    </Stack>
  )
}
