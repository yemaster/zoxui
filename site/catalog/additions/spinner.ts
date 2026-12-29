import type { ComponentInfo } from '../data.ts'

export default {
  slug: 'spinner', name: 'Spinner', title: '加载指示器', group: '反馈',
  description: '等待时间不确定时，用转动的图标表示页面还在加载。',
  props: [
    { name: 'size', type: '"sm" | "default" | "lg"', default: 'default', description: '图标直径分别为 14、20、28px。' },
    { name: 'label', type: 'string', description: '图标旁的文字。省略时只显示图标。' },
    { name: 'animate', type: 'boolean', default: 'true', description: '旋转图标。系统开启“减少动态效果”时保持静止。' },
    { name: 'aria-label', type: 'string', default: 'label 或“正在加载”', description: '屏幕阅读器读出的名称。' },
  ],
  tips: ['等待时间较长时，用 label 说明正在做什么。提交表单时可以用 Button 的 loading。知道完成了多少时，用 Progress 显示进度。'],
} satisfies ComponentInfo
