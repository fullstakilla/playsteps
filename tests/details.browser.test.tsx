import { DrillDown } from 'playsteps'
import { expect, test } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
test('nested disclosures handle Escape one level at a time and restore focus', async () => {
  const ui = await render(
    <DrillDown.Root>
      <DrillDown.Trigger asChild>
        <button type="button">More</button>
      </DrillDown.Trigger>
      <DrillDown.Content>
        <DrillDown.Root>
          <DrillDown.Trigger>Month</DrillDown.Trigger>
          <DrillDown.Content>
            <button type="button">Day</button>
          </DrillDown.Content>
        </DrillDown.Root>
      </DrillDown.Content>
    </DrillDown.Root>,
  )
  const outer = ui.getByText('More'),
    inner = ui.getByText('Month')
  await outer.click()
  await inner.click()
  await ui.getByText('Day').click()
  await userEvent.keyboard('{Escape}')
  await expect.element(inner).toHaveFocus()
  await expect.element(outer).toHaveAttribute('aria-expanded', 'true')
  await userEvent.keyboard('{Escape}')
  await expect.element(outer).toHaveFocus()
  await expect.element(outer).toHaveAttribute('aria-expanded', 'false')
})
test('Escape from the disclosure trigger closes its own panel', async () => {
  const ui = await render(
    <DrillDown.Root>
      <DrillDown.Trigger>Toggle info</DrillDown.Trigger>
      <DrillDown.Content>Info</DrillDown.Content>
    </DrillDown.Root>,
  )
  const btn = ui.getByText('Toggle info')
  await btn.click()
  await userEvent.keyboard('{Escape}')
  expect(btn.element().getAttribute('aria-expanded')).toBe('false')
})
