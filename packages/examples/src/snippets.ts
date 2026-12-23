export const names = ['CardDeck', 'ScratchReveal', 'Guess', 'DrillDown'] as const
export const snippets = {
  CardDeck: `<CardDeck.Root ids={['Orbit', 'Wave', 'Bloom']}>
  {deck => (
    <CardDeck.SwipeArea>
      {['Orbit', 'Wave', 'Bloom'].map(id => (
        <CardDeck.Card key={id} cardId={id}
          hidden={id !== deck.activeId}>
          <CardDeck.Front>{id}</CardDeck.Front>
          <CardDeck.Back>Details</CardDeck.Back>
          <CardDeck.Flip>Flip</CardDeck.Flip>
        </CardDeck.Card>
      ))}
    </CardDeck.SwipeArea>
  )}
</CardDeck.Root>`,
  ScratchReveal: `<ScratchReveal.Root threshold={0.4}>
  <ScratchReveal.Surface>
    <ScratchReveal.Content>
      20% off
    </ScratchReveal.Content>
    <ScratchReveal.Cover
      style={{ background: 'silver' }}>
      Scratch here
    </ScratchReveal.Cover>
  </ScratchReveal.Surface>
  <ScratchReveal.Trigger>
    Reveal
  </ScratchReveal.Trigger>
</ScratchReveal.Root>`,
  Guess: `<Guess.Root initialValue={25} answer={42}>
  {g => g.result ? (
    <button onClick={g.reset}>
      Answer: {g.result.answer}. Try again
    </button>
  ) : (
    <>
      <input type="range" value={g.value}
        aria-label="Projects"
        onChange={e =>
          g.setValue(e.target.valueAsNumber)
        } />
      <button onClick={g.submit}>Check</button>
    </>
  )}
</Guess.Root>`,
  DrillDown: `<DrillDown.Root>
  <DrillDown.Trigger>
    128 projects
  </DrillDown.Trigger>
  <DrillDown.Content>
    86 personal · 42 shared
    <DrillDown.Close>
      Close details
    </DrillDown.Close>
  </DrillDown.Content>
</DrillDown.Root>`,
} as const

export function storySnippet(ru: boolean) {
  const labels = ru
    ? `
    labels={{ next: "Далее", previous: "Назад",
      finish: "Готово", close: "Закрыть",
      progress: "Шаг" }}`
    : ''
  return `<Stories.Root>
  <Stories.Trigger>${ru ? 'Начать' : 'Start'}</Stories.Trigger>
  <Stories.Content aria-label="${ru ? 'Поездка' : 'Trip'}"${labels}>
    <Stories.Slide id="welcome">
      <h2>${ru ? 'Куда поедем?' : 'Where to?'}</h2>
    </Stories.Slide>
    <Stories.Slide id="ticket">
      <h2>${ru ? 'Ваш билет' : 'Your ticket'}</h2>
    </Stories.Slide>
  </Stories.Content>
</Stories.Root>`
}

export function exampleSource(component: string, snippet: string) {
  return `import { ${component} } from 'playsteps'

export function Example() {
  return (
${snippet
  .split('\n')
  .map((line) => '    ' + line)
  .join('\n')}
  )
}`
}
