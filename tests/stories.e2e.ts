import { test, expect, type Page, type Locator } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.use({ baseURL: 'http://127.0.0.1:4174' })
test.beforeEach(async ({ page }) => {
  await page.goto('/ru/stories/')
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0)
})

async function drag(page: Page, source: Locator, dx: number, dy = 0) {
  const box = await source.boundingBox()
  if (!box) throw Error('Missing swipe target')
  const x = box.x + box.width / 2 - dx / 2
  const y =
    box.y +
    ((await source.getAttribute('data-step')) === 'topic' ? box.height - 16 : box.height / 2)
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + dx, y + dy, { steps: 8 })
  await page.mouse.up()
}

test('dialog contains focus, supports keys and outside dismissal, reopens on step one', async ({
  page,
}) => {
  const launch = page.getByRole('button', { name: /Первый проект/ })
  const dialog = page.getByRole('dialog')
  await launch.click()
  await expect(dialog).toHaveAccessibleName('Первый проект')
  await expect(dialog.locator('[data-step="welcome"]')).toBeFocused()
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1')
  await page.keyboard.press('ArrowRight')
  await expect(dialog.locator('[data-step="invite"]')).toBeFocused()
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '2')
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press('Tab')
    expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true)
  }
  await page.keyboard.press('Escape')
  await expect(launch).toBeFocused()
  await launch.click()
  await expect(dialog.locator('[data-step="welcome"]')).toBeVisible()
  await page.mouse.click(15, 15)
  await expect(dialog).toHaveCount(0)
  await expect(launch).toBeFocused()
})

test('custom controls, edge clicks and swipes respect the gate and nested deck', async ({
  page,
}) => {
  await page.getByRole('button', { name: /Моя лента/ }).click()
  const slide = page.locator('[data-step="topic"]')
  const next = page.getByRole('button', { name: 'Собрать ленту' })
  await expect(next).toBeDisabled()
  await page.keyboard.press('ArrowRight')
  await drag(page, slide, -180)
  const edge = async () => {
    const b = await slide.boundingBox()
    if (!b) throw Error('Missing topic')
    await page.mouse.click(b.x + b.width - 12, b.y + 30)
  }
  await edge()
  await expect(slide).toBeVisible()
  const nature = page.getByRole('button', { name: 'Природа' })
  await nature.click()
  await expect(next).toBeEnabled()
  await edge()
  const deck = page.locator('.reading-list')
  await expect(deck).toBeVisible()
  await drag(page, deck, -150)
  await expect(page.getByText('Океан изнутри')).toBeVisible()
  await drag(page, deck, -150)
  await expect(deck).toBeVisible()
  await page.getByRole('button', { name: 'Назад' }).click()
  await expect(nature).toHaveAttribute('aria-pressed', 'true')
  await drag(page, slide, -170)
  await expect(page.getByText('Океан изнутри')).toBeVisible()
  await page.getByRole('button', { name: 'Готово' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('autoplay pauses, nested Escape is local and scratching cannot advance', async ({ page }) => {
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click()
  await page.getByRole('button', { name: /Год в пути/ }).click()
  await click('Пауза')
  await click('Далее')
  await expect(page.getByText('Продолжить')).toBeVisible()
  await click('Подробнее')
  const hide = page.getByRole('button', { name: 'Свернуть' })
  await hide.focus()
  await page.keyboard.press('Escape')
  await expect(hide).toBeHidden()
  await expect(page.getByRole('button', { name: 'Подробнее' })).toBeFocused()
  await click('Далее')
  await expect(page.locator('[data-ps-part="pause"]')).toHaveCount(0)
  const coupon = page.locator('.coupon')
  await drag(page, coupon, -185)
  await expect(coupon).toHaveAttribute('data-state', 'covered')
  await click('Открыть сразу')
  await expect(coupon).toHaveAttribute('data-state', 'revealed')
  await click('Готово')
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('default controls and dialog pass accessibility checks', async ({ page }) => {
  await page.getByRole('button', { name: /Первый проект/ }).click()
  const report = await new AxeBuilder({ page }).analyze()
  expect(report.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([])
})

test.describe('phone', () => {
  test.use({ hasTouch: true, viewport: { width: 375, height: 812 } })
  test('fills viewport, supports edge taps and vertical header dismissal', async ({ page }) => {
    await page.getByRole('button', { name: /Первый проект/ }).tap()
    const dialog = page.getByRole('dialog')
    const box = await dialog.boundingBox()
    expect(box?.width).toBe(375)
    expect(box?.height).toBe(812)
    await page.touchscreen.tap(359, 590)
    await expect(page.locator('[data-step="invite"]')).toBeVisible()
    await page.touchscreen.tap(12, 590)
    await expect(page.locator('[data-step="welcome"]')).toBeVisible()
    await drag(page, dialog.locator('[data-ps-part=header]'), 0, 120)
    await expect(dialog).toHaveCount(0)
  })
})
