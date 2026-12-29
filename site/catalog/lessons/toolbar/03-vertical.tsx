// 竖排工具栏
// 设置 `orientation="vertical"` 后，用上下方向键选择按钮。这里还设了 `loop={false}`，到末尾后不会跳回开头。
import { useState } from 'react'
import { ArrowDown, ArrowUp } from 'lucide-react'
import { Stack, Text, Toolbar, ToolbarButton } from 'zoxui'

const layers = ['标题', '插图', '背景']

export default function Example() {
  const [index, setIndex] = useState(1)

  return (
    <Stack direction="row" align="center">
      <Toolbar orientation="vertical" loop={false} aria-label="选择图层">
        <ToolbarButton aria-label="上一层" disabled={index === 0} onClick={() => setIndex(index - 1)}>
          <ArrowUp aria-hidden />
        </ToolbarButton>
        <ToolbarButton aria-label="下一层" disabled={index === layers.length - 1} onClick={() => setIndex(index + 1)}>
          <ArrowDown aria-hidden />
        </ToolbarButton>
      </Toolbar>
      <Text aria-live="polite">{layers[index]}</Text>
    </Stack>
  )
}
