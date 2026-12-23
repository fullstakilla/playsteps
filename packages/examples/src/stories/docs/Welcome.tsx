import { Stories } from 'playsteps'

export function Welcome({ ru = false } = {}) {
  const labels = ru
    ? { previous: 'Назад', next: 'Далее', finish: 'Готово', close: 'Закрыть', progress: 'Шаг' }
    : {}

  return (
    <Stories.Root>
      <Stories.Trigger>{ru ? 'Начать знакомство' : 'Start tour'}</Stories.Trigger>
      <Stories.Content aria-label={ru ? 'Избранное' : 'Favorites'} labels={labels}>
        <Stories.Slide id="save">
          <h2>{ru ? 'Сохраните статью' : 'Save an article'}</h2>
          <p>{ru ? 'Нажмите звёздочку рядом с заголовком.' : 'Tap the star next to its title.'}</p>
        </Stories.Slide>
        <Stories.Slide id="read">
          <h2>{ru ? 'Читайте позже' : 'Read it later'}</h2>
          <p>{ru ? 'Откройте «Избранное» в профиле.' : 'Open Favorites in your profile.'}</p>
        </Stories.Slide>
      </Stories.Content>
    </Stories.Root>
  )
}
