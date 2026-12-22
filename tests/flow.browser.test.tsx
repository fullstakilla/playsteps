import { useState } from 'react'
import { userEvent } from 'vitest/browser'
import { Flow, useFlow, type FlowState } from 'playsteps'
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
  const retry = ui.getByText('Retry')
  await retry.click()
  await expect.element(retry).toHaveFocus()
  expect((draft.element() as HTMLInputElement).value).toBe('saved')
})

test('keyboard restart focuses the fresh first step without moving focus on initial mount', async () => {
  const ui = await render(
    <Flow.Root>
      <Flow.Step id="intro" aria-label="Intro" role="group">
        {(flow) => (
          <button type="button" onClick={flow.next}>
            Begin
          </button>
        )}
      </Flow.Step>
      <Flow.Step id="end">
        {(flow) => (
          <button type="button" onClick={flow.restart}>
            Start again
          </button>
        )}
      </Flow.Step>
    </Flow.Root>,
  )
  const intro = ui.getByRole('group', { name: 'Intro' })
  expect(intro.element()).not.toBe(document.activeElement)
  await ui.getByText('Begin').click()
  const button = ui.getByText('Start again')
  ;(button.element() as HTMLButtonElement).focus()
  await userEvent.keyboard('{Enter}')
  expect(intro.element()).toBe(document.activeElement)
})

function ControlledDraft() {
  const [state, setState] = useState<FlowState>({
    currentId: 'draft',
    history: [],
    finished: false,
  })
  return (
    <Flow.Root state={state} onStateChange={setState}>
      <Flow.Step id="draft" aria-label="Draft" role="group">
        {(flow) => (
          <>
            <input aria-label="Title" />
            <button type="button" onClick={flow.restart}>
              Reset draft
            </button>
          </>
        )}
      </Flow.Step>
    </Flow.Root>
  )
}

test('a controlled single-step restart respects focus inside and outside the flow', async () => {
  const ui = await render(
    <>
      <button type="button">Outside</button>
      <ControlledDraft />
    </>,
  )
  const title = ui.getByLabelText('Title')
  await title.fill('First')
  const reset = ui.getByText('Reset draft')
  await reset.click()
  await expect.element(title).toHaveValue('')
  await expect.element(ui.getByRole('group', { name: 'Draft' })).toHaveFocus()
  await title.fill('Second')
  const outside = ui.getByText('Outside')
  await outside.click()
  ;(reset.element() as HTMLButtonElement).click()
  await expect.element(title).toHaveValue('')
  await expect.element(outside).toHaveFocus()
})
