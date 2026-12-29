// 按台词或角色名搜索
// 输入「篮球」或「三井寿」都能找到同一句台词。点击一行，或用方向键选中后按回车，就能将台词填入搜索框。
import { useId } from 'react'
import { MessageCircle } from 'lucide-react'
import { Label, SearchList, Stack } from 'zoxui'

const lines = [
  { label: '真相永远只有一个！', description: '江户川柯南', icon: MessageCircle },
  { label: '教练，我想打篮球。', description: '三井寿', icon: MessageCircle },
  { label: '我很好奇！', description: '千反田爱瑠', icon: MessageCircle },
]

export default function Example() {
  const id = useId()
  return (
    <Stack width="full" maxWidth="lg" gap={2}>
      <Label htmlFor={id}>查找台词</Label>
      <SearchList id={id} items={lines} placeholder="输入台词或角色名" emptyText="没找到这句台词" />
    </Stack>
  )
}
