import i18next from 'i18next'
import { initReactI18next } from 'react-i18next'
import { readSetting, writeSetting } from '../storage'
import en from './en.json'
import { type Language, pickLanguage } from './language'
import sk from './sk.json'

const KEY = 'language'

i18next.on('languageChanged', (language) => {
  document.documentElement.lang = language
})

void i18next.use(initReactI18next).init({
  resources: { en: { translation: en }, sk: { translation: sk } },
  lng: pickLanguage(readSetting(KEY), navigator.languages),
  fallbackLng: 'en',
  interpolation: { escapeValue: false }, // React already escapes
})

export function setLanguage(language: Language) {
  writeSetting(KEY, language)
  void i18next.changeLanguage(language)
}
