// Everything on Tobiwa's slides but the playable board, drawn as the app draws it.
// The runs, names and scores are made up. `age` is the seconds since the picture was chosen.
import type { View } from './tobiwaGame'
import {
  clamp,
  cross,
  dashes,
  disc,
  drawBoard,
  drawScore,
  ease,
  jump,
  mix,
  ring,
  say,
  swell,
  ticks,
  times,
  turn,
  white,
  type Canvas,
  type Kind,
  type Point,
  type Run,
  type Wave,
} from './tobiwaBoard'

export type Draw = (c: Canvas, view: View, age: number) => void

/* ---- Short runs with one jump each, scored by the rules ---- */
type Script = {
  start: Point
  waves: Wave[]
  jump: [number, number, number]
  trace?: Point & { t: number }
  long: number
  /** The moment shown when motion is off. */
  still: number
  sum?: string
}
const from = (x: number, y: number, t: number, kind: Kind = 'single', v = 118): Wave => ({
  kind,
  x,
  y,
  t,
  v,
})
function clip({ start, waves, jump: [t, x, y], trace, long, still, sum }: Script): Draw {
  const run: Run = { start, waves, trace, jumps: [], score: 0, chain: 0 }
  jump(run, t, { x, y })
  return (c, view, age) => {
    const now = view.isStill ? still : age % (long + 0.35)
    const { inset, scale } = view
    if (!view.isStill) c.globalAlpha = clamp(now / 0.25) * clamp((long + 0.35 - now) / 0.35)
    view.units(() => drawBoard(c, run, now))
    if (sum) {
      const isScored = now >= t
      drawScore(c, inset, inset - 4, scale, isScored ? run.score : 0)
      const more = { alpha: 0.66, left: true, clear: 10 * scale }
      if (isScored) say(c, sum, inset, inset + 58 * scale, 14 * scale, 450, more)
    }
    c.globalAlpha = 1
  }
}
export const points = [
  clip({
    start: { x: 60, y: 112 },
    waves: [from(-70, -60, 0.7)],
    jump: [1.75, -20, -10],
    long: 4.2,
    still: 2,
    sum: '1 × 1 × 10',
  }),
  clip({
    start: { x: 0, y: 128 },
    waves: [from(-105, -52, 0.7), from(105, -52, 0.7)],
    jump: [2.2, 0, -28],
    long: 4.6,
    still: 2.45,
    sum: '2 × 2 × 10',
  }),
  clip({
    start: { x: 60, y: 138 },
    waves: [from(-40, -58, 0.7), from(-40, -58, 1), from(-40, -58, 1.3)],
    jump: [2.32, -78, -12],
    long: 4.8,
    still: 2.6,
    sum: '3 × 3 × 10',
  }),
  clip({
    start: { x: 60, y: 112 },
    waves: [from(-70, -60, 0.7)],
    jump: [2.3, -20, -10],
    long: 4.6,
    still: 2.36,
    sum: '10, and 10 more for the timing',
  }),
]
export const kinds = [
  clip({
    start: { x: 90, y: 118 },
    waves: [from(-60, -50, 0.7, 'echo'), from(-60, -50, 1, 'echo')],
    jump: [2.33, -90, 10],
    long: 4.8,
    still: 1.95,
  }),
  clip({
    start: { x: 0, y: 130 },
    waves: [from(-110, -44, 0.7, 'twin'), from(110, -44, 0.7, 'twin')],
    jump: [2.1, 0, -30],
    long: 4.6,
    still: 1.95,
  }),
  clip({
    start: { x: 130, y: 100 },
    waves: [from(-90, -40, 0.7, 'surge', 104)],
    jump: [2.42, -50, 30],
    long: 4.6,
    still: 2.2,
  }),
  clip({
    start: { x: 10, y: 6 },
    waves: [{ ...from(10, 6, 0.4, 'ebb', 100), reach: 168 }],
    jump: [2.55, 150, 96],
    long: 4.4,
    still: 1.9,
  }),
  clip({
    start: { x: 150, y: 110 },
    waves: [from(20, -70, 0.7)],
    jump: [2.25, -88, 56],
    trace: { x: -92, y: 58, t: 0.9 },
    long: 4.6,
    still: 1.9,
  }),
]

/* ---- A new best: every jump of the run is a ring about the score ---- */
type Leap = Point & { rings: number; isPerfect: boolean; points: number }
type Line = {
  gap: number
  width: number
  alpha: number
  shift: Point
  isBest?: boolean
  /** From 1 beside the score to 0 at the edge, so the outer rings come first. */
  place: number
}
const example = (() => {
  let seed = 41
  let chain = 0
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  return [1, 1, 2, 1, 1, 2, 1, 2, 1, 0, 1, 2, 1, 2, 3, 1, 2, 1].map((rings): Leap => {
    const isPerfect = rings > 0 && random() < 0.34
    const a = random() * turn
    chain = rings ? chain + rings : Math.max(0, chain - 4)
    const gain = rings * rings * 10 + (isPerfect ? 10 * rings : 0)
    return {
      rings,
      isPerfect,
      x: 250 + Math.cos(a) * 150,
      y: 330 + Math.sin(a) * 200,
      points: gain * times(chain),
    }
  })
})()
const total = example.reduce((sum, { points }) => sum + points, 0)
const lines = ((leaps: Leap[]) => {
  const best = leaps.reduce((a, b) => (b.points >= a.points ? b : a))
  const crossed = leaps.reduce((sum, { rings }) => sum + rings, 0)
  const step = Math.min(18, Math.max(3.9, 59 / crossed ** 0.6))
  const pair = 0.42 * step
  const apart = Math.min(5, 12 / Math.max(1, best.rings - 1))
  // A short run has fewer rings, so they are drawn bolder.
  const short = Math.max(0, 1 - crossed / 30)
  const inner = Array.from({ length: best.rings }, (_, i): Line => ({
    gap: 32 + i * apart,
    width: Math.min(3, 0.7 * apart),
    alpha: 1,
    shift: { x: 0, y: 0 },
    isBest: true,
    place: 1,
  }))
  const groups: Line[][] = []
  let edge = inner[inner.length - 1].gap + 9
  let shift = { x: 0, y: 0 }
  let last = best
  let isAfterMiss = false
  for (const leap of [...leaps].reverse()) {
    if (leap === best) continue
    if (!leap.rings) {
      isAfterMiss = true
      continue
    }
    const x = leap.x - last.x
    const y = leap.y - last.y
    const lean = (0.8 * step) / (Math.hypot(x, y) || 1)
    shift = { x: shift.x + x * lean, y: shift.y + y * lean }
    last = leap
    const share = Math.sqrt(Math.min(1, leap.points / Math.min(360, best.points)))
    const bold = 1.3 + 1.2 * share * (leap.isPerfect ? short : 1)
    const width = Math.max(0.9, Math.min(bold, 0.72 * pair))
    const calm = leap.isPerfect ? 0.6 : 0.15 + 0.18 * share
    const bright = leap.isPerfect ? 0.85 : Math.min(0.85, 0.2 + 0.55 * short + 0.72 * share)
    const alpha = Math.min(0.85, calm + (bright - calm) * short)
    const start = edge + (isAfterMiss ? 2.8 : 1.4) * step
    const at = shift
    groups.push(
      Array.from({ length: leap.rings }, (_, i): Line => ({
        gap: start + i * pair,
        width,
        alpha,
        shift: at,
        place: 0,
      })),
    )
    edge = start + (leap.rings - 1) * pair
    isAfterMiss = false
    if (edge > 260) break
  }
  const outer = groups.flatMap((group, i) =>
    group.map((line) => ({ ...line, place: 1 - i / Math.max(1, groups.length - 1) })),
  )
  return [...inner, ...outer]
})(example)

const newBest: Draw = (c, view, age) =>
  view.units(() => {
    const clock = view.isStill ? 9 : age - 0.25
    const middle = { x: 0, y: 22 }
    const size = 186
    const k = size / 264
    const lap = clamp((clock - 0.08) / 0.34)
    const landing = ease((clock - 0.42) / 0.16)
    // The rings open toward the foot, where the app has its buttons.
    const fade = c.createConicGradient(-turn / 4, middle.x, middle.y)
    for (const [angle, alpha] of [
      [0, 1],
      [95, 1],
      [135, 0],
      [225, 0],
      [265, 1],
      [360, 1],
    ])
      fade.addColorStop(angle / 360, white(alpha))
    for (const { gap, width, alpha, shift, isBest, place } of lines) {
      const on = isBest ? landing : ease((clock - 0.1 - 0.26 * place) / 0.16)
      if (on <= 0) continue
      const reach = isBest ? gap - 17 * (1 - on) : 15 + (gap - 15) * on
      c.globalAlpha = alpha * Math.min(1, on * 2) * (isBest ? 1 : 0.7 + 0.3 * landing)
      c.strokeStyle = fade
      c.lineWidth = width * (isBest ? k : 0.85)
      const at = { x: middle.x + shift.x * k * on, y: middle.y + shift.y * k * on }
      ring(c, at, size / 2 + reach * k)
    }
    c.globalAlpha = 1
    c.strokeStyle = '#fff'
    c.lineWidth = 4.8
    if (lap > 0) ring(c, middle, size / 2, -turn / 4, -turn / 4 + turn * lap)
    const far = size / 2 + 14 * k * landing
    c.fillStyle = '#fff'
    disc(
      c,
      { x: middle.x + far * Math.sin(turn * lap), y: middle.y - far * Math.cos(turn * lap) },
      6,
    )
    say(c, String(total), 0, middle.y + 14, 56, 200)
    say(c, 'New best, up 320', 0, middle.y + 38, 13.5, 550, { alpha: 0.9 })
  })

/* ---- The leaderboard, climbed from No. 8 to the top ---- */
const players: [string, number][] = [
  ['Ines', 4210],
  ['Theo', 3620],
  ['Rue', 2980],
  ['Pia', 2440],
  ['Milo', 1980],
  ['Juno', 1610],
  ['Mika', 1290],
  ['You', 1240],
]
const you = players.length
const leaderboard: Draw = (c, view, age) => {
  const every = 1.9
  const long = every * (you - 1) + 2.6
  const t = view.isStill ? 0 : age % long
  const climbed = Math.min(you - 1, Math.floor(t / every))
  const spot = you - 1 - climbed + (climbed ? 1 - ease((t - climbed * every) / 0.56) : 0)
  const middle = { x: 0, y: -8 }
  const size = 150
  const shown = view.isStill ? 1 : clamp(t / 0.3) * clamp((long - t) / 0.4)
  c.globalAlpha = shown
  view.units(() => {
    for (
      let i = Math.min(you + 1, Math.ceil(spot) + 3);
      i >= Math.max(0, Math.floor(spot) - 1);
      i--
    ) {
      const place = i + 1
      const isAhead = place <= you
      // 0 is the ring being stood in, 1 the one just left, and below 0 the next one on its way.
      const come = i - spot
      if (come <= -1 || come > 2.6) continue
      const at = {
        x: middle.x + (((place * 37) % 9) - 4) * 9 * clamp(come),
        y: middle.y + 154 * come,
      }
      if (come < -0.7) {
        c.strokeStyle = white(0.8 * clamp((come + 1) / 0.08))
        c.lineWidth = 1.6
        cross(c, at, 3 + 16 * clamp((-0.7 - come) / 0.3), 5.6)
      }
      if (come <= -0.75) continue
      const r =
        come < 0
          ? (size * (come + 0.75)) / 0.75
          : come < 1
            ? size + (250 - size) * come
            : 250 + 230 * (come - 1)
      const tone =
        come >= 1
          ? mix(0.2, 0.09, come - 1)
          : !isAhead
            ? mix(0.42, 0.2, come)
            : come < 0.1
              ? 0.92
              : mix(0.92, 0.38, (come - 0.1) / 0.12) * mix(1, 0.53, (come - 0.22) / 0.78)
      const here = clamp(1 - (come - 0.1) / 0.14)
      if (here > 0) {
        c.fillStyle = `rgba(0, 0, 0, ${here})`
        disc(c, at, r)
      }
      const bright = tone * clamp((come + 0.75) / 0.2) * here
      const inner = (by: number, width: number, alpha: number) => {
        c.strokeStyle = white(bright * alpha)
        c.lineWidth = width
        ring(c, { x: at.x, y: at.y - (by * r) / 164 }, r - (by * r) / 164)
      }
      if (bright > 0 && r > 30) {
        if (place === 1) for (let n = 1; n <= 6; n++) inner((34 * n) / 6, 1.3, 1 - (0.5 * n) / 6)
        else if (place <= 3) {
          inner(7.5, 1.9, 0.92)
          inner(15, 1.6, 0.8)
          inner(22.5, 1.4, 0.68)
        } else {
          inner(7, 1.4, 0.86)
          inner(14, 1.3, 0.7)
        }
      }
      c.strokeStyle = white(tone * clamp((2.6 - come) / 0.6) * clamp((come + 0.75) / 0.3))
      c.lineWidth = place <= 3 && here > 0.5 ? 2.4 : isAhead && come < 0.22 ? 1.4 : 0.9
      ring(c, at, r)
    }
    const read = Math.round(spot)
    const [name, score] = players[read]
    c.globalAlpha = shown * clamp(1 - Math.abs(spot - read) * 3)
    say(c, 'No. ' + (read + 1), 0, middle.y - 44, 15, 600, { alpha: 0.95 })
    say(c, name, 0, middle.y - 8, 26, read === you - 1 ? 650 : 500)
    say(c, String(score), 0, middle.y + 46, 48, 200)
    c.globalAlpha = shown
    c.fillStyle = '#fff'
    disc(c, { x: 0, y: middle.y + size + 13 }, 6.5)
  })
  c.globalAlpha = 1
}

/* ---- Twenty goals on one ring, four of each kind ---- */
const around = 142
const part = (turn * around - 15 * 6 - 5 * 20) / 20
const parts = Array.from({ length: 20 }, (_, i) => {
  // Small gaps inside a kind and wide ones between two, with the first kind centered at the top.
  const start = i * (part + 6) + Math.floor(i / 4) * 14 - (4 * part + 18) / 2
  return { from: start / around, to: (start + part) / around }
})
const met = [0, 5, 13]
const survive = [
  ['0:20', 'Survive 20 seconds', 'Done'],
  ['0:45', 'Survive 45 seconds', '4 seconds short last time'],
  ['1:00', 'Survive 60 seconds', '19 seconds short last time'],
  ['1:30', 'Survive 90 seconds', '49 seconds short last time'],
]
const visits = [1, 2, 3, 2]
const goals: Draw = (c, view, age) =>
  view.units(() => {
    const t = view.isStill ? 0 : age / 2.2
    const n = Math.floor(t)
    const on = visits[n % 4]
    const before = n ? visits[(n - 1) % 4] : on
    const k = view.isStill ? 1 : ease(((t - n) * 2.2) / 0.3)
    const middle = { x: 0, y: 12 }
    const center = (i: number) => (parts[i].from + parts[i].to) / 2
    const a = mix(center(before), center(on), k)
    parts.forEach((part, i) => {
      const isMet = met.includes(i)
      c.strokeStyle = white(isMet ? 1 : i < 4 ? 0.6 : 0.42)
      c.lineWidth = isMet ? 4 : 1.2
      ring(c, middle, around, part.from - turn / 4, part.to - turn / 4)
    })
    const far = around + 14
    c.fillStyle = '#fff'
    disc(c, { x: far * Math.sin(a), y: middle.y - far * Math.cos(a) }, 6.5)
    c.globalAlpha = clamp(k * 1.2)
    say(c, survive[on][1], 0, 6, 23, 350)
    say(c, survive[on][2], 0, 30, 14.5, 500, { alpha: 0.8 })
    c.globalAlpha = 1
    survive.forEach(([time], i) =>
      say(c, time, (i - 1.5) * 46, 62, 13.5, 500, { alpha: i === on ? 1 : 0.5 }),
    )
  })

/* ---- The four solos. The positions are of real runs, 660 high and y up ---- */
type Solo = {
  name: string
  line: string
  player: [number, number]
  /** Rings already crossed: x, y and radius. */
  faint: [number, number, number][]
  /** Rings on their way, with the seconds each has left. */
  live: [number, number, number, number][]
  isEbb?: boolean
  coming?: [number, number, number]
  trace?: [number, number]
}
const solos: Solo[] = [
  {
    name: 'Drifts',
    line: 'Slow rings, many at once',
    player: [197.6, 356.2],
    faint: [
      [235.4, 75, 527.2],
      [271.2, 463.6, 457.9],
      [213, 141, 389.9],
      [96.5, 331.6, 321.9],
    ],
    live: [
      [273.8, 36, 254.5, 0.83],
      [74.7, 162.6, 187.2, 0.43],
      [340.6, 289.2, 121.2, 0.36],
      [119.8, 448, 55.2, 0.71],
    ],
    coming: [201, 522.4, 0.118],
  },
  {
    name: 'Ebbs',
    line: 'Get out as it closes in',
    player: [274.6, 355.3],
    faint: [[250.4, 36, 665.7]],
    live: [
      [274.6, 355.3, 209.8, 1],
      [335.6, 39.3, 261.6, 0.38],
    ],
    isEbb: true,
  },
  {
    name: 'Traces',
    line: 'Land on the gray dot',
    player: [322, 244.2],
    faint: [
      [294.6, 552, 585.9],
      [288.1, 80.6, 454.9],
      [421.6, 299.2, 325],
    ],
    live: [
      [103.7, 416, 194.6, 0.45],
      [411.3, 151.1, 65.3, 0.33],
    ],
    coming: [379.3, 428.6, 0.393],
    trace: [110, 500],
  },
  {
    name: 'Triplets',
    line: 'Cross all three at once',
    player: [83.9, 476.2],
    faint: [
      [88.7, 491.3, 465.7],
      [88.7, 491.3, 425.4],
      [88.7, 491.3, 385],
    ],
    live: [
      [266.1, 365.2, 181.9, 0.16],
      [266.1, 365.2, 141.4, 0.44],
      [266.1, 365.2, 100.9, 0.72],
    ],
  },
]
const plate = { width: 176, height: 160, gap: 12, corner: 14 }
function drawSolo(c: Canvas, solo: Solo, x: number, y: number, isSmall: boolean) {
  const { width, height, corner } = plate
  const k = width / 560
  const at = (p: number[]) => ({ x: p[0], y: 660 - p[1] })
  const player = at(solo.player)
  c.save()
  c.beginPath()
  c.roundRect(x, y, width, height, corner)
  c.fillStyle = '#141414'
  c.fill()
  c.save()
  c.clip()
  c.translate(x + 30 * k, y + height * 0.39 - 330 * k)
  c.scale(k, k)
  c.lineWidth = 2.6
  c.strokeStyle = white(0.15)
  for (const r of solo.faint) ring(c, at(r), r[2])
  c.lineWidth = 3
  solo.live.forEach((r, i) => {
    const isEbb = solo.isEbb && i === 0
    const wave: Wave = { ...at(r), t: 0, v: 0, kind: isEbb ? 'ebb' : 'single' }
    c.strokeStyle = white(0.92)
    swell(c, wave, r[2], 3, player, r[3])
    if (isEbb) ticks(c, wave, r[2], 12)
  })
  if (solo.coming) {
    c.strokeStyle = white(0.8)
    cross(c, at(solo.coming), 4 + (20 * solo.coming[2]) / 0.6, 9)
  }
  if (solo.trace) {
    c.fillStyle = white(0.6)
    disc(c, at(solo.trace), 13)
    c.strokeStyle = white(0.7)
    dashes(c, at(solo.trace), 30)
  }
  c.fillStyle = '#fff'
  disc(c, player, 14)
  c.restore()

  // The picture sinks into the plate behind its name.
  const foot = c.createLinearGradient(0, y + height * 0.58, 0, y + height * 0.74)
  foot.addColorStop(0, '#14141400')
  foot.addColorStop(1, '#141414')
  c.beginPath()
  c.roundRect(x, y, width, height, corner)
  c.fillStyle = foot
  c.fill()
  c.strokeStyle = white(0.16)
  c.lineWidth = 1
  c.stroke()
  const left = x + 13
  say(c, solo.name, left, y + height - (isSmall ? 15 : 29), isSmall ? 20 : 16, 600, {
    left: true,
  })
  // On a phone the second line would be too small to read.
  if (!isSmall) say(c, solo.line, left, y + height - 12, 12, 450, { alpha: 0.66, left: true })
  c.restore()
}
const drawSolos: Draw = (c, view) =>
  view.units(() => {
    const { width, height, gap } = plate
    solos.forEach((solo, i) =>
      drawSolo(
        c,
        solo,
        i % 2 ? gap / 2 : -width - gap / 2,
        (i > 1 ? gap / 2 : -height - gap / 2) + 2,
        view.isSmall,
      ),
    )
  })

export const screens = [newBest, leaderboard, goals, drawSolos]
