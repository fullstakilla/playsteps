import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test('scratching inside a deck reveals the answer without swiping the card', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Проверить' }).click()
  const cover = page.getByTestId('foil')
  await expect(cover).toBeVisible()
  const b = await cover.boundingBox()
  if (!b) throw Error('Missing cover')
  const { x, y, width, height } = b
  // Sample a blank patch of the rendered layer, away from text.
  async function redChannel() {
    const image = await cover.screenshot({ scale: 'css' })
    return page.evaluate(async (encoded) => {
      const img = new Image()
      img.src = 'data:image/png;base64,' + encoded
      await img.decode()
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      if (!ctx) throw Error('Missing canvas')
      ctx.drawImage(img, 0, 0)
      return ctx.getImageData(68, 16, 1, 1).data[0] ?? 0
    }, image.toString('base64'))
  }
  expect(await redChannel()).toBeLessThan(160)
  await page.mouse.move(x + width - 6, y + 14)
  await page.mouse.down()
  await page.mouse.move(x + 5, y + 14, { steps: 10 })
  await page.mouse.up()
  await expect(cover).toBeVisible()
  expect(await redChannel()).toBeGreaterThan(210)
  await expect(page.getByText('Маршрут 1 из 2')).toBeVisible()
  for (let n = 0; n < 6 && (await cover.isVisible()); n++) {
    const row = y + (height * (n + 1)) / 7
    await page.mouse.move(x + 6, row)
    await page.mouse.down()
    await page.mouse.move(x + width - 5, row, { steps: 12 })
    await page.mouse.up()
  }
  await expect(cover).not.toBeVisible()
  await expect(page.getByText('Маршрут 1 из 2')).toBeVisible()
  await page.mouse.move(x + width - 5, y + 30)
  await page.mouse.down()
  await page.mouse.move(x + 8, y + 30, { steps: 10 })
  await page.mouse.up()
  await expect(page.getByText('Маршрут 2 из 2')).toBeVisible()
})
test('a keyboard user can reveal, open details, go back and restart on a narrow screen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 340, height: 780 })
  await page.goto('/')
  const press = async (name: string) =>
    page.getByRole('button', { name, exact: true }).press('Enter')
  await press('Проверить')
  await press('Открыть сразу')
  await press('Перевернуть')
  await press('Подробнее')
  await page.getByRole('button', { name: 'Свернуть' }).press('Escape')
  await expect(page.getByRole('button', { name: 'Подробнее' })).toBeFocused()
  await press('Второй путь →')
  await press('К итогам →')
  await press('Подробнее')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(340)
  await press('← Назад')
  await expect(page.getByText('Маршрут 2 из 2')).toBeVisible()
  await press('← Назад')
  await expect(page.getByText('3 ч 15 мин')).toBeVisible()
  await press('Второй путь →')
  await press('К итогам →')
  await press('Ещё раз')
  await expect(page.locator('[data-step="estimate"]')).toBeFocused()
  await expect(page.getByRole('slider')).toHaveValue('25')
})
test('playground passes automated accessibility checks', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('heading').waitFor()
  const report = await new AxeBuilder({ page }).analyze()
  expect(report.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([])
})
test.describe('touch input', () => {
  test.use({ hasTouch: true, viewport: { width: 375, height: 812 } })
  test('repeated taps on one spot do not count as new area', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Проверить' }).tap()
    const cover = page.getByTestId('foil')
    await expect(cover).toBeVisible()
    const b = await cover.boundingBox()
    if (!b) throw Error('Missing cover')
    const tap = (x: number, y: number) => page.touchscreen.tap(b.x + x, b.y + y)
    for (let j = 0; j < 20; j++) await tap(22, 22)
    await expect(cover).toBeVisible()
    for (let y = 22; y < b.height && (await cover.isVisible()); y += 40) {
      for (let x = 22; x < b.width && (await cover.isVisible()); x += 40) await tap(x, y)
    }
    await expect(cover).not.toBeVisible()
    await expect(page.getByText('Маршрут 1 из 2')).toBeVisible()
  })
})
