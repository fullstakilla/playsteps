import { readdirSync } from 'node:fs'
import { expect, test } from '@playwright/test'

test('site links and assets resolve inside the Pages deployment', async ({ page, baseURL }) => {
  const files = new Set(readdirSync('apps/web/dist', { recursive: true, encoding: 'utf8' }))
  expect(files.has('sitemap-index.xml')).toBe(true)
  for (const file of files) {
    if (!file.endsWith('index.html')) continue
    const path = file.slice(0, -'index.html'.length)
    await page.goto('./' + path)
    const links = await page
      .locator('a[href],link[href],script[src],astro-island[component-url]')
      .evaluateAll((nodes) =>
        nodes.flatMap((node) =>
          ['href', 'src', 'component-url', 'renderer-url'].flatMap((attr) => {
            const url = node.getAttribute(attr)
            if (!url) return []
            const target = new URL(url, location.href)
            return target.origin === location.origin ? [target.origin + target.pathname] : []
          }),
        ),
      )
    for (const url of new Set(links)) {
      expect(url, file).toContain(baseURL)
      const relative = url.slice(baseURL?.length)
      expect(
        files.has(relative.endsWith('/') || !relative ? relative + 'index.html' : relative),
        file + ' → ' + url,
      ).toBe(true)
    }
  }
})

for (const ru of [false, true]) {
  const home = ru ? 'ru/' : ''
  test(
    'share and reopen a story under the deployment path (' + (ru ? 'ru' : 'en') + ')',
    async ({ page, browser, baseURL }) => {
      await page.goto('./' + home)
      await page.locator('header').getByRole('link', { name: 'Playground' }).click()
      await expect(page).toHaveURL(home + 'playground/')
      await expect(page.locator('astro-island[ssr]')).toHaveCount(0)
      await page
        .getByRole('textbox', { name: ru ? 'Заголовок' : 'Title', exact: true })
        .fill('PlaySteps ✨')
      await page.getByRole('button', { name: ru ? 'Поделиться историей' : 'Share story' }).click()
      const link = await page.getByRole('dialog').getByRole('textbox').inputValue()
      expect(link.startsWith(baseURL + home + 'play/#v1.')).toBe(true)
      const viewer = await browser.newPage()
      try {
        await viewer.goto(link)
        await expect(viewer.getByRole('dialog').getByRole('heading')).toHaveText('PlaySteps ✨')
        await viewer.getByRole('button', { name: ru ? 'Начать' : 'Get started' }).click()
        await expect(viewer.getByRole('button', { name: ru ? 'К морю' : 'The sea' })).toBeVisible()
      } finally {
        await viewer.close()
      }
    },
  )
}

test('search results and legacy gallery links keep the site prefix', async ({ page }) => {
  await page.goto('./docs/')
  await page.locator('site-search [data-open-modal]').click()
  await page.locator('.pagefind-ui__search-input').fill('DrillDown')
  await page
    .locator('.pagefind-ui__result-title a')
    .filter({ hasText: 'DrillDown' })
    .first()
    .click()
  await expect(page).toHaveURL('docs/drill-down/')
  await page.goto('./playground/?variant=guess')
  await expect(page).toHaveURL('playground/gallery/?variant=guess')
  await page.getByRole('link', { name: 'PlaySteps', exact: true }).click()
  await expect(page).toHaveURL('ru/playground/')
})
