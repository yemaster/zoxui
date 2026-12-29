import type { ComponentInfo } from '../data.ts'

export default {
  slug: 'popconfirm', name: 'Popconfirm', title: '气泡确认', group: '反馈',
  description: '在按钮旁询问用户是否继续。比如移出照片前，可以先说明原图会保留在图库里。',
  props: [
    { name: 'children', type: 'ReactElement', required: true, description: '触发按钮。自定义组件须将 ref 和事件传给可聚焦的元素。' },
    { name: 'title', type: 'ReactNode', required: true, description: '确认问题，也用作浮层的无障碍名称。' },
    { name: 'description', type: 'ReactNode', description: '补充说明操作的影响。' },
    { name: 'onConfirm', type: 'MouseEventHandler<HTMLButtonElement>', required: true, description: '点击确认时调用。用 event.preventDefault() 可保留浮层。' },
    { name: 'onCancel', type: 'MouseEventHandler<HTMLButtonElement>', description: '只在点击取消按钮时调用。' },
    { name: 'confirmText', type: 'string', default: '确认', description: '确认按钮文字，建议直接写操作名。' },
    { name: 'cancelText', type: 'string', default: '取消', description: '取消按钮文字。' },
    { name: 'variant', type: '"default" | "destructive"', default: 'default', description: '确认按钮的样式。删除操作用 destructive。' },
    { name: 'loading', type: 'boolean', default: 'false', description: '确认按钮显示加载状态并禁止重复点击。' },
    { name: 'open', type: 'boolean', description: '浮层是否打开（受控）。' },
    { name: 'defaultOpen', type: 'boolean', default: 'false', description: '初次渲染时是否打开。' },
    { name: 'onOpenChange', type: '(open: boolean) => void', description: '打开或关闭时调用，包括按 Esc 和点击外部。' },
    { name: 'side', type: '"top" | "right" | "bottom" | "left"', default: 'top', description: '优先展开的方向，空间不足时自动避让。' },
    { name: 'align', type: '"start" | "center" | "end"', default: 'center', description: '浮层与按钮的对齐方式。' },
    { name: 'sideOffset', type: 'number', default: '6', description: '浮层与按钮的间距，单位为 px。' },
    { name: 'modal', type: 'boolean', default: 'false', description: '打开后将焦点限制在浮层内。' },
    { name: 'container', type: 'Element | DocumentFragment | null', default: 'document.body', description: '浮层的挂载位置。' },
  ],
  keyboard: [
    ['Enter / Space', '打开浮层，焦点先落在取消按钮。'],
    ['Tab / Shift + Tab', '切换焦点。'],
    ['Esc', '关闭浮层并返回触发按钮。'],
  ],
  tips: ['点击按钮只打开确认框。把移除、删除等操作写在 onConfirm 里。如果还要填写内容或详细说明后果，可以用 Dialog。'],
} satisfies ComponentInfo
