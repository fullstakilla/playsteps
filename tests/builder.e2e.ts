import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

test.use({ baseURL: 'http://127.0.0.1:4174' })

async function openBuilder(page: Page, path = '/playground/') {
  await page.goto(path)
  await expect(page.locator('.pb-preview')).toBeVisible()
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0)
  return {
    preview: page.locator('.pb-preview'),
    slides: page.locator('.pb-list button'),
    button: (name: string) => page.getByRole('button', { name, exact: true }),
    field: (name: string) => page.getByRole('textbox', { name, exact: true }),
    dialog: page.getByRole('dialog'),
  }
}

test('live edits and slide order survive undo, redo, template changes and reload', async ({
  page,
}) => {
  const { preview, slides, button, field, dialog } = await openBuilder(page)
  await field('Title').fill('Your first trek')
  await expect(preview.getByRole('heading')).toHaveText('Your first trek')
  await button('#24213c').click()
  await expect(preview).toHaveCSS('background-color', 'rgb(36, 33, 60)')
  await button('Duplicate slide').click()
  await field('Title').fill('Revisit')
  await button('Move up').click()
  await expect(slides.first()).toHaveAccessibleName(/Revisit/)
  await button('Delete slide').click()
  await expect(slides.first()).toHaveAccessibleName(/Your first trek/)
  await button('Undo').click()
  await expect(slides).toHaveCount(5)
  await button('Redo').click()
  await expect(slides).toHaveCount(4)
  await button('Templates').click()
  await dialog.getByRole('button', { name: /New story/ }).click()
  await expect(slides).toHaveCount(1)
  await expect(button('Delete slide')).toBeDisabled()
  await button('Undo').click()
  await page.reload()
  await expect(preview.getByRole('heading')).toHaveText('Your first trek')
  await expect(slides).toHaveCount(4)
})

test('insert a required reward and play the edited story with real navigation gates', async ({
  page,
}) => {
  const { preview, dialog, button, field } = await openBuilder(page)
  await button('Templates').click()
  await dialog.getByRole('button', { name: /A year in motion/ }).click()
  await button('Add slide').click()
  await dialog.getByRole('button', { name: /ScratchReveal/ }).click()
  await field('Reward').fill('One more mile')
  await expect(preview.locator('.ps-next')).toBeDisabled()
  await button('Reveal instantly').click()
  await expect(preview.locator('.ps-next')).toBeEnabled()
  await button('Play story').click()
  await dialog.getByRole('button', { name: 'Let’s go' }).click()
  const next = dialog.locator('.ps-next')
  await expect(next).toBeDisabled()
  await dialog.getByRole('button', { name: 'Reveal instantly' }).click()
  await expect(dialog.getByText('One more mile')).toBeVisible()
  await next.click()
  await expect(dialog.getByRole('heading')).toHaveText('How many trips?')
  await expect(next).toBeDisabled()
  await dialog.getByRole('button', { name: 'Check' }).click()
  await expect(next).toBeEnabled()
  await page.keyboard.press('Escape')
  await expect(button('Play story')).toBeFocused()
})

test('live updates preserve flipped cards, open details and the selected Flow branch', async ({
  page,
}) => {
  const { preview, button, field, slides, dialog } = await openBuilder(page)
  await button('Templates').click()
  await dialog.getByRole('button', { name: /A year in motion/ }).click()
  await slides.nth(3).click()
  await page.getByLabel('Require a card flip').check()
  await expect(preview.locator('.ps-next')).toBeDisabled()
  await button('Next card').click()
  await button('Flip card').click()
  await field('Back 2').fill('A secret')
  await expect(preview.getByText('A secret')).toBeVisible()
  await expect(preview.locator('.ps-next')).toBeEnabled()
  await button('Add card').click()
  await button('Remove item 1').click()
  await expect(preview.getByText('Rome')).toBeVisible()
  await slides.nth(2).click()
  await button('Show details').click()
  await field('Details').fill('The route')
  await expect(preview).toContainText('The route')
  await button('Change component DrillDown').click()
  await dialog.getByRole('button', { name: /Flow/ }).click()
  await button('Add option').click()
  await field('Choice 3').fill('Forest')
  await button('Forest').click()
  await field('Result 3').fill('Pack a tent')
  await expect(preview).toContainText('Pack a tent')
  await expect(preview.locator('.ps-next')).toBeEnabled()
  await button('Change choice').click()
  await expect(preview.locator('.ps-next')).toBeDisabled()
})

test('automatic timing applies in the player only', async ({ page }) => {
  const { button, dialog, preview } = await openBuilder(page)
  await page.getByLabel('Auto-advance').check()
  await page.getByRole('slider', { name: /After/ }).press('Home')
  await button('Play story').click()
  await expect(dialog.getByRole('heading')).toHaveText('Where to next?')
  const next = dialog.locator('.ps-next')
  await expect(next).toBeDisabled()
  await dialog.getByRole('button', { name: 'The sea' }).click()
  await next.click()
  await dialog.getByRole('button', { name: 'Reveal instantly' }).click()
  await next.click()
  await dialog.getByRole('button', { name: 'Finish' }).click()
  await expect(dialog).toHaveCount(0)
  await expect(preview.getByRole('heading')).toHaveText('Welcome aboard!')
})

test('mobile editor exports the localized project and player files', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  const { button, dialog, field } = await openBuilder(page, '/ru/playground/')
  await button('Добавить слайд').click()
  await dialog.getByRole('button', { name: /Flow/ }).click()
  await button('Настроить').click()
  await field('Заголовок').fill('Привет, мир!')
  await button('Код истории').click()
  const code = dialog.locator('code')
  await expect(code).toContainText('Привет, мир!')
  await expect(code).toContainText('ru={true}')
  await button('Player.tsx').click()
  await expect(code).toContainText("from './sticker'")
  await expect(code).toContainText("from 'playsteps'")
  await expect(dialog.locator('a[download]')).toHaveAttribute('download', 'Player.tsx')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})

test('builder controls pass automated accessibility checks', async ({ page }) => {
  await openBuilder(page)
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([])
})

test('a shared snapshot plays independently, gates interactions and restarts without the editor', async ({
  page,
  browser,
}) => {
  const { button, field, dialog } = await openBuilder(page)
  const title = 'A new trail 🏔️ & <friends>'
  await field('Title').fill(title)
  await button('Share story').click()
  const url = await dialog.getByLabel('Story link').inputValue()
  expect(url).toMatch(/^http:\/\/127\.0\.0\.1:4174\/play\/#v1\.[\w-]+$/)
  await expect(dialog.getByRole('link', { name: 'Open story' })).toHaveAttribute('href', url)
  await page.keyboard.press('Escape')
  await field('Title').fill('Later draft')

  const viewer = await browser.newPage({ viewport: { width: 375, height: 760 } })
  try {
    await viewer.goto(url)
    const player = viewer.getByRole('dialog', { name: 'Welcome tour' })
    await expect(player.getByRole('heading')).toHaveText(title)
    await expect(viewer.locator('.pb')).toHaveCount(0)
    await player.getByRole('button', { name: 'Get started' }).click()
    await expect(player.getByRole('button', { name: 'Next' })).toBeDisabled()
    await player.getByRole('button', { name: 'The sea' }).click()
    await player.getByRole('button', { name: 'Next' }).click()
    await player.getByRole('button', { name: 'Reveal instantly' }).click()
    await player.getByRole('button', { name: 'Next' }).click()
    await player.getByRole('button', { name: 'Finish' }).click()
    await viewer.getByRole('button', { name: 'Play again' }).click()
    await expect(player.getByRole('heading')).toHaveText(title)
    await player.getByRole('button', { name: 'Get started' }).click()
    await expect(player.getByRole('button', { name: 'Next' })).toBeDisabled()
    expect(await viewer.evaluate(() => localStorage.getItem('playsteps:builder:v2:en'))).toBeNull()
  } finally {
    await viewer.close()
  }
  await expect(field('Title')).toHaveValue('Later draft')
})

test('localized sharing supports manual copying, partial links and a fresh hash', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined }),
  )
  const { button, dialog, field } = await openBuilder(page, '/ru/playground/')
  await field('Заголовок').fill('Привет из Казани!')
  await button('Поделиться историей').click()
  const link = dialog.getByLabel('Ссылка на историю')
  const url = await link.inputValue()
  await button('Копировать ссылку').click()
  await expect(link).toBeFocused()
  expect(
    await link.evaluate(
      (el: HTMLInputElement) => (el.selectionEnd ?? 0) - (el.selectionStart ?? 0),
    ),
  ).toBe(url.length)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await page.goto(url.slice(0, -10))
  await expect(page.getByRole('heading')).toHaveText('Не удалось открыть историю')
  await page.goto(url)
  await expect(page.getByRole('dialog').getByRole('heading')).toHaveText('Привет из Казани!')
  await button('Закрыть').click()
  await expect(button('Пройти ещё раз')).toBeVisible()
  await page.goto('/ru/playground/')
  await expect(field('Заголовок')).toHaveValue('Привет из Казани!')
})
