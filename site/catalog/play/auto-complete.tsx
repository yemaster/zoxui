import { useId } from 'react'
import { AutoComplete, Label, Stack } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  placeholder: { label: '提示文字', initial: '输入片名' },
  showOnFocus: { label: '聚焦时展开', initial: true },
  highlightFirst: { label: '高亮首项', initial: false },
  limit: { label: '最多建议数', initial: 6, min: 1, max: 10 },
  minLengthToShow: { label: '最少输入字数', initial: 0, min: 0, max: 3 },
  size: { label: '尺寸', initial: 'default', options: ['sm', 'default', 'lg'], names: ['小', '中', '大'] },
  variant: { label: '外观', initial: 'filled', options: ['filled', 'plain'], names: ['带底色', '透明'], advanced: true },
  side: { label: '展开方向', initial: 'bottom', options: ['bottom', 'top'], names: ['向下', '向上'], advanced: true },
  filter: { label: '本地筛选', initial: true, advanced: true },
  emptyText: { label: '无结果提示', initial: '没找到这部电影', advanced: true },
  loading: { label: '加载中', initial: false, advanced: true },
  disabled: { label: '禁用', initial: false, advanced: true },
} as const

export const presets = [
  { label: '输入后展开', values: { showOnFocus: false, minLengthToShow: 1 } },
  { label: '高亮首项', values: { highlightFirst: true, limit: 4 } },
  { label: '向上展开', values: { side: 'top', limit: 5 } },
] as const

export default function Example(p: Values<typeof controls>) {
  const id = useId()
  return (
    <Stack width="full" maxWidth="xs" gap={2}>
      <Label htmlFor={id}>想看的电影</Label>
      <AutoComplete
        id={id}
        options={films}
        placeholder={p.placeholder}
        showOnFocus={p.showOnFocus}
        highlightFirst={p.highlightFirst}
        limit={p.limit}
        minLengthToShow={p.minLengthToShow}
        size={p.size}
        variant={p.variant}
        side={p.side}
        filter={p.filter}
        emptyText={p.emptyText}
        loading={p.loading}
        disabled={p.disabled}
      />
    </Stack>
  )
}

const films = [
  '千与千寻', '龙猫', '天空之城', '哈尔的移动城堡', '魔女宅急便',
  '侧耳倾听', '借东西的小人阿莉埃蒂', '你的名字。', '天气之子', '言叶之庭',
]
