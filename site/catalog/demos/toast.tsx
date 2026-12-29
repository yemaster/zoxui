import { Copy } from 'lucide-react'
import { Button, Stack, Text, Toaster, toast } from 'zoxui'

export default function ToastDemo() {
  const line = '「我很好奇！」'

  async function copyLine() {
    try {
      await navigator.clipboard.writeText(line)
      toast.success('台词已复制')
    } catch {
      toast.error('无法访问剪贴板，请手动复制')
    }
  }

  return (
    <Stack direction="row" align="center" wrap>
      <Stack gap={1}>
        <Text>{line}</Text>
        <Text size="sm" tone="muted">《冰菓》千反田爱瑠</Text>
      </Stack>
      <Button variant="secondary" size="sm" onClick={copyLine}>
        <Copy aria-hidden />
        复制台词
      </Button>
      <Toaster />
    </Stack>
  )
}
