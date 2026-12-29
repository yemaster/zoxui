// 切换台词
// 用台词序号作为 `Motion` 的 `key`。点击「下一句」，只有台词和角色名会滑入。
import { useState } from 'react'
import { Button, Motion, Stack, Text } from 'zoxui'

const lines = [
  { name: '赤木晴子', text: '你喜欢……打篮球吗？' },
  { name: '安西教练', text: '现在放弃的话，比赛就提前结束了。' },
  { name: '三井寿', text: '教练，我想打篮球。' },
]

export default function Example() {
  const [index, setIndex] = useState(0)
  const line = lines[index]

  return (
    <Stack direction="row" align="center" justify="between" width="full">
      <Stack aria-live="polite">
        <Motion key={index} effect="slide-in">
          <Stack gap={1}>
            <Text>「{line.text}」</Text>
            <Text size="sm" tone="muted">《灌篮高手》{line.name}</Text>
          </Stack>
        </Motion>
      </Stack>
      <Button size="sm" onClick={() => setIndex((index + 1) % lines.length)}>
        {index === lines.length - 1 ? '从头看' : '下一句'}
      </Button>
    </Stack>
  )
}
