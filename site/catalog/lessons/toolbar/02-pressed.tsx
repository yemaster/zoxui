// 切换字号
// 选一个字号，看看下方台词的大小。用 `aria-pressed` 标出当前选中的按钮。
import { useState } from 'react'
import { Stack, Text, Toolbar, ToolbarButton } from 'zoxui'

const sizes = [
  { size: 'sm', label: '小' },
  { size: 'md', label: '中' },
  { size: 'lg', label: '大' },
] as const

export default function Example() {
  const [current, setCurrent] = useState<(typeof sizes)[number]['size']>('md')

  return (
    <Stack align="center">
      <Toolbar variant="plain" aria-label="阅读字号">
        {sizes.map(({ size, label }) => (
          <ToolbarButton key={size} size="sm" aria-pressed={current === size} onClick={() => setCurrent(size)}>
            {label}
          </ToolbarButton>
        ))}
      </Toolbar>
      <Text size={current}>「说到做到，就是我的忍道！」</Text>
    </Stack>
  )
}
