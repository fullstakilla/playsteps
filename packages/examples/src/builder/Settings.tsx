import { useState } from 'react'
import { Sticker } from '../sticker'
import { Icon } from '../gallery/art'
import { colors, requirement, titleFor } from './model'
import { ink, type Activity, type Slide } from './Player'

function Scale({
  label,
  value,
  min,
  max,
  unit,
  change,
}: {
  label: string
  value: number
  min: number
  max: number
  unit: string
  change: (n: number) => void
}) {
  return (
    <label className="pb-field">
      <span>
        {label}{' '}
        <b>
          {value}
          {unit}
        </b>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => change(e.currentTarget.valueAsNumber)}
      />
    </label>
  )
}

function NumberInput({
  label,
  value,
  max,
  min = 0,
  change,
}: {
  label: string
  value: number
  max: number
  min?: number
  change: (n: number) => void
}) {
  const [raw, setRaw] = useState<string>()
  return (
    <label className="pb-field">
      {label}
      <input
        type="number"
        value={raw ?? value}
        min={min}
        max={max}
        onBlur={() => setRaw(undefined)}
        onChange={(e) => {
          setRaw(e.currentTarget.value)
          const n = e.currentTarget.valueAsNumber
          if (Number.isFinite(n)) change(Math.max(min, Math.min(max, Math.round(n))))
        }}
      />
    </label>
  )
}

function Fields({ a, ru, change }: { a: Activity; ru: boolean; change: (a: Activity) => void }) {
  switch (a.kind) {
    case 'Text':
      return (
        <div className="pb-field">
          {ru ? 'Иллюстрация' : 'Illustration'}
          <div className="pb-art">
            {[-1, 0, 1, 2].map((n) => (
              <button
                type="button"
                key={n}
                aria-label={
                  (ru
                    ? ['Без иллюстрации', 'Планета', 'Волна', 'Цветок']
                    : ['None', 'Planet', 'Wave', 'Flower'])[n + 1]
                }
                aria-pressed={a.art === n}
                onClick={() => change({ ...a, art: n })}
              >
                {n < 0 ? <Icon name="none" /> : <Sticker n={n} />}
              </button>
            ))}
          </div>
        </div>
      )
    case 'ScratchReveal':
      return (
        <>
          <label className="pb-field">
            {ru ? 'Награда' : 'Reward'}
            <input
              value={a.prize}
              onChange={(e) => change({ ...a, prize: e.currentTarget.value })}
            />
          </label>
          <Scale
            label={ru ? 'Порог открытия' : 'Reveal threshold'}
            min={1}
            max={100}
            unit="%"
            value={a.threshold}
            change={(threshold) => change({ ...a, threshold })}
          />
          <Scale
            label={ru ? 'Размер кисти' : 'Brush size'}
            min={12}
            max={96}
            unit=" px"
            value={a.brush}
            change={(brush) => change({ ...a, brush })}
          />
        </>
      )
    case 'Guess':
      return (
        <div className="pb-numbers">
          <NumberInput
            label={ru ? 'Максимум' : 'Maximum'}
            min={1}
            max={100000}
            value={a.max}
            change={(max) =>
              change({
                ...a,
                max,
                answer: Math.min(max, a.answer),
                tolerance: Math.min(max, a.tolerance),
              })
            }
          />
          <NumberInput
            label={ru ? 'Ответ' : 'Answer'}
            value={a.answer}
            max={a.max}
            change={(answer) => change({ ...a, answer })}
          />
          <NumberInput
            label={ru ? 'Допуск ±' : 'Margin ±'}
            value={a.tolerance}
            max={a.max}
            change={(tolerance) => change({ ...a, tolerance })}
          />
        </div>
      )
    case 'DrillDown':
      return (
        <>
          <label className="pb-field">
            {ru ? 'Кнопка деталей' : 'Details button'}
            <input
              value={a.label}
              onChange={(e) => change({ ...a, label: e.currentTarget.value })}
            />
          </label>
          <label className="pb-field">
            {ru ? 'Подробности' : 'Details'}
            <textarea
              rows={3}
              value={a.details}
              onChange={(e) => change({ ...a, details: e.currentTarget.value })}
            />
          </label>
        </>
      )
    case 'Flow':
    case 'CardDeck': {
      const deck = a.kind === 'CardDeck'
      const items = deck
        ? a.cards.map((c) => ({ id: c.id, values: [c.front, c.back] }))
        : a.choices.map((c) => ({ id: c.id, values: [c.label, c.result] }))
      const save = (rows: typeof items) =>
        change(
          deck
            ? {
                kind: 'CardDeck',
                cards: rows.map(({ id, values: [front = '', back = ''] }) => ({ id, front, back })),
              }
            : {
                kind: 'Flow',
                choices: rows.map(({ id, values: [label = '', result = ''] }) => ({
                  id,
                  label,
                  result,
                })),
              },
        )
      return (
        <div className="pb-items">
          {items.map(({ id, values: pair }, i) => (
            <div key={id}>
              <div className="pb-row">
                <b>
                  {deck ? (ru ? 'Карточка' : 'Card') : ru ? 'Вариант' : 'Option'} {i + 1}
                </b>
                <button
                  type="button"
                  aria-label={(ru ? 'Удалить элемент ' : 'Remove item ') + (i + 1)}
                  disabled={items.length <= 2}
                  onClick={() => save(items.filter((_, k) => k !== i))}
                >
                  <Icon name="close" size={17} />
                </button>
              </div>
              {pair.map((text, j) => {
                const label = deck
                  ? j
                    ? ru
                      ? 'Оборот'
                      : 'Back'
                    : ru
                      ? 'Лицевая сторона'
                      : 'Front'
                  : j
                    ? ru
                      ? 'Результат'
                      : 'Result'
                    : ru
                      ? 'Вариант'
                      : 'Choice'
                return (
                  <input
                    key={label}
                    aria-label={label + ' ' + (i + 1)}
                    placeholder={label}
                    value={text}
                    onChange={(e) => {
                      pair[j] = e.currentTarget.value
                      save(items)
                    }}
                  />
                )
              })}
            </div>
          ))}
          <button
            type="button"
            className="pb-button"
            onClick={() =>
              save([
                ...items,
                {
                  id: crypto.randomUUID(),
                  values: [
                    deck ? (ru ? 'Карточка' : 'Card') : ru ? 'Вариант' : 'Choice',
                    ru ? 'Текст' : 'Text',
                  ],
                },
              ])
            }
          >
            <Icon name="plus" size={16} />
            {deck
              ? ru
                ? 'Добавить карточку'
                : 'Add card'
              : ru
                ? 'Добавить вариант'
                : 'Add option'}
          </button>
        </div>
      )
    }
  }
}

export function Settings({
  ru,
  slide,
  update,
  choose,
}: {
  ru: boolean
  slide: Slide
  update: (values: Partial<Slide>) => void
  choose: () => void
}) {
  const a = slide.activity
  return (
    <>
      <button
        className="pb-kind"
        type="button"
        onClick={choose}
        aria-label={(ru ? 'Сменить компонент ' : 'Change component ') + titleFor(a.kind, ru)}
      >
        <Icon name={a.kind} size={19} />
        {titleFor(a.kind, ru)}
        <Icon name="down" size={16} />
      </button>
      <label className="pb-field">
        {ru ? 'Заголовок' : 'Title'}
        <input value={slide.title} onChange={(e) => update({ title: e.currentTarget.value })} />
      </label>
      <label className="pb-field">
        {ru ? 'Описание' : 'Description'}
        <textarea
          rows={2}
          value={slide.body}
          onChange={(e) => update({ body: e.currentTarget.value })}
        />
      </label>
      <Fields key={a.kind} ru={ru} a={a} change={(activity) => update({ activity })} />
      <div className="pb-field">
        {ru ? 'Цвет фона' : 'Background'}
        <div className="pb-colors">
          {colors.map((c) => (
            <button
              type="button"
              key={c}
              aria-label={c}
              aria-pressed={slide.color === c}
              style={{ background: c, color: ink(c) }}
              onClick={() => update({ color: c })}
            >
              {slide.color === c && <Icon name="check" size={16} />}
            </button>
          ))}
          <label
            className="pb-picker"
            style={
              colors.includes(slide.color)
                ? undefined
                : { background: slide.color, color: ink(slide.color) }
            }
          >
            <Icon name="plus" size={15} />
            <input
              aria-label={ru ? 'Свой цвет' : 'Custom color'}
              type="color"
              value={slide.color}
              onChange={(e) => update({ color: e.currentTarget.value })}
            />
          </label>
        </div>
      </div>
      <label className="pb-field">
        {ru ? 'Текст кнопки' : 'Button label'}
        <input
          placeholder={ru ? 'Автоматически' : 'Automatic'}
          value={slide.button}
          maxLength={50}
          onChange={(e) => update({ button: e.currentTarget.value })}
        />
      </label>
      <div className="pb-options">
        {a.kind !== 'Text' && (
          <label className="pb-row">
            {requirement(a.kind, ru)}
            <input
              type="checkbox"
              checked={slide.required}
              onChange={(e) => update({ required: e.currentTarget.checked })}
            />
          </label>
        )}
        <label className="pb-row">
          {ru ? 'Автопереход' : 'Auto-advance'}
          <input
            type="checkbox"
            checked={slide.seconds > 0}
            onChange={(e) => update({ seconds: e.currentTarget.checked ? 5 : 0 })}
          />
        </label>
        {slide.seconds > 0 && (
          <Scale
            label={ru ? 'Через' : 'After'}
            unit={ru ? ' с' : ' s'}
            min={1}
            max={30}
            value={slide.seconds}
            change={(seconds) => update({ seconds })}
          />
        )}
      </div>
    </>
  )
}
