// 用键盘翻页
// 先用 `aria-label` 给工具栏取名。按左右方向键选择按钮，按回车翻页。方向键会跳过不可用的按钮。
import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Text, Toolbar, ToolbarButton } from 'zoxui'

export default function Example() {
  const [page, setPage] = useState(1)

  return (
    <Toolbar aria-label="翻页">
      <ToolbarButton aria-label="上一页" disabled={page === 1} onClick={() => setPage(page - 1)}>
        <ChevronLeft aria-hidden />
      </ToolbarButton>
      <Text size="sm" aria-live="polite">{page} / 5</Text>
      <ToolbarButton aria-label="下一页" disabled={page === 5} onClick={() => setPage(page + 1)}>
        <ChevronRight aria-hidden />
      </ToolbarButton>
    </Toolbar>
  )
}
