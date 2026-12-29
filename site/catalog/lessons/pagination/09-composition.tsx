// 筛选课程后翻页
// 搜索课程或切换难度时，列表会回到第 1 页。翻页时会沿用 `useMemo` 保存的结果，无需重新筛选。
import { useId, useMemo, useRef, useState } from 'react'
import {
  Badge, Button, Empty, FilterGroup, Label, Motion, Pagination, SearchInput, Stack, Text,
} from 'zoxui'

const pageSize = 3
const levels = ['全部', '入门', '进阶'].map(label => ({ label, value: label }))
const courses = [
  { title: '色彩基础', level: '入门' },
  { title: '人像摄影', level: '进阶' },
  { title: '摄影构图', level: '入门' },
  { title: '色彩校正', level: '进阶' },
  { title: '自然光摄影', level: '入门' },
  { title: '夜景摄影', level: '进阶' },
]

export default function Example() {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [level, setLevel] = useState('全部')
  const [page, setPage] = useState(1)
  const term = query.trim()
  const matches = useMemo(() => courses.filter(course =>
    (level === '全部' || course.level === level) && course.title.includes(term)
  ), [level, term])
  const start = (page - 1) * pageSize

  function clear() {
    setQuery('')
    setLevel('全部')
    setPage(1)
    input.current?.focus()
  }

  return (
    <Stack width="full" gap={4}>
      <Stack gap={2}>
        <Label htmlFor={id}>课程名称</Label>
        <SearchInput id={id} ref={input} value={query} placeholder="例如，摄影"
          onChange={event => { setQuery(event.target.value); setPage(1) }} />
      </Stack>
      <FilterGroup aria-label="课程难度" options={levels} value={level}
        onValueChange={next => { setLevel(next); setPage(1) }} />
      {matches.length ? (
        <>
          <Motion key={page} duration="fast">
            <Stack role="list" aria-label="课程列表">
              {matches.slice(start, start + pageSize).map(course => (
                <Stack key={course.title} role="listitem" direction="row" justify="between" align="center">
                  <Text>{course.title}</Text>
                  <Badge variant="secondary">{course.level}</Badge>
                </Stack>
              ))}
            </Stack>
          </Motion>
          <Pagination aria-label="课程分页" total={matches.length} pageSize={pageSize}
            page={page} onPageChange={setPage} showTotal />
        </>
      ) : (
        <Empty title="没有匹配的课程">
          <Button size="sm" onClick={clear}>清除筛选</Button>
        </Empty>
      )}
    </Stack>
  )
}
