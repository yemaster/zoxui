// 没有新通知
// 这里用 `icon` 显示铃铛，`description` 则告诉你什么时候会收到通知。
import { Bell } from 'lucide-react'
import { Empty } from 'zoxui'

export default function Example() {
  return (
    <Empty icon={<Bell />} title="还没有新通知" description="你收藏的番剧更新后，通知会出现在这里。" />
  )
}
