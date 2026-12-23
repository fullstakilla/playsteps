import { CardDeck } from 'playsteps'
import './Phrases.css'

export const words = ['Bonjour', 'Merci', 'Au revoir']
type Props = { ru?: boolean; onPick?: (word: string) => void }

export function Phrases({ ru = false, onPick }: Props) {
  const translations = ru
    ? ['Здравствуйте', 'Спасибо', 'До свидания']
    : ['Hello', 'Thank you', 'Goodbye']
  return (
    <CardDeck.Root ids={words} onStateChange={({ activeId }) => onPick?.(activeId)}>
      {(deck) => (
        <div className="phrases">
          <CardDeck.SwipeArea aria-live="polite">
            {words.map((word, i) => (
              <CardDeck.Card key={word} cardId={word} hidden={deck.activeId !== word}>
                <small>
                  {i + 1} / {words.length}
                </small>
                <CardDeck.Front lang="fr">{word}</CardDeck.Front>
                <CardDeck.Back>{translations[i]}</CardDeck.Back>
                <CardDeck.Flip>{ru ? 'Перевернуть' : 'Flip'}</CardDeck.Flip>
              </CardDeck.Card>
            ))}
          </CardDeck.SwipeArea>
          <div className="phrase-controls">
            <button
              type="button"
              onClick={deck.previous}
              disabled={!deck.canPrevious}
              aria-label={ru ? 'Предыдущая карточка' : 'Previous card'}
            >
              ←
            </button>
            <button type="button" onClick={deck.reset}>
              {ru ? 'Сначала' : 'Reset'}
            </button>
            <button
              type="button"
              onClick={deck.next}
              disabled={!deck.canNext}
              aria-label={ru ? 'Следующая карточка' : 'Next card'}
            >
              →
            </button>
          </div>
        </div>
      )}
    </CardDeck.Root>
  )
}
