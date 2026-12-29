import { useState } from 'react'
import { Search } from 'lucide-react'
import { Button, Empty, Stack, Text } from 'zoxui'

export default function EmptyDemo() {
  const [filtered, setFiltered] = useState(true)

  return filtered ? (
    <Empty title="今天还没添加文件" icon={<Search />} description="清除日期筛选，就能看到之前的文件。">
      <Button size="sm" onClick={() => setFiltered(false)}>清除筛选</Button>
    </Empty>
  ) : (
    <Stack align="center">
      <Text>放映时间表.pdf</Text>
      <Button variant="secondary" size="sm" onClick={() => setFiltered(true)}>只看今天</Button>
    </Stack>
  )
}
