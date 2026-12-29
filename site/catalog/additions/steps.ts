import type { ComponentInfo } from '../data.ts'

export default {
  slug: 'steps', name: 'Steps', title: '步骤条', group: '导航',
  description: '步骤条会标出当前这一步，已经完成的步骤会打上勾。',
  props: [
    { name: 'items', type: 'readonly (string | StepItem)[]', required: true, description: '按流程顺序排列的步骤。只需要标题时，直接传字符串数组。' },
    { name: 'current', type: 'number', default: '0', description: '当前步骤的下标，从 0 开始。设为 items.length 表示全部完成。' },
    { name: 'status', type: '"active" | "error"', default: 'active', description: '当前步骤的状态。error 表示这一步需要处理。' },
    { name: 'orientation', type: '"horizontal" | "vertical"', default: 'horizontal', description: '横排或竖排。横排时空间不足会自动换行。' },
    { name: 'onStepChange', type: '(index: number) => void', description: '传入后可点击切换。回调收到目标下标，由调用方更新 current。' },
    { name: 'StepItem.label', type: 'string', required: true, description: '步骤名称。' },
    { name: 'StepItem.description', type: 'ReactNode', description: '名称下方的补充说明或错误提示。' },
    { name: 'StepItem.disabled', type: 'boolean', default: 'false', description: '禁止点击这一项。' },
    { name: 'aria-label', type: 'string', default: '步骤', description: '步骤列表的名称，如“导入进度”。' },
  ],
  keyboard: [
    ['Tab / Shift + Tab', '在可点击的步骤间移动。'],
    ['Enter / Space', '切换到聚焦的步骤。'],
  ],
  tips: ['如果表单每一步都需要检查，可以先只显示进度。等当前这一步填写正确后，再更新 current。'],
} satisfies ComponentInfo
