import { Stack, Text } from 'zoxui'

export default function TextDemo() {
  return (
    <Stack gap={2}>
      <Text as="h2" size="xl" weight="semibold">海贼王</Text>
      <Text>「我是要成为海贼王的男人！」</Text>
      <Text size="sm" tone="muted">蒙奇·D·路飞</Text>
    </Stack>
  )
}
