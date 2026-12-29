// 给选项分组
// 用 `SelectGroup` 把文件夹分成「本机」和「共享空间」两组。`SelectLabel` 只显示组名，不能选。
import { useId } from 'react'
import {
  Label, Select, SelectContent, SelectGroup, SelectItem,
  SelectLabel, SelectTrigger, SelectValue, Stack,
} from 'zoxui'

export default function Example() {
  const id = useId()
  return (
    <Stack width="full" gap={2}>
      <Label htmlFor={id}>保存位置</Label>
      <Select>
        <SelectTrigger id={id}><SelectValue placeholder="选择文件夹" /></SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>本机</SelectLabel>
            <SelectItem value="desktop">桌面</SelectItem>
            <SelectItem value="documents">文稿</SelectItem>
          </SelectGroup>
          <SelectGroup>
            <SelectLabel>共享空间</SelectLabel>
            <SelectItem value="design">设计组</SelectItem>
            <SelectItem value="archive" disabled>归档库（只读）</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </Stack>
  )
}
