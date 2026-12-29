export type Speed = 'fast' | 'normal' | 'slow'

// CSS optimizers can rewrite 240ms as .24s. Web Animations always expects ms.
export function durationMs(style: CSSStyleDeclaration, speed: Speed) {
  const value = style.getPropertyValue('--duration-' + speed)
  return parseFloat(value) * (value.includes('ms') ? 1 : 1000)
}
