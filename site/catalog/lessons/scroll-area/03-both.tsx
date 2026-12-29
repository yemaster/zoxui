// 双向滚动
// 把 `orientation` 设为 `both`，座位图过宽时可以左右滚动，过高时可以上下滚动。用 `size` 同时调整两个滑块的粗细。
import { Badge, ScrollArea, Scrollbar, Stack } from 'zoxui'

const rows = [1, 2, 3, 4, 5]
const seats = [1, 2, 3, 4, 5, 6, 7, 8]

export default function Example() {
  return (
    <Stack width="full" maxWidth="md">
      <ScrollArea orientation="both" height={124} variant="inset" aria-label="放映厅座位图"
        scrollbar={<Scrollbar visibility="always" size={8} />}>
        <Stack>
          {rows.map(row => (
            <Stack key={row} direction="row">
              {seats.map(seat => <Badge key={seat} variant="secondary">{row} 排 {seat} 座</Badge>)}
            </Stack>
          ))}
        </Stack>
      </ScrollArea>
    </Stack>
  )
}
