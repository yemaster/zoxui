import { Pagination } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  total: { label: '记录总数', initial: 250, min: 25, max: 1000, step: 25 },
  pageSize: { label: '每页条数', initial: 10, options: [5, 10, 20, 25, 50] },
  defaultPage: { label: '初始页码', initial: 1, min: 1, max: 20, reset: true },
  compact: { label: '紧凑显示', initial: false },
  showTotal: { label: '显示总数', initial: true },
  disabled: { label: '禁用', initial: false, advanced: true },
  label: { label: '导航名称', prop: 'aria-label', initial: '文件分页', required: true, advanced: true },
} as const

export const presets = [
  { label: '少量记录', values: { total: 25, pageSize: 5, showTotal: false } },
  { label: '中间页', values: { defaultPage: 12 } },
  { label: '紧凑', values: { compact: true, showTotal: false } },
] as const

export default function Example(p: Values<typeof controls>) {
  return (
    <Pagination
      total={p.total}
      pageSize={p.pageSize}
      defaultPage={p.defaultPage}
      compact={p.compact}
      showTotal={p.showTotal}
      disabled={p.disabled}
      aria-label={p.label}
    />
  )
}
