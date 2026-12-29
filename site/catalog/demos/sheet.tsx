import { useState } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import {
  Button, Label, Sheet, SheetClose, SheetContent, SheetDescription,
  SheetFooter, SheetHeader, SheetTitle, SheetTrigger, Switch,
} from 'zoxui'

export default function SheetDemo() {
  const [drafts, setDrafts] = useState(false)

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="secondary">
          <SlidersHorizontal aria-hidden />
          {drafts ? '仅看草稿' : '全部文件'}
        </Button>
      </SheetTrigger>
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>筛选文件</SheetTitle>
          <SheetDescription>更改立即生效。</SheetDescription>
        </SheetHeader>
        <Label>
          <Switch checked={drafts} onCheckedChange={setDrafts} />
          仅看草稿
        </Label>
        <SheetFooter>
          <SheetClose asChild>
            <Button>完成</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
