import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test.use({ baseURL: 'http://127.0.0.1:4174' })

test('onboarding respects choices, scratch and keyboard reveal, then leads to code', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page.locator('astro-island[ssr] .stack')).toHaveCount(0)
  await page.getByRole('button', { name: 'Try onboarding' }).click()
  const dialog = page.getByRole('dialog', { name: 'Your first adventure' })
  const button = (name: string) => dialog.getByRole('button', { name, exact: true })
  const progress = dialog.getByRole('progressbar')
  await expect(progress).toHaveAttribute('aria-valuemax', '4')
  await page.keyboard.press('ArrowRight')
  await expect(button('Get my ticket')).toBeDisabled()
  await page.keyboard.press('ArrowRight')
  await expect(progress).toHaveAttribute('aria-valuenow', '2')
  await button('Ocean').click()
  await button('Get my ticket').click()
  await expect(button('Continue')).toBeDisabled()
  const ticket = dialog.locator('.ticket')
  const cover = ticket.locator('.foil')
  await expect(cover).toBeVisible()
  const box = await cover.boundingBox()
  if (!box) throw Error('Missing scratch surface')
  await page.mouse.move(box.x + 6, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width - 6, box.y + box.height / 2, { steps: 10 })
  await page.mouse.up()
  await expect(cover).toBeHidden()
  await ticket.getByRole('button', { name: 'Try again' }).click()
  await expect(cover).toBeVisible()
  await ticket.getByRole('button', { name: 'Reveal instantly' }).press('Enter')
  await expect(cover).toBeHidden()
  await expect(button('Try again')).toBeFocused()
  await expect(ticket).toContainText('Great Barrier Reef')
  await expect(button('Continue')).toBeEnabled()
  await button('Back').click()
  await expect(button('Ocean')).toHaveAttribute('aria-pressed', 'true')
  await button('Space').click()
  await button('Get my ticket').click()
  await expect(cover).toBeVisible()
  await expect(button('Continue')).toBeDisabled()
  await button('Reveal instantly').click()
  await button('Continue').click()
  await expect(dialog.getByRole('heading', { name: 'Rings of Saturn' })).toBeVisible()
  await button('View code').click()
  await expect(dialog).toHaveCount(0)
  await expect(page.locator('#stories')).toBeFocused()
  await expect(page.locator('#stories')).toBeInViewport()
  await page.getByRole('button', { name: 'Replay story' }).click()
  await expect(progress).toHaveAttribute('aria-valuenow', '1')
  await button('Let’s go').click()
  await expect(button('Get my ticket')).toBeDisabled()
})

test('the Russian cover opens a full-screen story and restores focus on dismissal', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 667 })
  await page.goto('/ru/')
  await expect(page.locator('astro-island[ssr] .stack')).toHaveCount(0)
  const cover = page.getByRole('button', { name: /Ваше первое путешествие/ })
  await cover.click()
  const dialog = page.getByRole('dialog')
  const click = (name: string) => dialog.getByRole('button', { name }).click()
  await expect(dialog).toHaveCSS('width', '375px')
  await click('Поехали')
  await click('Природа')
  await click('Получить билет')
  await click('Открыть сразу')
  await click('Дальше')
  await expect(dialog.getByRole('heading')).toHaveText('Долина тюльпанов')
  await page.keyboard.press('Escape')
  await expect(cover).toBeFocused()
  await expect(page.getByRole('button', { name: 'Пройти онбординг' })).toBeVisible()
})

test('the four live examples stay in sync with their JSX and reset', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text: string) => {
          document.body.dataset.clipboard = text
        },
      },
    })
  })
  await page.goto('/')
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click()
  await page.getByRole('link', { name: 'View code' }).click()
  await page.locator('#stories').getByRole('button', { name: 'Copy JSX' }).click()
  await expect(page.locator('body')).toHaveAttribute(
    'data-clipboard',
    /^import \{ Stories \} from 'playsteps'[\s\S]*<Stories.Slide id="ticket">/,
  )
  await page.getByRole('link', { name: 'Components', exact: true }).click()
  await expect(page.locator('astro-island[ssr] .lab')).toHaveCount(0)
  const preview = page.locator('.preview')
  for (const name of ['CardDeck', 'ScratchReveal', 'Guess', 'DrillDown']) {
    await page.getByRole('button', { name: new RegExp('^' + name) }).click()
    await expect(page.locator('.lab .source pre:visible')).toContainText('<' + name + '.Root')
    await page.locator('.lab').getByRole('button', { name: 'Copy JSX' }).click()
    await expect(page.locator('body')).toHaveAttribute(
      'data-clipboard',
      new RegExp('^import \\{ ' + name + " \\} from 'playsteps'\\n\\nexport function Example"),
    )
    switch (name) {
      case 'CardDeck':
        await click('Next card')
        await click('Flip card')
        await expect(preview).toContainText('A ripple across the sea.')
        await click('Restart preview')
        await expect(preview.getByText('Orbit', { exact: true })).toBeVisible()
        break
      case 'ScratchReveal':
        await click('Reveal')
        await expect(preview.locator('.discount')).toHaveAttribute('data-state', 'revealed')
        await click('Reset')
        await expect(preview.locator('.discount')).toHaveAttribute('data-state', 'covered')
        break
      case 'Guess':
        await page.getByRole('slider').press('ArrowRight')
        await click('Check')
        await expect(preview).toContainText('Your guess was 26')
        await click('Try again')
        await expect(page.getByRole('slider')).toHaveValue('25')
        break
      case 'DrillDown':
        await click('128 projects')
        await expect(preview.getByText(/86 personal/)).toBeVisible()
        await click('Close details')
        await expect(preview.getByText(/86 personal/)).toBeHidden()
    }
  }
  expect(errors).toEqual([])
})

test('mobile navigation connects both languages, the guide and the builder', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')
  const toggle = page.getByRole('button', { name: 'Toggle navigation' })
  await toggle.click()
  await page.keyboard.press('Escape')
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await toggle.click()
  await page.getByRole('link', { name: 'Русский' }).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Онбординг')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
  await page.getByRole('link', { name: 'Начать' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Быстрый старт')
  await expect(page.locator('pre').first()).toContainText('import { Stories }')
  await page.getByRole('link', { name: 'Попробуйте компоненты' }).click()
  await page.getByRole('link', { name: 'Открыть Playground' }).click()
  await expect(page.getByRole('article', { name: 'Знакомство' })).toBeVisible()
  await page.getByRole('link', { name: 'PlaySteps', exact: true }).click()
  await expect(page).toHaveURL('/ru/')
})

test('homepage controls and highlighted examples pass automated accessibility checks', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Components', exact: true }).click()
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0)
  const report = await new AxeBuilder({ page }).analyze()
  expect(report.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([])
  await page.getByRole('button', { name: 'Try onboarding' }).click()
  await page.getByRole('button', { name: 'Let’s go' }).click()
  const storyReport = await new AxeBuilder({ page }).analyze()
  expect(storyReport.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([])
})
