// 同时展开多项
// 设置 `type="multiple"` 后，把鸣人和路飞的 `value` 放进 `defaultValue` 数组，两句台词就会一起展开。
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from 'zoxui'

export default function Example() {
  return (
    <Accordion type="multiple" defaultValue={['naruto', 'luffy']}>
      <AccordionItem value="naruto">
        <AccordionTrigger>《火影忍者》漩涡鸣人</AccordionTrigger>
        <AccordionContent>「说到做到，就是我的忍道！」</AccordionContent>
      </AccordionItem>
      <AccordionItem value="luffy">
        <AccordionTrigger>《海贼王》蒙奇·D·路飞</AccordionTrigger>
        <AccordionContent>「我是要成为海贼王的男人！」</AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}
