import { useId } from 'react'
import { Clapperboard } from 'lucide-react'
import { Label, SearchList, Stack } from 'zoxui'

const titles = [
  { label: '名侦探柯南', description: '推理', icon: Clapperboard },
  { label: '灌篮高手', description: '运动', icon: Clapperboard },
  { label: '冰菓', description: '校园', icon: Clapperboard },
]

export default function SearchInputDemo() {
  const id = useId()
  return (
    <Stack width="full" maxWidth="sm" gap={2}>
      <Label htmlFor={id}>搜索番剧</Label>
      <SearchList id={id} items={titles} placeholder="名称或类型" />
    </Stack>
  )
}
