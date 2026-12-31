import type { Chess } from 'chessops/chess'
import { normalizeMove } from 'chessops/chess'
import { parseSan } from 'chessops/san'
import type { Move } from 'chessops/types'
import { parseUci } from 'chessops/util'
import type { Language } from '../i18n/language'

// Slovak letters: kráľ, dáma, veža, strelec, jazdec. The king is K in both languages.
const toSlovak: Record<string, string> = { Q: 'D', R: 'V', B: 'S', N: 'J' }
const toEnglish: Record<string, string> = { D: 'Q', V: 'R', S: 'B', J: 'N' }

export function localizeSan(san: string, language: Language): string {
  return language === 'sk' ? san.replace(/[QRBN]/g, (letter) => toSlovak[letter]!) : san
}

/**
 * Reads a typed move such as "Nf3", "Jf3", "e8=Q", "0-0" or "g1f3".
 * English and Slovak piece letters never clash, so both work in either language.
 */
export function parseTypedMove(position: Chess, text: string): Move | undefined {
  const input = text.trim()

  const uci = parseUci(input.toLowerCase())
  if (uci && position.isLegal(uci)) return normalizeMove(position, uci)

  const san = /^[o0]-[o0]/i.test(input)
    ? input.replace(/[o0]/gi, 'O')
    : input
        // b and d also name files, so only the other letters work in lower case.
        .replace(/^[kqrnvsj]/, (letter) => letter.toUpperCase())
        .replace(/[DVSJ]/g, (letter) => toEnglish[letter]!)
        .replace(/=?([qrnvsjbd])$/i, (_, letter: string) => {
          const upper = letter.toUpperCase()
          return `=${toEnglish[upper] ?? upper}`
        })
  return parseSan(position, san)
}
