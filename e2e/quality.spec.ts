import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const pages = [
  '',
  'tactics',
  'lessons',
  'lessons/rook',
  'openings',
  'openings/italian',
  'openings/italian/quiet',
  'endgames',
  'endgames/lucena',
  'board',
  'settings',
]

for (const colorScheme of ['light', 'dark'] as const) {
  test(`pages have no accessibility problems, ${colorScheme}`, async ({ page }) => {
    test.setTimeout(45_000)
    await page.emulateMedia({ colorScheme })
    for (const path of pages) {
      await page.goto(`./#/${path}`)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      if (/\/|board|tactics/.test(path) && path !== 'openings/italian') {
        await expect(page.locator('cg-board piece').first()).toBeVisible()
      }
      const { violations } = await new AxeBuilder({ page }).analyze()
      const summary = violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)
      expect(summary, path).toEqual([])
    }
  })
}

test.describe('offline', () => {
  test.use({ serviceWorkers: 'allow' })

  test('works without a connection after the first visit', async ({
    page,
    context,
    browserName,
  }) => {
    test.skip(browserName !== 'chromium', 'Playwright can only take Chromium offline this way')
    await page.goto('./')
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined))
    await context.setOffline(true)
    await page.reload()
    await page.getByRole('navigation').getByRole('link', { name: 'Tactics' }).click()
    await expect(page.getByRole('status')).toHaveText(/Find the best move/)

    await page.goto('./#/endgames/two-rooks')
    await page.getByRole('textbox').fill('Rh4')
    await page.getByRole('textbox').press('Enter')
    await expect(page.getByRole('list', { name: 'Moves' })).toHaveText(/^Rh4 K/, {
      timeout: 10_000,
    })
  })
})

test('counts training days on the home page', async ({ page }) => {
  await page.goto('./#/lessons/stalemate')
  for (const move of ['Qc8', 'Qg7']) {
    await page.getByRole('textbox').fill(move)
    await page.getByRole('textbox').press('Enter')
    if (move === 'Qc8') await page.getByRole('button', { name: 'Continue' }).click()
  }
  await expect(page.getByText('Lesson finished')).toBeVisible()
  await page.goto('./#/')
  await expect(page.getByText('Training streak: 1 day')).toBeVisible()
})
