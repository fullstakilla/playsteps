import { CardDeck } from 'playsteps'
import { expect, test } from 'vitest'
import { render } from 'vitest-browser-react'
test('a card keeps its side across navigation and the deck stops at its edge', async () => {
  const ids = ['a', 'b'] as const
  const ui = await render(
    <CardDeck.Root ids={ids}>
      {(d) => (
        <>
          <CardDeck.SwipeArea>
            {ids.map((id) => (
              <CardDeck.Card key={id} cardId={id} hidden={d.activeId !== id}>
                <CardDeck.Front>front {id}</CardDeck.Front>
                <CardDeck.Back>back {id}</CardDeck.Back>
                <CardDeck.Flip>Flip {id}</CardDeck.Flip>
              </CardDeck.Card>
            ))}
          </CardDeck.SwipeArea>
          <button type="button" onClick={d.next}>
            Next
          </button>
          <button type="button" onClick={d.previous}>
            Previous
          </button>
        </>
      )}
    </CardDeck.Root>,
  )
  await ui.getByText('Flip a').click()
  await ui.getByText('Next').click()
  await ui.getByText('Next').click()
  await expect.element(ui.getByText('front b')).toBeVisible()
  await ui.getByText('Previous').click()
  await expect.element(ui.getByText('back a')).toBeVisible()
  await expect.element(ui.getByText('front a')).not.toBeVisible()
})
