import { useSyncExternalStore } from 'react'
import { readSetting, writeSetting } from './storage'

export const themes = ['system', 'light', 'dark'] as const
export type Theme = (typeof themes)[number]

const KEY = 'color-scheme' // also read by the inline script in index.html
const listeners = new Set<() => void>()

const parse = (value: string | null): Theme =>
  value === 'light' || value === 'dark' ? value : 'system'

let current = parse(readSetting(KEY))

function apply(theme: Theme) {
  current = theme
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')
  if (meta) meta.content = theme === 'system' ? 'light dark' : theme
  listeners.forEach((notify) => notify())
}

export function setTheme(theme: Theme) {
  writeSetting(KEY, theme === 'system' ? null : theme)
  apply(theme)
}

// Follow changes made in another tab.
window.addEventListener('storage', (event) => {
  if (event.key === KEY || event.key === null) apply(parse(readSetting(KEY)))
})

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const useTheme = () => useSyncExternalStore(subscribe, () => current)
