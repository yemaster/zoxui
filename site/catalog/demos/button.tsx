import { useState } from 'react'
import { Check, Download, Star } from 'lucide-react'
import { Button, Stack } from 'zoxui'

export default function ButtonDemo() {
  const [saved, setSaved] = useState(false)

  return (
    <Stack direction="row" align="center" wrap>
      <Button aria-pressed={saved} onClick={() => setSaved(!saved)}>
        {saved ? <Check aria-hidden /> : <Star aria-hidden />}
        {saved ? '已收藏' : '收藏'}
      </Button>
      <Button variant="secondary" asChild>
        <a href="data:text/plain;charset=utf-8,Zox%20UI" download="zoxui.txt">
          <Download aria-hidden />
          下载示例文件
        </a>
      </Button>
    </Stack>
  )
}
