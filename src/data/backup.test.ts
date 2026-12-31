import { describe, expect, it } from 'vitest'
import { makeBackup, parseBackup } from './backup'

const backup = makeBackup([{ id: 'free', moves: ['e2e4', 'c7c5'] }], new Date(0))
const variant = (change: object) => JSON.stringify({ ...backup, ...change })

describe('parseBackup', () => {
  it('reads back what was exported', () => {
    expect(parseBackup(JSON.stringify(backup))).toEqual(backup)
  })

  it.each([
    ['text that is not JSON', 'nope'],
    ['JSON that is not an object', 'null'],
    ['a file from another app', variant({ app: 'other' })],
    ['a bad date', variant({ exportedAt: 'yesterday' })],
    ['missing progress', variant({ boards: undefined })],
    ['illegal moves', variant({ boards: [{ id: 'free', moves: ['e2e5'] }] })],
    ['duplicate boards', variant({ boards: [backup.boards[0], backup.boards[0]] })],
  ])('rejects %s', (_, text) => {
    expect(parseBackup(text)).toBe('invalid')
  })

  it('recognises a backup from a newer version of the app', () => {
    expect(parseBackup(variant({ version: 2 }))).toBe('tooNew')
  })
})
