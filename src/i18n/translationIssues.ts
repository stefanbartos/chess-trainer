export type Messages = { [key: string]: string | Messages }

const PLURAL = /_(zero|one|two|few|many|other)$/

function flatten(messages: Messages, prefix = ''): [string, string][] {
  return Object.entries(messages).flatMap(([key, value]): [string, string][] =>
    typeof value === 'string' ? [[prefix + key, value]] : flatten(value, `${prefix}${key}.`),
  )
}

/** Lists missing or empty texts, including plural forms each language needs. */
export function translationIssues(all: Record<string, Messages>): string[] {
  const texts = Object.entries(all).map(
    ([language, messages]) => [language, new Map(flatten(messages))] as const,
  )
  const keys = texts.flatMap(([, map]) => [...map.keys()])
  const plurals = new Set(keys.filter((k) => PLURAL.test(k)).map((k) => k.replace(PLURAL, '')))
  const plain = new Set(keys.filter((k) => !PLURAL.test(k)))

  return texts.flatMap(([language, map]) => {
    const forms = new Intl.PluralRules(language).resolvedOptions().pluralCategories
    const required = [...plain, ...[...plurals].flatMap((k) => forms.map((f) => `${k}_${f}`))]
    return required.filter((key) => !map.get(key)?.trim()).map((key) => `${language}: ${key}`)
  })
}
