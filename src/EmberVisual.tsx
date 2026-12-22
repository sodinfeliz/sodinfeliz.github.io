import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Note, Options, Stories } from './EvidenceVisual'
import { picture, pixels, services, type Name } from './emberServices'

// Drawn with the measures and formulas of the app's own SwiftUI views, at 16 points to an em.
// The services, prices and dates are made up. Today is December 9, 2026.

const appIcon = import.meta.env.BASE_URL + 'ember/images/app-icon.png'

const glyphs = {
  calendar:
    'M4 9h16M8 3v4m8-4v4M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z',
  clock: 'M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0ZM12 7v5l3.5 2',
  next: 'm9 5 7 7-7 7',
  previous: 'm15 5-7 7 7 7',
  hourglass: 'M6 3h12M6 21h12M8 3c0 5 8 13 8 18M16 3c0 5-8 13-8 18',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  choose: 'm7 9 5-5 5 5M7 15l5 5 5-5',
}
const Glyph = ({ name }: { name: keyof typeof glyphs }) => (
  <svg className="ember-glyph" viewBox="0 0 24 24">
    <path d={glyphs[name]} />
  </svg>
)
const Tick = () => (
  <svg className="ember-tick" viewBox="0 0 24 24">
    <path d="m7 12.5 3.5 3.5 6.5-7.5" />
  </svg>
)
// The size is in points.
const Icon = ({ name, size }: { name: Name; size: number }) => (
  <img
    className="ember-icon"
    src={picture(name)}
    alt=""
    style={{
      width: size / 16 + 'em',
      height: size / 16 + 'em',
      borderRadius: (size / 16) * 0.29 + 'em',
    }}
  />
)
const Money = ({ children, big = false }: { children: string; big?: boolean }) => (
  <span className={big ? 'ember-money ember-big' : 'ember-money'}>
    <i>$</i>
    {children}
  </span>
)

type View = { name: string; note: string }
function Slide({
  scene,
  title,
  label,
  views,
  children,
}: {
  scene: string
  title: string
  label: string
  views: View[]
  children: (step: number) => ReactNode
}) {
  const [step, select] = useState(0)
  return (
    <>
      <div className={'proof-scene ember-' + scene} data-stage={step} aria-hidden="true">
        {children(step)}
      </div>
      <Options label={label} options={views.map(({ name }) => name)} index={step} select={select} />
      <Note title={title}>{views[step].note}</Note>
    </>
  )
}

// A smooth line through monthly totals. It never rises above a peak or dips below a low.
function curve(values: number[], width: number, height: number, inset: number, top: number) {
  const last = values.length - 1
  const peak = Math.max(...values)
  const gap = (width - 2 * inset) / last
  const points = values.map((v, i) => [inset + i * gap, height - (v / peak) * (height - top)])
  const slopes = points.map(([, y], i) => {
    const before = i ? y - points[i - 1][1] : 0
    const after = i < last ? points[i + 1][1] - y : 0
    if (!i || i === last) return before + after
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after)
  })
  const parts = points.slice(1).map(([x, y], i) => {
    const [fromX, fromY] = points[i]
    return `C${fromX + gap / 3} ${fromY + slopes[i] / 3} ${x - gap / 3} ${y - slopes[i + 1] / 3} ${x} ${y}`
  })
  return { points, parts }
}

const week: [string, number, Name?][] = [
  ['Today', 9],
  ['Thu', 10, 'Tempo'],
  ['Fri', 11],
  ['Sat', 12, 'Reelhouse'],
  ['Sun', 13],
  ['Mon', 14],
  ['Tue', 15, 'Nimbus'],
]
const small = curve([27, 30, 42, 42, 50, 55], 104, 46, 4, 6)
function Week() {
  const [x, y] = small.points[5]
  return (
    <>
      <div className="ember-burn">
        <div>
          <small>
            Monthly burn <Glyph name="choose" />
          </small>
          <Money big>54.96</Money>
          <em>6 subscriptions</em>
        </div>
        <div className="ember-spark">
          <small>
            Insights <Glyph name="next" />
          </small>
          <svg viewBox="0 0 104 48">
            {small.parts.map((d, i) => (
              <path
                key={i}
                d={`M${small.points[i]}${d}`}
                stroke={i === 4 ? '#ffb17d' : '#ff904e'}
                strokeWidth="2"
                strokeDasharray={i === 4 ? '3 4' : undefined}
              />
            ))}
            <circle cx={x} cy={y} r="3.6" fill="#ffb17d" />
          </svg>
        </div>
      </div>
      <div className="ember-week">
        <header>
          <b>Next 7 days</b>
          <small>Excludes trials</small>
          <b>$29.97</b>
        </header>
        <ol>
          {week.map(([day, date, name], i) => (
            <li key={day} data-today={i === 0} data-charge={!!name}>
              <small>{day}</small>
              <b>{date}</b>
              {name ? <Icon name={name} size={20} /> : <u />}
            </li>
          ))}
        </ol>
      </div>
    </>
  )
}

const charges: Record<number, 'paid' | 'due' | 'trial'> = {
  2: 'paid',
  4: 'paid',
  10: 'due',
  12: 'due',
  14: 'trial',
  15: 'due',
  20: 'due',
}
const Month = () => (
  <>
    <header>
      <b>December 2026</b>
      <span>
        <Glyph name="previous" />
        <i>Today</i>
        <Glyph name="next" />
      </span>
    </header>
    <ol className="ember-weekdays">
      {[...'SMTWTFS'].map((day, i) => (
        <li key={i}>{day}</li>
      ))}
    </ol>
    <ol>
      <li />
      <li />
      {Array.from({ length: 31 }, (_, i) => i + 1).map((date) => (
        <li key={date} data-today={date === 9} data-charge={date in charges}>
          {date}
          {charges[date] && (
            <u data-kind={charges[date]}>
              {charges[date] === 'trial' && <Glyph name="hourglass" />}
            </u>
          )}
        </li>
      ))}
    </ol>
    <div className="ember-split">
      <div>
        <i style={{ flex: 12.99 }} />
        <i className="ember-hatch" style={{ flex: 41.97 }} />
      </div>
      <p>
        <u data-kind="paid" />
        Paid <b>$12.99</b>
        <span>
          <u data-kind="due" />
          Upcoming <b>$41.97</b>
        </span>
      </p>
    </div>
  </>
)

const trend = curve([26.98, 29.97, 41.97, 41.97, 49.97, 54.96], 361, 150, 40, 22)
function Trend() {
  const id = useId()
  return (
    <>
      <header>
        <div>
          <small>December, projected</small>
          <Money big>54.96</Money>
        </div>
        <p>
          <i />
          Actual
          <i className="ember-dashed" />
          Projected
        </p>
      </header>
      <svg viewBox="0 0 361 178">
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#ff904e" stopOpacity=".24" />
          <stop offset="1" stopColor="#ff904e" stopOpacity="0" />
        </linearGradient>
        {[50, 25].map((value) => {
          const y = 150 - (value / 54.96) * 128
          return (
            <g key={value}>
              <path d={`M34 ${y}H361`} stroke="#fff" strokeOpacity=".08" />
              <text y={y + 4}>${value}</text>
            </g>
          )
        })}
        <path
          d={`M${trend.points[0]}${trend.parts.join('')}V150H${trend.points[0][0]}Z`}
          fill={`url(#${id})`}
        />
        {trend.parts.map((d, i) => (
          <path
            key={i}
            d={`M${trend.points[i]}${d}`}
            stroke={i === 4 ? '#ffb17d' : '#ff904e'}
            strokeWidth="2.4"
            strokeDasharray={i === 4 ? '4 5.5' : undefined}
          />
        ))}
        {trend.points.map(([x, y], i) => (
          <g key={i}>
            {i === 5 && <circle cx={x} cy={y} r="9.5" fill="#ff904e" fillOpacity=".2" />}
            <circle cx={x} cy={y} r={i === 5 ? 5 : 3} fill="#ffb17d" />
            {i === 5 && <circle cx={x} cy={y} r="3.2" fill="#1e1210" />}
            <text className={i === 5 ? 'ember-on' : undefined} x={x} y="173" textAnchor="middle">
              {['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i]}
            </text>
          </g>
        ))}
      </svg>
    </>
  )
}
const sheets = [
  { name: 'today', Sheet: Week },
  { name: 'month', Sheet: Month },
  { name: 'trend', Sheet: Trend },
]
const Upcoming = () => (
  <Slide
    scene="deck"
    title="What’s coming up"
    label="How far ahead"
    views={[
      { name: 'Week', note: 'The next seven days, with what they’ll cost together.' },
      {
        name: 'Month',
        note: 'A dot is paid and a ring is still to come. The hourglass is a trial ending.',
      },
      {
        name: '6 months',
        note: 'Six months of spending, with the rest of this month already counted in.',
      },
    ]}
  >
    {(step) =>
      sheets.map(({ name, Sheet }, i) => (
        <div key={name} className={'ember-sheet ember-' + name} data-depth={(i - step + 3) % 3}>
          <Sheet />
        </div>
      ))
    }
  </Slide>
)

// Sixteen threads in one of six patterns, in a space of 360 by 150 as in SubscriptionThreads.swift.
function weave(family: number, seed: number[]) {
  const s = seed.map((v) => v / 255)
  const dx = (s[0] - 0.5) * 24
  const dy = (s[5] - 0.5) * 20
  const focus = [
    [283 + dx, 73 + dy],
    [326 + 12 * (s[0] - 0.5), 80 + 18 * (s[5] - 0.5)],
    [266 + dx, 66 + dy],
    [294 + dx, 61 + dy],
    [279 + dx, 66 + dy],
    [282 + 60 * s[1], 49 + 53 * s[4]],
  ][family]
  const thread = (f: number) => {
    let [x, y] = focus
    const d = (s[0] - 0.5) * 30
    if (family === 0) {
      const c = y + 9 * f
      return `M${163 + 104 * f} 200C${254 + 38 * f} 128 ${x - 48} ${c - 14} ${x} ${c}C${x + 48} ${c + 14} 354 ${28 + 81 * f} 382 ${-58 + 149 * f}`
    }
    if (family === 1) {
      x += 24 * f + 21 * f * f
      const a = 218 + 110 * f + d
      return `M${a} -5C${a + 4} ${y - 23} ${x} ${y - 37} ${x} ${y}C${x} ${y + 42} ${213 + 91 * f} 112 ${137 + 138 * f} 200`
    }
    if (family === 2) {
      const a = x - 8 * f
      const b = y + 5 * f
      return `M${382 - 105 * f} -12C${334 - 67 * f} 14 ${a + 6} ${b - 29} ${a} ${b}C${a - 6} ${b + 29} ${322 - 97 * f} ${109 + 31 * f} ${386 - 32 * f} ${116 + 100 * f}`
    }
    if (family === 3) {
      const r = 49 + 53 * f
      const p = r * 1.1
      return `M${x - 118 + 86 * f} -6C${x - 64 + 40 * f} 14 ${x - 20} ${y - 22} ${x} ${y}C${x + r} ${y + p} ${x - r} ${y + p} ${x} ${y}C${x + 20} ${y - 22} ${x + 38} ${-14 + 52 * f} 385 ${-28 + 96 * f}`
    }
    if (family === 4) {
      const a = x + 5 * f
      const b = y - 5 * f
      const k = 6 + 33 * f
      return `M${179 + 145 * f + d} -8C${202 + 101 * f} 41 ${a - 25} ${b - k} ${a} ${b}C${a + 25} ${b + k} 345 ${33 + 107 * f} 387 ${28 + 159 * f}`
    }
    x += (f - 0.5) * 6
    const top = 166 + 84 * s[0]
    const bottom = 114 + 125 * s[3]
    const a = top + (389 - top) * f
    const z = bottom + (392 - bottom) * f
    const k = (s[2] - 0.5) * 0.64 + 0.26 * (1 - 2 * f)
    const up = y * (0.21 + 0.18 * s[5])
    const down = (202 - y) * (0.32 - 0.2 * s[5])
    return `M${a} -3C${a + (x - a) * 0.18} ${y * (0.52 - 0.23 * f)} ${x - k * up} ${y - up} ${x} ${y}C${x + k * down} ${y + down} ${z + (x - z) * 0.19} ${y + (204 - y) * (0.58 + 0.16 * f)} ${z} 204`
  }
  return { focus, paths: Array.from({ length: 16 }, (_, i) => thread(i / 15)) }
}
type Woven = 'Reelhouse' | 'Nimbus' | 'Orchard' | 'Draftly' | 'Inkwell' | 'Lingo' | 'Stride'
const colors = (name: Name) =>
  ({ '--pick': services[name].accent, '--bloom': services[name].bloom }) as CSSProperties
function Threads({ name }: { name: Woven }) {
  const id = useId()
  const { family, seed } = services[name]
  const { focus, paths } = weave(family, seed)
  const [cx, cy] = focus
  const spot = { gradientUnits: 'userSpaceOnUse', cx, cy } as const
  return (
    <svg className="ember-threads" viewBox="0 0 360 150" preserveAspectRatio="none">
      <radialGradient id={id + 'line'} r="128" {...spot}>
        <stop />
        <stop offset={family === 5 ? 0.07 : 0.18} stopOpacity=".64" />
        <stop offset=".48" stopOpacity=".36" />
        <stop offset="1" stopOpacity=".22" />
      </radialGradient>
      <radialGradient id={id + 'glow'} r="52" {...spot}>
        <stop />
        <stop offset="1" stopOpacity="0" />
      </radialGradient>
      <g className="ember-glow" stroke={`url(#${id}glow)`}>
        {paths.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      <g stroke={`url(#${id}line)`}>
        {paths.map((d, i) => (
          <path key={d} d={d} opacity={1 - (i / 15) * 0.55} strokeWidth={0.95 - (i / 15) * 0.31} />
        ))}
      </g>
    </svg>
  )
}
// The same threads, large, behind a slide.
const Backdrop = ({ name }: { name: Woven }) => (
  <div className="ember-backdrop" style={colors(name)}>
    <Threads name={name} />
  </div>
)
// The cover, 25em wide: a wall of subscriptions around the trial that ends first. The cards at the
// corners barely show, so two services come up twice.
const wall: { name: Name; price: string; x: number; y: number }[] = [
  { name: 'Nimbus', price: '2.99', x: -12.7, y: -11.1 },
  { name: 'Reelhouse', price: '15.99', x: -12.7, y: -4 },
  { name: 'Lingo', price: '6.99', x: -12.7, y: 3.1 },
  { name: 'Gazette', price: '48.00', x: -12.7, y: 10.2 },
  { name: 'Draftly', price: '8.00', x: -1.1, y: -8.6 },
  { name: 'Orchard', price: '12.00', x: 1.1, y: 8.6 },
  { name: 'Lingo', price: '6.99', x: 10, y: -11.3 },
  { name: 'Nimbus', price: '2.99', x: 12.7, y: -4.2 },
  { name: 'Inkwell', price: '4.99', x: 12.7, y: 2.9 },
  { name: 'Tempo', price: '10.99', x: 12.7, y: 10 },
]
const isWoven = (name: Name): name is Woven => 'family' in services[name]
export const EmberCover = () => (
  <div className="cover demo ember" aria-hidden="true">
    <div className="ember-wall">
      <div>
        {wall.map(({ name, price, x, y }) => (
          <div
            key={x + ' ' + y}
            className="ember-plan"
            style={{ ...colors(name), '--x': x + 'em', '--y': y + 'em' } as CSSProperties}
          >
            {isWoven(name) && <Threads name={name} />}
            <div className="ember-service">
              <Icon name={name} size={32} />
              <b>{name}</b>
            </div>
            <Money>{price}</Money>
          </div>
        ))}
        <div className="ember-plan ember-ending" style={colors('Stride')}>
          <Threads name="Stride" />
          <div className="ember-service">
            <Icon name="Stride" size={46} />
            <b>Stride</b>
          </div>
          <span>Trial ends in</span>
          <div className="ember-left">
            <span>5 days</span>
            <span>5 hours</span>
          </div>
        </div>
      </div>
    </div>
  </div>
)

// The top of a subscription's page.
const Head = ({ name, foot, children }: { name: Woven; foot: ReactNode; children: ReactNode }) => (
  <div className="ember-head" style={colors(name)}>
    <div className="ember-top">
      <Threads name={name} />
      <div className="ember-service">
        <Icon name={name} size={48} />
        <b>{name}</b>
      </div>
      {children}
    </div>
    <div className="ember-foot">
      <p>{foot}</p>
    </div>
  </div>
)

const Alert = ({ title, when, children }: { title: string; when: string; children: string }) => (
  <div className="ember-note">
    <img src={appIcon} alt="" />
    <div>
      <p>
        <b>{title}</b>
        <small>{when}</small>
      </p>
      <span>{children}</span>
    </div>
  </div>
)

// Thirteen rows of embers on a slow swell, the wave from TrialsView.swift.
const embers = Array.from({ length: 13 }, (_, row) => {
  const depth = row / 12
  const density = Math.sin(Math.PI * depth)
  const count = Math.ceil(42 - 7 * depth - 0.2 * depth) + 1
  const dots = Array.from({ length: count }, (_, column) => {
    const t = (column + 0.2 * depth) / (42 - 7 * depth)
    const phase = t * 5.5 + depth * 0.75 + 0.4
    const swell = Math.sin(phase - 1.45) * (14 + 7 * depth) + 3 * Math.sin(phase * 1.87 - 1.4)
    const fade = Math.min(1, t * 3.2) ** 1.2
    return {
      x: +(t * 196).toFixed(1),
      y: +(47 + (depth - 0.5) * 43 + swell).toFixed(1),
      r: +((0.6 + 0.6 * depth + 0.31 * density) * (0.45 + 0.55 * fade)).toFixed(2),
      opacity: +((0.095 + 0.67 * density) * fade).toFixed(2),
    }
  })
  return { ink: row === 5 ? '#ffb463' : row < 8 ? '#ff8a37' : '#e95a18', dots }
})
const strand = (row: number) => 'M' + embers[row].dots.map(({ x, y }) => `${x} ${y}`).join('L')
function Embers() {
  const id = useId()
  const across = { gradientUnits: 'userSpaceOnUse', x2: 196 } as const
  return (
    <svg className="ember-wave" viewBox="0 0 196 94">
      <linearGradient id={id + 'glow'} {...across}>
        <stop stopColor="#f06228" stopOpacity="0" />
        <stop offset=".33" stopColor="#f06228" stopOpacity=".12" />
        <stop offset=".66" stopColor="#f06228" stopOpacity=".6" />
        <stop offset="1" stopColor="#f06228" stopOpacity=".16" />
      </linearGradient>
      <linearGradient id={id + 'light'} {...across}>
        <stop stopColor="#f06228" stopOpacity="0" />
        <stop offset=".33" stopColor="#f06228" stopOpacity=".5" />
        <stop offset=".66" stopColor="#ffcf8e" />
        <stop offset="1" stopColor="#f06228" stopOpacity=".5" />
      </linearGradient>
      <g stroke={`url(#${id}glow)`}>
        <path d={strand(5)} strokeWidth="13" style={{ filter: 'blur(9px)' }} />
        <path d={strand(5)} strokeWidth="4" style={{ filter: 'blur(4px)' }} />
      </g>
      {embers.map(({ ink, dots }, row) => (
        <g key={row} fill={ink}>
          {dots.map(({ x, y, r, opacity }) => (
            <circle key={x} cx={x} cy={y} r={r} fillOpacity={opacity} />
          ))}
        </g>
      ))}
      <g stroke={`url(#${id}light)`}>
        <path d={strand(2)} strokeWidth=".6" opacity=".45" />
        <path d={strand(5)} strokeWidth="1.1" />
      </g>
    </svg>
  )
}

function Ticket() {
  const id = useId()
  return (
    <div className="ember-ticket">
      <svg viewBox="0 0 393.6 94">
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="304" y1="0" x2="0" y2="94">
          <stop stopColor="#3a211d" />
          <stop offset="1" stopColor="#1f110f" />
        </linearGradient>
        <path
          d="M20 .5H300a4 4 0 0 0 8 0H373.6a19.5 19.5 0 0 1 19.5 19.5V74a19.5 19.5 0 0 1-19.5 19.5H308a4 4 0 0 0-8 0H20A19.5 19.5 0 0 1 .5 74V20A19.5 19.5 0 0 1 20 .5Z"
          fill={`url(#${id})`}
          stroke="#cfbdb4"
          strokeOpacity=".28"
        />
        <path d="M304 9v76" stroke="#cfbdb4" strokeOpacity=".4" strokeDasharray="3 4" />
      </svg>
      <Icon name="Stride" size={46} />
      <div>
        <small>Free Trial · +1 more</small>
        <b>Stride</b>
        <small className="ember-price">$9.99/mo after trial</small>
      </div>
      <div className="ember-stub">
        <small>Dec</small>
        <b>14</b>
        <em>
          <span>5 days left</span>
          <span>5 hrs left</span>
        </em>
      </div>
    </div>
  )
}
const Countdown = ({ value, unit, end }: { value: number; unit: string; end: string }) => (
  <div className="ember-countdown">
    <span>Trial ends in</span>
    <strong>
      <span>
        {value} <em>{unit}</em>
      </span>
    </strong>
    <small>
      <Glyph name="clock" />
      <span>{end}</span>
    </small>
  </div>
)
const Trials = () => (
  <Slide
    scene="trials"
    title="A ticket for every trial"
    label="Time left"
    views={[
      {
        name: '5 days',
        note: 'A free trial stands apart from the bills, with its last day on the stub.',
      },
      {
        name: 'Last day',
        note: 'A reminder that morning, then the hours count down, and the minutes.',
      },
      { name: 'All trials', note: 'Together, they show what you’d pay if you forgot to cancel.' },
    ]}
  >
    {() => (
      <>
        <Backdrop name="Stride" />
        <Alert title="Trial Ends Today" when="6h ago">
          Stride trial ends today. Cancel now to avoid being charged $9.99/month.
        </Alert>
        <Ticket />
        <div className="ember-head ember-last-day" style={colors('Stride')}>
          <div className="ember-top">
            <Threads name="Stride" />
            <Countdown value={5} unit="hours" end="Dec 14, 8:00 PM" />
          </div>
        </div>
        <Head
          name="Stride"
          foot={
            <>
              After trial <b>$9.99/mo</b>
            </>
          }
        >
          <Countdown value={5} unit="days" end="Dec 14" />
        </Head>
        <div className="ember-panel">
          <header>
            <b>Free Trials</b>
            <small>2</small>
          </header>
          <div className="ember-converts">
            <div>
              <small>If 2 trials convert</small>
              <Money>16.98</Money>
              <em>/mo</em>
            </div>
            <Embers />
          </div>
          <ul>
            {(
              [
                ['Stride', 'Dec 14', '$9.99/mo', 5],
                ['Lingo', 'Dec 28', '$6.99/mo', 19],
              ] as const
            ).map(([name, end, price, days]) => (
              <li key={name}>
                <Icon name={name} size={38} />
                <div>
                  <b>{name}</b>
                  <small>Ends {end}</small>
                </div>
                <div className="ember-amounts">
                  <b>{price}</b>
                  <small>{days} days left</small>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </>
    )}
  </Slide>
)

type Row = [name: Name, plan: string, renews: string, price: string]
const front: Row[] = [
  ['Tempo', 'Family (Monthly)', 'Renews 10 December', '$10.99'],
  ['Reelhouse', 'Standard (Monthly)', 'Renews 12 December', '$15.99'],
  ['Nimbus', '200 GB (Monthly)', 'Expires on 15 December', '$2.99'],
  ['Inkwell', 'Plus (Monthly)', 'Renews 4 January', '$4.99'],
]
const orchard: Row = ['Orchard', 'Premium (Monthly)', 'Renews 20 December', '$12.00']
const gazette: Row = ['Gazette', 'Digital (Yearly)', 'Renews 3 March', '$48.00']
const draftly: Row = ['Draftly', 'Pro (Monthly)', 'Renews 2 January', '$8.00']
const shots: { place: string; rows: Row[] }[] = [
  {
    place: 'under-0',
    rows: [orchard, gazette, ['Lingo', 'Super (Monthly)', 'Renews 28 December', '$6.99'], draftly],
  },
  {
    place: 'under-1',
    rows: [draftly, ['Stride', 'Plus (Monthly)', 'Renews 14 December', '$9.99'], gazette, orchard],
  },
  { place: 'front', rows: front },
]
const found: [name: Name, note: string, price: string, state: 'kept' | 'left' | 'tracked'][] = [
  ['Tempo', 'Renews Dec 10, 2026', '$10.99', 'kept'],
  ['Reelhouse', 'Renews Dec 12, 2026', '$15.99', 'kept'],
  ['Nimbus', 'Ends Dec 15, 2026', '$2.99', 'left'],
  ['Inkwell', 'Already tracked', '$4.99', 'tracked'],
]
const Import = () => (
  <Slide
    scene="import"
    title="From a screenshot"
    label="Importing"
    views={[
      {
        name: 'Screenshot',
        note: 'The iPhone already lists what you pay for, so a picture of that will do.',
      },
      {
        name: 'Read',
        note: 'The phone reads it by itself. Each date marks where a row belongs.',
      },
      { name: 'Choose', note: 'You choose what to keep. One that’s ending isn’t picked for you.' },
    ]}
  >
    {() => (
      <>
        {shots.map(({ place, rows }) => (
          <div key={place} className={'ember-shot ember-' + place}>
            <header>Subscriptions</header>
            <h5>Active</h5>
            {rows.map(([name, plan, renews, price], i) => (
              <div key={name} className="ember-row" style={{ '--i': i } as CSSProperties}>
                <Icon name={name} size={44} />
                <div>
                  <b>
                    <q>{name}</q>
                  </b>
                  <span>
                    <q>{plan}</q>
                  </span>
                  <span className="ember-renews">
                    <q>{renews}</q>
                  </span>
                </div>
                <em>
                  <q>{price}</q>
                </em>
                <Glyph name="next" />
              </div>
            ))}
            {place === 'front' && <i className="ember-beam" />}
          </div>
        ))}
        <p className="ember-reading">
          <i />
          Reading screenshot 1 / 3
        </p>
        <div className="ember-review">
          <header>
            <b>Subscriptions</b>
            <small>Review each subscription before saving.</small>
          </header>
          <ul>
            {found.map(([name, note, price, state]) => (
              <li key={name} data-kept={state === 'kept'} data-tracked={state === 'tracked'}>
                <u>
                  {state === 'kept' && <Tick />}
                  {state === 'tracked' && (
                    <svg viewBox="0 0 24 24">
                      <path d="M8 12h8" />
                    </svg>
                  )}
                </u>
                <Icon name={name} size={36} />
                <div>
                  <b>{name}</b>
                  <small>{note}</small>
                </div>
                <b>{price}</b>
              </li>
            ))}
          </ul>
          <p>Continue with 2</p>
        </div>
      </>
    )}
  </Slide>
)

// The app shrinks an icon to 100 pixels and leaves out the near-black, gray and near-white ones.
function isColorful(hex: string) {
  const channels = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const brightness = Math.max(...channels)
  const saturation = brightness ? (brightness - Math.min(...channels)) / brightness : 0
  return brightness > 0.15 && saturation > 0.15 && !(brightness > 0.9 && saturation < 0.3)
}
const samples = [
  { name: 'Reelhouse', price: '15.99', wait: 'in 3 days', date: 'Dec 12' },
  { name: 'Nimbus', price: '2.99', wait: 'in 6 days', date: 'Dec 15' },
  { name: 'Orchard', price: '12.00', wait: 'in 11 days', date: 'Dec 20' },
] as const
const tiles: [Woven, string][] = [
  ['Reelhouse', '15.99'],
  ['Draftly', '8.00'],
  ['Inkwell', '4.99'],
  ['Nimbus', '2.99'],
  ['Lingo', '6.99'],
  ['Stride', '9.99'],
]
const Color = () => (
  <Slide
    scene="color"
    title="Each one gets a color"
    label="Icon"
    views={[
      {
        name: 'Red',
        note: 'The icon shrinks to 100 pixels, and the most vivid one colors the page.',
      },
      { name: 'Blue', note: 'White is skipped, so a mostly white icon still turns blue.' },
      {
        name: 'Green',
        note: 'Black is skipped too. The threads come from the name, so they never change.',
      },
      { name: 'All', note: 'Six kinds of pattern, each bent by the name it belongs to.' },
    ]}
  >
    {(step) => (
      <>
        {samples.map(({ name, price, wait, date }, i) => (
          <div key={name} className="ember-sample" data-on={i === step} style={colors(name)}>
            <Backdrop name={name} />
            <i className="ember-wash" />
            <div className="ember-sampling">
              <Icon name={name} size={82} />
              <Glyph name="arrow" />
              <div className="ember-pixels">
                {pixels[name].colors.match(/.{6}/g)!.map((hex, at) => (
                  <i
                    key={at}
                    data-best={at === pixels[name].best}
                    data-skipped={!isColorful(hex)}
                    style={{ background: '#' + hex }}
                  />
                ))}
              </div>
              <Glyph name="arrow" />
              <i className="ember-swatch" />
            </div>
            <Head
              name={name}
              foot={
                <>
                  <Glyph name="calendar" />
                  Next charge <b className={i ? undefined : 'ember-soon'}>{wait}</b>
                  <span>{date}</span>
                </>
              }
            >
              <div className="ember-rate">
                <Money>{price}</Money>
                <em>/ mo</em>
              </div>
            </Head>
          </div>
        ))}
        <div className="ember-all">
          {tiles.map(([name, price], i) => (
            <div
              key={name}
              className="ember-head ember-tile"
              style={{ ...colors(name), '--i': i } as CSSProperties}
            >
              <Threads name={name} />
              <div className="ember-service">
                <Icon name={name} size={34} />
                <b>{name}</b>
              </div>
              <p>
                <Money>{price}</Money>
                <em>/ mo</em>
              </p>
            </div>
          ))}
        </div>
      </>
    )}
  </Slide>
)

type Charge = { date: string; label: string; price?: string }
type Period = {
  start: Charge
  end: Charge
  // Where the light is on the line, how far the solid part goes, and how much the line tilts.
  at: number
  elapsed: number
  tilt: number
  caption: string
  stopped?: boolean
  spent: string
  count: number
  // The periods beside it, of which only the near ends show.
  before: string
  after?: string
}
const periods: Period[] = [
  {
    start: { date: 'Nov 12', label: 'Paid', price: '$15.99' },
    end: { date: 'Dec 12', label: 'Est.', price: '$15.99' },
    at: 0.9,
    elapsed: 0.9,
    tilt: 0,
    caption: 'Today',
    spent: '331.77',
    count: 23,
    before: 'Paid $15.99',
  },
  {
    start: { date: 'Jun 12', label: 'Paid', price: '$13.99' },
    end: { date: 'Jul 12', label: 'Paid', price: '$15.99' },
    at: 0.6,
    elapsed: 1,
    tilt: -10,
    caption: 'Jun 30  Price changed',
    spent: '331.77',
    count: 23,
    before: 'Paid $13.99',
    after: 'Paid $15.99',
  },
  {
    start: { date: 'Dec 12', label: 'Paid', price: '$15.99' },
    end: { date: 'Jan 12', label: 'Archives' },
    at: 0.3,
    elapsed: 0.3,
    tilt: 0,
    caption: 'Today',
    stopped: true,
    spent: '347.76',
    count: 24,
    before: 'Paid $15.99',
  },
]
// A braid of nine strands from one payment to the next, as in BillingFlow.swift.
function BillLine({ period }: { period: Period }) {
  const [line, setLine] = useState({ at: 0, elapsed: 0, tilt: 0 })
  const shown = useRef(line)
  useEffect(() => {
    const from = shown.current
    const start = performance.now()
    const isStill = matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = requestAnimationFrame(function draw(now) {
      const t = isStill ? 1 : Math.min(1, Math.max(0, (now - start) / 600))
      const ease = 1 - (1 - t) ** 3
      const move = (key: 'at' | 'elapsed' | 'tilt') => from[key] + (period[key] - from[key]) * ease
      shown.current = { at: move('at'), elapsed: move('elapsed'), tilt: move('tilt') }
      setLine(shown.current)
      if (t < 1) frame = requestAnimationFrame(draw)
    })
    return () => cancelAnimationFrame(frame)
  }, [period])

  const { at, elapsed, tilt } = line
  const x = (t: number) => 22 + 349.6 * t
  const y = (t: number, strand = 0) =>
    22 +
    Math.sin(t * Math.PI * 2) * 3.2 +
    (t - 0.5) * tilt +
    strand * Math.sin(t * Math.PI) * 7.6 * Math.sin((t - at) * Math.PI * 1.75)
  const path = (from: number, to: number, strand = 0) => {
    const count = Math.max(1, Math.round(96 * (to - from)))
    const points = Array.from({ length: count + 1 }, (_, i) => from + ((to - from) * i) / count)
    return 'M' + points.map((t) => `${x(t).toFixed(2)} ${y(t, strand).toFixed(2)}`).join('L')
  }
  const rest = period.stopped ? '#a89e99' : '#ff904e'
  const isOpen = elapsed < 0.996
  return (
    <>
      <svg className="ember-line" viewBox="0 0 393.6 44">
        {[-1, -0.75, -0.5, -0.25, 0.25, 0.5, 0.75, 1].map((strand) => (
          <path
            key={strand}
            d={path(0, elapsed, strand)}
            stroke="#ff904e"
            strokeOpacity={0.16 + 0.22 * Math.abs(strand)}
            strokeWidth=".72"
          />
        ))}
        <path d={path(0, elapsed)} stroke="#ff904e" strokeWidth="1.8" />
        {isOpen && (
          <path
            d={path(elapsed, 1)}
            stroke={rest}
            strokeOpacity=".72"
            strokeWidth="1.8"
            strokeDasharray="3 5"
          />
        )}
        <circle cx={x(0)} cy={y(0)} r="3.5" fill="#ff904e" />
        <circle cx={x(1)} cy={y(1)} r={isOpen ? 4 : 3.5} fill={rest} />
        {isOpen && <circle cx={x(1)} cy={y(1)} r="2.4" fill="#1b100e" />}
        <circle cx={x(at)} cy={y(at)} r="8" fill="#ff904e" fillOpacity=".18" />
        <circle cx={x(at)} cy={y(at)} r="4.5" fill="#ff904e" />
        <circle cx={x(at)} cy={y(at)} r="2.1" fill="#f5f0eb" />
      </svg>
      <p className="ember-caption" style={{ left: Math.min(82, Math.max(8, x(at) / 3.936)) + '%' }}>
        {period.caption}
      </p>
    </>
  )
}
const PeriodEnd = ({ date, label, price }: Charge) => (
  <div>
    <b>{date}</b>
    <small>
      {price ? (
        <>
          {label} <b>{price}</b>
        </>
      ) : (
        <i>{label}</i>
      )}
    </small>
  </div>
)
const Peek = ({ side, date, note }: { side: 'before' | 'after'; date: string; note: string }) => (
  <div className={'ember-peek ember-' + side}>
    <div>
      <b>{date}</b>
      <small>{note}</small>
    </div>
    <i />
  </div>
)
const Bill = () => (
  <Slide
    scene="flow"
    title="One line per bill"
    label="Billing period"
    views={[
      {
        name: 'Current',
        note: 'Solid is the time that has passed. Dashed is the wait for the next charge.',
      },
      {
        name: 'Price rise',
        note: 'A new price tilts the line, and the light marks the day it changed.',
      },
      {
        name: 'Ending',
        note: 'The dashes turn gray when it’s set to end, since no charge is coming.',
      },
    ]}
  >
    {(step) => {
      const period = periods[step]
      return (
        <>
          <Backdrop name="Reelhouse" />
          <Peek side="before" date={period.start.date} note={period.before} />
          {period.after && <Peek side="after" date={period.end.date} note={period.after} />}
          <div className="ember-name">
            <Icon name="Reelhouse" size={38} />
            <b>Reelhouse</b>
          </div>
          <div className="ember-period">
            <div className="ember-totals">
              <div>
                <small>Total spent</small>
                <Money>{period.spent}</Money>
                <small>{period.count} since Jan 2025</small>
              </div>
              <div className="ember-change">
                <p>
                  <small>Since first bill</small>
                  <b>+14%</b>
                </p>
                <svg viewBox="0 0 144 30">
                  <path d="M3 26H116V4H141V30H3Z" fill="#ff904e" fillOpacity=".14" />
                  <path d="M3 26H116V4H141" stroke="#ff904e" strokeWidth="1.6" />
                  <circle cx="141" cy="4" r="3" fill="#ff904e" />
                </svg>
                <small>
                  $13.99 <Glyph name="arrow" /> $15.99
                </small>
              </div>
            </div>
            <div className="ember-dates">
              <PeriodEnd {...period.start} />
              <PeriodEnd {...period.end} />
            </div>
            <BillLine period={period} />
          </div>
        </>
      )
    }}
  </Slide>
)

// The metal and the prism of a payment card, from CardArtwork.swift.
const metals = {
  copper: ['#a35d3d', '#512a20', '#381a14', '#d2693e', '#ffba89'],
  teal: ['#3a7570', '#183d3d', '#0b2227', '#278f7f', '#90e4c4'],
}
const engraving = Array.from({ length: 14 }, (_, i) => {
  const r = 134 * (1 - (i / 14) * 0.94)
  return `M${280 - r} 250V38L280 ${38 - 0.58 * r}L${280 + r} 38V250M${280 - r} 38L280 ${38 + 0.58 * r}L${280 + r} 38`
}).join('')
function Card({ metal, digits }: { metal: keyof typeof metals; digits: string }) {
  const id = useId()
  const [light, middle, dark, face, edge] = metals[metal]
  const faces = [
    { d: 'M146 38 280-41 414 38 280 116z', from: face, fromAlpha: 0.67, to: dark, toAlpha: 0.18 },
    { d: 'M146 38 280 116V262L146 184z', from: dark, fromAlpha: 0.16, to: face, toAlpha: 0.14 },
    { d: 'M280 116 414 38V184L280 262z', from: edge, fromAlpha: 0.48, to: dark, toAlpha: 0.48 },
  ]
  const space = { gradientUnits: 'userSpaceOnUse' } as const
  return (
    <div className="ember-card">
      <svg viewBox="0 0 360 227" preserveAspectRatio="none">
        <linearGradient id={id + 'base'} x2="1" y2="1">
          <stop stopColor={light} />
          <stop offset=".5" stopColor={middle} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
        <linearGradient id={id + 'line'} {...space} x1="250" y1="-25" x2="208" y2="199">
          <stop stopColor={edge} stopOpacity=".1" />
          <stop offset=".5" stopColor={edge} stopOpacity=".38" />
          <stop offset="1" stopColor={edge} stopOpacity=".05" />
        </linearGradient>
        <path d="M0 0h360v227H0z" fill={`url(#${id}base)`} />
        <g transform="scale(1 1.22)">
          {faces.map(({ d, from, fromAlpha, to, toAlpha }, i) => (
            <g key={d}>
              <linearGradient id={id + i} {...space} x1="265" y1="-12" x2="285" y2="190">
                <stop stopColor={from} stopOpacity={fromAlpha} />
                <stop offset="1" stopColor={to} stopOpacity={toAlpha} />
              </linearGradient>
              <path d={d} fill={`url(#${id + i})`} />
            </g>
          ))}
          <path d={engraving} stroke={`url(#${id}line)`} strokeWidth="1.7" />
        </g>
      </svg>
      <b>Everyday</b>
      <span>
        <i />
        <i />
        <i />
        <i />
        {digits}
      </span>
    </div>
  )
}
const billed: [Name, string][] = [
  ['Tempo', 'Dec 10'],
  ['Reelhouse', 'Dec 12'],
  ['Nimbus', 'Dec 15'],
]
const Cards = () => (
  <Slide
    scene="cards"
    title="Moving to a new card"
    label="Switching cards"
    views={[
      {
        name: 'Old card',
        note: 'Everything billed to the old card, with the soonest charge first.',
      },
      { name: 'Moving', note: 'Update a service, confirm it here, and it joins the new card.' },
      { name: 'Done', note: 'Nothing is left to renew on the old card.' },
    ]}
  >
    {(step) => {
      const confirmed = [0, 1, 3][step]
      const pending = [3, 2, 0][step]
      return (
        <>
          <div className="ember-switch">
            <div className="ember-pair">
              <Card metal="copper" digits="2208" />
              <Glyph name="arrow" />
              <Card metal="teal" digits="7731" />
            </div>
            <p>
              <b>{confirmed}/3 services confirmed</b>
              {pending > 0 && <small>Pending · {pending} subscriptions</small>}
            </p>
            <div className="ember-bar">
              <i />
              <i />
              <i />
            </div>
          </div>
          <div className="ember-list">
            {billed.map(([name, date], i) => {
              const isMoved = i < confirmed
              // A confirmed service goes to the foot of the list.
              const place = step === 1 ? (i + 2) % 3 : i
              return (
                <div
                  key={name}
                  className="ember-bill"
                  data-moved={isMoved}
                  style={{ '--at': place } as CSSProperties}
                >
                  <u>
                    <Tick />
                  </u>
                  <Icon name={name} size={38} />
                  <div>
                    <b>{name}</b>
                    <small>
                      <span>Next charge {date}</span>
                      <span>Everyday ••7731</span>
                    </small>
                  </div>
                  <Glyph name="next" />
                </div>
              )
            })}
          </div>
        </>
      )
    }}
  </Slide>
)

const flame =
  'M319 0C338 6 345 22 348 60C352 110 380 150 430 192C500 245 577 320 577 440C577 600 450 724 290 724C130 724 0 610 0 450C0 350 40 262 96 202C108 192 122 196 128 212C134 232 142 244 156 244C174 244 180 230 183 208C190 130 205 60 280 10C295 2 308 -2 319 0Z'
const Flame = () => (
  <svg className="ember-flame" viewBox="0 0 620 724">
    <path d={flame} transform="scale(1.07 1)" fill="#b32a22" />
    <path d={flame} transform="translate(90 173.8) scale(.76)" fill="#e8591c" />
    <path
      d="M304 325C346 337 414 405 414 477C414 535 366 579 310 579C252 579 206 539 206 485C206 443 236 413 264 393C286 377 298 355 304 325Z"
      fill="#ffc25a"
    />
  </svg>
)
const next: [Name, string][] = [
  ['Tempo', 'Tomorrow · $10.99'],
  ['Reelhouse', 'In 3 days · $15.99'],
  ['Nimbus', 'In 6 days · $2.99'],
]
const paid = [24.98, 24.98, 24.98, 24.98, 24.98, 24.98, 26.98, 29.97, 41.97, 41.97, 49.97, 12.99]
const bar = (amount: number) => ({ height: (amount / 54.96) * 4.125 + 'em' })
const Outside = () => (
  <Slide
    scene="outside"
    title="Beyond the app"
    label="Where it shows"
    views={[
      {
        name: 'Home',
        note: 'Widgets keep the next charges and the nearest trial on the Home Screen.',
      },
      {
        name: 'Locked',
        note: 'A reminder comes before each renewal, on a day and hour you choose.',
      },
      { name: 'Share', note: 'The year in one picture, ready to share.' },
    ]}
  >
    {() => (
      <>
        <div className="ember-phone" />
        <div className="ember-home">
          <div className="ember-widget ember-medium">
            <div className="ember-burn-widget">
              <Flame />
              <b>$54.96</b>
              <small>Monthly Burn · USD</small>
            </div>
            <div className="ember-upcoming">
              <b>Upcoming charges</b>
              {next.map(([name, when]) => (
                <p key={name}>
                  <Icon name={name} size={23} />
                  <span>
                    <b>{name}</b>
                    <small>{when}</small>
                  </span>
                </p>
              ))}
            </div>
          </div>
          <div className="ember-widget ember-small">
            <p className="ember-widget-title">
              <Icon name="Stride" size={23} />
              <b>Stride</b>
            </p>
            <small>Trial ends in</small>
            <strong>5 days</strong>
            <small>Dec 14 at 8:00 PM</small>
          </div>
          <div className="ember-apps">
            <p>
              <img src={appIcon} alt="" />
              <small>Ember</small>
            </p>
            {(['Tempo', 'Inkwell', 'Draftly'] as const).map((name) => (
              <p key={name}>
                <Icon name={name} size={60} />
                <small>{name}</small>
              </p>
            ))}
          </div>
        </div>
        <div className="ember-lock">
          <p>Wed Dec 9 &nbsp;Tempo · Tomorrow</p>
          <strong>9:00</strong>
          <div className="ember-accessory">
            <b>Upcoming</b>
            <p>
              Tempo<span>in 1d</span>
            </p>
            <p>
              Reelhouse<span>in 3d</span>
            </p>
          </div>
          <Alert title="Renewal Tomorrow" when="now">
            Tempo renews tomorrow for $10.99.
          </Alert>
        </div>
        <Embers />
        <div className="ember-year">
          <strong className="ember-year-mark">2026</strong>
          <small className="ember-year-label">Paid this year</small>
          <b className="ember-year-total">$353.73</b>
          <p className="ember-year-forecast">
            <small>Upcoming $41.97</small>
            <b>
              Year forecast $395.70 <em>+32% vs 2025</em>
            </b>
          </p>
          <div className="ember-year-legend">
            <b>Monthly spending</b>
            <i />
            Paid
            <i className="ember-hatch" />
            Upcoming
          </div>
          <ol>
            {paid.map((amount, i) => (
              <li key={i}>
                {i === 11 && <i className="ember-hatch" style={bar(41.97)} />}
                <i style={bar(amount)} />
                <small>{i + 1}</small>
              </li>
            ))}
          </ol>
          <div className="ember-year-figures">
            <p>
              <small>Avg paid/mo</small>
              <b>$29.48</b>
            </p>
            <p>
              <small>Peak paid · Nov</small>
              <b>$49.97</b>
            </p>
          </div>
          <div className="ember-year-foot">
            <Flame />
            <b>Ember</b>
            <small>As of Dec 9, 2026</small>
          </div>
        </div>
      </>
    )}
  </Slide>
)

const slides = [Upcoming, Trials, Import, Color, Bill, Cards, Outside]
export function EmberStories() {
  return <Stories id="ember" label="How Ember works" slides={slides} />
}
