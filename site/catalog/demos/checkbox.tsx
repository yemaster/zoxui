import { useState } from 'react'
import { Checkbox, Label, Stack } from 'zoxui'

const formats = ['PNG', 'SVG', 'PDF']

export default function CheckboxDemo() {
  const [selected, setSelected] = useState(['PNG'])
  const all = selected.length === formats.length

  return (
    <Stack gap={4}>
      <Label>
        <Checkbox
          checked={all || (selected.length ? 'indeterminate' : false)}
          onCheckedChange={checked => setSelected(checked === true ? formats : [])}
        />
        全选格式
      </Label>
      <Stack direction="row" gap={5} wrap>
        {formats.map(format => (
          <Label key={format}>
            <Checkbox
              checked={selected.includes(format)}
              onCheckedChange={checked => setSelected(checked === true
                ? [...selected, format]
                : selected.filter(item => item !== format)
              )}
            />
            {format}
          </Label>
        ))}
      </Stack>
    </Stack>
  )
}
