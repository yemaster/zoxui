import { Camera, UserRound, Users } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarGroup, AvatarImage } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  size: { label: '尺寸', options: ['sm', 'default', 'lg'], initial: 'lg' },
  count: { label: '头像数量', prop: 'AvatarGroup.children', initial: 1, min: 1, max: 3, step: 1 },
  photo: { label: '加载图片', prop: 'AvatarImage.src', initial: true },
  delay: { label: '占位延迟', prop: 'AvatarFallback.delayMs', initial: 0, options: [0, 200, 500, 1000], reset: true },
  name: { label: '头像名称', prop: 'AvatarImage.alt', initial: '社员', required: true, advanced: true },
  fallback: {
    label: '占位图标', prop: 'AvatarFallback.children', options: ['person', 'group', 'camera'],
    names: ['个人', '群组', '相机'], initial: 'person', advanced: true,
  },
} as const

export const presets = [
  { label: '头像组', values: { count: 3, size: 'default' } },
  { label: '占位图标', values: { photo: false } },
] as const

export default function Example(p: Values<typeof controls>) {
  const showPhoto = p.photo
  const name = p.name
  const Icon = icons[p.fallback]
  return (
    <AvatarGroup>
      {images.slice(0, p.count).map((src, index) => (
        <Avatar key={src} size={p.size}>
          {showPhoto && <AvatarImage src={src} alt={name + ' ' + (index + 1)} />}
          <AvatarFallback delayMs={p.delay}>
            <Icon role="img" aria-label={name + ' ' + (index + 1)} />
          </AvatarFallback>
        </Avatar>
      ))}
    </AvatarGroup>
  )
}

const icons = { person: UserRound, group: Users, camera: Camera }
const images = ['/daybreak.webp', '/clay.webp', '/coast.webp']
