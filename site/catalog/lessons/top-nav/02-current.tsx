// 按导演选片
// 点击导演名字时，`onClick` 会更新下方的片名。这里设了 `sticky={false}`，导航栏会跟着页面滚动。
import { useState } from 'react'
import { Stack, Text, TopNav } from 'zoxui'

const films = [
  { director: '宫崎骏', title: '千与千寻' },
  { director: '今敏', title: '红辣椒' },
  { director: '新海诚', title: '你的名字。' },
]

export default function Example() {
  const [current, setCurrent] = useState(0)
  return (
    <Stack width="full" align="center" gap={3}>
      <TopNav
        brand="片单"
        navigationLabel="按导演选片"
        sticky={false}
        collapseAt="sm"
        items={films.map(({ director }, index) => ({
          label: director,
          active: current === index,
          onClick: () => setCurrent(index),
        }))}
      />
      <Text role="status">《{films[current].title}》</Text>
    </Stack>
  )
}
