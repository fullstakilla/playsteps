import { Sticker } from './sticker'
import { ScratchReveal } from 'playsteps'
import { Icon } from './gallery/art'

export function Buddy() {
  return (
    <svg
      viewBox="0 0 360 207"
      fill="none"
      stroke="#1b1721"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="buddy"
      aria-hidden="true"
    >
      <g strokeWidth="8">
        <path d="M170 127 Q155 164 112 158 M198 136 Q218 182 264 155 M127 98 Q89 118 68 78 M243 91 Q277 104 287 65" />
      </g>
      <g fill="#fffdf3">
        <path d="M74 91 Q87 78 77 69 L72 57 Q69 47 64 47 Q56 47 60 63 L43 46 Q38 42 34 47 Q31 52 46 68 L34 64 Q25 60 24 68 Q22 74 40 80 Q26 80 29 86 Q29 95 59 92 L66 96Z" />
        <path d="M286 80 Q274 78 278 66 Q269 50 276 47 Q281 44 286 55 L287 32 Q290 21 297 28 L299 45 L307 30 Q315 21 318 32 L310 51 L319 46 Q328 41 328 51 L307 74 Q299 80 286 80Z" />
        <path d="M116 149 Q127 146 126 163 L108 188 Q105 194 83 178 L65 154 Q54 133 66 128 Q77 122 90 140 Q98 148 116 149Z" />
        <path d="M252 157 Q254 147 272 143 L278 129 Q284 117 296 120 Q307 124 302 143 L295 166 Q292 175 273 179 Q259 183 252 157Z" />
      </g>
      <path
        d="M79 127 Q88 131 95 145 L110 147 L120 148 L99 179 L79 165 L66 139 Q62 130 69 128Z M262 150 L277 140 L279 129 Q284 114 295 121 Q299 123 295 140 L287 159 L263 173Z"
        fill="#7953fe"
      />
      <path
        d="M68 129 Q59 140 76 162 L103 189 M292 121 Q303 134 286 162 L264 174 M92 142 L85 148 M98 146 L91 152 M274 141 L280 147 M267 145 L274 152 M54 93 L74 79 M280 69 L302 77"
        strokeWidth="3"
      />
      <path
        d="M154 40 Q166 7 180 9 Q193 7 207 42 L217 60 L252 59 Q290 59 265 87 L233 111 L241 143 Q248 178 219 166 L181 146 L145 166 Q111 182 120 143 L128 111 L98 87 Q67 58 110 59 L145 59Z"
        fill="#ffea4c"
        transform="rotate(-9 180 90)"
      />
      <g transform="rotate(-9 180 90)">
        <ellipse cx="166" cy="82" rx="4" ry="12" fill="#1b1721" />
        <ellipse cx="197" cy="82" rx="4" ry="12" fill="#1b1721" />
        <path d="M152 103 Q181 118 211 100 Q180 155 152 103Z" fill="#1b1721" />
        <path d="M171 120 Q184 111 195 119 Q184 129 171 120" stroke="none" fill="#ff8769" />
        <path d="M147 107 L155 98 M207 96 L215 103" strokeWidth="3" />
        <ellipse cx="140" cy="96" rx="8" ry="4" fill="#ff9364" stroke="none" />
        <ellipse cx="221" cy="96" rx="8" ry="4" fill="#ff9364" stroke="none" />
      </g>
      <g strokeWidth="3">
        <path
          d="M108 12 Q109 29 124 31 Q107 33 105 48 Q104 33 90 30 Q104 29 108 12 Z M324 118 Q325 130 337 131 Q326 132 324 146 Q323 132 311 130 Q323 130 324 118Z"
          fill="#1b1721"
        />
        <path d="M39 124 L20 121 M42 133 L33 137 M232 28 L239 15 M242 36 L255 29 M52 22 L44 10 M31 31 L18 26 M308 95 L326 99" />
        <path d="M166 182 Q178 179 189 181 M151 191 Q176 187 211 190" />
      </g>
    </svg>
  )
}

export function CardStack({ children }: { children: React.ReactNode }) {
  return (
    <div className="stack">
      <div className="sheet peach"></div>
      <div className="sheet lilac"></div>
      {children}
      <svg viewBox="0 0 132 88" aria-hidden="true" className="scribble">
        <path
          d="M5 8C50 73 107 7 74 6C37 5 38 88 122 63M104 50L124 63L111 83"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="4"
        />
      </svg>
      <svg viewBox="0 0 100 87" aria-hidden="true" className="tick">
        <path
          d="M10 58Q31 42 43 12M26 69 81 33M43 81 69 77"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="8"
        />
      </svg>
    </div>
  )
}

export function Ticket({
  ru,
  choice,
  destination,
  onChange,
}: {
  ru: boolean
  choice: number
  destination: string
  onChange: (revealed: boolean) => void
}) {
  return (
    <div className="ticket">
      <div className="sheet front pass">
        <div className="ticket-header">
          <span>{ru ? 'ПОСАДОЧНЫЙ ТАЛОН' : 'BOARDING PASS'}</span>
          <span>№ 0042</span>
        </div>
        <Sticker n={choice} />
        <div className="tear" />
        <ScratchReveal.Root
          threshold={0.36}
          brushSize={46}
          onStateChange={({ revealed }) => onChange(revealed)}
        >
          {({ revealed, reveal, reset }) => (
            <>
              <ScratchReveal.Surface className="foilbox" aria-live="polite">
                <ScratchReveal.Content className="prize">{destination}</ScratchReveal.Content>
                <ScratchReveal.Cover className="foil">
                  <span>
                    <Icon name="ScratchReveal" size={26} />
                    {ru ? 'Сотрите здесь' : 'Scratch here'}
                  </span>
                </ScratchReveal.Cover>
              </ScratchReveal.Surface>
              <div className="ticket-foot">
                <i className="barcode" />
                <button type="button" onClick={revealed ? reset : reveal}>
                  {revealed ? (
                    <>
                      <Icon name="reset" size={14} />
                      {ru ? 'Ещё раз' : 'Try again'}
                    </>
                  ) : (
                    <>
                      {ru ? 'Открыть сразу' : 'Reveal instantly'} <Icon name="arrow" size={15} />
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </ScratchReveal.Root>
      </div>
    </div>
  )
}
