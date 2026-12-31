import type { Language } from '../i18n/language'
import { type Endgame, endgames } from './endgames'
import en from './texts.en.json'
import sk from './texts.sk.json'

const texts: Record<Language, Record<string, { name: string; idea: string }>> = { en, sk }

export const endgameText = (language: Language, { id }: Endgame) => texts[language][id]!
export const findEndgame = (id: string | undefined) => endgames.find((e) => e.id === id)
