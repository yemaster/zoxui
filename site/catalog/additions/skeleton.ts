import type { ComponentInfo } from '../data.ts'

export default {
  slug: 'skeleton', name: 'Skeleton', title: '加载骨架', group: '反馈',
  description: '加载时为文字、头像或图片预留位置。',
  props: [
    { name: 'variant', type: '"text" | "avatar" | "image"', default: 'text', description: 'text 只显示文字占位。avatar 和 image 分别在左侧加上头像和缩略图占位。' },
    { name: 'lines', type: 'number', default: '3', description: '文字行数，向下取整后限制在 1 至 10 行。' },
    { name: 'animate', type: 'boolean', default: 'true', description: '播放明暗渐变动画。系统开启“减少动态效果”后保持静止。' },
  ],
  tips: ['屏幕阅读器会跳过 Skeleton。加载时给内容区加上 aria-busy，加载结束后移除。'],
} satisfies ComponentInfo
