import { replay } from '../chess/game'
import type { Step } from './lessons'

/** Whether a legal move is right for the step. `solution` is the step's line in UCI. */
export function isRight(
  step: Pick<Step, 'fen' | 'accept'>,
  solution: readonly string[],
  played: readonly string[],
  move: string,
): boolean {
  if (step.accept === 'any' || move === solution[played.length]) return true
  const { position } = replay([...played, move], step.fen)!
  if (step.accept === 'check') return position.isCheck()
  if (step.accept === 'mate') return position.isCheckmate()
  return false
}
