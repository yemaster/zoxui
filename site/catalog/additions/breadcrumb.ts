import type { ComponentInfo } from '../data.ts'

export default {
  slug: 'breadcrumb', name: 'Breadcrumb', title: '面包屑', group: '导航',
  description: '从路径上可以看出当前页面在哪一层。点击上级页面的名称就能返回。',
  props: [
    { name: 'items', type: 'readonly BreadcrumbItem[]', required: true, description: '从最外层排到当前页。最后一项自动标记为当前页。' },
    { name: 'BreadcrumbItem.label', type: 'ReactNode', required: true, description: '页面名称。' },
    { name: 'BreadcrumbItem.href', type: 'string', description: '上级页面的链接。省略时只显示名称，当前页始终显示为文字。' },
    { name: 'compact', type: 'boolean', default: 'false', description: '只显示首尾两项，点击省略号可展开或收起中间的路径。' },
    { name: 'separator', type: 'ReactNode', default: '箭头', description: '层级间的分隔符，屏幕阅读器会跳过它。' },
    { name: 'dir', type: '"ltr" | "rtl"', description: '传入 rtl 时，默认箭头指向左侧。' },
    { name: 'aria-label', type: 'string', default: '面包屑', description: '导航名称。同页有多条路径时分别命名。' },
  ],
  keyboard: [
    ['Tab / Shift + Tab', '在上级链接和展开按钮间移动。'],
    ['Enter', '打开链接或切换路径的展开状态。'],
  ],
  tips: ['面包屑显示的是页面之间的层级。如果要回到刚才浏览的页面，请用返回按钮。'],
} satisfies ComponentInfo
