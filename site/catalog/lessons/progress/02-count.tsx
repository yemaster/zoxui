// 按页数显示进度
// 把总页数传给 `max`，再用 `getValueLabel` 指定读屏软件要读出的页码和总页数。
import { useState } from 'react'
import { Button, Progress, Stack } from 'zoxui'

export default function Example() {
  const [page, setPage] = useState(2)
  const total = 6

  return (
    <Stack width="full" align="start">
      <Progress value={page} max={total} aria-label="阅读进度"
        getValueLabel={(current, max) => '第 ' + current + ' 页，共 ' + max + ' 页'} />
      <Button size="sm" variant="secondary" onClick={() => setPage(page === total ? 1 : page + 1)}>
        {page === total ? '回到第一页' : '下一页'} · {page}/{total}
      </Button>
    </Stack>
  )
}
