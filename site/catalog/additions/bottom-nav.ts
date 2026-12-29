import type { ComponentInfo } from '../data.ts'

export default {
  slug: 'bottom-nav', name: 'BottomNav', title: '底部导航', group: '导航', aliases: ['底栏', '底部标签栏', 'TabBar'],
  description: '在屏幕底部切换常用栏目。按住当前项，拖到另一个栏目再松手。',
  props: [
    { name: 'items', type: 'readonly LayoutNavItem[]', required: true, description: '按显示顺序传入栏目。名称较长时，可以横向滚动。' },
    { name: 'position', type: '"fixed" | "absolute" | "inline"', default: 'fixed', description: 'fixed 悬浮在屏幕底部，absolute 悬浮在最近的定位容器底部，inline 在当前位置占一行。' },
    { name: 'variant', type: '"auto" | "solid" | "glass" | "liquid"', default: 'auto', description: 'auto 跟随全局液态玻璃开关，关闭时用实色。实色和毛玻璃底栏用图标和文字标出当前项，液态玻璃底栏还会显示圆角底板。' },
    { name: 'draggable', type: 'boolean', default: 'true', description: '按住当前项可左右拖动，松手后选中最近的一项。关闭后仍可点击或用键盘切换。' },
    { name: 'refraction', type: 'number', default: '10', description: '液态玻璃边缘的折射距离，范围 0–24px。设为 0 可关闭折射。' },
    { name: 'blur', type: 'number', default: '液态玻璃 0，毛玻璃 22', description: '背景模糊半径，范围 0–40px。' },
    { name: 'tint', type: 'number', default: '液态玻璃 40，毛玻璃 73/77（浅色/深色）', description: '玻璃底色的不透明度，范围 0–100%。背景文字较多时，可以调高一些。' },
    { name: 'aria-label', type: 'string', default: '底部导航', description: '导航的无障碍名称。同一页有多组导航时，分别命名。' },
    { name: 'LayoutNavItem.label', type: 'string', required: true, description: '栏目名称。' },
    { name: 'LayoutNavItem.icon', type: 'ReactNode', description: '显示在名称上方的图标。' },
    { name: 'LayoutNavItem.active', type: 'boolean', default: 'false', description: '标出当前页并设置 aria-current="page"。同一组只选中一项。' },
    { name: 'LayoutNavItem.href', type: 'string', description: '链接地址。省略时需提供 onClick。' },
    { name: 'LayoutNavItem.onClick', type: '() => void', description: '选中栏目时调用。只传 onClick 时显示按钮，同时提供 href 时保留链接跳转。' },
    { name: 'LayoutNavItem.group', type: 'string', description: '和侧栏共用数据时可以保留分组名，底栏中不显示。' },
  ],
  keyboard: [
    ['← / →', '移动焦点，到末项后可回到首项。'],
    ['Home / End', '聚焦首项或末项。'],
    ['Enter', '打开链接或按下按钮。'],
    ['Space', '按下聚焦的按钮。'],
    ['Esc', '取消拖动，保留原来的选择。'],
  ],
  tips: [
    '使用链接时，按当前路由设置 active。只切换本页内容时，在 onClick 里更新选中项。',
    '悬浮底栏不占正文高度。给滚动区域的末尾留出空间，让最后一项能滚到底栏上方。',
    '使用液态玻璃时，在应用入口引入 zoxui/liquid.css。浏览器需要支持 SVG 背景滤镜才能显示折射。系统开启降低透明度后，底栏使用实色。',
  ],
} satisfies ComponentInfo
