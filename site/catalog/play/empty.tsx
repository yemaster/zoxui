import { useState } from 'react'
import { Folder, Inbox, Search } from 'lucide-react'
import { Button, Empty, Stack, Text } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  title: { label: '标题', initial: '这天没有照片', required: true },
  description: { label: '说明', initial: '清除筛选，看看其他日期的照片。' },
  icon: {
    label: '图标', initial: 'search', options: ['search', 'folder', 'inbox', 'none'],
    names: ['搜索', '文件夹', '收件箱', '无'],
  },
  action: { label: '显示操作按钮', prop: 'children', initial: true, reset: true },
} as const

export const presets = [
  { label: '空文件夹', values: { title: '文件夹里还没有文件', description: '上传后就能在这里看到文件。', icon: 'folder', action: false } },
  { label: '收件箱', values: { title: '没有新邮件', description: '', icon: 'inbox', action: false } },
  { label: '仅标题', values: { title: '还没有观看记录', description: '', icon: 'none', action: false } },
] as const

export default function Example(p: Values<typeof controls>) {
  const [filtered, setFiltered] = useState(true)
  const action = p.action

  if (action && !filtered) {
    return (
      <Stack align="center">
        <Text tone="muted" role="status">已清除筛选</Text>
        <Button size="sm" variant="secondary" onClick={() => setFiltered(true)}>恢复筛选</Button>
      </Stack>
    )
  }

  return (
    <Empty title={p.title} icon={icons[p.icon]} description={p.description}>
      {action && <Button size="sm" onClick={() => setFiltered(false)}>清除筛选</Button>}
    </Empty>
  )
}

const icons = { search: <Search />, folder: <Folder />, inbox: <Inbox />, none: null }
