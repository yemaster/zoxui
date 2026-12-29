// 收起中间几项
// 开启 `compact` 后，路径中间的几项会收进省略号里。点击省略号就能查看完整路径。
import { Breadcrumb } from 'zoxui'

const items = [
  { label: '首页', href: '/' },
  { label: '组件', href: '/components' },
  { label: '卡片', href: '/components/card' },
  { label: '液态玻璃' },
]

export default function Example() {
  return <Breadcrumb items={items} compact />
}
