import { layouts } from '../site/app/links.ts'

// The smaller package indexes every property by name. The CLI retains the complete API.
export function agentGuide(entries, compact = false) {
  const templates = new Set(layouts.map(item => item.slug))
  const componentData = entries.filter(item => item.lessons)
  const agentIndex = [
    '# Zox UI',
    'React 19 + TypeScript · ES modules · shadcn/ui + Radix',
    '按需模式适用于浏览器打包。自动引入组件样式，不再加载 zoxui/styles.css 或 zoxui/blocks.css。',
    "import { Button } from 'zoxui/ui/button'",
    "import { Menu } from 'zoxui/ui/menu'",
    '用 Menu 的 logo、brand、actions 组合标志、名称和操作。splitAt 设置左右分栏。整页导航栏用 TopNav。横排 Menu 和 TopNav 默认用字色和细线标出当前项，拖动时细线随栏目宽度变化。',
    '横排 Menu、TopNav、BottomNav、TabsList 和 FilterGroup 都支持按住当前项拖动，松手后切换，顺序不变。用 draggable={false} 关闭。',
    "import { BottomNav } from 'zoxui/ui/bottom-nav'",
    '独立底栏用 <BottomNav items={items} />。每项传 label、可选的 icon 和 href 或 onClick。用 active 标出当前项。默认悬浮在视口底部，定位容器内用 position="absolute"，原位排列用 position="inline"。底栏默认强调当前项的图标和文字。横排 Menu、TopNav 和 BottomNav 只在启用液态玻璃时显示圆角选中底板。',
    '同排的 Button、Input、SearchInput 和 SelectTrigger 用同一档 size。sm 为 32px，default 为 40px，lg 为 48px。输入框聚焦时保持底色。菜单和列表用字色、字重或图标表示选中，避免整行填色。用 Menu、Tabs 和 FilterGroup 管理选中状态。',
    "import { SearchInput, SearchList } from 'zoxui/ui/search-input'",
    '输入框下方直接选择结果用 <SearchList items={items} onSelectItem={choose} />。列表项提供 label，按需传 description、icon、disabled 和 value。只提交表单或筛选已有表格用 SearchInput。',
    "import { ScrollArea, Scrollbar } from 'zoxui/ui/scroll-area'",
    '整页自绘滚动条在应用根部放一个 <Scrollbar />。局部用 <ScrollArea height={240} scrollbar={<Scrollbar />}>，原有滚动区域省略 scrollbar 保留系统细滚动条。',
    "import { AdminLayout } from 'zoxui/ui/admin'",
    "import { SalesDashboard } from 'zoxui/blocks/admin'",
    'npx --no-install zoxui add pagination List.tsx --example=composition --on-demand',
    '原有统一入口可继续从 zoxui 具名导入并加载一次 zoxui/styles.css。',
    'html 的 data-motion 可设 off、subtle、standard（默认）、expressive。用 <Motion open={open}> 折叠内容，列表进详情用 usePageTransition。DrawerLayout 在手机上复用 BottomNav。',
    '全局阴影可选引入 zoxui/shadows.css，html 设置 data-shadow="soft"，可选 none、soft、standard、strong。单处用 Card 或 Toolbar 的 shadow。',
    '全局玻璃可选引入 zoxui/liquid.css，在 html 添加 data-liquid，关闭时移除该属性。横排 Menu 或 TabsList 加 floating 共用一层悬浮底板。只在局部启用时，给 Menu 或 Tabs 设置 data-liquid=""。卡片与工具栏用 variant="liquid"，shine={0} 关闭边缘高光。文字颜色自动适应背景。视频和跨域底图指定 foreground。',
    '使用前阅读同目录 AGENTS.md。示例均为可复制的 TSX 源码，API 详见 dist/index.d.ts。',
    '',
    '## 布局',
    '下列模板使用页面组件。选择统一入口时，请在入口的 zoxui/styles.css 之后再引入页面样式。',
    "import 'zoxui/blocks.css'",
    "只使用一套页面时，以上一行可换成 import 'zoxui/blocks/<模板名>.css'。",
    '在项目根目录执行 `npx --no-install zoxui add <模板名> [文件.tsx]`，所需图片会复制到 public/。',
    '',
  ]
  for (const item of layouts) {
    agentIndex.push(
      '- ' + item.name + ' ' + item.title + ' (' + item.slots + ') → examples/' + item.slug + '.tsx',
      '  - 按需模式 zoxui/ui/' + item.slug + '（骨架） 或 zoxui/blocks/' + item.slug + '（整页）',
      '  - ' + item.block + ' (' + item.propsList + ')',
    )
    if (item.assets.length) agentIndex.push('  - 图片 ' + item.assets.map(file => 'public/' + file).join('、'))
  }
  agentIndex.push('', '## 组件')
  if (compact) agentIndex.push('星号表示必填。用 `npx --no-install zoxui show <组件名> --json` 按需读取类型、默认值、说明和键盘操作。')
  for (const item of componentData) {
    const file = templates.has(item.slug)
      ? 'dist/lessons/' + item.slug + '/' + item.lessons[0].id + '.tsx'
      : 'examples/' + item.slug + '.tsx'
    if (compact) {
      agentIndex.push('', '### ' + item.name + ' · ' + (item.component?.title ?? item.title) + ' · ' + file,
        '按需 zoxui/ui/' + item.slug + ' · 示例 ' + item.lessons.map(lesson => lesson.id).join('、'),
        '属性 ' + item.props.map(prop => prop.name + (prop.required ? '*' : '')).join('、'))
      continue
    }
    agentIndex.push('', '### ' + item.name + ' · ' + (item.component?.title ?? item.title), item.description + ' 见 ' + file)
    agentIndex.push("按需导入 " + "import { " + item.name + " } from 'zoxui/ui/" + item.slug + "'")
    agentIndex.push('示例 ' + item.lessons.map(({ id, title }) => id + '（' + title + '）').join('、'))
    for (const prop of item.props) {
      agentIndex.push('- ' + prop.name + (prop.required ? ' (必填)' : '') + ' ' + prop.type + (prop.default ? ' (默认 ' + prop.default + ')' : '') + ' ' + prop.description)
    }
    for (const [keys, action] of item.keyboard ?? []) agentIndex.push('- ' + keys + '  ' + action)
    agentIndex.push(...(item.tips ?? []))
  }
  return agentIndex.join('\n') + '\n'
}
