import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { Note, Options, Stories } from './EvidenceVisual'
import { clamp, type Canvas } from './tobiwaBoard'
import { newGame, type Box, type View } from './tobiwaGame'
import { kinds, points, screens, type Draw } from './tobiwaScreens'

const isStill = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/* ---- The entry card: one jump across three rings, drawn as steps ---- */
// The first is outside the picture until the rings spread.
const steps = [224, 196, 170, 145, 121, 98, 76, 55]
const inner = steps.length - 1
export const TobiwaCover = () => (
  <div className="cover demo tobiwa" aria-hidden="true">
    <svg viewBox="-140 -87.8 250 201.6" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="tobiwa-step" x1="0" y1="0" x2=".75" y2="1">
          <stop offset="0" stopColor="#7d8488" />
          <stop offset=".55" stopColor="#404548" />
          <stop offset="1" stopColor="#1d2022" />
        </linearGradient>
        <radialGradient id="tobiwa-well">
          <stop offset="0" stopColor="#1a1c1d" />
          <stop offset="1" stopColor="#040505" />
        </radialGradient>
        {steps.map((r, i) => (
          <radialGradient key={r} id={'tobiwa-shade-' + i}>
            <stop offset={(r - 3) / (r + 11)} stopOpacity=".5" />
            <stop offset="1" stopOpacity="0" />
          </radialGradient>
        ))}
      </defs>
      {steps.map((r, i) => (
        <g key={r} className="tobiwa-step" style={{ '--i': inner - i } as CSSProperties}>
          <circle cy="3" r={r + 11} fill={`url(#tobiwa-shade-${i})`} />
          <circle
            className="tobiwa-edge"
            data-lit={i > inner - 3}
            r={r}
            fill={i === inner ? 'url(#tobiwa-well)' : 'url(#tobiwa-step)'}
          />
        </g>
      ))}
      <g className="tobiwa-path">
        <line x1="-104" y1="72" x2="0" y2="14" />
        <circle cx="-104" cy="72" r="6.5" />
      </g>
      <circle className="tobiwa-jumper" cy="14" r="6.5" />
      <g className="tobiwa-gain">
        <text y="-8">+90</text>
        <text y="-34">TRIPLE</text>
      </g>
    </svg>
  </div>
)

/* ---- The slides ---- */
/** A canvas over the whole panel. `measure` hears of its size, and `draw` runs on every frame. */
function useBoard(
  canvas: RefObject<HTMLCanvasElement>,
  draw: (c: Canvas, view: View, seconds: number, now: number) => void,
  measure?: (box: Box, view: { x: number; y: number; unit: number }) => void,
) {
  const latest = useRef(draw)
  latest.current = draw
  useEffect(() => {
    const el = canvas.current!
    const c = el.getContext('2d')!
    const panel = el.parentElement!
    const scene = panel.querySelector('.proof-scene')!
    let view: View
    let ratio = 1
    let frame = 0
    let last = performance.now()

    function layOut() {
      const { width, height, left, top } = el.getBoundingClientRect()
      const area = scene.getBoundingClientRect()
      if (!width || !area.height) return
      ratio = Math.min(3, devicePixelRatio || 1)
      el.width = width * ratio
      el.height = height * ratio
      const unit = Math.min(width / 500, area.height / 338)
      const x = area.left - left + area.width / 2
      const y = area.top - top + area.height / 2
      view = {
        isStill: isStill(),
        isSmall: unit < 0.8,
        scale: clamp(width / 497, 0.72, 1.1),
        inset: Math.max(18, width * 0.055),
        units: (run) => {
          c.save()
          c.translate(x, y)
          c.scale(unit, unit)
          run()
          c.restore()
        },
      }
      const box = {
        left: -x / unit,
        right: (width - x) / unit,
        top: -y / unit,
        bottom: area.height / 2 / unit + 4,
      }
      measure?.(box, { x, y, unit })
    }
    function tick(now: number) {
      frame = requestAnimationFrame(tick)
      const seconds = Math.min(0.05, (now - last) / 1000)
      last = now
      if (!view) return
      c.setTransform(ratio, 0, 0, ratio, 0, 0)
      c.clearRect(0, 0, el.width, el.height)
      latest.current(c, view, seconds, now / 1000)
    }
    const sizes = new ResizeObserver(layOut)
    sizes.observe(panel)
    sizes.observe(scene)
    layOut()
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      sizes.disconnect()
    }
  }, [])
}

function Play() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const game = useRef<ReturnType<typeof newGame>>()
  const place = useRef({ x: 0, y: 0, unit: 1 })
  useBoard(
    canvas,
    (c, view, seconds, now) => {
      const { current } = game
      if (!current) return
      // With reduced motion, nothing moves until the visitor starts a run.
      if (!view.isStill || current.isMine()) for (let i = 0; i < 4; i++) current.step(seconds / 4)
      current.draw(c, view, now)
    },
    (box, at) => {
      place.current = at
      if (game.current) Object.assign(game.current.box, box)
      else game.current = newGame(box)
    },
  )
  return (
    <>
      <canvas
        ref={canvas}
        className="tobiwa-board tobiwa-play"
        role="img"
        aria-label="A small board of the game, played with a pointer"
        onPointerDown={(e) => {
          const { left, top } = e.currentTarget.getBoundingClientRect()
          const { x, y, unit } = place.current
          const to = { x: (e.clientX - left - x) / unit, y: (e.clientY - top - y) / unit }
          if (game.current && e.button === 0 && to.y < game.current.box.bottom + 20)
            game.current.tap(to)
        }}
        // A quick drag in the middle of a run is not a swipe to the next slide.
        onTouchStart={(e) => {
          if (game.current?.isMine()) e.stopPropagation()
        }}
      />
      <div className="proof-scene" />
      <Note title="Play it here">
        Tap where you want to go. Cross a white ring to score, and don’t let one touch you.
      </Note>
    </>
  )
}

type Tab = [name: string, title: string, text: string]
function Pictures({ label, tabs, draws }: { label: string; tabs: Tab[]; draws: Draw[] }) {
  const [index, setIndex] = useState(0)
  const since = useRef<number>()
  const canvas = useRef<HTMLCanvasElement>(null)
  useBoard(canvas, (c, view, _, now) => {
    since.current ??= now
    draws[index](c, view, now - since.current)
  })
  const [, title, text] = tabs[index]
  return (
    <>
      <canvas ref={canvas} className="tobiwa-board" aria-hidden="true" />
      <div className="proof-scene" />
      <Options
        label={label}
        options={tabs.map(([name]) => name)}
        index={index}
        select={(i) => {
          since.current = undefined
          setIndex(i)
        }}
      />
      <Note title={title}>{text}</Note>
    </>
  )
}
const pointTabs: Tab[] = [
  ['One', 'One ring, 10 points', 'Jump early and it’s safe. It’s also worth the least.'],
  [
    'Two',
    'Two at once, 40 points',
    'Points grow with the square of the rings, so it pays to wait until both are close.',
  ],
  [
    'Three',
    'Three at once, 90 points',
    'The longer you wait, the more you can take, and the closer the first one gets.',
  ],
  [
    'Perfect',
    'The last moment, 20 points',
    'Jump within 0.16 seconds of contact and every ring pays 10 more. The line swells when it’s near.',
  ],
]
const kindTabs: Tab[] = [
  [
    'Echo',
    'Two rings, one point',
    'They come closer together than a jump can recharge, so one jump has to clear both.',
  ],
  [
    'Twin',
    'Two rings, two points',
    'They start apart at the same moment. Land where they overlap.',
  ],
  [
    'Surge',
    'Speeds up on the way',
    'It starts like any other ring, then draws a thicker line and comes faster.',
  ],
  ['Ebb', 'Closes in on you', 'You’re inside from the start. Jump out before it reaches you.'],
  [
    'Trace',
    'Where an earlier run ended',
    'Land on the gray dot while it’s lit and it counts as one more ring.',
  ],
]
const screenTabs: Tab[] = [
  [
    'New best',
    'The run, drawn as rings',
    'Every jump is a ring around the score, with the best one nearest and brightest. No two look the same.',
  ],
  [
    'Leaderboard',
    'Climb it by jumping',
    'Every player is a ring. Jump across one to reach the next, all the way to No. 1.',
  ],
  [
    'Goals',
    'Twenty goals on one ring',
    'Each part is a goal, and it turns white when it’s met. The dot stands at the one to try next.',
  ],
  [
    'Solos',
    'Four more ways to play',
    'Each makes one idea a game of its own. The pictures are drawn in code from real runs.',
  ],
]
const Points = () => <Pictures label="Choose a jump" tabs={pointTabs} draws={points} />
const Kinds = () => <Pictures label="Choose a ring" tabs={kindTabs} draws={kinds} />
const Screens = () => <Pictures label="Choose a screen" tabs={screenTabs} draws={screens} />

const slides = [Play, Points, Kinds, Screens]
export function TobiwaStories() {
  return <Stories id="tobiwa" label="How Tobiwa plays" slides={slides} />
}
