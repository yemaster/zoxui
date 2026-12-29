import { ProductShowcase } from 'zoxui'

export default function App() {
  return (
    <ProductShowcase
      brand="北岬光学"
      name="North 01"
      category="开放式耳机"
      price={1499}
      finishes={[
        { name: '磨砂银', color: 'silver', image: '/sona.webp' },
        { name: '拉丝金', color: 'burlywood', image: '/sand.webp' },
      ]}
      specs={{ 佩戴方式: '头戴式', 声学结构: '开放式', 外壳材质: '铝合金', 表面处理: '磨砂银 / 拉丝金' }}
    />
  )
}
