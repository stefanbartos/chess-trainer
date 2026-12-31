export const languages = { sk: 'Slovenčina', en: 'English' } as const
export type Language = keyof typeof languages

export const isLanguage = (value: unknown): value is Language =>
  typeof value === 'string' && Object.hasOwn(languages, value)

/** Saved choice first, then the browser's preferred languages, then English. */
export function pickLanguage(saved: string | null, preferred: readonly string[]): Language {
  if (isLanguage(saved)) return saved
  for (const tag of preferred) {
    const base = tag.toLowerCase().split('-')[0]
    if (isLanguage(base)) return base
    if (base === 'cs') return 'sk' // Czech readers understand Slovak
  }
  return 'en'
}
