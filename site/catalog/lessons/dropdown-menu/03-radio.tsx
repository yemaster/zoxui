// 选择播放速度
// 把几种播放速度放进 `DropdownMenuRadioGroup`，一次只能选一种。`value` 表示当前速度。
import { useState } from 'react'
import {
  Button, DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup,
  DropdownMenuRadioItem, DropdownMenuTrigger,
} from 'zoxui'

const speeds = ['0.5×', '1×', '1.5×', '2×']

export default function Example() {
  const [speed, setSpeed] = useState('1×')

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary">播放速度 · {speed}</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuRadioGroup value={speed} onValueChange={setSpeed} aria-label="播放速度">
          {speeds.map(rate => (
            <DropdownMenuRadioItem key={rate} value={rate}>{rate}</DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
