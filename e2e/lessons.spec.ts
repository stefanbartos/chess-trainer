import { expect, type Page, test } from '@playwright/test'

const status = (page: Page) => page.getByRole('status')

async function play(page: Page, move: string) {
  await page.getByRole('textbox').fill(move)
  await page.getByRole('textbox').press('Enter')
}

test('goes through a lesson and marks it as completed', async ({ page }) => {
  await page.goto('./#/lessons')
  await page.getByRole('link', { name: 'Bishop' }).click()
  await expect(page.getByText('Step 1 of 3')).toBeVisible()
  await expect(page.locator('.cg-shapes circle')).toHaveCount(1) // the marked square
  await play(page, 'Bg5')
  await expect(status(page)).toContainText('Right!')

  await page.getByRole('button', { name: 'Continue' }).click()
  await expect(page.getByText('Take the knight with the bishop.')).toBeFocused()
  await play(page, 'Be3')
  await expect(status(page)).toHaveText('Not this move. Read the task and try again.')
  await play(page, 'Kf2')
  await expect(status(page)).toHaveText('Not this move. Follow the arrow.')
  await expect(page.locator('.cg-shapes line')).toHaveCount(1)
  await play(page, 'Bxb4')
  await page.getByRole('button', { name: 'Continue' }).click()
  await play(page, 'Bxa3')
  await expect(page.getByText('Lesson finished')).toBeVisible()

  await page.getByRole('link', { name: 'Next lesson: Queen' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Queen' })).toBeVisible()
  await expect(page.getByText('Step 1 of 3')).toBeVisible()
  await page.getByRole('link', { name: 'All lessons' }).click()
  await expect(page.getByText('✓ Completed')).toHaveCount(1)
})

test('a step can have several moves, with answers from the other side', async ({ page }) => {
  await page.goto('./#/lessons/en-passant')
  await play(page, 'exd6')
  await page.getByRole('button', { name: 'Continue' }).click()
  await play(page, 'e5')
  await expect(page.getByRole('img', { name: /Black: .*Pawn d5/ })).toBeVisible()
  await play(page, 'exd6')
  await expect(page.getByText('Lesson finished')).toBeVisible()
})
