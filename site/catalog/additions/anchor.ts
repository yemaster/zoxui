import type { ComponentInfo } from '../data.ts'

export default {
  slug: 'anchor', name: 'Anchor', title: '锚点导航', group: '导航',
  description: '点击目录跳到对应章节。滚动正文时，目录会标出当前章节。',
  props: [
    { name: 'items', type: 'readonly AnchorItem[]', required: true, description: '按正文顺序排列的章节。' },
    { name: 'AnchorItem.id', type: 'string', required: true, description: '目标元素的 id，省略开头的 #。' },
    { name: 'AnchorItem.label', type: 'string', required: true, description: '显示在目录中的标题。' },
    { name: 'target', type: '"window" | RefObject<HTMLElement | null>', default: '就近的 ScrollArea 或整页', description: '目录和正文分开布局时，传入滚动容器的 ref。指定 window 可滚动整页。' },
    { name: 'orientation', type: '"horizontal" | "vertical"', default: 'horizontal', description: '水平目录自动换行，侧栏目录用 vertical。' },
    { name: 'offset', type: 'number', default: '0', description: '跳转后标题距滚动区顶部的像素数。可填入吸顶栏的高度。' },
    { name: 'smooth', type: 'boolean', default: 'true', description: '平滑滚动。系统开启减少动态效果时直接定位。' },
    { name: 'onActiveChange', type: '(id: string) => void', description: '当前章节改变时，返回新章节的 id。' },
    { name: 'aria-label', type: 'string', default: '章节目录', description: '页面有多个导航时，用不同名称区分。' },
  ],
  keyboard: [['Tab / Shift + Tab', '在章节链接间移动。'], ['Enter', '前往该章节。']],
  tips: ['跳转保留当前网址。需要分享章节时，可以复制目录链接。', '同一页面中，每个章节的 id 应当唯一。'],
} satisfies ComponentInfo
