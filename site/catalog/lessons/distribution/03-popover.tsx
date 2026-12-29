// 点击查看明细
// `showLegend={false}` 会隐藏图例。点击横条，就能在 `Popover` 里查看通过、超时和出错的次数。
import { useId } from 'react'
import {
  Button, Distribution, Popover, PopoverContent, PopoverTitle, PopoverTrigger, Stack,
} from 'zoxui'

const segments = [
  { label: '通过', value: 16, tone: 'success' },
  { label: '超时', value: 3, tone: 'warning' },
  { label: '错误', value: 1, tone: 'destructive' },
] as const

export default function Example() {
  const id = useId()

  return (
    <Stack width="full">
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="ghost" aria-label="查看评测结果">
            <Distribution segments={segments} showLegend={false} />
          </Button>
        </PopoverTrigger>
        <PopoverContent aria-labelledby={id}>
          <Stack>
            <PopoverTitle id={id}>评测结果</PopoverTitle>
            <Distribution segments={segments} label="提交次数" />
          </Stack>
        </PopoverContent>
      </Popover>
    </Stack>
  )
}
