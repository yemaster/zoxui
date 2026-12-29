import {
  Badge, Stack, Table, TableBody, TableCell,
  TableHead, TableHeader, TableRow,
} from 'zoxui'

const files = [
  { name: '分镜稿', type: 'PDF', published: true },
  { name: '片名设计', type: 'SVG', published: true },
  { name: '宣传海报', type: 'PNG', published: false },
]

export default function TableDemo() {
  return (
    <Stack width="full" maxWidth="md">
      <Table aria-label="动画制作资料">
        <TableHeader>
          <TableRow>
            <TableHead scope="col">文件名</TableHead>
            <TableHead scope="col">格式</TableHead>
            <TableHead scope="col">状态</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {files.map(file => (
            <TableRow key={file.name}>
              <TableCell>{file.name}</TableCell>
              <TableCell>{file.type}</TableCell>
              <TableCell>
                <Badge variant={file.published ? 'success' : 'secondary'}>
                  {file.published ? '已发布' : '草稿'}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Stack>
  )
}
