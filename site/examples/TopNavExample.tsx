import { PhotoGallery } from 'zoxui'

const photos = [
  { src: '/clay.webp', title: '日光庭院', category: '建筑', alt: '橄榄树下的赭红色旋转楼梯' },
  { src: '/daybreak.webp', title: '晨雾', category: '风光', alt: '微光下的雪山与湖上的白帆' },
  { src: '/coast.webp', title: '向海', category: '风光', alt: '峭壁边的碧蓝海面' },
  { src: '/alpine.webp', title: '林间小屋', category: '建筑', alt: '松林和湖泊之间的木屋' },
]

export function TopNavExample() {
  return <PhotoGallery brand="Vista" photos={photos} />
}
