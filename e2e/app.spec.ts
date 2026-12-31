import { expect, test } from '@playwright/test'

test.describe('Slovak browser', () => {
  test.use({ locale: 'sk-SK' })

  test('follows the system language until another one is chosen', async ({ page }) => {
    await page.goto('./')
    await expect(page.locator('html')).toHaveAttribute('lang', 'sk')
    await expect(page.getByRole('link', { name: 'Koncovky' }).first()).toBeVisible()

    await expect(page.getByLabel('Jazyk')).toHaveValue('system')

    await page.getByLabel('Jazyk').selectOption('en')
    await expect(page).toHaveTitle(/Chess Trainer/)
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page.getByRole('link', { name: 'Endgames' }).first()).toBeVisible()

    await page.getByLabel('Language').selectOption('system')
    await expect(page.locator('html')).toHaveAttribute('lang', 'sk')
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('lang', 'sk')
  })

  test('no page is wider than the screen', async ({ page }) => {
    for (const path of [
      '',
      'tactics',
      'lessons',
      'lessons/castling',
      'openings',
      'openings/italian',
      'openings/italian/quiet',
      'endgames',
      'endgames/lucena',
      'board',
      'settings',
      'nope',
    ]) {
      await page.goto(`./#/${path}`)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(overflow, path).toBe(0)
    }
  })
})

test('switches when the system language changes', async ({ page }) => {
  await page.goto('./')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'languages', { value: ['sk-SK'], configurable: true })
    window.dispatchEvent(new Event('languagechange'))
  })
  await expect(page.locator('html')).toHaveAttribute('lang', 'sk')
  await expect(page.getByRole('link', { name: 'Koncovky' }).first()).toBeVisible()
})

test('navigation marks the current page, moves focus and survives a refresh', async ({ page }) => {
  await page.goto('./')
  const nav = page.getByRole('navigation')
  for (const name of ['Tactics', 'Lessons']) {
    await nav.getByRole('link', { name }).click()
    await expect(page.getByRole('heading', { level: 1, name })).toBeFocused()
    await expect(nav.getByRole('link', { name })).toHaveAttribute('aria-current', 'page')
  }
  await page.reload()
  await expect(page.getByRole('heading', { level: 1, name: 'Lessons' })).toBeVisible()
})

test('theme follows the device until overridden', async ({ page }) => {
  const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor)
  const light = 'rgb(246, 245, 241)'
  const dark = 'rgb(22, 26, 24)'

  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('./#/settings')
  await expect.poll(background).toBe(light)
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect.poll(background).toBe(dark)

  await page.getByLabel('Light').check()
  await expect.poll(background).toBe(light)
  await page.reload()
  await expect(page.getByLabel('Light')).toBeChecked()
  await expect.poll(background).toBe(light)

  await page.getByLabel('Same as device').check()
  await expect.poll(background).toBe(dark)
})

test('skip link moves focus to the content without changing the page', async ({ page }) => {
  await page.goto('./#/settings')
  const link = page.getByRole('link', { name: 'Skip to content' })
  await link.focus()
  await link.press('Enter')
  await expect(page.getByRole('main')).toBeFocused()
  await expect(page).toHaveURL(/#\/settings$/)
})
