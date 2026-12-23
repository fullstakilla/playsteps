import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test.use({ baseURL: 'http://127.0.0.1:4174' })

test('the ticket supports scratching, resetting and keyboard reveal', async ({ page }) => {
  await page.goto('/')
  const ticket = page.locator('.stack')
  await expect(page.locator('astro-island[ssr] .stack')).toHaveCount(0)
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
  await page.getByRole('button', { name: /Copy install command/ }).click()
  await expect(page.locator('body')).toHaveAttribute('data-clipboard', 'npm install playsteps')
  await page.getByRole('link', { name: 'Try components' }).click()
  await expect(page.locator('astro-island[ssr] .lab')).toHaveCount(0)
  const preview = page.locator('.preview')
  for (const name of ['CardDeck', 'ScratchReveal', 'Guess', 'DrillDown']) {
    await page.getByRole('button', { name: new RegExp('^' + name) }).click()
    await expect(page.locator('.source pre:visible')).toContainText('<' + name + '.Root')
    await click('Copy JSX')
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

test('mobile navigation connects both languages, the guide and the gallery', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')
  const toggle = page.getByRole('button', { name: 'Toggle navigation' })
  await toggle.click()
  await page.keyboard.press('Escape')
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await toggle.click()
  await page.getByRole('link', { name: 'Русский' }).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Добавьте')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
  await page.getByRole('link', { name: 'Начать' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Быстрый старт')
  await page.getByRole('link', { name: 'Попробуйте компоненты' }).click()
  await page.getByRole('link', { name: 'Открыть Playground' }).click()
  await expect(page.getByRole('article', { name: 'Год в пути' })).toBeVisible()
  await page.getByRole('link', { name: 'PlaySteps', exact: true }).click()
  await expect(page).toHaveURL('/')
})

test('homepage controls and highlighted examples pass automated accessibility checks', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Try components' }).click()
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0)
  const report = await new AxeBuilder({ page }).analyze()
  expect(report.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([])
})
