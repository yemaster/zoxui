// 展开目录并选中影片
// 点击「找到《天空之城》」后，示例用 `expandedKeys` 展开「电影」目录，再用 `value` 选中这部电影。
import { useState } from 'react'
import { Button, Stack, Tree } from 'zoxui'

const items = [
  { value: 'films', label: '电影', children: [
    { value: 'ponyo', label: '崖上的波妞' },
    { value: 'laputa', label: '天空之城' },
  ] },
  { value: 'shorts', label: '短片', children: [
    { value: 'mei', label: '小梅与龙猫巴士' },
  ] },
]

export default function Example() {
  const [expanded, setExpanded] = useState(['shorts'])
  const [value, setValue] = useState<string | null>(null)
  return (
    <Stack width="full" gap={2}>
      <Stack direction="row" gap={2} wrap>
        <Button size="sm" variant="secondary" onClick={() => {
          setExpanded(['films'])
          setValue('laputa')
        }}>找到《天空之城》</Button>
        <Button size="sm" variant="ghost" disabled={!expanded.length} onClick={() => setExpanded([])}>全部收起</Button>
      </Stack>
      <Tree items={items} aria-label="片单" value={value} onValueChange={setValue}
        expandedKeys={expanded} onExpandedKeysChange={setExpanded} />
    </Stack>
  )
}
