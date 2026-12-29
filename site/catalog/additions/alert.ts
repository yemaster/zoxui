import type { ComponentInfo } from '../data.ts'

export default {
  slug: 'alert', name: 'Alert', title: '行内提示', group: '反馈',
  description: '提示会留在页面上。比如网络断开时，可以在文档上方提醒用户还有修改没同步。',
  props: [
    { name: 'title', type: 'ReactNode', required: true, description: '简短说明发生了什么。' },
    { name: 'description', type: 'ReactNode', description: '补充原因或处理办法。' },
    { name: 'tone', type: '"info" | "success" | "warning" | "destructive"', default: 'info', description: '依次表示信息、成功、警告和错误。' },
    { name: 'showIcon', type: 'boolean', default: 'true', description: '在标题旁显示状态图标。' },
    { name: 'children', type: 'ReactNode', description: '提示下方的操作，例如重试按钮。' },
    { name: 'onDismiss', type: '() => void', description: '传入后显示关闭按钮。点击时调用，由页面移除提示。' },
    { name: 'dismissLabel', type: 'string', default: '关闭提示', description: '关闭按钮的无障碍名称。' },
    { name: 'role', type: 'AriaRole', default: '随 tone 变化', description: 'destructive 使用 alert，其他类型使用 status。' },
  ],
  tips: ['用文字说清问题，别只靠图标或颜色区分状态。短暂的操作反馈可用 toast。'],
} satisfies ComponentInfo
