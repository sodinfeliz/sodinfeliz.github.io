// The board as Tobiwa draws it, by the rules the game scores with.
// Units are the app's own: 500 across, with the origin in the middle and y down.
export type Point = { x: number; y: number }
export type Kind = 'single' | 'echo' | 'twin' | 'surge' | 'ebb'
export type Wave = Point & {
  /** When it starts, and how fast it spreads. */
  t: number
  v: number
  kind: Kind
  /** Where an ebb starts closing in from. */
  reach?: number
  /** When it was crossed, and toward where. */
  cut?: number
  way?: number
}
type Jump = Point & { t: number; from: Point; rings: number; perfect: boolean; gain: number }
export type Run = {
  start: Point
  waves: Wave[]
  jumps: Jump[]
  score: number
  chain: number
  /** The top of the picture, so a label keeps clear of it. */
  top?: number
  /** The gray dot, and when it was landed on. */
  trace?: Point & { t: number; taken?: number }
  dead?: number
  killer?: Wave
}
export type Canvas = CanvasRenderingContext2D

export const turn = Math.PI * 2
export const touch = 8
export const recharge = 0.39
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const mix = (a: number, b: number, k: number) => a + (b - a) * clamp(k)
export const ease = (k: number) => 1 - (1 - clamp(k)) ** 3
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
export const white = (a: number) => `rgba(255, 255, 255, ${clamp(a)})`

// A surge is an ordinary ring to here, then a faster one.
const surgeAt = 95
const surge = 1.38
const ebbWait = 0.8

export function radiusAt(w: Wave, t: number) {
  const age = t - w.t
  if (age < 0) return 0
  if (w.kind === 'ebb') return Math.max(0, (w.reach ?? 0) - w.v * Math.max(0, age - ebbWait))
  const turnsAt = surgeAt / w.v
  return w.kind === 'surge' && age > turnsAt ? surgeAt + (age - turnsAt) * w.v * surge : age * w.v
}
/** Seconds until the ring touches a point. */
export function secondsLeft(w: Wave, p: Point, t: number) {
  const r = radiusAt(w, t)
  if (w.kind === 'ebb') return (r - distance(w, p) - touch) / w.v + Math.max(0, ebbWait - (t - w.t))
  const far = distance(w, p) - touch
  if (w.kind !== 'surge') return (far - r) / w.v
  if (r >= surgeAt) return (far - r) / (w.v * surge)
  return far <= surgeAt ? (far - r) / w.v : (surgeAt - r) / w.v + (far - surgeAt) / (w.v * surge)
}
export function playerAt(run: Run, t: number): Point {
  let p = run.start
  for (const j of run.jumps) if (j.t <= t) p = j
  return p
}
export const times = (chain: number) => Math.min(4, 1 + Math.floor(chain / 4))

export function jump(run: Run, t: number, to: Point) {
  const from = playerAt(run, t)
  let rings = 0
  let perfect = false
  for (const w of run.waves) {
    if (w.cut != null || t < w.t) continue
    const r = radiusAt(w, t)
    if ((distance(from, w) - r) * (distance(to, w) - r) >= 0) continue
    if (secondsLeft(w, from, t) <= 0.16) perfect = true
    w.cut = t
    w.way = Math.atan2(to.y - w.y, to.x - w.x)
    rings++
  }
  const { trace } = run
  if (trace && t >= trace.t && distance(to, trace) < 30) {
    trace.taken = t
    rings++
  }
  run.chain = rings ? run.chain + rings : Math.max(0, run.chain - 4)
  const gain = (rings * rings * 10 + (perfect ? 10 * rings : 0)) * times(run.chain)
  run.score += gain
  run.jumps.push({
    t,
    x: to.x,
    y: to.y,
    from: { x: from.x, y: from.y },
    rings,
    perfect,
    gain,
  })
}

/* ---- Drawing ---- */
export function ring(c: Canvas, p: Point, r: number, from = 0, to = turn) {
  if (r <= 0) return
  c.beginPath()
  c.arc(p.x, p.y, r, from, to)
  c.stroke()
}
export function disc(c: Canvas, p: Point, r: number) {
  c.beginPath()
  c.arc(p.x, p.y, r, 0, turn)
  c.fill()
}
/** Four short lines around a point where a ring is about to start. */
export function cross(c: Canvas, p: Point, gap: number, long = 7) {
  c.beginPath()
  for (const [x, y] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    c.moveTo(p.x + x * gap, p.y + y * gap)
    c.lineTo(p.x + x * (gap + long), p.y + y * (gap + long))
  }
  c.stroke()
}
/** The marks inside an ebb, which tell it from a ring that spreads. */
export function ticks(c: Canvas, p: Point, r: number, long: number) {
  c.beginPath()
  for (let i = 0; i < 12; i++) {
    const a = (i * turn) / 12
    c.moveTo(p.x + r * Math.cos(a), p.y + r * Math.sin(a))
    c.lineTo(p.x + (r - long) * Math.cos(a), p.y + (r - long) * Math.sin(a))
  }
  c.stroke()
}
export function dashes(c: Canvas, p: Point, r: number) {
  for (let i = 0; i < 12; i++)
    ring(c, p, r, ((i * 30 + 6.3) * Math.PI) / 180, ((i * 30 + 23.7) * Math.PI) / 180)
}
const font = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
export function say(
  c: Canvas,
  text: string,
  x: number,
  y: number,
  size: number,
  weight: number,
  {
    alpha = 1,
    spacing = 0,
    left = false,
    clear = 0,
  }: { alpha?: number; spacing?: number; left?: boolean; clear?: number } = {},
) {
  c.font = `${weight} ${size}px ${font}`
  c.textAlign = left ? 'left' : 'center'
  c.letterSpacing = spacing + 'px'
  // A black edge, so no ring runs through the digits.
  if (clear) {
    c.strokeStyle = '#000'
    c.lineWidth = clear
    c.lineJoin = 'round'
    c.strokeText(text, x, y)
  }
  c.fillStyle = white(alpha)
  c.fillText(text, x + (left ? 0 : spacing / 2), y)
}
/** The ring as one shape, heavier where it is about to touch the player. */
export function swell(c: Canvas, w: Wave, r: number, line: number, p: Point, left: number) {
  const near = (0.85 - left) / 0.19
  if (near <= 0) return ring(c, w, r)
  const isFull = left <= 0.6
  const strength = isFull ? 1 : 0.5 * Math.min(1, 3 * near)
  const grown = isFull ? 1 : 1 - (1 - Math.min(1, near)) ** 2
  const toward = Math.atan2(p.y - w.y, p.x - w.x)
  const half = Math.max(0.01, (Math.min(110, 2.4 * r) * grown) / r)
  const side = w.kind === 'ebb' ? -1 : 1
  c.beginPath()
  c.arc(w.x, w.y, r + (side * line) / 2, 0, turn)
  for (let i = 180; i >= -180; i--) {
    const off = (i / 180) * Math.PI
    const bulge = (1 - Math.min(1, Math.abs(off) / half) ** 2) ** 3
    const q = r - side * (line / 2 + 1.7 * strength * bulge)
    const x = w.x + q * Math.cos(toward + off)
    const y = w.y + q * Math.sin(toward + off)
    if (i === 180) c.moveTo(x, y)
    else c.lineTo(x, y)
  }
  c.closePath()
  c.fillStyle = c.strokeStyle
  c.fill('evenodd')
}

/** A ring that was crossed fades, and a light runs around it from where it was crossed. */
function drawCrossed(c: Canvas, w: Wave, r: number, since: number, isOver: boolean) {
  const edge = clamp((r > 420 ? 520 - r : 100) / 100)
  c.strokeStyle = white((isOver ? 0.4 : 1) * mix(0.38, 0.13, since / 1.1) * edge)
  c.lineWidth = 1
  ring(c, w, r)
  if (since >= 0.3) return
  const head = (1 - (1 - clamp(since / 0.24)) ** 2) * Math.PI
  const way = w.way ?? 0
  for (let i = 0; i < 8; i++) {
    const a = Math.max(0, head - 0.9 + (i / 8) * 0.9)
    const b = Math.max(0, head - 0.9 + ((i + 1) / 8) * 0.9)
    if (b <= a) continue
    c.strokeStyle = white(((i + 1) / 8) * (1 - clamp((since - 0.2) / 0.1)))
    c.lineWidth = 2.25
    ring(c, w, r, way + a, way + b + 0.004)
    ring(c, w, r, way - b - 0.004, way - a)
  }
}
function drawJump(c: Canvas, run: Run, j: Jump, since: number) {
  if (since < 0.4) {
    const k = 1 - (1 - clamp(since / 0.3)) ** 2
    const fade = 1 - since / 0.4
    c.strokeStyle = white(0.55 * fade)
    c.lineWidth = 1.2
    c.beginPath()
    c.moveTo(mix(j.from.x, j.x, k), mix(j.from.y, j.y, k))
    c.lineTo(j.x, j.y)
    c.stroke()
    c.fillStyle = white(0.45 * fade)
    disc(c, j.from, 8)
  }
  if (since < recharge && run.dead == null) {
    c.strokeStyle = white(0.5)
    c.lineWidth = 1.4
    ring(c, j, 15, -turn / 4, -turn / 4 + (turn * since) / recharge)
  }
  if (j.perfect && since < 0.45) {
    c.strokeStyle = white(0.9 * (1 - since / 0.45))
    c.lineWidth = 1.6
    ring(c, j, 10 + 30 * ease(since / 0.45))
  }
  if (!j.rings || since >= 1.25) return
  const alpha = clamp((1.25 - since) / 0.35) * clamp(since / 0.06)
  const many = ['', '', 'DOUBLE', 'TRIPLE'][j.rings] ?? j.rings + ' RINGS'
  const name = [j.perfect && 'PERFECT', many].filter(Boolean).join(' ')
  const size = 20 + 5 * Math.min(4, j.rings)
  const isBelow = j.y - (run.top ?? -190) < 80
  const x = clamp(j.x, -160, 160)
  const y = isBelow ? j.y + 34 + size + since * 8 : j.y - 26 - since * 8
  const clear = since > 0.1 ? 8 : 0
  say(c, '+' + j.gain, x, y, size, 300, { alpha, clear })
  if (name) say(c, name, x, y - size - 1, 13.5, 600, { alpha, spacing: 2, clear })
}
export function drawBoard(c: Canvas, run: Run, t: number) {
  const p = playerAt(run, t)
  const isOver = run.dead != null
  for (const w of run.waves) {
    const age = t - w.t
    const r = radiusAt(w, t)
    if (age < 0) {
      if (w.kind === 'ebb' || age <= -0.6) continue
      c.strokeStyle = white(0.8 * clamp((age + 0.6) / 0.1))
      c.lineWidth = 2
      cross(c, w, 4 + (20 * -age) / 0.6)
      continue
    }
    if (w.cut != null && w.cut <= t) {
      drawCrossed(c, w, r, t - w.cut, isOver)
      continue
    }
    const left = secondsLeft(w, p, t)
    const isKiller = isOver && w === run.killer
    const line = isKiller ? 3.2 : w.kind === 'surge' && r > surgeAt ? 2.5 : 1.7
    const arrival = w.kind === 'ebb' ? clamp(age / 0.25) : 1
    c.strokeStyle = white(isOver && !isKiller ? 0.16 : 0.92 * arrival)
    c.lineWidth = line
    if (isOver || left < 0) ring(c, w, r)
    else swell(c, w, r, line, p, left)
    if (w.kind === 'ebb') ticks(c, w, r, 9)
  }
  const { trace } = run
  if (trace && t > trace.t - 0.6 && t < (trace.taken ?? Infinity)) {
    const k = clamp((t - trace.t + 0.6) / 0.6)
    const alpha = k * clamp((trace.t + 3 - t) / 0.3)
    c.fillStyle = white(0.6 * alpha)
    disc(c, trace, 8)
    c.strokeStyle = white(0.7 * alpha)
    c.lineWidth = 1.6
    dashes(c, trace, 24 + 14 * (1 - ease(k)))
  }
  const j = run.jumps.filter((j) => j.t <= t).pop()
  if (j) drawJump(c, run, j, t - j.t)
  c.fillStyle = '#fff'
  disc(c, p, 8)
}

/** The score at the top left as in a run, in pixels. */
export function drawScore(c: Canvas, x: number, y: number, k: number, score: number) {
  say(c, String(score), x - 2 * k, y + 38 * k, 46 * k, 200, { left: true, clear: 16 * k })
  return c.measureText(String(score)).width
}
/** The multiplier beside the score, and the twelve pieces of the chain that fill it. */
export function drawChain(
  c: Canvas,
  x: number,
  y: number,
  k: number,
  width: number,
  chain: number,
) {
  const more = { alpha: 0.9, left: true, clear: 12 * k }
  if (times(chain) > 1)
    say(c, '×' + times(chain), x + width + 12 * k, y + 37 * k, 21 * k, 300, more)
  for (let i = 0; i < 12; i++) {
    const group = Math.floor(i / 4)
    const isLit = i < chain
    const isWhole = chain >= 4 * group + 4
    const height = (isLit ? 4 : 1.6) * k
    c.fillStyle = white(isLit ? 0.9 : 0.22)
    c.beginPath()
    c.roundRect(
      x + (group * 57 + (i % 4) * 12) * k,
      y + 54 * k - height / 2,
      (isWhole && i % 4 < 3 ? 13 : 9) * k,
      height,
      isWhole ? 0 : height / 2,
    )
    c.fill()
  }
}
