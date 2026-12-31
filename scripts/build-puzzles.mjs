// Picks the puzzles the app ships from the Lichess puzzle database (CC0) and writes
// them to public/puzzles, one file per 100 rating points.
//
//   curl -O https://database.lichess.org/lichess_db_puzzle.csv.zst
//   node scripts/build-puzzles.mjs lichess_db_puzzle.csv.zst
//
// Saved progress refers to puzzles by id. Puzzles that disappear in a new run are
// skipped in reviews, so do not run this without a reason.
import { createReadStream, writeFileSync } from 'node:fs'
import { createInterface } from 'node:readline'
import { createZstdDecompress } from 'node:zlib'
import { firstBucket, lastBucket, perBucket, themes } from '../src/puzzles/selection.ts'

const source = process.argv[2]
if (!source) throw new Error('Usage: node scripts/build-puzzles.mjs <lichess_db_puzzle.csv.zst>')

const buckets = new Map()
for (let bucket = firstBucket; bucket <= lastBucket; bucket += 100) buckets.set(bucket, [])

const lines = createInterface({ input: createReadStream(source).pipe(createZstdDecompress()) })
for await (const line of lines) {
  const [id, fen, moves, rating, deviation, popularity, plays, tags] = line.split(',')
  const candidates = buckets.get(Math.floor(rating / 100) * 100)
  // Well tested puzzles that people liked. Also skips the header, which has no bucket.
  if (!candidates || deviation > 90 || popularity < 90 || plays < 500) continue
  const known = themes.filter((theme) => tags.split(' ').includes(theme))
  if (known.length) candidates.push({ id, fen, moves, rating: +rating, plays: +plays, known })
}

for (const [bucket, candidates] of buckets) {
  // Most played first, with the id as a tie-break so that the result is repeatable.
  candidates.sort((a, b) => b.plays - a.plays || (a.id < b.id ? -1 : 1))
  const queues = themes.map((theme) => candidates.filter(({ known }) => known.includes(theme)))
  const picked = new Set()
  // Take turns between themes, so that rare ones are represented too.
  while (picked.size < perBucket && queues.some((queue) => queue.length)) {
    for (const queue of queues) {
      let next = queue.shift()
      while (next && picked.has(next)) next = queue.shift()
      if (next && picked.size < perBucket) picked.add(next)
    }
  }
  const rows = [...picked]
    .sort((a, b) => a.rating - b.rating || (a.id < b.id ? -1 : 1))
    .map(({ id, fen, moves, rating, known }) => JSON.stringify([id, fen, moves, rating, known]))
  writeFileSync(`public/puzzles/${bucket}.json`, `[\n${rows.join(',\n')}\n]\n`)
  console.log(bucket, `${candidates.length} candidates, ${rows.length} picked`)
}
