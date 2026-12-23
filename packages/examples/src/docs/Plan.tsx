import { Flow, useFlow } from 'playsteps'
import './Plan.css'

function Confirm({ ru }: { ru: boolean }) {
  const flow = useFlow()
  return flow.finished ? (
    <>
      <p>{ru ? 'План готов!' : 'Your plan is ready!'}</p>
      <button type="button" onClick={flow.restart}>
        {ru ? 'Сначала' : 'Restart'}
      </button>
    </>
  ) : (
    <>
      <p>{ru ? 'Сохранить план?' : 'Save this plan?'}</p>
      <button type="button" onClick={flow.previous}>
        {ru ? 'Изменить' : 'Edit'}
      </button>
      <button type="button" onClick={flow.next}>
        {ru ? 'Сохранить' : 'Save'}
      </button>
    </>
  )
}

type Props = { ru?: boolean; onChange?: (finished: boolean) => void }

export function Plan({ ru = false, onChange }: Props) {
  return (
    <div className="plan">
      <Flow.Root onStateChange={({ finished }) => onChange?.(finished)}>
        <Flow.Step id="start">
          {(flow) => (
            <>
              <p>{ru ? 'Как будете работать?' : 'How will you work?'}</p>
              <button type="button" onClick={() => flow.goTo('confirm')}>
                {ru ? 'Самостоятельно' : 'Solo'}
              </button>
              <button type="button" onClick={flow.next}>
                {ru ? 'В команде' : 'Team'}
              </button>
            </>
          )}
        </Flow.Step>
        <Flow.Step id="team">
          {(flow) => (
            <>
              <p>{ru ? 'Добавим общий календарь?' : 'Add a shared calendar?'}</p>
              <button type="button" onClick={flow.previous}>
                {ru ? 'Изменить' : 'Edit'}
              </button>
              <button type="button" onClick={flow.next}>
                {ru ? 'Добавить' : 'Add'}
              </button>
            </>
          )}
        </Flow.Step>
        <Flow.Step id="confirm">
          <Confirm ru={ru} />
        </Flow.Step>
      </Flow.Root>
    </div>
  )
}
