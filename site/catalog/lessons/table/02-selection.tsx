// 勾选要下载的文件
// 勾选文件后，`data-state="selected"` 会突出显示这一行。`aria-selected` 让读屏软件也能读出选中状态。
import { useState } from 'react'
import { Checkbox, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'zoxui'

const files = ['影展手册', '放映时间表']

export default function Example() {
  const [selected, setSelected] = useState(['影展手册'])

  return (
    <Table aria-label="下载文件">
      <TableHeader>
        <TableRow>
          <TableHead scope="col">下载</TableHead>
          <TableHead scope="col">文件</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {files.map(name => {
          const checked = selected.includes(name)
          return (
            <TableRow key={name} aria-selected={checked} data-state={checked ? 'selected' : undefined}>
              <TableCell>
                <Checkbox aria-label={'下载' + name} checked={checked}
                  onCheckedChange={next => setSelected(current => next
                    ? [...current, name]
                    : current.filter(file => file !== name)
                  )} />
              </TableCell>
              <TableCell>{name}</TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
