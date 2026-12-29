// Use the native edit path so controlled and plain fields receive one input event.
export function replaceInput(field: HTMLInputElement, value: string) {
  if (field.value === value) return
  field.setRangeText(value, 0, field.value.length, 'end')
  field.dispatchEvent(new Event('input', { bubbles: true }))
}

export function clearSearch(field: HTMLInputElement) {
  field.focus({ preventScroll: true })
  replaceInput(field, '')
}
