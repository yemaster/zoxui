import type { ComponentType } from 'react'
import type { ComponentInfo } from './data'
import type { Controls, Options, Preset } from './controls'
import type { parseLesson } from './lesson'

export type Recipe = {
  default: ComponentType<Partial<Options>>
  defaultLabel?: string
  controls: Controls
  presets: readonly Preset[]
}

type LessonModule = { default: ComponentType; lesson: ReturnType<typeof parseLesson> }
export type Lesson = LessonModule['lesson'] & { Demo: ComponentType }

export interface ComponentDoc extends ComponentInfo {
  source: string
  lessons: Lesson[]
  recipe: Recipe
  recipeSource: string
}

type Reference = Pick<ComponentDoc, 'source' | 'recipe' | 'recipeSource'> & {
  info: ComponentInfo
  examples: Record<string, LessonModule>
}

// Navigation, outline and body use the same promise. Unvisited pages stay out of memory.
const references = import.meta.glob<Reference>('./demos/*.tsx', { query: '?reference' })
const pages = new Map<string, Promise<ComponentDoc>>()

export function loadComponent(path: string) {
  let pending = pages.get(path)
  if (!pending) {
    const slug = path.slice('/components/'.length)
    pending = references['./demos/' + slug + '.tsx']().then(({ info, examples, ...content }) => {
      const lessons = Object.keys(examples).sort().map(key => {
        const { lesson, default: Demo } = examples[key]
        return { ...lesson, Demo }
      })
      return { ...info, ...content, lessons }
    })
    pages.set(path, pending)
  }
  return pending
}
