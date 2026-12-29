import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  rows: { label: '行数', prop: 'TableBody.children', min: 0, max: 4, step: 1, initial: 3 },
  selected: { label: '选中首行', prop: 'TableRow.data-state', initial: true, disabledWhen: { rows: [0] } },
  summary: { label: '汇总行', prop: 'TableFooter.children', initial: false, disabledWhen: { rows: [0] } },
  caption: { label: '表格标题', prop: 'TableCaption.children', initial: '', placeholder: '可选', advanced: true },
  empty: { label: '空表提示', prop: 'TableBody.children', initial: '暂无报价', required: true, advanced: true },
} as const

export const presets = [
  { label: '无选中项', values: { selected: false } },
  { label: '空表', values: { rows: 0, selected: false } },
  { label: '显示合计', values: { summary: true, selected: false, rows: 4 } },
] as const

export default function Example(p: Values<typeof controls>) {
  const selectFirst = p.selected
  const showTotal = p.summary
  const caption = p.caption
  const rows = ['海报', '画册', '包装', '插图'].slice(0, p.rows)
  return (
    <Table aria-label={caption || '设计报价'}>
      {caption && <TableCaption>{caption}</TableCaption>}
      <TableHeader>
        <TableRow><TableHead scope="col">项目</TableHead><TableHead scope="col">报价</TableHead></TableRow>
      </TableHeader>
      <TableBody>
        {rows.length === 0 && <TableRow><TableCell colSpan={2}>{p.empty}</TableCell></TableRow>}
        {rows.map((name, index) => (
          <TableRow key={name} aria-selected={selectFirst && index === 0}
            data-state={selectFirst && index === 0 ? 'selected' : undefined}>
            <TableCell>{name}</TableCell>
            <TableCell>¥800</TableCell>
          </TableRow>
        ))}
      </TableBody>
      {showTotal && rows.length > 0 && (
        <TableFooter><TableRow><TableCell>合计</TableCell><TableCell>¥{800 * rows.length}</TableCell></TableRow></TableFooter>
      )}
    </Table>
  )
}
