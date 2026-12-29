import { Breadcrumb } from 'zoxui'

const path = [
  { label: '首页', href: '/' },
  { label: '组件', href: '/components' },
  { label: '面包屑' },
]

export default function BreadcrumbDemo() {
  return <Breadcrumb items={path} />
}
