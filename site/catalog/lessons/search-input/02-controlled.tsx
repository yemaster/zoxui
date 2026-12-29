// 跳过无权访问的文件夹
// 按向下键会跳过「设计归档」。输入文字、选择文件夹或清空搜索框时，用 `onChange` 更新关键词。
import { useId, useState } from 'react'
import { Folder, FolderLock } from 'lucide-react'
import { Label, SearchList, Stack } from 'zoxui'

const folders = [
  { label: '设计稿', description: '本周', icon: Folder },
  { label: '设计归档', description: '无权访问', icon: FolderLock, disabled: true },
  { label: '设计规范', description: '上周', icon: Folder },
  { label: '会议记录', description: '上月', icon: Folder },
]

export default function Example() {
  const id = useId()
  const [value, setValue] = useState('设计')
  return (
    <Stack width="full" maxWidth="lg" gap={2}>
      <Label htmlFor={id}>选择文件夹</Label>
      <SearchList id={id} items={folders} value={value} highlightFirst
        onChange={event => setValue(event.currentTarget.value)} />
    </Stack>
  )
}
