// 按页数排序
// 点击「页数」可以切换升序和降序。表头的 `aria-sort` 会跟着更新。
import { useState } from 'react'
import { Button, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'zoxui'

const books = [
  { title: '风景摄影', pages: 96 },
  { title: '胶片入门', pages: 128 },
  { title: '构图练习', pages: 64 },
]

export default function Example() {
  const [ascending, setAscending] = useState(true)
  const rows = [...books].sort((a, b) => ascending ? a.pages - b.pages : b.pages - a.pages)

  return (
    <Table aria-label="摄影书目">
      <TableHeader>
        <TableRow>
          <TableHead scope="col">书名</TableHead>
          <TableHead scope="col" aria-sort={ascending ? 'ascending' : 'descending'}>
            <Button size="sm" variant="ghost" onClick={() => setAscending(!ascending)}>
              页数 · {ascending ? '升序' : '降序'}
            </Button>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map(book => (
          <TableRow key={book.title}>
            <TableCell>{book.title}</TableCell>
            <TableCell>{book.pages}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
