import i18next from 'i18next'
import { useSyncExternalStore } from 'react'
import { initReactI18next } from 'react-i18next'
import { readSetting, writeSetting } from '../storage'
import en from './en.json'
import { isLanguage, type Language, pickLanguage } from './language'
import sk from './sk.json'

/** What the user chose. "system" follows the languages set in the device or browser. */
export type LanguageChoice = Language | 'system'

const KEY = 'language'
const listeners = new Set<() => void>()

const readChoice = (): LanguageChoice => {
  const saved = readSetting(KEY)
  return isLanguage(saved) ? saved : 'system'
}
let choice = readChoice()

const resolve = () => pickLanguage(choice, navigator.languages)

i18next.on('languageChanged', (language) => {
  document.documentElement.lang = language
})

void i18next.use(initReactI18next).init({
  resources: { en: { translation: en }, sk: { translation: sk } },
  lng: resolve(),
  fallbackLng: 'en',
  interpolation: { escapeValue: false }, // React already escapes
})

function apply(next: LanguageChoice) {
  choice = next
  void i18next.changeLanguage(resolve())
  listeners.forEach((notify) => notify())
}

export function setLanguage(next: LanguageChoice) {
  writeSetting(KEY, next === 'system' ? null : next)
  apply(next)
}

// Follow changes to the system language, and choices made in another tab.
window.addEventListener('languagechange', () => apply(choice))
window.addEventListener('storage', (event) => {
  if (event.key === KEY || event.key === null) apply(readChoice())
})

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const useLanguageChoice = () => useSyncExternalStore(subscribe, () => choice)
