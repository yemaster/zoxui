import { createContext, useEffect, useLayoutEffect, useState } from 'react'
import { Check, Moon, Palette, RotateCcw, Sun } from 'lucide-react'
import { Button, FilterGroup, Motion, Popover, PopoverContent, PopoverTrigger, SettingsRow, Stack, Switch, Text } from 'zoxui'
import { siteUrl } from './router'

export const accents = {
  blue: '钴蓝', jade: '松绿', iris: '鸢尾', amber: '陶橙', rose: '玫红', ink: '石墨',
}
const choices = {
  radius: [[8, '小'], [12, '标准'], [16, '大']],
  shadow: [['none', '无'], ['soft', '柔和'], ['standard', '标准'], ['strong', '明显']],
  motion: [['off', '关闭'], ['subtle', '轻柔'], ['standard', '标准'], ['expressive', '灵动']],
  glassStrength: [['soft', '柔和'], ['standard', '标准'], ['strong', '增强']],
} as const
const filters = (items: readonly (readonly [string | number, string])[]) =>
  items.map(([value, label]) => ({ value: String(value), label }))
const choiceOptions = {
  radius: filters(choices.radius), shadow: filters(choices.shadow), motion: filters(choices.motion),
  glassStrength: filters(choices.glassStrength),
}
const choiceLabels = { radius: '圆角', shadow: '阴影', motion: '动效', glassStrength: '玻璃强度' }

export type Accent = keyof typeof accents
type Shadow = (typeof choices.shadow)[number][0]
type MotionLevel = (typeof choices.motion)[number][0]
type GlassStrength = (typeof choices.glassStrength)[number][0]
type Theme = {
  accent: Accent; dark: boolean; radius: number; shadow: Shadow; motion: MotionLevel
  liquid: boolean; glassStrength: GlassStrength
}
export type ThemeProps = { theme: Theme; update: (next: Partial<Theme>) => void }

const fallback: Theme = {
  accent: 'blue', dark: false, radius: 12, shadow: 'standard', motion: 'standard',
  liquid: false, glassStrength: 'standard',
}

export const Appearance = createContext(fallback)

function normalizeTheme({ accent, radius, shadow, motion, dark, liquid, glassStrength }: Partial<Theme>): Theme {
  return {
    accent: accent && Object.hasOwn(accents, accent) ? accent : fallback.accent,
    radius: choices.radius.find(([value]) => value === radius)?.[0] ?? fallback.radius,
    shadow: choices.shadow.find(([value]) => value === shadow)?.[0] ?? fallback.shadow,
    motion: choices.motion.find(([value]) => value === motion)?.[0] ?? fallback.motion,
    dark: dark === true,
    liquid: liquid === true,
    glassStrength: choices.glassStrength.find(([value]) => value === glassStrength)?.[0] ?? fallback.glassStrength,
  }
}

function currentTheme(): Theme {
  const root = document.documentElement
  return normalizeTheme({
    accent: root.dataset.accent as Accent,
    radius: parseInt(root.style.getPropertyValue('--radius')),
    shadow: root.dataset.shadow as Shadow,
    motion: root.dataset.motion as MotionLevel,
    dark: root.classList.contains('dark'),
    liquid: root.hasAttribute('data-liquid'),
    glassStrength: (root.dataset.liquid ?? root.dataset.glassStrength) as GlassStrength,
  })
}

function setData(data: DOMStringMap, key: string, value?: string) {
  if (data[key] === value) return
  if (value === undefined) delete data[key]
  else data[key] = value
}

export function useTheme(): ThemeProps {
  const [theme, setTheme] = useState(currentTheme)
  useLayoutEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme.dark)
    const strength = theme.glassStrength === 'standard' ? '' : theme.glassStrength
    setData(root.dataset, 'liquid', theme.liquid ? strength : undefined)
    // The initial script passes a saved strength separately when the switch is off.
    setData(root.dataset, 'glassStrength', undefined)
    setData(root.dataset, 'accent', theme.accent)
    setData(root.dataset, 'shadow', theme.shadow)
    setData(root.dataset, 'motion', theme.motion === 'standard' ? undefined : theme.motion)
    const radius = theme.radius + 'px'
    if (root.style.getPropertyValue('--radius') !== radius) root.style.setProperty('--radius', radius)
  }, [theme])
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key !== 'zox.theme' && event.key !== null) return
      try {
        setTheme(event.newValue ? normalizeTheme(JSON.parse(event.newValue)) : fallback)
      } catch { setTheme(fallback) }
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
  function update(next: Partial<Theme>) {
    if (Object.entries(next).every(([key, value]) => theme[key as keyof Theme] === value)) return
    const value = { ...theme, ...next }
    setTheme(value)
    try { localStorage.setItem('zox.theme', JSON.stringify(value)) } catch { /* In-memory only. */ }
  }
  return { theme, update }
}

export function Swatches({ theme, update }: ThemeProps) {
  return (
    <div className="swatches" role="group" aria-label="主题色">
      {Object.entries(accents).map(([value, title]) => (
        <button type="button" key={value} className={theme.dark ? 'dark' : 'light'}
          data-accent={value} title={title} aria-label={title} aria-pressed={theme.accent === value}
          onClick={() => update({ accent: value as Accent })}>
          {theme.accent === value && <Check aria-hidden size={14} strokeWidth={2.6} />}
        </button>
      ))}
    </div>
  )
}

function ChoiceRow({ setting, theme, update }: ThemeProps & { setting: keyof typeof choices }) {
  const label = choiceLabels[setting]
  return (
    <Stack direction="row" align="center">
      <Text size="sm">{label}</Text>
      <FilterGroup aria-label={label} options={choiceOptions[setting]} value={String(theme[setting])}
        onValueChange={value => update({ [setting]: setting === 'radius' ? Number(value) : value })} />
    </Stack>
  )
}

export function ThemeActions(props: ThemeProps) {
  const { theme, update } = props
  const label = theme.dark ? '切换浅色模式' : '切换深色模式'
  return (
    <>
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="icon" title="外观" aria-label="调整外观"><Palette size={18} /></Button>
        </PopoverTrigger>
        <PopoverContent align="end" sideOffset={14} aria-label="外观设置" className="appearance">
          <Stack gap={4}>
            <Stack direction="row" align="center" justify="between">
              <Text weight="semibold">外观</Text>
              <Button size="sm" variant="ghost" onClick={() => update(fallback)}><RotateCcw />重置</Button>
            </Stack>
            <Stack gap={2}>
              <Text size="sm" tone="muted">主题色</Text>
              <Swatches {...props} />
            </Stack>
            <Stack gap={3}>
              <ChoiceRow setting="radius" {...props} />
              <ChoiceRow setting="shadow" {...props} />
              <ChoiceRow setting="motion" {...props} />
              <Stack gap={0}>
                <SettingsRow label="液态玻璃">
                  <Switch aria-label="液态玻璃" checked={theme.liquid} onCheckedChange={liquid => update({ liquid })} />
                </SettingsRow>
                <Motion open={theme.liquid}>
                  <ChoiceRow setting="glassStrength" {...props} />
                </Motion>
              </Stack>
            </Stack>
            <Button asChild variant="secondary"><a href={siteUrl('/design')}>查看设计规范</a></Button>
          </Stack>
        </PopoverContent>
      </Popover>
      <Button variant="ghost" size="icon" className="theme-switch" aria-label={label} title={label} onClick={() => update({ dark: !theme.dark })}>
        {theme.dark ? <Sun size={18} /> : <Moon size={18} />}
      </Button>
    </>
  )
}
