// 用中文或英文查找城市
// 输入「东京」或「Tokyo」都能找到东京。`renderOption` 会显示中英文名称，选中后只填入中文名。
import { useId } from 'react'
import { AutoComplete, Label, Stack, Text } from 'zoxui'

const cities = [
  { value: '东京', label: 'Tokyo' },
  { value: '大阪', label: 'Osaka' },
  { value: '名古屋', label: 'Nagoya' },
  { value: '札幌', label: 'Sapporo' },
]

export default function Example() {
  const id = useId()
  return (
    <Stack width="full" maxWidth="xs" gap={2}>
      <Label htmlFor={id}>出发城市</Label>
      <AutoComplete id={id} options={cities} placeholder="输入城市名" highlightFirst
        renderOption={({ value, label }) => (
          <Stack width="full" direction="row" align="center" justify="between">
            <Text size="sm">{value}</Text>
            <Text size="sm" tone="muted">{label}</Text>
          </Stack>
        )}
      />
    </Stack>
  )
}
