import { createContext, useContext, useMemo } from 'react'
import { makeImporter } from '../../bin/imports.mjs'
import { layouts } from '../app/links'
import { directory } from './directory'

export const OnDemand = createContext(true)
export const byComponent = makeImporter([...directory, ...layouts])

export function useExampleSource(source: string) {
  const enabled = useContext(OnDemand)
  return useMemo(() => enabled ? byComponent(source) : source, [enabled, source])
}
