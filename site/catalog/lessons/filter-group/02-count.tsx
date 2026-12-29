// 显示图标和数量
// 用 `icon` 和 `count` 显示图标和邮件数。按住「收件箱」向下拖，可以选中「已发送」。这里用 `disabled` 禁用了「归档」。
import { Archive, Inbox, Send } from 'lucide-react'
import { FilterGroup } from 'zoxui'

const options = [
  { value: 'inbox', label: '收件箱', icon: <Inbox aria-hidden />, count: 12 },
  { value: 'sent', label: '已发送', icon: <Send aria-hidden />, count: 4 },
  { value: 'archive', label: '归档', icon: <Archive aria-hidden />, count: 0, disabled: true },
]

export default function Example() {
  return (
    <FilterGroup aria-label="邮箱" options={options} defaultValue="inbox" orientation="vertical" />
  )
}
