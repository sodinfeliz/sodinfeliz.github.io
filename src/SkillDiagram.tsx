function Lens() {
  return (
    <g transform="rotate(-18 220 160)">
      <path d="M19 160H416M100 58H326M100 262H326" strokeDasharray="4 6" opacity=".42" />
      {[326, 264, 200, 140].map((x, i) => (
        <g key={x}>
          {Array.from({ length: 12 }, (_, j) => (
            <ellipse
              key={j}
              cx={x - j * 3}
              cy="160"
              rx={51 + 4 * Math.sin((j / 11) * Math.PI)}
              ry="102"
              opacity={0.24 + j * 0.04}
            />
          ))}
          <ellipse cx={x - 33} cy="160" rx="51" ry="102" fill="#0a2125" fillOpacity=".72" />
          {i === 3 && (
            <g transform="translate(107 160) scale(.5 1)">
              {[93, 86, 55, 33].map((r) => (
                <circle key={r} r={r} />
              ))}
              {Array.from({ length: 10 }, (_, n) => (
                <path key={n} d="M-33 0Q-36 -57 44 -74" transform={'rotate(' + 36 * n + ')'} />
              ))}
              <circle r="21" fill="#a6ffdd" fillOpacity=".1" />
              <circle cx="-7" cy="-9" r="5" fill="#ccffee" stroke="none" />
            </g>
          )}
        </g>
      ))}
    </g>
  )
}
function Document() {
  return (
    <g transform="translate(65 118) skewY(-20) scale(1 .85)">
      {Array.from({ length: 14 }, (_, i) => (
        <rect
          key={i}
          x={i * 8}
          y={i * 2}
          width="185"
          height="224"
          rx="7"
          strokeOpacity={0.3 + i * 0.045}
          fill="#092125"
          fillOpacity={i === 13 ? 0.96 : 0.32}
        />
      ))}
      <g transform="translate(130 57)">
        <path
          d="M0 0H72M0 13H42M0 42H132M0 55H120M0 68H132M0 81H99M0 125H132M0 138H122M0 151H80"
          strokeWidth="2"
        />
        <rect x="-6" y="91" width="114" height="24" rx="2" fill="#82fbd7" fillOpacity=".22" />
        <path d="M0 103H92" strokeWidth="3" />
        <path d="M108 103h67l34-31h25" strokeDasharray="4 4" />
        <circle cx="234" cy="72" r="5" fill="#90f6c5" />
      </g>
    </g>
  )
}
function Backend() {
  return (
    <g>
      <path d="M25 90h55l70 70H300l60-60h56M25 230h55l70-70H300l60 60h56" strokeDasharray="4 5" />
      {[25, 416].map((x) => (
        <g key={x}>
          {[90, 230].map((y) => (
            <circle key={y} cx={x} cy={y} r="5" fill="#90f6c5" />
          ))}
        </g>
      ))}
      {[214, 147, 80].map((y) => (
        <g key={y}>
          {Array.from({ length: 10 }, (_, i) => (
            <ellipse
              key={i}
              cx="220"
              cy={y + 36 - i * 4}
              rx="107"
              ry="39"
              strokeOpacity={0.48 + i * 0.05}
              fill="#082025"
              fillOpacity={i === 9 ? 1 : 0.36}
            />
          ))}
          <ellipse cx="220" cy={y} rx="89" ry="32" />
          <circle cx="219" cy={y + 55} r="4" fill="#b2ffe3" stroke="none" />
        </g>
      ))}
    </g>
  )
}
function Phone() {
  return (
    <g transform="translate(215 165) rotate(32) skewX(-12) scale(1 .79)">
      {Array.from({ length: 12 }, (_, i) => (
        <rect
          key={i}
          x="-81"
          y={-126 - i * 2}
          width="162"
          height="296"
          rx="26"
          fill="#0a2125"
          fillOpacity={i === 11 ? 0.97 : 0.48}
        />
      ))}
      <rect x="-74" y="-141" width="148" height="282" rx="21" />
      <rect x="-23" y="-133" width="46" height="9" rx="4.5" />
      <g transform="translate(0 -16)">
        <circle r="58" />
        {[-1, 0, 1].map((i) => (
          <ellipse key={i} cx={i * 25} rx={i ? 18 : 23} ry={i ? 50 : 58} />
        ))}
        <path d="M-58 0H58M-51 -27H51M-51 27H51" />
      </g>
      <path d="M-50 75h100M-50 90h64M-22 132h44" strokeWidth="3" strokeLinecap="round" />
    </g>
  )
}
const drawings = { vision: Lens, document: Document, data: Backend, phone: Phone }
export function SkillDiagram({ kind }: { kind: keyof typeof drawings }) {
  const Drawing = drawings[kind]
  return (
    <svg className="field" viewBox="0 0 440 320" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="strand" gradientUnits="userSpaceOnUse" x1="0" y1="40" x2="360" y2="245">
          <stop stopColor="#bdffdb" />
          <stop offset=".55" stopColor="#68dab9" />
          <stop offset="1" stopColor="#397889" />
        </linearGradient>
      </defs>
      <g key={kind} className="drawing" stroke="url(#strand)" strokeWidth="1.1">
        <Drawing />
      </g>
    </svg>
  )
}
