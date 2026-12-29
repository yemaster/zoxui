import { useState } from 'react'
import { Motion, Pagination, Stack, Text } from 'zoxui'

const chapters = ['构思故事', '编写剧本', '画分镜', '设计角色', '制作动画', '录制对白']
const pageSize = 2

export default function PaginationDemo() {
  const [page, setPage] = useState(1)
  const start = (page - 1) * pageSize

  return (
    <Stack width="full" align="center">
      <Stack role="status">
        <Motion key={page} duration="fast">
          <Text>{chapters.slice(start, start + pageSize).join('、')}</Text>
        </Motion>
      </Stack>
      <Pagination total={chapters.length} pageSize={pageSize}
        page={page} onPageChange={setPage} aria-label="动画制作教程章节" />
    </Stack>
  )
}
