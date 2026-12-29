// 窄屏菜单
// 导航栏所在区域的宽度小于 48rem 时，链接默认会收进菜单。打开左侧菜单，就能看到按 `group` 分好的两组链接。
import { BookOpen, Download, PanelsTopLeft, PanelTop } from 'lucide-react'
import { Stack, TopNav } from 'zoxui'

const items = [
  { group: '入门', label: '介绍', href: '/docs', icon: <BookOpen aria-hidden /> },
  { group: '入门', label: '安装', href: '/docs/installation', icon: <Download aria-hidden /> },
  { group: '导航', label: '导航菜单', href: '/components/menu', icon: <PanelTop aria-hidden />, active: true },
  { group: '导航', label: '完整布局', href: '/layouts/top-nav', icon: <PanelsTopLeft aria-hidden /> },
]

export default function Example() {
  return (
    <Stack width="full" maxWidth="sm">
      <TopNav brand="Zox UI" items={items} navigationLabel="文档目录" />
    </Stack>
  )
}
