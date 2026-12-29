import { useId } from 'react'
import {
  Button, Distribution, Popover, PopoverContent, PopoverTitle, PopoverTrigger,
  Stack, Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from 'zoxui'

const results = [
  { label: '通过', value: 27, tone: 'success' },
  { label: '超时', value: 5, tone: 'warning' },
  { label: '未通过', value: 8, tone: 'destructive' },
] as const

export default function DistributionDemo() {
  const title = useId()

  return (
    <Table aria-label="本周排行">
      <TableHeader>
        <TableRow>
          <TableHead scope="col">选手</TableHead>
          <TableHead scope="col">评测结果</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>周宁</TableCell>
          <TableCell>
            <Popover>
              <Stack width="full">
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="sm" aria-label="查看周宁的评测结果">
                    <Distribution segments={results} showLegend={false} />
                  </Button>
                </PopoverTrigger>
              </Stack>
              <PopoverContent aria-labelledby={title}>
                <Stack>
                  <PopoverTitle id={title}>周宁的评测结果</PopoverTitle>
                  <Distribution segments={results} label="提交次数" />
                </Stack>
              </PopoverContent>
            </Popover>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  )
}
