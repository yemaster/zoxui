import { useId, useState } from 'react'
import { ListFilter } from 'lucide-react'
import {
  Button, Label, Popover, PopoverClose, PopoverContent, PopoverTitle,
  PopoverTrigger, RadioGroup, RadioGroupItem, Stack,
} from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  side: {
    label: '弹出位置', prop: 'PopoverContent.side', initial: 'bottom',
    options: ['top', 'right', 'bottom', 'left'], names: ['上方', '右侧', '下方', '左侧'],
  },
  align: {
    label: '对齐方式', prop: 'PopoverContent.align', initial: 'center',
    options: ['start', 'center', 'end'], names: ['起始', '居中', '末尾'],
  },
  sideOffset: { label: '间距（像素）', prop: 'PopoverContent.sideOffset', initial: 6, min: 0, max: 24, step: 2 },
  modal: { label: '模态浮层', initial: false },
  alignOffset: { label: '对齐偏移', prop: 'PopoverContent.alignOffset', initial: 0, min: -24, max: 24, step: 2, advanced: true },
  avoidCollisions: { label: '避让边界', prop: 'PopoverContent.avoidCollisions', initial: true, advanced: true },
  collisionPadding: {
    label: '边界留白', prop: 'PopoverContent.collisionPadding', initial: 12, min: 0, max: 32, step: 2,
    disabledWhen: { avoidCollisions: [false] }, advanced: true,
  },
} as const

export const presets = [
  { label: '向上展开', values: { side: 'top', align: 'start', sideOffset: 10 } },
  { label: '右侧模态', values: { side: 'right', align: 'center', modal: true } },
] as const

export default function Example(p: Values<typeof controls>) {
  const id = useId()
  const [range, setRange] = useState('最近 7 天')

  return (
    <Popover modal={p.modal}>
      <PopoverTrigger asChild>
        <Button variant="secondary"><ListFilter aria-hidden />{range}</Button>
      </PopoverTrigger>
      <PopoverContent
        aria-labelledby={id}
        side={p.side}
        align={p.align}
        sideOffset={p.sideOffset}
        alignOffset={p.alignOffset}
        avoidCollisions={p.avoidCollisions}
        collisionPadding={p.collisionPadding}
      >
        <Stack gap={4}>
          <PopoverTitle id={id}>时间范围</PopoverTitle>
          <RadioGroup aria-labelledby={id} value={range} onValueChange={setRange}>
            {ranges.map(option => (
              <Label key={option}>
                <RadioGroupItem value={option} />{option}
              </Label>
            ))}
          </RadioGroup>
          <PopoverClose asChild>
            <Button size="sm">完成</Button>
          </PopoverClose>
        </Stack>
      </PopoverContent>
    </Popover>
  )
}

const ranges = ['今天', '最近 7 天', '最近 30 天']
