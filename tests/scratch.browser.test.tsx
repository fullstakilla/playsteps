import { ScratchReveal } from 'playsteps'
import { expect, test } from 'vitest'
import { render } from 'vitest-browser-react'
test('hidden content is inert until keyboard reveal and reset hides it again', async () => {
  const events: string[] = []
  const ui = await render(
    <ScratchReveal.Root onReveal={(x) => events.push(x)}>
      {(s) => (
        <>
          <ScratchReveal.Surface>
            <ScratchReveal.Content>
              <button type="button">Prize</button>
            </ScratchReveal.Content>
            <ScratchReveal.Cover>Opaque</ScratchReveal.Cover>
          </ScratchReveal.Surface>
          <ScratchReveal.Trigger>Reveal</ScratchReveal.Trigger>
          <button type="button" onClick={s.reset}>
            Reset
          </button>
        </>
      )}
    </ScratchReveal.Root>,
  )
  const result = ui.getByText('Prize')
  expect(result.element().closest('[inert]')).toBeTruthy()
  await ui.getByText('Reveal').click()
  expect(result.element().closest('[inert]')).toBeNull()
  expect(events).toEqual(['trigger'])
  await ui.getByText('Reset').click()
  expect(result.element().closest('[inert]')).toBeTruthy()
})
