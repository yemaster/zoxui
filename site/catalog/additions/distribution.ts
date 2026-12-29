import type { ComponentInfo } from '../data.ts'

export default {
  slug: 'distribution', name: 'Distribution', title: '占比分布', group: '展示',
  description: '每种颜色代表一类数据。色块越长，这一类所占的比例就越大。',
  props: [
    { name: 'segments', type: 'readonly DistributionSegment[]', required: true, description: '各段按数组顺序排列。传入原始数值即可，组件会自动计算占比。' },
    { name: 'label', type: 'string', default: '分布', description: '屏幕阅读器会先读出这个名称，再读出各项名称和数值。' },
    { name: 'showLegend', type: 'boolean', default: 'true', description: '显示带颜色、类别和数值的图例。隐藏图例不影响屏幕阅读器。' },
    { name: 'emptyText', type: 'string', default: '暂无数据', description: '没有有效数据或合计为零时显示的文字。' },
    { name: 'DistributionSegment.label', type: 'string', required: true, description: '类别名称，同一组内不能重复。' },
    { name: 'DistributionSegment.value', type: 'number', required: true, description: '原始数值。负数和非有限值会被忽略。值为 0 的类别不占宽度。' },
    { name: 'DistributionSegment.tone', type: '"primary" | "success" | "warning" | "destructive" | "muted"', description: '分段颜色。省略时按顺序轮换。' },
  ],
  tips: [
    '如果表格里放不下图例，可以把明细放在 Popover 里。给打开明细的按钮起个清楚的名字，比如「查看提交记录」。',
    '更新数值时传入新数组，类别名称保持不变。系统开启“减少动态效果”后，横条会直接显示更新后的比例。',
  ],
} satisfies ComponentInfo
