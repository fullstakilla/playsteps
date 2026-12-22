import { Flow, DrillDown } from 'playsteps'
import { test, expect, vi } from 'vitest'
import { act } from 'react'
import { render } from 'vitest-browser-react'
test('a manual hold and details pause a countdown independently', async () => {
  const done: string[] = []
  let resume = () => {}
  vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] })
  try {
    const ui = await render(
      <Flow.Root onFinish={() => done.push('done')}>
        <Flow.Step id="a" durationMs={15000}>
          {(f) => (
            <>
              <DrillDown.Root>
                <DrillDown.Trigger>Expand</DrillDown.Trigger>
                <DrillDown.Content>
                  <DrillDown.Close>Hide</DrillDown.Close>
                </DrillDown.Content>
              </DrillDown.Root>
              <button
                type="button"
                onClick={() => {
                  resume = f.pause()
                }}
              >
                Hold
              </button>
            </>
          )}
        </Flow.Step>
      </Flow.Root>,
    )
    const tick = (ms: number) =>
      act(() => {
        vi.advanceTimersByTime(ms)
      })
    const click = (label: string) =>
      act(() => {
        ;(ui.getByText(label).element() as HTMLButtonElement).click()
      })
    await tick(4000)
    await click('Expand')
    await tick(16000)
    expect(done).toEqual([])
    await click('Hold')
    await click('Hide')
    await tick(20000)
    expect(done).toEqual([])
    await act(() => {
      resume()
      resume()
    })
    await tick(10900)
    expect(done).toEqual([])
    await tick(150)
    expect(done).toEqual(['done'])
  } finally {
    vi.useRealTimers()
  }
})
