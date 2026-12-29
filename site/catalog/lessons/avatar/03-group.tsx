// 叠放头像
// `AvatarGroup` 会把头像叠在一起。给每个头像加上 `aria-label`，读屏软件就能读出成员的姓名。
import { Bird, Cat, Fish } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarGroup } from 'zoxui'

const members = [
  { name: '吉田步美', Icon: Cat },
  { name: '圆谷光彦', Icon: Bird },
  { name: '小岛元太', Icon: Fish },
]

export default function Example() {
  return (
    <AvatarGroup role="group" aria-label="少年侦探团成员">
      {members.map(({ name, Icon }) => (
        <Avatar key={name} role="img" aria-label={name}>
          <AvatarFallback><Icon aria-hidden /></AvatarFallback>
        </Avatar>
      ))}
    </AvatarGroup>
  )
}
