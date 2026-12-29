import { SalesDashboard, type SalesOrder } from 'zoxui'

// 用固定的 60 天样本比较前后两个周期。接入时可直接传入订单列表。
const products = ['旅行双肩包', '帆布手提袋', '折叠露营椅', '保温随行杯', '轻量收纳包']
const prices = [689, 268, 420, 189, 128]
const customers = ['林澈', '陈嘉禾', '赵晓月', '王一鸣', '沈言', '何知夏', '杨舟', '张可欣']
const counts = [8, 13, 10, 17, 12, 19, 22]
const orders: SalesOrder[] = []
for (let i = 0; i < 60; i++) {
  const date = new Date(Date.UTC(2026, 4, i + 2)).toISOString().slice(0, 10)
  const count = i >= 53 ? counts[i - 53] : 5 + (i * 13 % 9) + Math.floor(i / 15)
  for (let n = 0; n < count; n++) {
    const id = 10240 + orders.length
    const product = id % products.length
    orders.push({
      id: String(id), date, customer: customers[id % customers.length],
      product: products[product], amount: prices[product] * (id % 7 === 0 ? 2 : 1),
      status: id % 11 === 0 ? 'refunded' : id % 6 === 0 ? 'pending' : 'paid',
    })
  }
}

export function AdminExample() {
  return <SalesDashboard brand="山序商店" orders={orders} />
}
