import type { ComponentInfo } from '../data.ts'

export default {
  slug: 'tree', name: 'Tree', title: '树形控件', group: '展示', aliases: ['树形目录', '文件树', '树形菜单', 'TreeView'],
  description: '像浏览文件夹一样逐层查看内容。点击箭头展开目录，点击名称选中一项。',
  props: [
    { name: 'items', type: 'readonly TreeItem[]', required: true, description: '根节点列表。子节点放在 children 中。' },
    { name: 'value', type: 'string | null', description: '当前选中项的值。受控时传 null 清空选择。' },
    { name: 'defaultValue', type: 'string', description: '初始选中的节点。选中子节点时，需同时展开它的上级目录。' },
    { name: 'onValueChange', type: '(value: string, item: TreeItem) => void', description: '选择变化时返回节点值和完整节点。' },
    { name: 'expandedKeys', type: 'readonly string[]', description: '受控的展开列表。传空数组可收起所有目录。' },
    { name: 'defaultExpandedKeys', type: 'readonly string[]', default: '[]', description: '初始展开的目录，填写对应的 value。' },
    { name: 'onExpandedKeysChange', type: '(keys: string[]) => void', description: '展开或收起目录时返回新的展开列表。' },
    { name: 'expandOnClick', type: 'boolean', default: 'false', description: '点击目录名称时同时切换展开状态。' },
    { name: 'showIcon', type: 'boolean', default: 'true', description: '显示文件夹和文件图标。关闭时仍保留展开箭头。' },
    { name: 'size', type: '"sm" | "default"', default: 'default', description: '密集目录可选用 sm。' },
    { name: 'disabled', type: 'boolean', default: 'false', description: '禁用整棵树。' },
    { name: 'aria-label', type: 'string', default: '目录', description: '为目录命名，如“项目文件”。' },
    { name: 'TreeItem.value', type: 'string', required: true, description: '整棵树中唯一的节点标识。' },
    { name: 'TreeItem.label', type: 'string', required: true, description: '节点名称。' },
    { name: 'TreeItem.children', type: 'readonly TreeItem[]', description: '下级节点。省略或传空数组时隐藏箭头。' },
    { name: 'TreeItem.icon', type: 'ReactNode', description: '替换默认图标。' },
    { name: 'TreeItem.selectable', type: 'boolean', default: 'true', description: '设为 false 可让目录只负责展开和收起。' },
    { name: 'TreeItem.disabled', type: 'boolean', default: 'false', description: '禁用这一项及其子项，方向键会跳过它们。' },
  ],
  keyboard: [
    ['↑ / ↓', '移到上一个或下一个可用节点。'],
    ['→', '展开目录。已展开时移到第一个可用子节点。'],
    ['←', '收起目录。已收起时移到上一级。'],
    ['Home / End', '移到第一项或最后一项。'],
    ['Enter / Space', '与点击名称相同。'],
  ],
  tips: ['收起文件夹后再打开，之前展开的子文件夹仍然展开。目录很大时，只展开要看的那几层就好，收起的内容不会渲染。'],
} satisfies ComponentInfo
