/* biome-ignore-all lint/correctness/noComponentHookFactories: Each test creates isolated components once outside React render. */
import { userEvent } from 'vitest/browser'
import { StrictMode, act, useState, createRef } from 'react'
import { test, expect, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { Stories, useStories, DrillDown, Guess, type StoriesApi } from 'playsteps'

test('one committed session per opening, rejected finish does not leak to a later close', async () => {
  const report = vi.fn(),
    finish = vi.fn(),
    request = vi.fn()
  let external: (open: boolean) => void = () => {}
  let accept = false
  function Host() {
    const [open, setOpen] = useState(true)
    external = setOpen
    return (
      <Stories.Root
        open={open}
        onSlideChange={report}
        onFinish={finish}
        onOpenChange={(next, reason) => {
          request(next, reason)
          if (accept) setOpen(next)
        }}
      >
        <Stories.Trigger>Start</Stories.Trigger>
        <Stories.Content aria-label="Tour">
          <Stories.Slide id="a">
            <input aria-label="Draft" />
          </Stories.Slide>
        </Stories.Content>
      </Stories.Root>
    )
  }
  const ui = await render(
    <StrictMode>
      <Host />
    </StrictMode>,
  )
  expect(report.mock.calls).toEqual([['a']])
  await ui.getByLabelText('Draft').fill('keep')
  await ui.getByText('Done').click()
  expect(request.mock.calls).toEqual([[false, 'finish']])
  await expect.element(ui.getByLabelText('Draft')).toHaveValue('keep')
  await act(() => external(false))
  expect(finish).not.toHaveBeenCalled()
  expect(request).toHaveBeenCalledTimes(1)
  accept = true
  await ui.getByText('Start').click()
  await expect.element(ui.getByLabelText('Draft')).toHaveValue('')
  await ui.getByText('Done').click()
  expect(report.mock.calls).toEqual([['a'], ['a']])
  expect(finish).toHaveBeenCalledTimes(1)
  expect(request.mock.calls).toEqual([
    [false, 'finish'],
    [true, 'trigger'],
    [false, 'finish'],
  ])
  await expect.element(ui.getByText('Start')).toHaveFocus()
})

test('timer, fill and pause ownership share a clock, with no frame renders', async () => {
  vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] })
  const report = vi.fn(),
    finish = vi.fn()
  const dialog = createRef<HTMLDialogElement>()
  let api: StoriesApi | undefined
  let renders = 0
  function Observer() {
    api = useStories()
    renders++
    return null
  }
  const tick = (ms: number) =>
    act(() => {
      vi.advanceTimersByTime(ms)
    })
  const click = (part: string) =>
    act(() => {
      dialog.current?.querySelector<HTMLButtonElement>('[data-ps-part="' + part + '"]')?.click()
    })
  const fraction = () =>
    Number(
      dialog.current
        ?.querySelector<HTMLElement>('[aria-current="step"]')
        ?.style.getPropertyValue('--ps-progress'),
    )
  let gate: (allowed: boolean) => void = () => {}
  function Host() {
    const [allowed, setAllowed] = useState(false)
    gate = setAllowed
    return (
      <Stories.Root defaultOpen onSlideChange={report} onFinish={finish}>
        <Stories.Content
          aria-label="Tour"
          ref={dialog}
          header={
            <>
              <Observer />
              <Stories.Progress />
              <Stories.Pause />
            </>
          }
        >
          <Stories.Slide id="first" durationMs={1000} canAdvance={allowed}>
            <DrillDown.Root>
              <DrillDown.Trigger data-ps-part="expand">Details</DrillDown.Trigger>
              <DrillDown.Content>
                <DrillDown.Close data-ps-part="hide">Hide</DrillDown.Close>
              </DrillDown.Content>
            </DrillDown.Root>
          </Stories.Slide>
          <Stories.Slide id="last" durationMs={1000}>
            Bye
          </Stories.Slide>
        </Stories.Content>
      </Stories.Root>
    )
  }
  try {
    await render(<Host />)
    const stale = api?.next
    await act(() => stale?.())
    await tick(1600)
    expect(fraction()).toBe(0)
    await act(() => gate(true))
    const before = renders
    await tick(400)
    expect(renders).toBe(before)
    expect(fraction()).toBeCloseTo(0.4, 1)
    await click('expand')
    await click('pause')
    await click('hide')
    await tick(1300)
    expect(fraction()).toBeCloseTo(0.4, 1)
    await click('next')
    await tick(1150)
    expect(fraction()).toBe(0)
    await click('previous')
    await act(() => stale?.())
    expect(api?.index).toBe(0)
    await click('pause')
    await tick(450)
    await act(() => gate(false))
    await tick(1500)
    expect(fraction()).toBeCloseTo(0.45, 1)
    await act(() => gate(true))
    await tick(580)
    expect(api?.index).toBe(1)
    await tick(1050)
    expect(finish).toHaveBeenCalledTimes(1)
    expect(report.mock.calls).toEqual([['first'], ['last'], ['first'], ['last']])
  } finally {
    vi.useRealTimers()
  }
})

test('a rejected timeout waits for an explicit next action, even in Strict Mode', async () => {
  vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] })
  try {
    const request = vi.fn(),
      finish = vi.fn()
    const ref = createRef<HTMLButtonElement>()
    await render(
      <StrictMode>
        <Stories.Root open onOpenChange={request} onFinish={finish}>
          <Stories.Content
            aria-label="Test"
            header={null}
            unstyled
            footer={
              <Stories.Next ref={ref} asChild>
                <button type="button">Go</button>
              </Stories.Next>
            }
          >
            <Stories.Slide id="last" durationMs={80}>
              End
            </Stories.Slide>
          </Stories.Content>
        </Stories.Root>
      </StrictMode>,
    )
    await act(() => {
      vi.advanceTimersByTime(2000)
    })
    expect(request.mock.calls).toEqual([[false, 'finish']])
    expect(ref.current?.closest('dialog')?.hasAttribute('data-ps-styled')).toBe(false)
    await act(() => ref.current?.click())
    expect(request).toHaveBeenCalledTimes(2)
    expect(finish).not.toHaveBeenCalled()
  } finally {
    vi.useRealTimers()
  }
})

test('range keys and cancelled buttons stay local, a double command advances only once', async () => {
  const events = vi.fn()
  function Double() {
    const { next } = useStories()
    return (
      <button
        type="button"
        onClick={() => {
          next()
          next()
        }}
      >
        Double
      </button>
    )
  }
  const ui = await render(
    <Stories.Root defaultOpen onOpenChange={events}>
      <Stories.Content
        aria-label="Tour"
        gestures={false}
        footer={
          <Stories.Next asChild>
            <button type="button" onClick={(e) => e.preventDefault()}>
              Cancel
            </button>
          </Stories.Next>
        }
      >
        <Stories.Slide id="range">
          <Guess.Root initialValue={20} answer={42}>
            {(g) => (
              <input
                aria-label="Estimate"
                type="range"
                value={g.value}
                onChange={(e) => g.setValue(e.target.valueAsNumber)}
              />
            )}
          </Guess.Root>
          <Double />
        </Stories.Slide>
        <Stories.Slide id="last" canAdvance={false}>
          Final
        </Stories.Slide>
      </Stories.Content>
    </Stories.Root>,
  )
  const range = ui.getByLabelText('Estimate')
  ;(range.element() as HTMLInputElement).focus()
  await userEvent.keyboard('{ArrowRight}')
  expect((range.element() as HTMLInputElement).value).toBe('21')
  await ui.getByText('Cancel').click()
  await ui.getByText('Double').click()
  await expect.element(ui.getByText('Final')).toBeVisible()
  await userEvent.keyboard('{ArrowRight}')
  expect(events).not.toHaveBeenCalled()
  await userEvent.keyboard('{Escape}')
  expect(events.mock.calls).toEqual([[false, 'escape']])
})

test('visibility pause and independent API holds keep the remaining time', async () => {
  vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] })
  const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false)
  const done = vi.fn()
  let resume = () => {}
  function Hold() {
    const { pause } = useStories()
    return (
      <button
        type="button"
        onClick={() => {
          resume = pause()
        }}
      >
        Lock
      </button>
    )
  }
  const tick = (ms: number) =>
    act(() => {
      vi.advanceTimersByTime(ms)
    })
  const visibility = (value: boolean) =>
    act(() => {
      hidden.mockReturnValue(value)
      document.dispatchEvent(new Event('visibilitychange'))
    })
  try {
    const ui = await render(
      <Stories.Root defaultOpen onFinish={done}>
        <Stories.Content aria-label="Timer">
          <Stories.Slide id="only" durationMs={1000}>
            <Hold />
          </Stories.Slide>
        </Stories.Content>
      </Stories.Root>,
    )
    await tick(400)
    await act(() => {
      ;(ui.getByText('Lock').element() as HTMLButtonElement).click()
    })
    await visibility(true)
    await act(() => {
      resume()
      resume()
    })
    await tick(1300)
    await visibility(false)
    await tick(530)
    expect(done).not.toHaveBeenCalled()
    await tick(120)
    expect(done).toHaveBeenCalledTimes(1)
  } finally {
    hidden.mockRestore()
    vi.useRealTimers()
  }
})
