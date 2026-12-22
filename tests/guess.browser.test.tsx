import { Guess } from 'playsteps'
import { expect, test } from 'vitest'
import { render } from 'vitest-browser-react'
test('freezes a confirmed zero and starts a fresh attempt', async () => {
  const events: number[] = []
  const ui = await render(
    <Guess.Root<number> initialValue={4} answer={0} onSubmit={(r) => events.push(r.guess)}>
      {(g) => (
        <>
          <button
            type="button"
            onClick={() => {
              g.setValue(0)
              g.submit()
              g.submit()
              g.setValue(5)
            }}
          >
            Confirm
          </button>
          <output>{g.result?.correct ? 'right' : g.value}</output>
          <button type="button" onClick={g.reset}>
            Reset
          </button>
        </>
      )}
    </Guess.Root>,
  )
  await ui.getByText('Confirm').click()
  await expect.element(ui.getByRole('status')).toHaveTextContent('right')
  expect(events).toEqual([0])
  await ui.getByText('Reset').click()
  await expect.element(ui.getByRole('status')).toHaveTextContent('4')
})
test('controlled rejection does not publish an unaccepted answer', async () => {
  const events: string[] = []
  const ui = await render(
    <Guess.Root<string>
      initialValue=""
      answer="ok"
      state={{ value: 'no', result: null }}
      onStateChange={() => {}}
      onSubmit={(r) => events.push(r.guess)}
    >
      {(g) => (
        <button type="button" onClick={g.submit}>
          Send
        </button>
      )}
    </Guess.Root>,
  )
  await ui.getByText('Send').click()
  expect(events).toEqual([])
})
