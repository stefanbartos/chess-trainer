import { expect, type Page, test } from '@playwright/test'

const status = (page: Page) => page.getByRole('status')

/** Presses a square on a board seen from White's side. */
async function press(page: Page, square: string) {
  const board = page.locator('cg-board')
  const { width } = (await board.boundingBox())!
  const cell = width / 8
  const position = {
    x: (square.charCodeAt(0) - 97 + 0.5) * cell,
    y: (8 - Number(square[1]) + 0.5) * cell,
  }
  if (test.info().project.use.hasTouch) await board.tap({ position })
  else await board.click({ position })
}

async function type(page: Page, ...moves: string[]) {
  const input = page.getByRole('textbox')
  for (const move of moves) {
    await input.fill(move)
    await input.press('Enter')
    await expect(input).toHaveValue('')
  }
}

test('plays by pressing squares, undoes and remembers the position', async ({ page }) => {
  await page.goto('./#/board')
  await press(page, 'e2')
  await press(page, 'e4')
  await expect(status(page)).toHaveText('e4 – Black to move')
  await press(page, 'g8')
  await press(page, 'f6')
  await expect(status(page)).toHaveText('Nf6 – White to move')

  await page.reload()
  await expect(status(page)).toHaveText('Nf6 – White to move')
  await expect(page.getByRole('img', { name: /Black: .*Knight f6/ })).toBeVisible()

  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(status(page)).toHaveText('e4 – Black to move')
})

test('labels the squares inside the board', async ({ page }) => {
  await page.goto('./#/board')
  const board = (await page.locator('cg-board').boundingBox())!
  const label = (await page.locator('coords.files coord').last().boundingBox())!
  expect(label.x + label.width).toBeCloseTo(board.x + board.width, 0)
  expect(label.y + label.height).toBeCloseTo(board.y + board.height, 0)
})

test('drags a piece with the mouse', async ({ page, isMobile }) => {
  test.skip(isMobile, 'mouse only')
  await page.goto('./#/board')
  const box = (await page.locator('cg-board').boundingBox())!
  const cell = box.width / 8
  await page.mouse.move(box.x + 3.5 * cell, box.y + 6.5 * cell)
  await page.mouse.down()
  await page.mouse.move(box.x + 3.5 * cell, box.y + 4.5 * cell, { steps: 5 })
  await page.mouse.up()
  await expect(status(page)).toHaveText('d4 – Black to move')
})

test('asks for a piece when promoting, and cancelling takes the move back', async ({ page }) => {
  await page.goto('./#/board')
  await type(page, 'a4', 'b5', 'axb5', 'a6', 'bxa6', 'Bb7', 'axb7', 'h6')
  const dialog = page.getByRole('dialog', { name: 'Promote the pawn to' })

  await press(page, 'b7')
  await press(page, 'a8')
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(status(page)).toHaveText('h6 – White to move')

  await press(page, 'b7')
  await press(page, 'a8')
  await dialog.getByRole('button', { name: 'Knight' }).click()
  await expect(status(page)).toHaveText('bxa8=N – Black to move')
})

test('typed moves: errors are explained and checkmate ends the game', async ({ page }) => {
  await page.goto('./#/board')
  await page.getByRole('textbox').fill('e5')
  await page.getByRole('textbox').press('Enter')
  await expect(page.getByRole('alert')).toHaveText(/not possible/)
  await page.getByRole('textbox').fill('')
  await type(page, 'f3', 'e5', 'g4', 'Qh4')
  await expect(status(page)).toHaveText('Qh4# – Checkmate, Black wins')
})

test.describe('Slovak', () => {
  test.use({ locale: 'sk-SK' })

  test('uses Slovak piece letters', async ({ page }) => {
    await page.goto('./#/board')
    await type(page, 'Jf3', 'e5')
    await expect(page.getByRole('list', { name: 'Ťahy' })).toHaveText('Jf3 e5')
  })
})

test('exports progress and restores it after confirmation', async ({ page }) => {
  await page.goto('./#/board')
  await type(page, 'e4', 'c5')
  await expect(status(page)).toHaveText('c5 – White to move')

  await page.goto('./#/settings')
  const downloading = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export' }).click()
  const download = await downloading
  expect(download.suggestedFilename()).toMatch(/^chess-trainer-\d{4}-\d\d-\d\d\.json$/)
  const file = test.info().outputPath('backup.json')
  await download.saveAs(file)

  await page.goto('./#/board')
  await page.getByRole('button', { name: 'Start over' }).click()
  await expect(status(page)).toHaveText('White to move')

  await page.goto('./#/settings')
  const picker = page.getByLabel('Import a backup')
  await picker.setInputFiles({
    name: 'x.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{}'),
  })
  await expect(status(page)).toHaveText(/not a Chess Trainer backup/)

  const dialog = page.getByRole('dialog')
  await picker.setInputFiles(file)
  await dialog.getByRole('button', { name: 'Cancel' }).click()
  await page.goto('./#/board')
  await expect(status(page)).toHaveText('White to move')

  await page.goto('./#/settings')
  await picker.setInputFiles(file)
  await dialog.getByRole('button', { name: 'Replace' }).click()
  await expect(status(page)).toHaveText('Your progress was restored.')
  await page.goto('./#/board')
  await expect(status(page)).toHaveText('c5 – White to move')
})
