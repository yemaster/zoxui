// 按角色查找台词
// 点击角色名，右侧会滚到他在《灌篮高手》里的台词。用 `target` 指定滚动区域，`offset` 设置标题上方的留白。
import { useRef } from 'react'
import { Anchor, ScrollArea, Stack, Text } from 'zoxui'

const quotes = [
  { id: 'haruko', label: '赤木晴子', line: '「你喜欢……打篮球吗？」' },
  { id: 'anzai', label: '安西教练', line: '「现在放弃的话，比赛就提前结束了。」' },
  { id: 'mitsui', label: '三井寿', line: '「教练，我想打篮球。」' },
]

export default function Example() {
  const area = useRef<HTMLDivElement>(null)
  return (
    <Stack width="full" direction="row" align="start" gap={4}>
      <Anchor target={area} items={quotes} orientation="vertical" offset={16} aria-label="角色" />
      <ScrollArea ref={area} height={128} variant="inset" aria-label="《灌篮高手》台词">
        <Stack gap={16}>
          {quotes.map(({ id, label, line }) => (
            <Stack key={id} id={id} gap={2}>
              <Text weight="semibold">{label}</Text>
              <Text size="sm">{line}</Text>
            </Stack>
          ))}
        </Stack>
      </ScrollArea>
    </Stack>
  )
}
