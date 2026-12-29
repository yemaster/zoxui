// 表格标题和列名
// 用 `TableCaption` 写表格标题，再用 `TableHead` 标出「场馆」和「开放时段」两列。
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from 'zoxui'

export default function Example() {
  return (
    <Table>
      <TableCaption>今日开放时间</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead scope="col">场馆</TableHead>
          <TableHead scope="col">开放时段</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow><TableCell>主展厅</TableCell><TableCell>9:00 – 17:00</TableCell></TableRow>
        <TableRow><TableCell>图书室</TableCell><TableCell>9:30 – 20:00</TableCell></TableRow>
      </TableBody>
    </Table>
  )
}
