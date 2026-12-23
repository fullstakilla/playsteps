import { useId } from 'react'

const lines: Record<string, string> = {
  share: 'M12 15V3m-5 5 5-5 5 5M8 11H4v10h16V11h-4',
  external: 'M14 4h6v6m0-6L10 14m0-9H4v15h15v-6',
  up: 'm6 15 6-6 6 6',
  Text: 'M4 8V5h16v3M12 5v14m-4 0h8',
  Flow: 'M12 3v6m-7 6v-4h14v4M2 15h6v5H2zm14 0h6v5h-6z',
  none: 'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM6 18 18 6',
  pen: 'M4 20l5-1L21 7l-4-4L5 15zM14 6l4 4',
  trash: 'M3 6h18m-15 0 1 15h10l1-15M9 6V3h6v3m-5 4v7m4-7v7',
  undo: 'M9 5 4 10l5 5M4 10h10q6 0 6 8',
  redo: 'M15 5l5 5-5 5m5-5H10q-6 0-6 8',
  layers: 'M3 7l9-4 9 4-9 4zM3 12l9 4 9-4M3 17l9 4 9-4',
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  left: 'm15 6-6 6 6 6',
  right: 'm9 6 6 6-6 6',
  back: 'M20 12H4m7-7-7 7 7 7',
  code: 'm7 7-5 5 5 5m10-10 5 5-5 5m-3-14-4 18',
  reset: 'M3 4v6h6M3.3 10a9 9 0 1 1 2.2 8',
  expand: 'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
  shrink: 'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5',
  mute: 'M11 4 5 9H2v6h3l6 5ZM16 10l5 5m0-5-5 5',
  sound: 'M11 4 5 9H2v6h3l6 5ZM15 9q3 3 0 6m3-9q6 6 0 12',
  close: 'M6 6l12 12M6 18 18 6',
  check: 'm4 12 5 5 11-11',
  copy: 'M8 8h12v13H8zM4 16V3h11',
  ScratchReveal:
    'm5 7 2-2c2-2 5-1 3 1l-6 7c-2 3 0 4 2 2l10-10c3-3 5-1 3 2L8 18c-2 2 0 4 2 2l7-6q4-3 3 0l-2 3',
  Guess:
    'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M9.5 9a2.6 2.6 0 1 1 4.1 2c-1.6 1-1.6 1.3-1.6 2.2M12 16.3h.01',
  CardDeck: 'M8 8q0-2 2-2h8q2 0 2 2v12q0 2-2 2h-8q-2 0-2-2ZM5 17 2 6q-.5-2 1.5-2.4L14 1.5',
  DrillDown: 'm3 7 9-5 9 5-9 5Zm0 5 9 5 9-5M3 17l9 5 9-5',
  flip: 'M3 12c0-3 4-6 9-6s9 3 9 6-4 6-9 6H5m3-4-4 4 4 4',
  menu: 'M4 6h16M4 12h16M4 18h16',
  plus: 'M4 12h16M12 4v16',
  minus: 'M4 12h16',
  down: 'm6 9 6 6 6-6',
  play: 'M7 4v16l13-8Z',
  pause: 'M8 5v14m8-14v14',
  sparkle: 'M11 3q0 8 8 9-8 1-8 9-1-8-8-9 7-1 8-9ZM19 2v5m-2.5-2.5h5',
  mountain: 'M2 19 10 5l4 7 2.5-4L23 19H2Zm5-9 3 2 2-2',
  coffee: 'M3 8h13v6a6.5 6.5 0 0 1-13 0ZM16 9h2a3 3 0 0 1 0 6h-2M7 2v2m5-2v2',
  music: 'M4 9v6m4-10v14M12 2v20M16 6v12m4-10v8',
  space: 'M18 7a7.1 7.1 0 1 1-4-2M5 11Q-3 20 9 16T22 7q0-2-5 0',
}
export function Icon({ name, size = 21 }: { name: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={name === 'play' ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={lines[name]} />
    </svg>
  )
}

function Pine({ x, y, h, tone }: { x: number; y: number; h: number; tone: string }) {
  return (
    <path
      fill={tone}
      transform={`translate(${x} ${y}) scale(${h / 100})`}
      d="M0-100-8-76-4-79-14-60-8-62-17-47-10-49-22-29-12-32-26-12-3-17-3 0H3V-17L26-13 13-34 22-30 10-51 17-47 8-64 14-61 4-80 8-77Z"
    />
  )
}
export function Mountains({ crop = false, shift = 0 }: { crop?: boolean; shift?: number }) {
  const id = useId().replaceAll(':', '')
  return (
    <svg
      aria-hidden="true"
      className="peaks"
      viewBox={crop ? '44 212 315 315' : '0 0 400 660'}
      preserveAspectRatio="xMidYMid slice"
      style={{ filter: shift ? 'hue-rotate(' + shift + 'deg)' : undefined }}
    >
      <defs>
        <linearGradient id={id + 'sky'} x2="0" y2="1">
          <stop stopColor="#154da7" />
          <stop offset=".31" stopColor="#458fe1" />
          <stop offset=".58" stopColor="#b2eafa" />
        </linearGradient>
        <linearGradient id={id + 'water'} x2="0" y2="1">
          <stop stopColor="#7ee5df" />
          <stop offset="1" stopColor="#1f95ab" />
        </linearGradient>
        <linearGradient id={id + 'hills'} x2=".8" y2="1">
          <stop stopColor="#adc43a" />
          <stop offset=".5" stopColor="#669b35" />
          <stop offset="1" stopColor="#256441" />
        </linearGradient>
      </defs>
      <rect width="400" height="660" fill={'url(#' + id + 'sky)'} />
      <circle cx="311" cy="275" r="52" fill="#ffdf5e" />
      <g fill="#fff9e4" className="drift">
        <path d="M-20 271q14-26 35-20 20-30 53 5 23-5 35 9l39 6zM-20 275h156l-60 3H-20Z" />
        <path d="M420 190q-15-9-33 9-20-4-28 11l-32 4h100ZM421 223h-58l-13 3h70Z" />
        <path d="M416 287q-29-25-47-14-20-5-29 9l-57 7 131 3Z" />
      </g>
      <path d="M109 311q26-18 48-15 17-18 34-4l46 17M10 282l110 8H5Z" fill="#fff7e2" />
      <g fill="none" stroke="#122d59" strokeWidth="2.4" strokeLinecap="round" className="birds">
        <path d="M201 233q9 0 13 6 0-7 9-12m-48 24q6-1 9 4 2-5 7-7m39 12q5-1 8 3 2-6 6-7" />
      </g>
      <path
        fill="#86bada"
        d="M0 369 55 299 90 325 116 296 140 320 178 299 235 332 276 295 310 334 355 297 400 325V458H0Z"
      />
      <path
        fill="#eff3db"
        d="m210 343 66-48 12 10 8 16-21-19-15 22 17-9-38 28Zm121-22 24-24 45 28-38-11-7-8Z"
      />
      <path
        fill="#3077ac"
        d="M0 285 25 279 68 331 91 318 110 343 164 280 187 299 196 292 236 334 254 331 279 358 328 320 354 346 400 298V470H0Z"
      />
      <path
        fill="#164a80"
        d="m0 285 25-6 46 62 19-17 42 46 32-90 23 19 9-7 40 42 18-3 29 36 45-47 24 33 48-55v164H0Z"
      />
      <path
        fill="#fdf9e6"
        d="m41 395 63-57 6 5 36-49 18-14 23 19 9-7 40 42 18-3 29 36-34-26-4 9-21-8-11-15-3 8-24-24-4 14-12-5-16 29-8-10-15 18-4-11-34 36 4-13Z"
      />
      <path
        fill="#8ec9e6"
        d="m164 280-7 34-16 10 9 1-38 40 9-24-32 31 16-30 5 1 36-49Zm31 12 9 30-8-9-7-1Zm-56 61 24-25-9 26-38 31Zm-139-68 25-6 26 37-21-23-8 14-11-8-11 13Zm284 80 44-45-7 26-20 19Z"
      />
      <path
        fill="#fdf5db"
        d="m0 285 25-6-8 9-17 9Zm308 53 20-18 16 21-16-13-13 15Zm47 4 45-44-11 20-27 21 5-9Z"
      />
      <path fill="#28668a" d="m0 326 74 25 38 38 35-9 29 27 88-38 18 18 118-54v130H0Z" />
      <path fill="#5698ae" d="m104 400 97-38-17 16 37-6 68 31 111-28v100H0v-62Z" />
      <path fill="#23506a" d="M0 340q65 23 92 49l94 44 31-4 48-33 14 2 121-68v140H0Z" />
      <path fill="#306d60" d="m0 356 103 63 77 17 59-2 65-42 96-36v126H0Z" />
      <path fill={'url(#' + id + 'water)'} d="M0 439 400 436v118H0Z" />
      <path
        fill="#b5f6df"
        d="M52 439h262l-132 5 50 2-78 3 88 4-28 3-76-2-10 7-19-6 9-9ZM93 464l102 3-69 4ZM180 478l40 1-15 2Z"
      />
      <path fill="#558b40" d="M400 389 338 413 301 438l-101 20 61 2-25 10 164 20Z" />
      <path fill="#185449" d="m0 368 67 34 31 27 64 18-44 1 28 9-146 14Z" />
      {Array.from({ length: 42 }, (_, i) => ({ x: (i * 17) % 137, h: 11 + ((i * 23) % 36) })).map(
        ({ x, h }) => (
          <Pine key={x} x={x} y={415 + x * 0.28} h={h} tone="#175449" />
        ),
      )}
      <path
        fill={'url(#' + id + 'hills)'}
        d="M-10 395Q65 439 136 470L193 491Q340 475 410 415V660H-10Z"
      />
      <path fill="#174941" d="M0 448Q91 451 187 528L400 431V660H0Z" />
      <path fill="#9dbb3b" d="M0 466Q75 463 189 524L301 495 400 473V660H0Z" />
      <path fill="#cfda56" d="M0 467q71 1 149 40l-61-12-54 4Z" />
      <path
        fill="#ffe38b"
        d="M93 461q115 20 88 35-31 16-10 28l66 56-149 37 40-48q57-18 23-43-13-18 22-32 17-10-80-33Z"
      />
      <path fill="#417839" d="M0 488q62 35 113 34l39 24-47 68L0 605Z" />
      {(
        [
          [-6, 511, 200],
          [38, 486, 137],
          [7, 502, 175],
          [67, 505, 98],
          [85, 488, 61],
          [108, 512, 55],
          [366, 486, 112],
          [402, 481, 170],
          [331, 506, 64],
          [91, 531, 81],
        ] as const
      ).map(([x, y, h], i) => (
        <Pine key={x} x={x} y={y} h={h} tone={i % 2 ? '#133e3c' : '#0a3841'} />
      ))}
      <path fill="#102f39" d="m0 518 54-3 27 31 47-8 32 22 48-20 21-13 104-6 67-28v167H0Z" />
      <path fill="#295241" d="m0 493 64 36 46 27 57 19 90-18 143-43v146H0Z" />
      <path fill="#122d32" d="m0 545 104 18 38 22 77-28 55 7 126-36v132H0Z" />
      <path fill="#b8c645" d="m173 553 31-12 24-16 55-5 40-4 77-42v20l-94 32-37-1-10 6-39 2Z" />
      <path fill="#ffcd62" d="m165 551 60-27 74-8 18-1-31 8-30 4-24 1Z" />
      <g transform="translate(252 528) scale(1.05)">
        <path d="m-20-87-20 92m79-100 10 93" stroke="#121e37" strokeWidth="3" fill="none" />
        <path
          d="M-12-71-17-37-24-1-35 3q-6 6 0 6l24-2 3-27 12-28 4 16 14 30-7 5 24-2-10-10-3-34 1-39Z"
          fill="#0b2031"
        />
        <path d="m2-65 12 25 10 31-6-36 1-21Z" fill="#294965" />
        <path d="m-14-9-10-2-2 6 10 3Zm33-4 11-2 1 6-10 2Z" fill="#df6129" />
        <path d="m-7-138-8-8 4-16 21-1 11 20-7 15Z" fill="#081e2f" />
        <path d="m-11-164-9 12-8 4q0 4 17 3l23 1 3-9-5-9Z" fill="#ff7f28" />
        <path d="m-13-163 11-4 12 4-8 10-19 1Z" fill="#ffc149" />
        <path d="m-18-149 5 15 11 5 3-19Z" fill="#d97838" />
        <path
          d="m-13-137-17 20-5 27 6 12 10-5 3 10 37 6 4-14 17-7 1-14-14-25-16-11Z"
          fill="#fc5024"
        />
        <path fill="#ffad3d" d="m-16-135-13 16-8 31 6 8 3-12 13-12Zm49 17 11 18-6 5-6-13Z" />
        <path d="m-12-132-7-7 2-5 25-2 15 10-8 12Z" fill="#ff8633" />
        <path d="m-24-88 4-21 7 35-8 7Zm40-4 5 17 17-22-11 3Z" fill="#b43423" />
        <path d="m-35-87-3 6 10 6 3-8Zm70-11 7-3 4 10-8 4Z" fill="#122332" />
        <path fill="#11253a" d="M-9-128q2-9 22-8l13 6 6 38-2 19-11 7-30-5-4-28Z" />
        <path fill="#234365" d="m-6-115 30 1 4 28-25 4-12-9Z" />
        <path fill="#426388" d="m-9-126 11-6 17 1 6 9-4 10-27 1Z" />
        <path fill="#1b2b47" d="m-6-121 26 1-1 5-22 3Z" />
        <path fill="#ffc35c" d="M3-109h8v6H3Z" />
        <path d="m-8-85 30 2M0-133l-4 20m21-19 2 17" stroke="#0a2138" strokeWidth="3" />
        <rect x="-12" y="-81" width="40" height="12" rx="6" fill="#f4a327" transform="rotate(5)" />
        <path stroke="#102333" strokeWidth="3" d="m-7-80-1 10m22-9-1 12" />
      </g>
      {Array.from({ length: 52 }, (_, i) => {
        const x = (i * 139) % 407,
          y = 558 + Math.sin(x * 0.024) * 16 + ((i * 29) % 67)
        return (
          <path
            key={x}
            fill={['#bed653', '#f9b438', '#559856', '#ff7b32'][i % 4]}
            d={`M${x} ${y}q-11 -7 -12 -12 7 2 11 8l4 -15 1 14 10-9Z`}
          />
        )
      })}
    </svg>
  )
}

export function SoundArt({ tone = '#ac91ff' }: { tone?: string | undefined }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 320 280" className="art">
      <g transform="rotate(-18 160 140)">
        <circle cx="160" cy="145" r="115" fill="#171825" />
        {Array.from({ length: 24 }, (_, i) => 48 + i * 2.7).map((r) => (
          <circle cx="160" cy="145" r={r} key={r} stroke="#555260" strokeWidth=".8" fill="none" />
        ))}
        <g fill="#e0e0fc" opacity=".19">
          <path d="M92 57Q141 20 196 42L160 145Z" />
          <path d="M124 248q58 22 107-19L160 145Z" />
        </g>
        <circle cx="160" cy="145" r="53" fill={tone} />
        <circle cx="160" cy="145" r="7" fill="#181923" />
        <path
          d="M211 23q-40-18-105-3Q50 32 35 100L23 153M208 22q73 31 79 129"
          stroke="#181923"
          strokeWidth="17"
          fill="none"
        />
        <path
          d="M50 74q14-39 61-52 57-19 107 3l28 22"
          fill="none"
          stroke="#ebff68"
          strokeWidth="20"
          strokeLinecap="round"
        />
        {[false, true].map((f) => (
          <g key={String(f)} transform={f ? 'translate(320 0) scale(-1 1)' : ''}>
            <rect
              x="10"
              y="130"
              ry="22"
              width="50"
              height="71"
              fill="#efff78"
              stroke="#131625"
              strokeWidth="5"
            />
            <rect x="34" y="112" width="45" height="108" rx="19" fill="#181826" />
            <path d="M46 128v69" stroke="#575066" strokeWidth="5" strokeLinecap="round" />
          </g>
        ))}
      </g>
      <path
        fill="#f3ff7b"
        d="M248 14q0 34 31 38-31 6-31 38-3-33-36-38 33-4 36-38ZM65 207q0 25 27 30-27 3-27 28-5-25-29-28 25-6 29-30Z"
      />
    </svg>
  )
}
export function Cup() {
  return (
    <svg aria-hidden="true" className="art" viewBox="0 0 320 280">
      <ellipse cx="153" cy="251" rx="106" ry="14" fill="#b73321" />
      <g stroke="#431d14" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M133 175q13 35-19 56m67-60q-6 32 24 57" fill="none" strokeWidth="14" />
        <path
          fill="#ffb346"
          d="M115 216q-29-6-44 15-12 20 49 15 13-7-5-30Zm76 5q43-18 49 13 3 19-46 12-10-12-3-25Z"
        />
        <g transform="rotate(-10 163 134)">
          <path d="M235 92q52-3 47 37-3 34-66 37l4-21q34-4 38-20t-26-12Z" fill="#fff1d2" />
          <path d="M60 76h181q0 126-90 126T60 76Z" fill="#fff6dc" />
          <ellipse cx="150" cy="76" rx="90" ry="17" fill="#713217" />
          <path d="M81 79q46-14 123-3" stroke="#df8752" fill="none" />
          <path d="M135 124v8m36-8v8" strokeWidth="12" />
          <path d="M128 153q24 31 50-1" fill="none" />
          <path d="M108 143h10m72-1h10" stroke="#ee663e" strokeWidth="8" />
        </g>
      </g>
      <path
        d="M119 62Q74 37 131 9q-24 23-12 31 14 10 0 22Zm33-11q-15-9 10-29-7 11 2 17 10 10-12 12Z"
        fill="#ffedc5"
      />
      <path
        fill="#ffdb59"
        d="m60 25 5 17 16 6-17 6-5 16-6-17-16-6 17-6ZM250 173l6 17 16 5-17 7-5 15-6-17-16-6 16-6Z"
      />
    </svg>
  )
}
export function Planet({ color = '#ff805c' }: { color?: string | undefined }) {
  const id = useId().replaceAll(':', '')
  return (
    <svg aria-hidden="true" className="art" viewBox="0 0 320 280">
      <defs>
        <clipPath id={id}>
          <circle cx="163" cy="140" r="94" />
        </clipPath>
      </defs>
      <g fill="#fff3bd">
        {Array.from({ length: 24 }, (_, i) => ({
          x: (i * 47) % 320,
          y: (i * i * 13) % 280,
          r: (i % 3) * 0.65 + 0.65,
        })).map(({ x, y, r }) => (
          <circle key={x} cx={x} cy={y} r={r} />
        ))}
        <path d="M49 67q0 19 23 22-23 3-23 21-4-18-21-21 17-3 21-22Zm206 118q0 27 26 29-26 3-26 29-3-26-25-29 22-3 25-29Z" />
      </g>
      <g transform="rotate(-26 163 140)">
        <ellipse cx="163" cy="140" rx="155" ry="28" fill="none" stroke="#bdb1ff" strokeWidth="10" />
        <g clipPath={`url(#${id})`}>
          <circle cx="163" cy="140" r="94" fill={color} />
          <path
            d="M62 105q38 25 104 8t97 9M65 70q81 23 125 9t76 1M50 193q45 21 94 0t127 6"
            stroke="#ffe494"
            fill="none"
            strokeWidth="14"
          />
          <path
            fill="#59245c"
            opacity=".45"
            d="M179 35q72 71 8 146-32 31-121 2l107 89 117-88L265 62Z"
          />
        </g>
        <path d="M8 140a155 28 0 0 0 310 0" fill="none" stroke="#f6f1ff" strokeWidth="10" />
      </g>
      <circle cx="72" cy="220" r="18" fill="#9c87ff" />
      <circle cx="65" cy="213" r="6" fill="#d3cfff" />
    </svg>
  )
}
export function Thumb({ index }: { index: number }) {
  return (
    <span className={'thumb t' + index}>
      {
        [<Mountains crop key={0} />, <SoundArt key={1} />, <Cup key={2} />, <Planet key={3} />][
          index
        ]
      }
    </span>
  )
}
