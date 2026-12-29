import type { ComponentInfo } from '../data.ts'

export default {
  slug: 'password-input', name: 'PasswordInput', title: '密码框', group: '表单',
  description: '密码默认隐藏。点击眼睛图标可以查看密码，再点一次就会隐藏。',
  props: [
    { name: 'visible', type: 'boolean', description: '是否显示明文（受控）。省略时由组件管理，初始隐藏。' },
    { name: 'onVisibleChange', type: '(visible: boolean) => void', description: '点击切换按钮时调用，参数为切换后的显示状态。' },
    { name: 'autoComplete', type: 'HTMLInputAutoCompleteAttribute', default: 'current-password', description: '登录使用默认值，创建或重设密码时改用 new-password。' },
    { name: 'size', type: '"sm" | "default" | "lg" | number', default: 'default', description: 'sm、default、lg 分别高 32、40、48px。数字会传给原生 size 属性。' },
    { name: 'variant', type: '"filled" | "plain"', default: 'filled', description: 'filled 带底色，plain 背景透明。' },
    { name: 'placeholder', type: 'string', description: '内容为空时显示的提示。' },
    { name: 'id', type: 'string', description: '输入框的 id，需与 Label 的 htmlFor 一致。' },
    { name: 'name', type: 'string', description: '提交表单时的字段名。' },
    { name: 'form', type: 'string', description: '关联的表单 id。' },
    { name: 'value', type: 'string | number | readonly string[]', description: '当前密码（受控）。在 onChange 中更新。' },
    { name: 'defaultValue', type: 'string | number | readonly string[]', description: '初始值（非受控）。' },
    { name: 'onChange', type: 'ChangeEventHandler<HTMLInputElement>', description: '内容变化时调用。用 event.currentTarget.value 读取文本。' },
    { name: 'minLength', type: 'number', description: '最小长度。是否允许留空由 required 决定。' },
    { name: 'required', type: 'boolean', default: 'false', description: '提交表单前必须填写密码。' },
    { name: 'disabled', type: 'boolean', default: 'false', description: '同时禁用输入框和切换按钮。' },
    { name: 'showLabel', type: 'string', default: '显示密码', description: '“显示密码”按钮的无障碍名称。' },
    { name: 'hideLabel', type: 'string', default: '隐藏密码', description: '“隐藏密码”按钮的无障碍名称。' },
  ],
  keyboard: [
    ['Tab', '从输入框移到切换按钮。'],
    ['Space / Enter', '聚焦按钮时切换密码显示状态。'],
  ],
  tips: [
    '用 Label 标明字段名称，再用 aria-describedby 把密码要求和输入框关联起来。',
    '要从外部控制密码是否可见，同时传入 visible 和 onVisibleChange。'
  ],
} satisfies ComponentInfo
