import { expect, test } from '@playwright/test'

test('adjusting the threshold repeatedly keeps the slider focused and the example open', async ({
  page,
}) => {
  await page.goto('/gallery/?variant=scratchreveal')
  const threshold = page.getByRole('slider', { name: /Порог открытия/ })
  await threshold.focus()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowRight')
  await expect(page).toHaveURL(/variant=scratchreveal$/)
  await expect(threshold).toHaveValue('42')
  await expect(threshold).toBeFocused()
})

test('the reward meter stays below 100% until the cover is actually removed', async ({ page }) => {
  await page.goto('/gallery/?variant=cafe')
  await page.getByRole('button', { name: 'Забрать подарок' }).click()
  // One edge-to-edge stroke with a 54px brush clears ~39.7% of a 136px cover.
  // Keep the test surface independent of the responsive card's aspect ratio.
  await page.addStyleTag({ content: '.ticket .foil {height:136px}' })
  const cover = page.locator('.foil')
  await expect(cover).toBeVisible()
  const box = await cover.boundingBox()
  if (!box) throw Error('Missing cover')
  const y = box.y + 69
  await page.mouse.move(box.x + 6, y)
  await page.mouse.down()
  await page.mouse.move(box.x - 6, y)
  await page.mouse.move(box.x + box.width + 6, y)
  await page.mouse.up()
  const meter = page.locator('.scratch-meter')
  // The estimate can vary by one sampled row across browser engines.
  await expect(meter).toHaveText(/^9[7-9]%$/)
  await expect(cover).toBeVisible()
  await page.getByRole('button', { name: 'Открыть сразу' }).click()
  await expect(meter).toHaveText('Готово')
  await expect(cover).not.toBeVisible()
})
