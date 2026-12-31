import { expect, type Page, test } from '@playwright/test'

const status = (page: Page) => page.getByRole('status')

async function play(page: Page, ...moves: string[]) {
  for (const move of moves) {
    await expect(status(page)).toHaveText('Your move', { timeout: 10_000 })
    await page.getByRole('textbox').fill(move)
    await page.getByRole('textbox').press('Enter')
  }
}

// These use the real engine. The black king is too far away, whatever it plays.
test('promotes against the computer and remembers it', async ({ page }) => {
  await page.goto('./#/endgames')
  await page.getByRole('link', { name: 'Rule of the square' }).click()
  await play(page, 'a5', 'a6', 'a7', 'a8=Q')
  await expect(status(page)).toHaveText('Well done, the pawn promoted!', { timeout: 10_000 })

  await page.getByRole('link', { name: 'Next: King in front of the pawn' }).click()
  await expect(status(page)).toHaveText('Your move')
  await expect(page.getByRole('list', { name: 'Moves' })).toHaveCount(0)
  await page.getByRole('link', { name: 'All endgames' }).click()
  await expect(page.getByText('✓ Completed')).toHaveCount(1)
})

test('takes back a move together with the answer', async ({ page }) => {
  await page.goto('./#/endgames/two-rooks')
  await play(page, 'Rh4')
  await expect(status(page)).toHaveText('Your move', { timeout: 10_000 })
  await expect(page.getByRole('list', { name: 'Moves' })).toHaveText(/^Rh4 K\w\d$/)
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(page.getByRole('list', { name: 'Moves' })).toHaveCount(0)
  await play(page, 'Ra4')
  await expect(page.getByRole('list', { name: 'Moves' })).toHaveText(/^Ra4/)
})

test('explains when the engine does not load, and can retry', async ({ page }) => {
  await page.route('**/engine/*', (route) => route.abort())
  await page.goto('./#/endgames/two-rooks')
  await play(page, 'Rh4')
  await expect(page.getByRole('alert').filter({ hasText: 'could not be started' })).toBeVisible()
  await page.unroute('**/engine/*')
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(status(page)).toHaveText('Your move', { timeout: 10_000 })
})
