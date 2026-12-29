// 只允许选择文件
// 给「制作资料」设置 `selectable: false`，点击它就只会展开或收起目录。「未公开原稿」已停用，不能选作附件。
import { useState } from 'react'
import { FileText, Image } from 'lucide-react'
import { Stack, Text, Tree } from 'zoxui'

const items = [
  { value: 'docs', label: '制作资料', selectable: false, children: [
    { value: 'script', label: '脚本', icon: <FileText aria-hidden /> },
    { value: 'poster', label: '海报', icon: <Image aria-hidden /> },
    { value: 'draft', label: '未公开原稿', disabled: true },
  ] },
]

export default function Example() {
  const [name, setName] = useState('')
  return (
    <Stack width="full" gap={2}>
      <Tree items={items} aria-label="选择附件" defaultExpandedKeys={['docs']}
        onValueChange={(_, item) => setName(item.label)} />
      <Text size="sm" tone="muted" role="status">{name ? '已选择「' + name + '」' : '请选择附件'}</Text>
    </Stack>
  )
}
