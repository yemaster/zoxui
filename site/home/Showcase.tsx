import { useState } from 'react'
import { Bell, Mail, Plus, Settings2, Smartphone, Volume2, X } from 'lucide-react'
import {
  Button, Calendar, Card, CardAction, CardContent, CardHeader, CardTitle, Checkbox, Input,
  Label, Motion, Popover, PopoverContent, PopoverTrigger, Progress, Slider, Stack, Switch, Text,
} from 'zoxui'
import { Trend } from './Trend'

function Notifications() {
  const [volume, setVolume] = useState(64)
  const [channels, setChannels] = useState([true, false, true])
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button size="icon-sm" variant="ghost" aria-label="通知设置"><Settings2 /></Button>
      </PopoverTrigger>
      <PopoverContent align="end" aria-label="通知设置">
        <Stack gap={4}>
          {[
            { Icon: Bell, title: '推送通知' },
            { Icon: Mail, title: '邮件提醒' },
            { Icon: Smartphone, title: '同步到手机' },
          ].map(({ Icon, title }, index) => (
            <Stack key={title} direction="row" align="center" justify="between">
              <Label htmlFor={title}><Icon size={16} />{title}</Label>
              <Switch id={title} checked={channels[index]}
                onCheckedChange={value => setChannels(channels.map((item, i) => index === i ? value : item))} />
            </Stack>
          ))}
          <Stack direction="row" align="center">
            <Volume2 size={18} />
            <Slider aria-label="提示音量" value={[volume]} onValueChange={([next]) => setVolume(next)} />
            <Text size="sm" tone="muted">{volume}%</Text>
          </Stack>
        </Stack>
      </PopoverContent>
    </Popover>
  )
}

const initialTasks = ['确认放映时间', '借一台投影仪', '核对《龙猫》的字幕', '打印座位图', '把片单发给大家'].map((label, id) => ({ id, label, done: id === 0 }))

function Tasks() {
  const [tasks, setTasks] = useState(initialTasks)
  const [adding, setAdding] = useState(false)
  const [value, setValue] = useState('')
  const count = tasks.filter(task => task.done).length
  return (
    <Card className="tasks">
      <CardHeader>
        <CardTitle>今日待办 <Text tone="muted" size="sm">{count} / {tasks.length}</Text></CardTitle>
        <CardAction>
          <Button size="icon-sm" variant="ghost" aria-label={adding ? '取消添加' : '添加待办'}
            aria-expanded={adding} onClick={() => setAdding(!adding)}>
            <Plus size={16} />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <Stack gap={3}>
          <Progress aria-label="完成进度" value={count} max={tasks.length || 1} />
          {tasks.map(({ id, label, done }) => (
            <Stack direction="row" align="center" key={id} gap={2} className="task">
              <Checkbox id={'task-' + id} checked={done} onCheckedChange={state => setTasks(tasks.map(
                item => item.id === id ? { ...item, done: state === true } : item))} />
              <Label htmlFor={'task-' + id}>{label}</Label>
              <Button aria-label={'移除' + label} size="icon-sm" variant="ghost"
                onClick={() => setTasks(tasks.filter(item => item.id !== id))}><X size={14} /></Button>
            </Stack>
          ))}
          <Motion open={adding}><form onSubmit={event => {
            event.preventDefault()
            if (!value.trim()) return
            setTasks([...tasks, { id: Date.now(), label: value.trim(), done: false }])
            setAdding(false)
            setValue('')
          }}>
            <Stack direction="row" gap={2}>
              <Input value={value} autoFocus onChange={e => setValue(e.target.value)}
                aria-label="新待办" placeholder="输入待办事项" maxLength={60} />
              <Button type="submit" disabled={!value.trim()}>添加</Button>
            </Stack>
          </form></Motion>
          {!tasks.length && !adding && <Button variant="secondary" onClick={() => setAdding(true)}>添加第一条待办</Button>}
        </Stack>
      </CardContent>
    </Card>
  )
}

function DatePicker() {
  const [selected, setSelected] = useState(new Date())
  const [reminder, setReminder] = useState<Date>()
  const enabled = selected.toDateString() === reminder?.toDateString()
  return (
    <Card className="date-picker">
      <Calendar mode="single" required selected={selected} onSelect={setSelected} />
      <Stack direction="row" align="center" justify="between" className="reminder">
        <Stack direction="row" align="center" gap={2}>
          <Bell size={16} aria-hidden />
          <Motion key={selected.toDateString()} effect="fade">
            <Label htmlFor="remind">{selected.toLocaleDateString('zh-CN', { month: 'long', day: 'numeric' })}提醒</Label>
          </Motion>
        </Stack>
        <Stack direction="row" align="center" gap={2}>
          <Notifications />
          <Switch size="sm" id="remind" checked={enabled} onCheckedChange={checked => setReminder(checked ? selected : undefined)} />
        </Stack>
      </Stack>
      {reminder && <Text size="xs" tone="muted" aria-live="polite">
        提醒日期为 {reminder.toLocaleDateString('zh-CN')}，刷新后需要重新设置。
      </Text>}
    </Card>
  )
}

export default function Showcase() {
  return (
    <div className="showcase">
      <Trend />
      <Tasks />
      <DatePicker />
    </div>
  )
}
