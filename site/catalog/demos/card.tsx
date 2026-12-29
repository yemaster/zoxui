import { useState } from 'react'
import {
  Card, CardContent, CardHeader, CardTitle,
  Label, RadioGroup, RadioGroupItem, Stack,
} from 'zoxui'

const variants = { default: '默认', glass: '毛玻璃', liquid: '液态玻璃', flat: '平面' }

export default function CardDemo() {
  const [variant, setVariant] = useState<keyof typeof variants>('glass')

  return (
    <Stack width="full" maxWidth="sm">
      <Card variant={variant}>
        <CardHeader>
          <CardTitle>卡片外观</CardTitle>
        </CardHeader>
        <CardContent>
          <RadioGroup
            aria-label="卡片外观"
            orientation="horizontal"
            value={variant}
            onValueChange={next => setVariant(next as typeof variant)}
          >
            {Object.entries(variants).map(([value, label]) => (
              <Label key={value}>
                <RadioGroupItem value={value} />
                {label}
              </Label>
            ))}
          </RadioGroup>
        </CardContent>
      </Card>
    </Stack>
  )
}
