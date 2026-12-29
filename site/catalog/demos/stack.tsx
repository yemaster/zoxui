import { FileText } from 'lucide-react'
import { Badge, Stack, Text } from 'zoxui'

export default function StackDemo() {
  return (
    <Stack direction="row" align="center" justify="between" width="full" maxWidth="sm" wrap>
      <Stack direction="row" align="center">
        <FileText size={22} aria-hidden />
        <Stack gap={1}>
          <Text weight="medium">《冰菓》台词本</Text>
          <Text size="sm" tone="muted">PDF 文件</Text>
        </Stack>
      </Stack>
      <Badge variant="secondary">只读</Badge>
    </Stack>
  )
}
