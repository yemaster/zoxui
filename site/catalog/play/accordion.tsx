import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, Stack } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  type: { label: '展开模式', options: ['single', 'multiple'], names: ['单项', '多项'], initial: 'single', reset: true },
  defaultValue: {
    label: '初始展开项', initial: 'delivery', reset: true,
    options: ['delivery', 'pickup', 'returns'], names: ['配送', '自提', '退换'],
  },
  collapsible: { label: '允许全部收起', initial: true, disabledWhen: { type: ['multiple'] } },
  disabled: { label: '禁用面板', initial: false },
  dir: { label: '阅读方向', initial: 'ltr', options: ['ltr', 'rtl'], names: ['从左到右', '从右到左'], advanced: true },
  disablePickup: {
    label: '禁用自提项', prop: 'AccordionItem.disabled', initial: false, advanced: true,
    disabledWhen: { disabled: [true] },
  },
  delivery: { label: '首项标题', prop: 'AccordionTrigger.children', initial: '什么时候发货？', required: true, advanced: true },
} as const

export const presets = [
  { label: '多项展开', values: { type: 'multiple', defaultValue: 'returns' } },
  { label: '始终展开一项', values: { collapsible: false, defaultValue: 'pickup' } },
] as const

export default function Example(p: Values<typeof controls>) {
  return (
    <Stack width="full" maxWidth="sm">
      <Accordion dir={p.dir} {...expansion(p.type, p.defaultValue, p.collapsible)} disabled={p.disabled}>
        <AccordionItem value="delivery">
          <AccordionTrigger>{p.delivery}</AccordionTrigger>
          <AccordionContent>工作日下午 3 点前下单，当天就能发货。</AccordionContent>
        </AccordionItem>
        <AccordionItem value="pickup" disabled={p.disablePickup}>
          <AccordionTrigger>可以到店自提吗？</AccordionTrigger>
          <AccordionContent>可以。下单时选好门店，收到取货码后就能去取。</AccordionContent>
        </AccordionItem>
        <AccordionItem value="returns">
          <AccordionTrigger>怎么退换货？</AccordionTrigger>
          <AccordionContent>打开订单详情，点击「申请售后」，再填写退换原因。</AccordionContent>
        </AccordionItem>
      </Accordion>
    </Stack>
  )
}

function expansion(type: 'single' | 'multiple', initial: string, collapsible: boolean) {
  return type === 'single'
    ? { type, defaultValue: initial, collapsible }
    : { type, defaultValue: [initial] }
}
