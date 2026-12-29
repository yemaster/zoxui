import { ProductShowcase } from 'zoxui'

export function LandingExample() {
  return (
    <ProductShowcase
      brand="Sona"
      name="Sona H1"
      category="无线降噪耳机"
      price={2499}
      finishes={[
        { name: '原色银', color: 'silver', image: '/sona.webp' },
        { name: '沙丘金', color: 'burlywood', image: '/sand.webp' },
        { name: '午夜蓝', color: 'midnightblue', image: '/navy.webp' },
      ]}
      design={{ title: '一体成型', text: '耳罩采用拉丝铝合金，耳垫里填了记忆棉。转动右侧的旋钮就能调节音量。' }}
      specs={{ 重量: '286 克', 续航: '40 小时', 连接: '蓝牙 5.3 / USB-C', 驱动单元: '40 毫米' }}
    />
  )
}
