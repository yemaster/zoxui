import type { ComponentInfo } from '../data.ts'

export default {
  slug: 'pagination', name: 'Pagination', title: '分页', group: '导航',
  description: '点击页码可以翻页。总页数由记录总数和每页显示的条数决定。',
  props: [
    { name: 'total', type: 'number', required: true, description: '记录总数。没有记录时隐藏分页。' },
    { name: 'pageSize', type: 'number', default: '10', description: '每页显示的记录数，取正整数。' },
    { name: 'page', type: 'number', description: '当前页码（受控），从 1 开始。超出范围时显示首页或末页。' },
    { name: 'defaultPage', type: 'number', default: '1', description: '初始页码（非受控）。' },
    { name: 'onPageChange', type: '(page: number) => void', description: '切换页码时调用，参数为目标页码。' },
    { name: 'compact', type: 'boolean', default: 'false', description: '只显示翻页按钮、当前页和总页数。容器宽度小于 20rem 时自动使用此布局。' },
    { name: 'showTotal', type: 'boolean', default: 'false', description: '在分页下方显示记录总数。' },
    { name: 'disabled', type: 'boolean', default: 'false', description: '禁用所有分页操作。' },
    { name: 'aria-label', type: 'string', default: '分页', description: '分页导航的名称。页面中有多个列表时，用不同名称区分。' },
    { name: 'onKeyDown', type: 'KeyboardEventHandler<HTMLElement>', description: '在回调中调用 preventDefault() 可取消默认的键盘导航。' },
  ],
  keyboard: [
    ['Tab / Shift + Tab', '在可用的翻页按钮间移动。'],
    ['← / →', '沿阅读方向移动焦点。'],
    ['Home / End', '聚焦第一个或最后一个可用按钮。'],
    ['Enter / Space', '跳到选中的页码，或执行上一页、下一页操作。'],
  ],
  tips: ['total 是所有记录的总数。若用数组分页，当前页的起始下标为 (page - 1) × pageSize。'],
} satisfies ComponentInfo
