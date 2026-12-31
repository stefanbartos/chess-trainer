import { expect, type Page, test } from '@playwright/test'

// Black plays Kh8, then White has Re8 mate. The rook on d1 gives a second mate on d8.
const mate = ['mate1', '6k1/5ppp/8/8/8/8/5PPP/3RR1K1 b - - 0 1', 'g8h8 e1e8', 1000, ['mateIn1']]
const fork = [
  'fork1',
  'q3k3/8/8/1N6/8/8/8/4K3 b - - 0 1',
  'e8e7 b5c7 a8b7 c7d5',
  1010,
  ['fork', 'hangingPiece'],
]

const status = (page: Page) => page.getByRole('status')

async function open(page: Page, puzzles: unknown[], path = 'tactics') {
  await page.route('**/puzzles/*.json', (route) =>
    route.fulfill({ json: route.request().url().endsWith('/1000.json') ? puzzles : [] }),
  )
  await page.clock.install({ time: new Date('2026-03-01T10:00:00') })
  await page.goto(`./#/${path}`)
}

async function play(page: Page, move: string) {
  await expect(status(page)).toBeVisible()
  await page.clock.runFor(600) // the other side's move
  await page.getByRole('textbox').fill(move)
  await page.getByRole('textbox').press('Enter')
}

test('solving raises the rating, and any checkmate is accepted', async ({ page }) => {
  await open(page, [mate])
  await expect(status(page)).toHaveText('Find the best move for White')
  await play(page, 'Rd8')
  await expect(status(page)).toHaveText('Solved!')
  await expect(page.getByText('Your rating: 1040 (+40)')).toBeVisible()
  await expect(page.getByText('Mate in 1', { exact: false }).last()).toBeVisible()

  await page.getByRole('button', { name: 'Next puzzle' }).click()
  await expect(page.getByText('You have tried every puzzle')).toBeVisible()
  await page.reload()
  await expect(page.getByText('Your puzzle rating: 1040')).toBeVisible()
})

test('a failed puzzle lowers the rating and comes back for review', async ({ page }) => {
  await open(page, [fork])
  await play(page, 'Kd1')
  await expect(status(page)).toHaveText('Not the best move. Try again.')
  await page.getByRole('button', { name: 'Show the piece' }).click()
  await expect(page.locator('.cg-shapes circle')).toHaveCount(1)
  await page.getByRole('button', { name: 'Show the move' }).click()
  await expect(page.locator('.cg-shapes line')).toHaveCount(1)
  await play(page, 'Nc7')
  await expect(status(page)).toHaveText('Good, keep going')
  await play(page, 'Nd5')
  await expect(status(page)).toHaveText('Solved with help')
  await expect(page.getByText(/Your rating: 96\d \(−\d+\)/)).toBeVisible()

  await page.clock.setSystemTime(new Date('2026-03-03T10:00:00'))
  await page.goto('./#/')
  await expect(page.getByText('To review: 1')).toBeVisible()
  await page.goto('./#/tactics')
  await page.getByRole('link', { name: '1 puzzle to review' }).click()
  await play(page, 'Nc7')
  await play(page, 'Nd5')
  await expect(status(page)).toHaveText('Solved!')
  await expect(page.getByText(/Next review: March \d+, 2026/)).toBeVisible()
  await page.reload()
  await expect(page.getByText('Nothing to review today')).toBeVisible()
})

test('filters by theme and remembers it', async ({ page }) => {
  await open(page, [mate, fork])
  await page.getByLabel('Theme').selectOption('Fork')
  await expect(page.getByRole('img', { name: /Knight b5/ })).toBeVisible()
  await page.reload()
  await expect(page.getByLabel('Theme')).toHaveValue('fork')
  await expect(page.getByRole('img', { name: /Knight b5/ })).toBeVisible()
})

test('can retry when puzzles do not load', async ({ page }) => {
  await page.route('**/puzzles/*.json', (route) => route.abort())
  await page.goto('./#/tactics')
  await expect(page.getByRole('alert')).toContainText('could not be loaded')
  await page.unroute('**/puzzles/*.json')
  await page.getByRole('button', { name: 'Try again' }).click()
  // This is a real puzzle from the published files.
  await expect(status(page)).toHaveText(/^Find the best move for (White|Black)$/)
})
