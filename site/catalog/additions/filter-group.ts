import type { ComponentInfo } from '../data.ts'

export default {
  slug: 'filter-group', name: 'FilterGroup', title: '筛选组', group: '表单',
  description: '选择一个分类或状态，列表里就只显示符合条件的内容。',
  props: [
    { name: 'options', type: 'readonly FilterOption[]', required: true, description: '按显示顺序排列的选项，每项的 value 必须唯一。' },
    { name: 'value', type: 'string | null', description: '当前选项的值（受控）。传 null 清空选择。' },
    { name: 'defaultValue', type: 'string', description: '初始选项的值（非受控）。省略时不选中任何项。' },
    { name: 'onValueChange', type: '(value: string) => void', description: '选择其他项时调用，参数为新选项的 value。' },
    { name: 'size', type: '"sm" | "default"', default: 'sm', description: 'sm 和 default 分别高 32 和 40px。' },
    { name: 'orientation', type: '"horizontal" | "vertical"', default: 'horizontal', description: '选项排列和方向键导航的方向。横排时空间不足会自动换行。' },
    { name: 'draggable', type: 'boolean', default: 'true', description: '按住已选项时浮起底板，拖动后松手切换。横排换行后只能在同一行内拖动。设为 false 可关闭放大和拖动。' },
    { name: 'disabled', type: 'boolean', default: 'false', description: '禁用整组筛选项。' },
    { name: 'loop', type: 'boolean', default: 'true', description: '在首尾选项之间循环移动焦点。' },
    { name: 'dir', type: '"ltr" | "rtl"', description: '阅读方向，决定左右方向键的顺序。' },
    { name: 'aria-label', type: 'string', default: '筛选条件', description: '筛选组的名称。同一页有多组筛选条件时，用不同名称区分。' },
    { name: 'name', type: 'string', description: '提交表单时的字段名。' },
    { name: 'required', type: 'boolean', default: 'false', description: '表单提交前必须选择一项。' },
    { name: 'FilterOption.value', type: 'string', required: true, description: '组内唯一的选项值。' },
    { name: 'FilterOption.label', type: 'string', required: true, description: '选项名称。' },
    { name: 'FilterOption.icon', type: 'ReactNode', description: '选项名称前的图标。装饰图标可加 aria-hidden。' },
    { name: 'FilterOption.count', type: 'number', description: '选项名称后的数量，值为 0 时也会显示。' },
    { name: 'FilterOption.disabled', type: 'boolean', default: 'false', description: '禁用该项。拖动或按方向键时会跳过它。' },
  ],
  keyboard: [
    ['Tab', '进入或离开筛选组。'],
    ['方向键', '沿排列方向切换选项，跳过禁用项。'],
    ['Home / End', '聚焦第一个或最后一个可用项。'],
    ['Space', '选中焦点所在的选项。'],
    ['Esc', '拖动时取消切换。'],
  ],
  tips: ['要清除筛选，可提供“全部”选项。配合 Pagination 使用时，切换条件后将 page 重置为 1。'],
} satisfies ComponentInfo
