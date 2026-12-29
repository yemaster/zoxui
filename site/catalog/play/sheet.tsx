import { useState } from 'react'
import { Bell, BellOff } from 'lucide-react'
import {
  Button, SettingsGroup, SettingsRow, Sheet, SheetClose, SheetContent, SheetDescription,
  SheetFooter, SheetHeader, SheetTitle, SheetTrigger, Switch,
} from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  side: {
    label: '展开方向', prop: 'SheetContent.side', initial: 'right',
    options: ['top', 'right', 'bottom', 'left'], names: ['顶部', '右侧', '底部', '左侧'],
  },
  modal: { label: '模态抽屉', initial: true },
  showCloseButton: { label: '显示关闭按钮', prop: 'SheetContent.showCloseButton', initial: true },
  title: { label: '标题', prop: 'SheetTitle.children', initial: '通知设置', required: true },
  description: { label: '说明', prop: 'SheetDescription.children', initial: '打开消息通知后，就能设置提示音。', required: true, advanced: true },
  closeLabel: {
    label: '关闭按钮名称', prop: 'SheetContent.closeLabel', initial: '关闭', required: true,
    disabledWhen: { showCloseButton: [false] }, advanced: true,
  },
  preventOutside: { label: '点击外部不关闭', prop: 'SheetContent.onInteractOutside', initial: false, advanced: true },
} as const

export const presets = [
  { label: '底部面板', values: { side: 'bottom', showCloseButton: false } },
  { label: '左侧非模态', values: { side: 'left', modal: false } },
] as const

export default function Example(p: Values<typeof controls>) {
  const preventOutside = p.preventOutside
  const [enabled, setEnabled] = useState(true)
  const [sound, setSound] = useState(false)

  return (
    <Sheet modal={p.modal}>
      <SheetTrigger asChild>
        <Button variant="secondary">
          {enabled ? <Bell aria-hidden /> : <BellOff aria-hidden />}
          {p.title}
        </Button>
      </SheetTrigger>
      <SheetContent
        side={p.side}
        showCloseButton={p.showCloseButton}
        closeLabel={p.closeLabel}
        onInteractOutside={event => {
          if (preventOutside) event.preventDefault()
        }}
      >
        <SheetHeader>
          <SheetTitle>{p.title}</SheetTitle>
          <SheetDescription>{p.description}</SheetDescription>
        </SheetHeader>
        <SettingsGroup variant="inset" aria-label="消息通知">
          <SettingsRow label="接收新消息">
            <Switch checked={enabled} onCheckedChange={setEnabled} />
          </SettingsRow>
          <SettingsRow label="播放提示音">
            <Switch checked={enabled && sound} onCheckedChange={setSound} disabled={!enabled} />
          </SettingsRow>
        </SettingsGroup>
        <SheetFooter>
          <SheetClose asChild>
            <Button>完成</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
