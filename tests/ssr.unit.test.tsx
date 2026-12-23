import { renderToString } from 'react-dom/server'
import { test, expect } from 'vitest'
import { Stories, CardDeck, Flow, Guess, ScratchReveal, DrillDown } from 'playsteps'
test('server HTML contains the active step, no pre-rendered future steps, and accessible disclosure controls', () => {
  const html = renderToString(
    <Flow.Root>
      <Flow.Step id="a">
        <Guess.Root initialValue={1} answer={2}>
          {() => (
            <CardDeck.Root ids={['test']}>
              <CardDeck.Card cardId="test">
                <ScratchReveal.Root>
                  <ScratchReveal.Surface>
                    <ScratchReveal.Content>answer</ScratchReveal.Content>
                    <ScratchReveal.Cover>cover</ScratchReveal.Cover>
                  </ScratchReveal.Surface>
                </ScratchReveal.Root>
                <DrillDown.Root>
                  <DrillDown.Trigger>More</DrillDown.Trigger>
                  <DrillDown.Content>Details</DrillDown.Content>
                </DrillDown.Root>
              </CardDeck.Card>
            </CardDeck.Root>
          )}
        </Guess.Root>
      </Flow.Step>
      <Flow.Step id="b">Future</Flow.Step>
    </Flow.Root>,
  )
  expect(html).toContain('aria-expanded="false"')
  expect(html).toContain('inert')
  expect(html).not.toContain('Future')
})
test('invalid configurations fail at the public boundary', () => {
  expect(() =>
    renderToString(
      <Flow.Root>
        <Flow.Step id="a">one</Flow.Step>
        <Flow.Step id="a">two</Flow.Step>
      </Flow.Root>,
    ),
  ).toThrow('unique')
  expect(() => renderToString(<CardDeck.Root ids={[]}>empty</CardDeck.Root>)).toThrow('unique')
  expect(() =>
    renderToString(<ScratchReveal.Root threshold={0}>invalid</ScratchReveal.Root>),
  ).toThrow('threshold')
  expect(() => renderToString(<DrillDown.Trigger>orphan</DrillDown.Trigger>)).toThrow(
    'DrillDown.Root',
  )
})

test('Flow counts mapped steps between a static intro and result', () => {
  const html = renderToString(
    <Flow.Root>
      <Flow.Step id="intro">{({ count }) => `Total steps: ${count}`}</Flow.Step>
      {['earth', 'mars'].map((id) => (
        <Flow.Step key={id} id={id}>
          {id}
        </Flow.Step>
      ))}
      <Flow.Step id="result">Result</Flow.Step>
    </Flow.Root>,
  )
  expect(html).toContain('Total steps: 4')
})

test('stories render the trigger while closed and defer opening the dialog to the client', () => {
  const story = (open: boolean) =>
    renderToString(
      <Stories.Root defaultOpen={open}>
        <Stories.Trigger>Launch</Stories.Trigger>
        <Stories.Content aria-label="Preview">
          <Stories.Slide id="first">Initial content</Stories.Slide>
          <Stories.Slide id="later">Future content</Stories.Slide>
        </Stories.Content>
      </Stories.Root>,
    )
  expect(story(false)).not.toContain('<dialog')
  expect(story(false)).toContain('Launch')
  const html = story(true)
  expect(html).toContain('Initial content')
  expect(html).not.toContain('Future content')
  expect(html).not.toMatch(/<dialog[^>]* open/)
})
