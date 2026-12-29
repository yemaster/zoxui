// 从底部选择图片格式
// 设置 `side="bottom"` 后，抽屉会从屏幕底部展开。选好格式，抽屉就会收起。
import { useState } from 'react'
import { Button, Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from 'zoxui'

const formats = ['PNG', 'JPEG', 'WebP']

export default function Example() {
  const [format, setFormat] = useState('PNG')

  return (
    <Sheet>
      <SheetTrigger asChild><Button variant="secondary">图片格式 · {format}</Button></SheetTrigger>
      <SheetContent side="bottom" aria-describedby={undefined}>
        <SheetTitle>图片格式</SheetTitle>
        {formats.map(name => (
          <SheetClose key={name} asChild>
            <Button variant="secondary" aria-pressed={format === name} onClick={() => setFormat(name)}>
              {name}
            </Button>
          </SheetClose>
        ))}
      </SheetContent>
    </Sheet>
  )
}
