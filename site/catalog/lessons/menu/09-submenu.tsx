// 二级菜单
// 用 `expandedKeys` 指定展开哪些子菜单。进入「作品」后按 Esc，子菜单会收起，焦点回到「作品」。
import { useState } from 'react'
import { Menu, Motion, Stack, Text } from 'zoxui'

const items = [
  { value: 'works', label: '作品', children: [
    { value: 'totoro', label: '龙猫' },
    { value: 'laputa', label: '天空之城' },
  ] },
  { value: 'people', label: '创作者', children: [
    { value: 'director', label: '宫崎骏' },
    { value: 'music', label: '久石让' },
  ] },
]

export default function Example() {
  const [expanded, setExpanded] = useState(['works'])
  const [title, setTitle] = useState('龙猫')
  return (
    <Stack width="full">
      <Menu items={items} size="sm" defaultValue="totoro" aria-label="动画档案"
        expandedKeys={expanded} onExpandedKeysChange={setExpanded}
        onValueChange={(_, item) => setTitle(item.label)} />
      <Stack role="status">
        <Motion key={title} duration="fast"><Text weight="medium">{title}</Text></Motion>
      </Stack>
    </Stack>
  )
}
