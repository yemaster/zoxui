import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger, Stack,
} from 'zoxui'

export default function AccordionDemo() {
  return (
    <Stack width="full" maxWidth="md">
      <Accordion type="single" defaultValue="chitanda" collapsible>
        <AccordionItem value="chitanda">
          <AccordionTrigger>《冰菓》千反田爱瑠</AccordionTrigger>
          <AccordionContent>「我很好奇！」</AccordionContent>
        </AccordionItem>
        <AccordionItem value="rohan">
          <AccordionTrigger>《JOJO 的奇妙冒险》岸边露伴</AccordionTrigger>
          <AccordionContent>「但是我拒绝。」</AccordionContent>
        </AccordionItem>
        <AccordionItem value="shinji">
          <AccordionTrigger>《新世纪福音战士》碇真嗣</AccordionTrigger>
          <AccordionContent>「不能逃避。」</AccordionContent>
        </AccordionItem>
      </Accordion>
    </Stack>
  )
}
