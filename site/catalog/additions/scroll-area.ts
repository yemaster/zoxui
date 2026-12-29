import type { ComponentInfo } from '../data.ts'

export default {
  slug: 'scroll-area', name: 'ScrollArea', title: '滚动区域', group: '基础', aliases: ['Scrollbar', '虚拟滚动条', '自绘滚动条'],
  description: '用 ScrollArea 让列表单独滚动。要换掉系统滚动条，整页和局部区域都能用 Scrollbar。',
  props: [
    { name: 'height', type: 'number | string', default: 'auto', description: '可视区域的高度，数字按像素计算。竖向滚动时可传 240 或 50vh。' },
    { name: 'orientation', type: '"vertical" | "horizontal" | "both"', default: 'vertical', description: '允许竖向、横向或双向滚动。' },
    { name: 'scrollbar', type: '"auto" | "thin" | "none" | ReactElement<ScrollbarProps>', default: 'thin', description: '传入 <Scrollbar /> 使用自绘滚动条。auto 和 thin 分别使用系统默认宽度和细滚动条，none 隐藏滚动条。' },
    { name: 'variant', type: '"plain" | "inset"', default: 'plain', description: 'plain 保留原背景，inset 增加浅底色、圆角与内边距。' },
    { name: 'contain', type: 'boolean', default: 'true', description: '滚到边缘时阻止外层页面接着滚动。' },
    { name: 'header', type: 'ReactNode', description: '固定在内容上方的标题或章节导航。' },
    { name: 'floating', type: 'ReactNode', description: '放置 BackTop 等悬浮操作。' },
    { name: 'children', type: 'ReactNode', description: '随滚动移动的正文。' },
    { name: 'ref', type: 'Ref<HTMLDivElement>', description: '指向实际滚动的元素，可调用 scrollTo。' },
    { name: 'onScroll', type: 'UIEventHandler<HTMLDivElement>', description: '滚动时调用，可读取 event.currentTarget.scrollTop。' },
    { name: 'aria-label', type: 'string', default: '滚动区域', description: '用内容命名区域，如“阅读记录”。' },
    { name: 'Scrollbar.visibility', type: '"auto" | "always"', default: 'auto', description: 'auto 在滚动或指针移到滚动条上时显示。always 在内容溢出时保持可见。' },
    { name: 'Scrollbar.size', type: 'number', default: '6', description: '竖向滑块的宽度或横向滑块的高度，范围为 4–12 px。' },
    { name: 'Scrollbar.minThumbSize', type: 'number', default: '28', description: '滑块的最小长度，范围为 16–80 px。长列表可以适当调大，方便拖动。' },
  ],
  keyboard: [['Tab', '聚焦滚动区域。'], ['方向键', '沿对应方向滚动。'], ['Home / End', '滚动到开头或末尾。']],
  tips: [
    '在应用根组件中放一个 <Scrollbar /> 就能换掉整页的滚动条。本页右侧的滚动条就是这样做的。',
    '只想换掉列表的滚动条，可以给 ScrollArea 传入 scrollbar={<Scrollbar />}。浏览器仍会处理滚轮、触摸和键盘操作。',
    '把 Anchor 放在 header 里，或把 BackTop 放在 floating 里，它们就会滚动当前区域。你不用另行指定 target。',
  ],
} satisfies ComponentInfo
