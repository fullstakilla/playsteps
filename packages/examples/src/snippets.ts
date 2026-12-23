export const names = ['CardDeck', 'ScratchReveal', 'Guess', 'DrillDown'] as const
export const snippets = [
  `<CardDeck.Root ids={['Orbit', 'Wave', 'Bloom']}>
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
  `<ScratchReveal.Root threshold={0.4}>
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
  `<Guess.Root initialValue={25} answer={42}>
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
  `<DrillDown.Root>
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
] as const
