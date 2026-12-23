import type { Activity, Project, Slide } from './Player'

export const colors = ['#ffe56b', '#ccb8ff', '#ffae88', '#a8e7cb', '#abdaff', '#fffaf0', '#24213c']
export const kinds = ['Text', 'ScratchReveal', 'Guess', 'CardDeck', 'DrillDown', 'Flow'] as const
export type Kind = Activity['kind']

export function titleFor(kind: Kind, ru: boolean) {
  return kind === 'Text' ? (ru ? 'Текст' : 'Text') : kind
}

export function requirement(kind: Kind, ru: boolean) {
  switch (kind) {
    case 'Guess':
      return ru ? 'Дождаться ответа' : 'Require a guess'
    case 'CardDeck':
      return ru ? 'Перевернуть карточку' : 'Require a card flip'
    case 'DrillDown':
      return ru ? 'Открыть подробности' : 'Require opening details'
    case 'Flow':
      return ru ? 'Сделать выбор' : 'Require a choice'
    case 'ScratchReveal':
      return ru ? 'Стереть слой' : 'Require reveal'
    case 'Text':
      return ''
  }
}

export function activity(kind: Kind, ru: boolean): Activity {
  switch (kind) {
    case 'Text':
      return { kind, art: 0 }
    case 'ScratchReveal':
      return { kind, prize: ru ? 'Бонус +500' : '500 bonus points', brush: 48, threshold: 40 }
    case 'Guess':
      return { kind, max: 50, answer: 24, tolerance: 2 }
    case 'DrillDown':
      return {
        kind,
        label: ru ? 'Подробнее' : 'Show details',
        details: ru
          ? '12 поездок на поезде, 8 на самолёте и 4 на пароме.'
          : '12 train rides, 8 flights and 4 ferry trips.',
      }
    case 'CardDeck':
      return {
        kind,
        cards: ru
          ? [
              { id: 'front0', front: 'Лиссабон', back: 'Закат у океана' },
              { id: 'front1', front: 'Рим', back: 'Утро у Колизея' },
              { id: 'front2', front: 'Прага', back: 'Прогулка по мостам' },
            ]
          : [
              { id: 'front0', front: 'Lisbon', back: 'Sunset by the ocean' },
              { id: 'front1', front: 'Rome', back: 'Morning at the Colosseum' },
              { id: 'front2', front: 'Prague', back: 'A walk across the bridges' },
            ],
      }
    case 'Flow':
      return {
        kind,
        choices: ru
          ? [
              { id: 'label0', label: 'К морю', result: 'Пора на побережье Португалии!' },
              { id: 'label1', label: 'В горы', result: 'Вас ждут Альпы!' },
            ]
          : [
              { id: 'label0', label: 'The sea', result: 'Time to explore the Portuguese coast!' },
              { id: 'label1', label: 'The mountains', result: 'The Alps are calling!' },
            ],
      }
  }
}

export function makeSlide(kind: Kind, ru: boolean, id: string): Slide {
  const [title, body] = {
    Text: [ru ? 'Новый слайд' : 'New slide', ''],
    Guess: ru
      ? ['Сколько поездок?', 'Попробуйте угадать число.']
      : ['How many trips?', 'Take a guess before we reveal the number.'],
    ScratchReveal: ru
      ? ['Подарок в дорогу', 'Сотрите слой, чтобы открыть бонус.']
      : ['A travel treat', 'Scratch to reveal your reward.'],
    CardDeck: ru
      ? ['Любимые города', 'Листайте и переворачивайте открытки.']
      : ['Favorite cities', 'Swipe and flip your postcards.'],
    DrillDown: ru
      ? ['24 поездки', 'Как вы путешествовали в этом году?']
      : ['24 trips', 'How did you get around this year?'],
    Flow: ru
      ? ['Куда дальше?', 'Выберите направление.']
      : ['Where to next?', 'Pick your next adventure.'],
  }[kind]
  return {
    id,
    title: title ?? '',
    body: body ?? '',
    color: colors[kinds.indexOf(kind)] ?? '#ffffff',
    seconds: 0,
    button: '',
    required: ['Guess', 'ScratchReveal', 'Flow'].includes(kind),
    activity: activity(kind, ru),
  }
}

export function template(ru: boolean, mode: 'recap' | 'start' | 'blank'): Project {
  const make = (kind: Kind, i: number) => makeSlide(kind, ru, 'slide-' + i)
  const intro = make('Text', 0)
  if (mode === 'blank')
    return {
      name: ru ? 'Новая история' : 'New story',
      slides: [
        {
          ...intro,
          title: ru ? 'Заголовок' : 'Your title',
          body: '',
          activity: { kind: 'Text', art: -1 },
        },
      ],
    }
  if (mode === 'start')
    return {
      name: ru ? 'Знакомство' : 'Welcome tour',
      slides: [
        {
          ...intro,
          title: ru ? 'Добро пожаловать!' : 'Welcome aboard!',
          body: ru
            ? 'Спланируем следующее приключение вместе.'
            : 'Let’s plan your first adventure together.',
          button: ru ? 'Начать' : 'Get started',
        },
        make('Flow', 1),
        make('ScratchReveal', 2),
        {
          ...make('Text', 3),
          title: ru ? 'Всё готово!' : 'You’re ready!',
          body: ru ? 'Увидимся в пути.' : 'See you on the road.',
          button: ru ? 'Завершить' : 'Finish',
          color: '#a8e7cb',
          activity: { kind: 'Text', art: 1 },
        },
      ],
    }
  intro.title = ru ? 'Год в пути' : 'A year in motion'
  intro.body = ru
    ? 'Вспомним ваши путешествия за этот год.'
    : 'Look back at the places you explored this year.'
  return {
    name: intro.title,
    slides: [
      { ...intro, button: ru ? 'Поехали' : 'Let’s go' },
      make('Guess', 1),
      make('DrillDown', 2),
      make('CardDeck', 3),
      make('ScratchReveal', 4),
    ],
  }
}

export function cloneSlide(slide: Slide): Slide {
  return { ...slide, id: crypto.randomUUID() }
}
