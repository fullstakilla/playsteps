import { ScratchReveal } from 'playsteps'
import './Reward.css'

type Props = { ru?: boolean; onChange?: (revealed: boolean) => void }

export function Reward({ ru = false, onChange }: Props) {
  return (
    <ScratchReveal.Root
      threshold={0.4}
      brushSize={52}
      onStateChange={({ revealed }) => onChange?.(revealed)}
    >
      {({ revealed, reveal, reset }) => (
        <div className="reward">
          <ScratchReveal.Surface aria-live="polite">
            <ScratchReveal.Content>{ru ? 'Бонус +500' : '500 bonus points'}</ScratchReveal.Content>
            <ScratchReveal.Cover>{ru ? 'Сотрите слой' : 'Scratch here'}</ScratchReveal.Cover>
          </ScratchReveal.Surface>
          <button type="button" onClick={revealed ? reset : reveal}>
            {revealed ? (ru ? 'Ещё раз' : 'Try again') : ru ? 'Открыть сразу' : 'Reveal instantly'}
          </button>
        </div>
      )}
    </ScratchReveal.Root>
  )
}
