// 更新审核进度
// 每点一次「通过一项」，通过的数量就会加一。只更新 `value`，保留原来的 `label`，各段的宽度就会平滑变化。
import { useState } from 'react'
import { Button, Distribution, Stack } from 'zoxui'

export default function Example() {
  const [passed, setPassed] = useState(3)

  return (
    <Stack width="full" align="start" gap={4}>
      <Distribution label="审核进度" segments={[
        { label: '通过', value: passed, tone: 'success' },
        { label: '待审', value: 6 - passed, tone: 'warning' },
      ]} />
      <Button size="sm" onClick={() => setPassed(passed === 6 ? 0 : passed + 1)}>
        {passed === 6 ? '重置' : '通过一项'}
      </Button>
    </Stack>
  )
}
