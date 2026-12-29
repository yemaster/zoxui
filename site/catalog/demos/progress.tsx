import { useState } from 'react'
import { Button, Progress, Stack, Text } from 'zoxui'

export default function ProgressDemo() {
  const [step, setStep] = useState(3)
  const total = 5

  return (
    <Stack width="full" maxWidth="sm">
      <Stack direction="row" align="center" justify="between">
        <Text size="sm">第 {step} 步，共 {total} 步</Text>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setStep(step === total ? 1 : step + 1)}
        >
          {step === total ? '重新开始' : '下一步'}
        </Button>
      </Stack>
      <Progress aria-label="完成进度" value={step} max={total} />
    </Stack>
  )
}
