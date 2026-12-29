// 一次展开一项
// 点击角色名查看台词。`type="single"` 会自动收起上一项。加上 `collapsible` 后，再点一次角色名就能收起台词。
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from 'zoxui'

export default function Example() {
  return (
    <Accordion type="single" collapsible>
      <AccordionItem value="hyoka">
        <AccordionTrigger>《冰菓》千反田爱瑠</AccordionTrigger>
        <AccordionContent>「我很好奇！」</AccordionContent>
      </AccordionItem>
      <AccordionItem value="conan">
        <AccordionTrigger>《名侦探柯南》江户川柯南</AccordionTrigger>
        <AccordionContent>「真相永远只有一个！」</AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}
