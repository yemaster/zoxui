import type { ComponentInfo } from '../data.ts'

export default {
  slug: 'back-top', name: 'BackTop', title: '回到顶部', group: '导航', aliases: ['ScrollTop'],
  description: '往下滚动一段距离，按钮就会出现。点击它可以回到顶部。',
  props: [
    { name: 'target', type: '"window" | RefObject<HTMLElement | null>', default: '就近的 ScrollArea 或整页', description: '传入滚动容器的 ref。指定 window 可返回整页顶部。' },
    { name: 'threshold', type: 'number', default: '200', description: '向下滚动多少像素后显示按钮。设为 0 时始终显示。' },
    { name: 'smooth', type: 'boolean', default: 'true', description: '平滑滚动。系统开启减少动态效果时直接定位。' },
    { name: 'placement', type: '"start" | "end"', default: 'end', description: '沿底部放在行首或行尾，跟随文字方向。' },
    { name: 'inset', type: 'number', default: '16', description: '按钮与底部、侧边的距离，单位为 px。' },
    { name: 'variant', type: '"default" | "secondary" | "outline" | "ghost" | "link" | "destructive" | null', default: 'secondary', description: '沿用 Button 的外观。' },
    { name: 'size', type: '"icon" | "icon-sm" | "icon-lg" | "default" | "sm" | "lg" | null', default: 'icon', description: '纯图标用 icon 系列，文字按钮用普通尺寸。' },
    { name: 'children', type: 'ReactNode', default: '向上箭头', description: '替换按钮内容。' },
    { name: 'onClick', type: 'MouseEventHandler<HTMLButtonElement>', description: '滚动前调用。用 event.preventDefault() 取消返回。' },
    { name: 'aria-label', type: 'string', default: '回到顶部', description: '可用具体目标命名，如“回到目录开头”。' },
  ],
  keyboard: [['Enter / Space', '返回顶部。使用 ScrollArea 时，焦点回到滚动区域。']],
  tips: ['把按钮放在 ScrollArea 的 floating 里，滚动时它就会留在原处。如果单独指定 target，请在滚动区域外为按钮设置定位容器。'],
} satisfies ComponentInfo
