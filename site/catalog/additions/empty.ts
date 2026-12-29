import type { ComponentInfo } from '../data.ts'

export default {
  slug: 'empty', name: 'Empty', title: '空状态', group: '反馈',
  description: '列表里没有内容时，告诉用户原因。比如搜索不到照片时，可以提示用户清除筛选条件。',
  props: [
    { name: 'title', type: 'ReactNode', required: true, description: '空状态标题，如“暂无收藏”。' },
    { name: 'description', type: 'ReactNode', description: '说明没有内容的原因，或提示用户如何操作。' },
    { name: 'icon', type: 'ReactNode', description: '标题上方的装饰图标，屏幕阅读器会跳过它。' },
    { name: 'children', type: 'ReactNode', description: '标题和说明下方的操作区。多个按钮横排，空间不足时换行。' },
  ],
  tips: ['等待数据时用 Skeleton。加载完成后，如果列表里没有内容，再显示 Empty。请求失败时，请说明原因并提供重试按钮。'],
} satisfies ComponentInfo
