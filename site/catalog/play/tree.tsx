import { Stack, Tree } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  size: { label: '行高', initial: 'default', options: ['default', 'sm'], names: ['标准', '紧凑'] },
  showIcon: { label: '显示图标', initial: true },
  expandOnClick: { label: '点击名称展开', initial: false },
  open: { label: '初始展开', prop: 'defaultExpandedKeys', initial: true, reset: true },
  folders: { label: '允许选择目录', prop: 'TreeItem.selectable', initial: true, advanced: true },
  locked: { label: '禁用「草稿」', prop: 'TreeItem.disabled', initial: false, advanced: true },
  disabled: { label: '全部禁用', initial: false, advanced: true },
  label: { label: '目录名称', prop: 'aria-label', initial: '影片资料', required: true, advanced: true },
} as const

export const presets = [
  { label: '紧凑', values: { size: 'sm', showIcon: false } },
  { label: '只选文件', values: { folders: false, locked: true } },
  { label: '点击名称展开', values: { expandOnClick: true, open: false } },
] as const

export default function Example(p: Values<typeof controls>) {
  const selectable = p.folders
  const open = p.open
  const items = [
    { value: 'totoro', label: '龙猫', selectable, children: [
      { value: 'storyboard', label: '分镜稿' },
      { value: 'draft', label: '草稿', disabled: p.locked },
    ] },
    { value: 'kiki', label: '魔女宅急便', selectable, children: [
      { value: 'character', label: '人物设定' },
      { value: 'background', label: '场景设定' },
    ] },
    { value: 'index', label: '作品年表' },
  ]
  return (
    <Stack width="full" maxWidth="sm">
      <Tree items={items} aria-label={p.label} size={p.size} showIcon={p.showIcon} disabled={p.disabled}
        expandOnClick={p.expandOnClick} defaultExpandedKeys={open ? ['totoro'] : []}
        defaultValue={open ? 'storyboard' : undefined} />
    </Stack>
  )
}
