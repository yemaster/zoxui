// 调整每页条数
// 每页 10 条时，第 4 页从第 31 条开始。把 `pageSize` 改成 20 后，页码 `page` 会变成 2，第 31 条仍在当前页。
import { useState } from 'react'
import { FilterGroup, Pagination, Stack, Text } from 'zoxui'

const sizes = [10, 20, 50].map(n => ({ value: String(n), label: n + ' 条' }))

export default function Example() {
  const [size, setSize] = useState(10)
  const [page, setPage] = useState(4)
  const start = (page - 1) * size

  return (
    <Stack width="full" align="center">
      <FilterGroup options={sizes} aria-label="每页条数" value={String(size)}
        onValueChange={value => {
          const next = Number(value)
          setSize(next)
          setPage(Math.floor(start / next) + 1)
        }} />
      <Text size="sm" aria-live="polite">第 {start + 1} 至 {start + size} 条</Text>
      <Pagination total={100} pageSize={size} page={page} onPageChange={setPage} />
    </Stack>
  )
}
