function Face() {
  return (
    <g fill="currentColor">
      <ellipse cx="-12" cy="-5" rx="1.8" ry="5.8" />
      <ellipse cx="12" cy="-5" rx="1.8" ry="5.8" />
      <path d="M-14 8Q0 26 14 8M-16 9l4-3m24 0 4 3" fill="none" strokeWidth="3.7" />
      <g fill="#ff8759" stroke="none">
        <ellipse cx="-22" cy="5" rx="5.6" ry="3" />
        <ellipse cx="22" cy="5" rx="5.6" ry="3" />
      </g>
    </g>
  )
}

export function Sticker({ n }: { n: number }) {
  return (
    <svg
      className="sticker"
      aria-hidden="true"
      viewBox="0 0 200 176"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="M37 18q3 19 17 20-16 1-17 19-2-18-17-19 16-2 17-20ZM168 120q1 14 13 16-12 1-13 14-1-12-13-14 12-1 13-16Z"
        fill="#fffdf3"
        strokeWidth="3"
      />
      {n === 0 ? (
        <g transform="rotate(-20 100 88)">
          <circle cx="100" cy="88" r="59" fill="#ffdf4c" />
          <path d="M45 101Q62 142 122 142Q68 161 45 101Z" stroke="none" fill="#ffa267" />
          <path
            d="M42 77C-25 79 -4 117 100 117S225 79 158 77L159 87C190 92 166 100 100 100S10 92 41 87Z"
            fill="#fffaf2"
          />
          <g transform="translate(101 72)">
            <Face />
          </g>
          <path d="M77 46Q64 51 59 64" stroke="#fff9ce" strokeWidth="7" />
          <path d="M146 22v15M139 29h14M46 133v13M39 140h14" strokeWidth="3.8" />
        </g>
      ) : n === 1 ? (
        <g>
          <path
            d="M12 128C66 134 38 60 105 44Q154 34 170 77C134 60 111 108 181 121Q130 157 93 131Q56 162 12 128Z"
            fill="#80d2ff"
          />
          <path
            d="M59 85C69 37 121 11 158 44C183 62 170 95 156 81Q144 62 132 77C124 91 110 75 119 62Q105 59 96 75C84 94 77 63 59 85Z"
            fill="#fffdf5"
          />
          <g transform="translate(91 104) rotate(-12) scale(.8)">
            <Face />
          </g>
          <path d="M32 94l-9-9m18-6-4-10M159 100l13 3" />
        </g>
      ) : (
        <g transform="translate(100 90) rotate(8)">
          <path
            d="M-21-46C-20-89 20-89 21-46C57-76 78-38 46-20C89-19 89 19 46 20C78 46 46 78 21 46C20 89-20 89-21 46C-46 78-78 46-46 20C-89 19-89-19-46-20C-78-38-57-76-21-46Z"
            fill="#fffaf4"
          />
          <circle r="36" fill="#ffe35b" />
          <Face />
        </g>
      )}
      <path d="M78 14h.1M156 159h.1M33 153h.1M175 44h.1" strokeWidth="6" />
    </svg>
  )
}
