/** From the computer's side: positive is good for it. Mate is in moves, cp in 1/100 of a pawn. */
export interface Score {
  type: 'cp' | 'mate'
  value: number
}

export interface Reply {
  uci: string
  score: Score
}

export interface Engine {
  /** The best move in the position after `moves`. Ask for one at a time. */
  reply: (fen: string, moves: readonly string[]) => Promise<Reply>
  stop: () => void
}

/** Reads the last score and the move from Stockfish's output. */
export function parseReply(lines: readonly string[]): Reply | null {
  const uci = lines.at(-1)?.match(/^bestmove ([a-h][1-8][a-h][1-8][qrbn]?)/)?.[1]
  const score = lines
    .map((line) => line.match(/^info .*\bscore (cp|mate) (-?\d+)\b(?! (?:lower|upper)bound)/))
    .findLast(Boolean)
  if (!uci || !score) return null
  return { uci, score: { type: score[1] as Score['type'], value: Number(score[2]) } }
}

const TIMEOUT = 30_000 // includes downloading the engine

/** Starts Stockfish in a worker. Call `stop` when done with it. */
export function startEngine(): Engine {
  const worker = new Worker(`${import.meta.env.BASE_URL}engine/stockfish-19-lite-single.js`)
  worker.postMessage('uci')

  return {
    reply: (fen, moves) =>
      new Promise((resolve, reject) => {
        const lines: string[] = []
        const finish = (settle: () => void) => {
          clearTimeout(timer)
          worker.onmessage = null
          worker.onerror = null
          settle()
        }
        const fail = () => finish(() => reject(new Error('The engine did not answer')))
        const timer = setTimeout(fail, TIMEOUT)
        worker.onerror = fail
        worker.onmessage = ({ data }: MessageEvent<string>) => {
          lines.push(data)
          if (!data.startsWith('bestmove')) return
          const reply = parseReply(lines)
          if (reply) finish(() => resolve(reply))
          else fail()
        }
        worker.postMessage(`position fen ${fen} moves ${moves.join(' ')}`)
        worker.postMessage('go depth 18 movetime 500')
      }),
    stop: () => worker.terminate(),
  }
}
