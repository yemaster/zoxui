import { useState } from 'react'
import { FilterGroup, Motion, Stack, Text } from 'zoxui'

const files = [
  { name: '动画影展手册', format: 'pdf' },
  { name: '影厅座位图', format: 'png' },
  { name: '放映时间表', format: 'pdf' },
]

const options = [
  { value: 'all', label: '全部', count: files.length },
  { value: 'pdf', label: '文档', count: files.filter(file => file.format === 'pdf').length },
  { value: 'png', label: '图片', count: files.filter(file => file.format === 'png').length },
]

export default function FilterGroupDemo() {
  const [type, setType] = useState('all')
  const visible = type === 'all' ? files : files.filter(file => file.format === type)

  return (
    <Stack gap={3}>
      <FilterGroup aria-label="文件类型" options={options} value={type} onValueChange={setType} />
      <Stack role="status">
        <Motion key={type} duration="fast">
          <Text size="sm">{visible.map(file => file.name).join('、')}</Text>
        </Motion>
      </Stack>
    </Stack>
  )
}
