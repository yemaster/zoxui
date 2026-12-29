import { Label, RadioGroup, RadioGroupItem } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  orientation: {
    label: '排列方向', options: ['vertical', 'horizontal'],
    names: ['纵向', '横向'], initial: 'vertical',
  },
  defaultValue: {
    label: '初始选项', options: ['view', 'comment', 'edit'],
    names: ['可查看', '可评论', '可编辑'], initial: 'view', reset: true,
  },
  disabled: { label: '禁用', initial: false },
  disableEdit: { label: '禁用编辑项', prop: 'RadioGroupItem.disabled', initial: false, disabledWhen: { disabled: [true] } },
  loop: { label: '方向键循环', initial: true, advanced: true },
  dir: { label: '阅读方向', initial: 'ltr', options: ['ltr', 'rtl'], names: ['从左到右', '从右到左'], advanced: true },
} as const

export const presets = [
  { label: '横排', values: { orientation: 'horizontal', defaultValue: 'comment', disableEdit: true } },
  { label: '可编辑', values: { defaultValue: 'edit' } },
  { label: '锁定权限', values: { disabled: true } },
] as const

export default function Example(p: Values<typeof controls>) {
  return (
    <RadioGroup
      aria-label="访问权限"
      name="permission"
      orientation={p.orientation}
      defaultValue={p.defaultValue}
      loop={p.loop}
      dir={p.dir}
      disabled={p.disabled}
    >
      <Label><RadioGroupItem value="view" />可查看</Label>
      <Label><RadioGroupItem value="comment" />可评论</Label>
      <Label><RadioGroupItem value="edit" disabled={p.disableEdit} />可编辑</Label>
    </RadioGroup>
  )
}
