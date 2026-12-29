// Both suggestions and persistent search lists wrap and skip disabled rows.
export function nextEnabled(rows: readonly { disabled?: boolean }[], current: number, direction: 1 | -1) {
  for (let i = 0; i < rows.length; i++) {
    current = (current + direction + rows.length) % rows.length
    if (!rows[current].disabled) return current
  }
  return -1
}

// Scroll only the owning list. scrollIntoView would also move the surrounding page.
export function revealRow(row: Element, viewport: Element) {
  if (viewport.scrollHeight <= viewport.clientHeight) return
  const { top, bottom } = row.getBoundingClientRect()
  const start = viewport.getBoundingClientRect().top + viewport.clientTop
  const end = start + viewport.clientHeight
  if (top < start) viewport.scrollTop += top - start
  else if (bottom > end) viewport.scrollTop += bottom - end
}
