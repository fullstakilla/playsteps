import { Flow, useFlow } from 'playsteps'
import { expect, test } from 'vitest'
import { render } from 'vitest-browser-react'
function Jump() {
  const flow = useFlow()
  return (
    <button type="button" onClick={() => flow.goTo('c')}>
      Skip
    </button>
  )
}
test('back follows actual history and preserves inputs until restart', async () => {
  const completed: string[] = []
  const ui = await render(
    <Flow.Root onFinish={(s) => completed.push(s.currentId)}>
      <Flow.Step id="a">
        <input aria-label="Name" />
        <Jump />
      </Flow.Step>
      <Flow.Step id="b">Other</Flow.Step>
      <Flow.Step id="c">
        {(f) => (
          <>
            <button type="button" onClick={f.previous}>
              Back
            </button>
            <button
              type="button"
              onClick={() => {
                f.next()
                f.next()
              }}
            >
              Done
            </button>
            <button type="button" onClick={f.restart}>
              Restart
            </button>
          </>
        )}
      </Flow.Step>
    </Flow.Root>,
  )
  const field = ui.getByLabelText('Name')
  await field.fill('Ana')
  await ui.getByText('Skip').click()
  await ui.getByText('Back').click()
  await expect.element(field).toHaveValue('Ana')
  await ui.getByText('Skip').click()
  await ui.getByText('Done').click()
  expect(completed).toEqual(['c'])
  await ui.getByText('Restart').click()
  await expect.element(field).toHaveValue('')
})
test('moving to a new step transfers keyboard focus to it', async () => {
  const ui = await render(
    <Flow.Root>
      <Flow.Step id="a">
        {(f) => (
          <button type="button" onClick={f.next}>
            Proceed
          </button>
        )}
      </Flow.Step>
      <Flow.Step id="b">Ready</Flow.Step>
    </Flow.Root>,
  )
  await ui.getByText('Proceed').click()
  expect(document.activeElement?.getAttribute('data-step')).toBe('b')
})
test('a rejected controlled restart leaves the current subtree intact', async () => {
  const ui = await render(
    <Flow.Root state={{ currentId: 'b', finished: false, history: ['a'] }} onStateChange={() => {}}>
      <Flow.Step id="a">First</Flow.Step>
      <Flow.Step id="b">
        {(f) => (
          <>
            <input aria-label="Draft" />
            <button type="button" onClick={f.restart}>
              Retry
            </button>
          </>
        )}
      </Flow.Step>
    </Flow.Root>,
  )
  const draft = ui.getByLabelText('Draft')
  await draft.fill('saved')
  await ui.getByText('Retry').click()
  expect((draft.element() as HTMLInputElement).value).toBe('saved')
})
