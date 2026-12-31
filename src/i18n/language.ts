export const languages = { sk: 'Slovenčina', en: 'English' } as const
export type Language = keyof typeof languages

export const isLanguage = (value: unknown): value is Language =>
  typeof value === 'string' && Object.hasOwn(languages, value)

/** The user's choice first, then the languages of the device or browser, then English. */
export function pickLanguage(choice: string, preferred: readonly string[]): Language {
  if (isLanguage(choice)) return choice
  for (const tag of preferred) {
    const base = tag.toLowerCase().split('-')[0]
    if (isLanguage(base)) return base
    if (base === 'cs') return 'sk' // Czech readers understand Slovak
  }
  return 'en'
}
