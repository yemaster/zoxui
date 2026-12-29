import { Label, RadioGroup, RadioGroupItem } from 'zoxui'

export default function RadioGroupDemo() {
  return (
    <RadioGroup aria-label="访问权限" name="permission" defaultValue="view">
      <Label><RadioGroupItem value="view" />可查看</Label>
      <Label><RadioGroupItem value="comment" />可评论</Label>
      <Label><RadioGroupItem value="edit" />可编辑</Label>
    </RadioGroup>
  )
}
