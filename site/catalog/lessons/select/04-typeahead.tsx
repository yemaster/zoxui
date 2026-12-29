// 按机场代码查找
// 把机场代码填在 `textValue` 里。按 Tab 移到选择框，再输入 SHA，就能找到上海虹桥。
import { useId } from 'react'
import { Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Stack } from 'zoxui'

const airports = [
  { code: 'PEK', name: '北京首都' },
  { code: 'SHA', name: '上海虹桥' },
  { code: 'CAN', name: '广州白云' },
]

export default function Example() {
  const id = useId()
  return (
    <Stack width="full" gap={2}>
      <Label htmlFor={id}>出发机场</Label>
      <Select>
        <SelectTrigger id={id}>
          <SelectValue placeholder="试试输入 SHA" />
        </SelectTrigger>
        <SelectContent>
          {airports.map(({ code, name }) => (
            <SelectItem key={code} value={code} textValue={code}>
              {name} · {code}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Stack>
  )
}
