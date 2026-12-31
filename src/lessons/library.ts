import type { Language } from '../i18n/language'
import { type Lesson, lessons } from './lessons'
import en from './texts.en.json'
import sk from './texts.sk.json'

interface Text {
  name: string
  steps: { task: string; done: string }[]
}
const texts: Record<Language, Record<string, Text>> = { en, sk }

export const lessonText = (language: Language, { id }: Lesson) => texts[language][id]!
export const findLesson = (id: string | undefined) => lessons.find((lesson) => lesson.id === id)
