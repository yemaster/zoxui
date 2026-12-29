import type { ComponentInfo } from '../data.ts'

export default {
  slug: 'number-input', name: 'NumberInput', title: '数字输入框', group: '表单',
  description: '可以直接输入数字，也可以点加减按钮，每次增减固定的数值。',
  props: [
    { name: 'value', type: 'number | null', description: '当前数值（受控）。传 null 留空。' },
    { name: 'defaultValue', type: 'number', description: '初始数值（非受控）。' },
    { name: 'onValueChange', type: '(value: number | null) => void', description: '输入数字或点击加减按钮时调用。输入框为空或数字还没输完整时，回调收到 null。' },
    { name: 'onChange', type: 'ChangeEventHandler<HTMLInputElement>', description: '原生输入事件。用 event.currentTarget.validity 查看范围和步长是否有效。' },
    { name: 'min', type: 'number | string', description: '最小值，也是设置步长时的计算起点。' },
    { name: 'max', type: 'number | string', description: '最大值。' },
    { name: 'step', type: 'number | "any"', default: '1', description: '每次增加或减少的量，请传正数。any 允许任意小数并隐藏加减按钮。' },
    { name: 'controls', type: 'boolean', default: 'true', description: '显示输入框两侧的加减按钮。' },
    { name: 'size', type: '"sm" | "default" | "lg" | number', default: 'default', description: 'sm、default、lg 分别高 32、40、48px。数字传给原生 size 属性。' },
    { name: 'variant', type: '"filled" | "plain"', default: 'filled', description: 'filled 带底色，plain 背景透明。' },
    { name: 'placeholder', type: 'string', description: '未输入时的提示。' },
    { name: 'id', type: 'string', description: '输入框的 id，需与 Label 的 htmlFor 一致。' },
    { name: 'name', type: 'string', description: '提交表单时的字段名。' },
    { name: 'form', type: 'string', description: '关联的表单 id。' },
    { name: 'required', type: 'boolean', default: 'false', description: '提交前必须填写。' },
    { name: 'readOnly', type: 'boolean', default: 'false', description: '只读并隐藏加减按钮，仍可聚焦和提交。' },
    { name: 'disabled', type: 'boolean', default: 'false', description: '同时禁用输入框和加减按钮。' },
    { name: 'decreaseLabel', type: 'string', default: '减少', description: '减号按钮的无障碍名称。' },
    { name: 'increaseLabel', type: 'string', default: '增加', description: '加号按钮的无障碍名称。' },
    { name: 'aria-invalid', type: 'boolean | "true" | "false" | "grammar" | "spelling"', description: '设为 true 显示错误状态。' },
    { name: 'aria-describedby', type: 'string', description: '提示或错误文字的 id。' },
  ],
  keyboard: [
    ['↑ / ↓', '在数字框中按步长增加或减少数值。'],
    ['Enter / Space', '聚焦加减按钮时调整一次。'],
  ],
  tips: [
    '手动输入时可以暂时超出范围，浏览器会在提交表单时校验。',
    '手机号和编号开头的 0 也要保留。可以用 Input，并设置 inputMode="numeric"。',
  ],
} satisfies ComponentInfo
