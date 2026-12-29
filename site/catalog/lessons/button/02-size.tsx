// 按钮大小
// 按钮默认是中号。把 `size` 设为 `sm` 或 `lg`，就能换成小号或大号。
import { useState } from 'react'
import { Button, Stack } from 'zoxui'

const sizes = ['sm', 'default', 'lg'] as const

export default function Example() {
  const [selected, select] = useState('default')
  return (
    <Stack direction="row" align="center" gap={2} wrap>
      {sizes.map((size, index) => (
        <Button key={size} size={size} aria-pressed={selected === size}
          variant={selected === size ? 'default' : 'secondary'}
          onClick={() => select(size)}>
          {['小号', '中号', '大号'][index]}
        </Button>
      ))}
    </Stack>
  )
}
