import type { ComponentInfo } from '../data.ts'

export default {
  slug: 'top-nav', name: 'TopNav', title: '站点导航栏', group: '导航', aliases: ['顶部导航', '顶部菜单', '顶栏'],
  description: '顶栏里可以放站点名称、导航链接和常用按钮。空间不够时，导航链接会移到左侧抽屉，站点名称和按钮仍然可见。',
  props: [
    { name: 'brand', type: 'ReactNode', required: true, description: '左侧的站点名称或标志，也可以放回到首页的链接。' },
    { name: 'draggable', type: 'boolean', default: 'true', description: '按住当前栏目左右拖动，松手后切换页面。抽屉内不启用。' },
    { name: 'items', type: 'readonly LayoutNavItem[]', default: '[]', description: '按显示顺序排列的菜单项。留空时不显示菜单按钮。' },
    { name: 'actions', type: 'ReactNode', description: '右侧操作，例如登录按钮或账户菜单。' },
    { name: 'sticky', type: 'boolean', default: 'true', description: '滚动时让导航停在滚动容器顶部。' },
    { name: 'collapseAt', type: '"sm" | "md" | "lg"', default: 'md', description: '容器宽度小于 32rem、48rem 或 64rem 时折叠菜单，分别对应 sm、md 和 lg。' },
    { name: 'navigationLabel', type: 'string', default: '主导航', description: '导航的无障碍名称，也用作菜单按钮的名称和抽屉标题。' },
    { name: 'LayoutNavItem.label', type: 'string', required: true, description: '菜单项名称。' },
    { name: 'LayoutNavItem.icon', type: 'ReactNode', description: '名称前的图标。' },
    { name: 'LayoutNavItem.href', type: 'string', description: '链接地址。省略时必须提供 onClick。' },
    { name: 'LayoutNavItem.onClick', type: '() => void', description: '点击时调用。只传 onClick 时渲染为按钮，同时传入 href 时仍会跳转。' },
    { name: 'LayoutNavItem.active', type: 'boolean', default: 'false', description: '标出当前页并设置 aria-current="page"。打开抽屉时优先聚焦这一项。' },
    { name: 'LayoutNavItem.group', type: 'string', description: '抽屉中的分组标题。连续同组的菜单项共用一个标题，横排时隐藏。' },
  ],
  keyboard: [
    ['Tab / Shift + Tab', '在链接和按钮之间移动焦点。'],
    ['Enter', '打开链接或按下按钮。'],
    ['Space', '按下聚焦的按钮。'],
    ['Esc', '取消拖动，保留当前页。抽屉打开时关闭抽屉，焦点回到菜单按钮。'],
  ],
  tips: [
    '按当前路由给一个栏目设置 active。默认用字色和细线标出当前页，拖动时细线随栏目宽度变化。',
    '菜单项较多或名称较长时，可将 collapseAt 设为 lg，提前折叠。',
    '引入 zoxui/liquid.css 后，在 html 上添加 data-liquid 可开启液态玻璃。当前页的细线会换成圆角底板，按住时浮起。',
  ],
} satisfies ComponentInfo
