import { memo, use, useCallback, useContext, useId, useMemo, useState } from 'react'
import { ChevronDown, RotateCcw } from 'lucide-react'
import {
  Button, Card, Input, Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
  Slider, Switch, Tabs, TabsContent, TabsList, TabsTrigger, Text,
} from 'zoxui'
import { Appearance } from '../app/theme'
import { useContentTransition } from '../../src/components/foundations/use-content-transition'
import { initialValues, type Control, type Options, type Value } from '../catalog/controls'
import type { ComponentDoc, Recipe } from '../catalog'
import { createSnippet } from '../catalog/snippet'
import { OnDemand, byComponent } from './imports'
import { Code } from './Code'
import { DemoFrame } from './Examples'
import { useDisclosure } from './use-disclosure'

type FieldProps = {
  name: string
  field: Control
  value: Value
  automatic: boolean
  disabled: boolean
  update: (name: string, value: Value) => void
}

const Field = memo(function Field({ name, field, value, automatic, disabled, update }: FieldProps) {
  const id = useId()
  const { label, prop = name, options, names } = field
  const range = !options && typeof value === 'number'

  return (
    <div className="config-row" data-control={name} data-inactive={disabled || undefined}>
      <Label id={id + '-label'} htmlFor={range ? undefined : id} title={prop}>
        <span className="config-label">
          {label}
          <Text aria-hidden size="xs" tone="muted" weight="regular">{prop.split('.').at(-1)}</Text>
        </span>
      </Label>
      {options ? (
        <Select disabled={disabled} value={String(options.indexOf(value))} onValueChange={index => update(name, options[Number(index)])}>
          <SelectTrigger id={id} size="sm" aria-label={label}><SelectValue /></SelectTrigger>
          <SelectContent align="end">
            {options.map((option, index) => (
              <SelectItem key={index} value={String(index)}>{names?.[index] ?? String(option)}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : typeof value === 'boolean' ? (
        <Switch disabled={disabled} id={id} size="sm" checked={value} onCheckedChange={next => update(name, next)} />
      ) : range ? (
        <div className="config-range">
          <Slider disabled={disabled} aria-labelledby={id + '-label'} min={field.min} max={field.max} step={field.step}
            aria-valuetext={automatic ? '自动' : undefined} value={[value]} onValueChange={([next]) => update(name, next)} />
          <span title={automatic ? String(value) : undefined}>{automatic ? '自动' : value}</span>
        </div>
      ) : (
        <Input size="sm" disabled={disabled} id={id} value={value} maxLength={60} required={field.required}
          placeholder={field.placeholder ?? (field.required ? String(field.initial) : undefined)}
          onChange={event => update(name, event.target.value)}
          onBlur={event => {
            if (field.required && !event.target.value.trim()) update(name, field.initial)
          }} />
      )}
    </div>
  )
})

function makePlayground(slug: string, recipe: Recipe, source: string) {
  const { controls, default: Example } = recipe
  const fields = Object.entries(controls).map(([name, field]) => ({
    name, field, exclusions: Object.entries(field.disabledWhen ?? {}),
  }))
  const usesTheme = fields.some(({ field }) => field.automatic)
  const required = fields.filter(({ field }) => field.required)
  const conditional = fields.filter(({ field }) => field.variants)
  const defaults = initialValues(controls)
  function selectFields(variant: Value | undefined) {
    const common: typeof fields = [], advanced: typeof fields = [], hidden: typeof fields = []
    for (const entry of fields) {
      const { field } = entry
      if (field.variants && !field.variants.includes(String(variant))) hidden.push(entry)
      else if (field.advanced) advanced.push(entry)
      else common.push(entry)
    }
    return { common, advanced, hidden }
  }
  const presets = [
    { label: recipe.defaultLabel ?? '默认', values: defaults },
    ...recipe.presets.map(preset => ({ label: preset.label, values: { ...defaults, ...preset.values } })),
  ]
  const standard = createSnippet(source)
  const onDemand = createSnippet(byComponent(source))

  return function Configurator() {
    const theme = usesTheme ? use(Appearance) : null
    const [selected, setSelected] = useState(0)
    const { expanded, mounted, trigger, panel } = useDisclosure()
    const [values, setValues] = useState<Partial<Options>>(defaults)
    const { common, advanced, hidden } = useMemo(() => selectFields(values.variant), [values.variant])
    const [revision, setRevision] = useState(0)
    // A preset replaces the example. Typing, dragging and editing individual
    // properties keep the preview still. Motion already animates its own sample.
    const preview = useContentTransition(slug === 'motion' ? null : selected)

    function apply(index: number) {
      setSelected(index)
      setValues(presets[index].values)
      setRevision(current => current + 1)
    }
    const update = useCallback((name: string, value: Value) => {
      // Changing variant restores only its own controls, keeping edits to the content.
      const index = name === 'variant' && conditional.length
        ? presets.findIndex(preset => preset.values.variant === value)
        : -1
      if (index >= 0) setSelected(index)
      setValues(current => {
        const next = { ...current, [name]: value }
        if (index >= 0) {
          for (const { name } of conditional) next[name] = presets[index].values[name]
        }
        return next
      })
      if (controls[name].reset) setRevision(current => current + 1)
    }, [])

    // The live preview and copied JSX share the same active properties.
    const props = useMemo(() => {
      if (!required.length && !conditional.length) return values
      const next: Partial<Options> = { ...values }
      for (const { name, field } of required) {
        if (!String(values[name]).trim()) next[name] = field.initial
      }
      for (const { name } of hidden) next[name] = undefined
      return next
    }, [values, hidden])
    const snippet = useContext(OnDemand) ? onDemand : standard
    const code = useMemo(() => snippet(props), [snippet, props])

    const renderField = ({ name, field, exclusions }: typeof fields[number]) => (
      <Field key={name} name={name} field={field} update={update} automatic={values[name] === undefined}
        value={values[name] ?? (theme && field.automatic ? field.automatic(theme, values) : field.initial)}
        disabled={exclusions.some(([key, inactive]) => inactive.includes(values[key] ?? controls[key].initial))} />
    )

    return (
      <Tabs animateContent={false} className="playground" value={String(selected)} onValueChange={key => apply(Number(key))}>
        <TabsList className="play-presets" aria-label="示例预设">
          {presets.map(({ label }, index) => (
            <TabsTrigger key={label} value={String(index)}
              onClick={() => {
                if (index === selected && values !== presets[index].values) apply(index)
              }}>
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value={String(selected)} className="play-content">
          <div className="play-stage">
            <DemoFrame slug={slug} ref={preview}>
              <Example key={revision} {...props} />
            </DemoFrame>
            <Card className="config-panel" role="group" aria-label="配置项">
              <div className="config-heading">
                <Text as="h3" weight="semibold">配置项</Text>
                <Button variant="ghost" size="sm" aria-label="重置示例" onClick={() => apply(0)}>
                  <RotateCcw aria-hidden />重置
                </Button>
              </div>
              {common.map(renderField)}
              {advanced.length > 0 && (
                <>
                  <Button size="sm" variant="link" className="config-disclose" {...trigger}>
                    {expanded ? '收起配置' : '更多配置'}<ChevronDown aria-hidden />
                  </Button>
                  <div className="config-advanced" {...panel}>
                    {mounted && advanced.map(renderField)}
                  </div>
                </>
              )}
            </Card>
          </div>
          <Code collapsible>{code}</Code>
        </TabsContent>
      </Tabs>
    )
  }
}

// The enclosing article is keyed by path. Keep the configurator stable while
// switching import modes or updating the example.
export function Playground({ item }: { item: ComponentDoc }) {
  const [Example] = useState(() => makePlayground(item.slug, item.recipe, item.recipeSource))
  return (
    <section id="playground" aria-label="交互配置">
      <h2>交互配置</h2>
      <Example />
    </section>
  )
}
