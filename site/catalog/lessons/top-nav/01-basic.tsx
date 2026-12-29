// 点击或拖动切换页面
// `href` 指定链接地址，`active` 标出当前页。按住「组件」拖到另一个栏目，松手后就会打开对应页面。
import { TopNav } from 'zoxui'

const items = [
  { label: '指南', href: '/docs' },
  { label: '组件', href: '/components/menu', active: true },
  { label: '布局', href: '/layouts' },
]

export default function Example() {
  return <TopNav brand="Zox UI" items={items} collapseAt="sm" navigationLabel="网站栏目" />
}
