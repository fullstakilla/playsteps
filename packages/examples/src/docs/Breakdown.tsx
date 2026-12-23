import { DrillDown } from 'playsteps'
import './Breakdown.css'

export function Breakdown({ ru = false } = {}) {
  const modes = ru ? ['Поезд', 'Самолёт', 'Паром'] : ['Train', 'Plane', 'Ferry']
  return (
    <DrillDown.Root>
      <div className="trips">
        <DrillDown.Trigger>
          <strong>24</strong> {ru ? 'поездки' : 'trips'}
        </DrillDown.Trigger>
        <DrillDown.Content>
          {[12, 8, 4].map((total, i) => (
            <div key={modes[i]}>
              <span>{modes[i]}</span>
              <meter min={0} max={24} value={total} aria-label={modes[i]} />
              <b>{total}</b>
            </div>
          ))}
          <DrillDown.Close>{ru ? 'Свернуть' : 'Hide details'}</DrillDown.Close>
        </DrillDown.Content>
      </div>
    </DrillDown.Root>
  )
}
