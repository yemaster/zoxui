// 显示当前页的位置
// 给「首页」和「文档」加上 `href`，方便读者返回上级页面。最后一项是当前页，只写名称就行。
import { Breadcrumb } from 'zoxui'

const items = [
  { label: '首页', href: '/' },
  { label: '文档', href: '/docs' },
  { label: '安装' },
]

export default function Example() {
  return <Breadcrumb items={items} separator="/" />
}
