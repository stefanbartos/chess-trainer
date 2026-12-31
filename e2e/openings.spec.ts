import { expect, type Page, test } from '@playwright/test'

const status = (page: Page) => page.getByRole('status')

async function play(page: Page, ...moves: string[]) {
  const input = page.getByRole('textbox')
  for (const move of moves) {
    await expect(status(page)).not.toHaveText('The other side is moving')
    await input.fill(move)
    await input.press('Enter')
    await page.clock.runFor(600) // the other side's reply
  }
}

const alapin = ['c5', 'Nf6', 'Nd5', 'cxd4', 'Nc6', 'd6']

test('learns a line, recalls it and reviews it when it is due', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-03-01T10:00:00') })
  await page.goto('./#/openings')
  await expect(page.getByRole('link', { name: /to review/ })).toHaveCount(0)
  await page.getByRole('link', { name: 'Sicilian Defence' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused()
  await page.getByRole('link', { name: 'Learn: Alapin Variation' }).click()

  await page.clock.runFor(600) // White's first move
  await expect(status(page)).toHaveText('Play c5')
  await play(page, ...alapin)
  await page.getByRole('button', { name: 'Play it from memory' }).click()

  await page.clock.runFor(600) // White's first move
  await play(page, ...alapin)
  await expect(status(page)).toHaveText('Perfect, no mistakes!')
  await expect(page.getByText('Next review: March 4, 2026')).toBeVisible()

  await page.goto('./#/openings')
  await expect(page.getByText('1 of 2 lines learned')).toBeVisible()
  await expect(page.getByRole('link', { name: /to review/ })).toHaveCount(0)

  await page.clock.setSystemTime(new Date('2026-03-04T08:00:00'))
  await page.reload()
  await page.getByRole('link', { name: '1 line to review' }).click()
  await page.clock.runFor(600) // White's first move
  await play(page, ...alapin)
  await expect(status(page)).toHaveText('Perfect, no mistakes!')
  await page.reload()
  await expect(page.getByText('Nothing to review today')).toBeVisible()
})

test('a wrong move is taken back, and the answer appears after two', async ({ page }) => {
  await page.clock.install()
  await page.goto('./#/openings/italian/quiet')
  const pawn = page.locator('cg-board piece.white.pawn')
  await expect(status(page)).toHaveText('Play e4')
  await play(page, 'e4', 'Nf3', 'Bc4', 'c3', 'd3', 'O-O')
  await page.getByRole('button', { name: 'Play it from memory' }).click()
  await expect(pawn).toHaveCount(8)

  // On the board: d2-d4 is legal, but not this opening.
  const board = page.locator('cg-board')
  const cell = (await board.boundingBox())!.width / 8
  await board.click({ position: { x: 3.5 * cell, y: 6.5 * cell } })
  await board.click({ position: { x: 3.5 * cell, y: 4.5 * cell } })
  await expect(status(page)).toHaveText('That is not the move in this line. Try again.')
  await expect(page.getByRole('img', { name: /White: .*Pawn d2/ })).toBeVisible()
  await expect(page.locator('cg-board square.last-move:visible')).toHaveCount(0)
  await expect(page.locator('.cg-shapes line')).toHaveCount(0)

  await play(page, 'a3')
  await expect(status(page)).toHaveText('That is not the move in this line. Play e4')
  await expect(page.locator('.cg-shapes line')).toHaveCount(1)
  await play(page, 'e4', 'Nf3', 'Bc4', 'c3', 'd3', 'O-O')
  await expect(status(page)).toHaveText('Finished with 2 mistakes')
})

test.describe('Slovak', () => {
  test.use({ locale: 'sk-SK' })

  test('shows names and moves in Slovak', async ({ page }) => {
    await page.goto('./#/openings/ruy-lopez')
    await expect(page.getByRole('heading', { level: 1, name: 'Španielska hra' })).toBeVisible()
    await expect(page.getByText('1. e4 e5 2. Jf3 Jc6 3. Sb5 a6')).toBeVisible()
  })
})
