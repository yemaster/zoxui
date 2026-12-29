// 清除筛选
// 点击「清除筛选」后，`value` 会变回 `all`，筛选栏也会重新选中「全部」。
import { useState } from 'react'
import { Button, FilterGroup, Stack } from 'zoxui'

const options = [
  { value: 'all', label: '全部' },
  { value: 'open', label: '待处理' },
  { value: 'closed', label: '已完成' },
]

export default function Example() {
  const [status, setStatus] = useState('open')

  return (
    <Stack align="center">
      <FilterGroup aria-label="任务状态" options={options} value={status} onValueChange={setStatus} />
      <Button variant="link" size="sm" disabled={status === 'all'} onClick={() => setStatus('all')}>
        清除筛选
      </Button>
    </Stack>
  )
}
