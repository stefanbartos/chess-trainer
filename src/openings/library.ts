import { Chess } from 'chessops/chess'
import { makeSanAndPlay, parseSan } from 'chessops/san'
import type { Color } from 'chessops/types'
import { makeUci } from 'chessops/util'
import type { Language } from '../i18n/language'
import { type Opening, type OpeningLine, openings } from './openings'
import en from './texts.en.json'
import sk from './texts.sk.json'

interface Text {
  name: string
  idea: string
}
const texts: Record<Language, Record<string, Text & { lines: Record<string, Text> }>> = { en, sk }

export const openingText = (language: Language, opening: Opening) => texts[language][opening.id]!
export const lineText = (language: Language, opening: Opening, line: OpeningLine) =>
  openingText(language, opening).lines[line.id]!

export const findOpening = (id: string | undefined) => openings.find((o) => o.id === id)

/** Identifies a line in the saved progress. */
export const lineKey = (opening: Opening, line: OpeningLine) => `${opening.id}/${line.id}`

export const allLines = openings.flatMap((opening) =>
  opening.lines.map((line) => ({ key: lineKey(opening, line), opening, line })),
)

/** Turns a line into UCI moves, the format used by `replay`. */
export function lineMoves(line: OpeningLine): string[] {
  const position = Chess.default()
  return line.moves.split(' ').map((san) => {
    const move = parseSan(position, san)
    if (!move) throw new Error(`Illegal move ${san} in ${line.id}`)
    makeSanAndPlay(position, move)
    return makeUci(move)
  })
}

export const isUsersPly = (ply: number, side: Color) => (ply % 2 === 0) === (side === 'white')
