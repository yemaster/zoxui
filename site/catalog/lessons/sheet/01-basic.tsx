// 从右侧打开
// 点击「查看台词」打开右侧抽屉，再点「关闭」收起。关闭按钮放在 `SheetClose` 里。
import {
  Button, Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader,
  SheetFooter, SheetTitle, SheetTrigger,
} from 'zoxui'

export default function Example() {
  return (
    <Sheet>
      <SheetTrigger asChild><Button variant="secondary">查看台词</Button></SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>《葬送的芙莉莲》芙莉莲</SheetTitle>
          <SheetDescription>「我明知道人类的生命短暂，为什么却不曾想要更深入地去了解他呢？」</SheetDescription>
        </SheetHeader>
        <SheetFooter>
          <SheetClose asChild><Button>关闭</Button></SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
