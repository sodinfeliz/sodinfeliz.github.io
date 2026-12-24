// The board on the first slide. It plays itself until it is tapped, then it is the visitor's.
import {
  clamp,
  disc,
  distance,
  drawBoard,
  drawChain,
  drawScore,
  ease,
  jump,
  mix,
  playerAt,
  radiusAt,
  recharge,
  ring,
  say,
  secondsLeft,
  touch,
  turn,
  white,
  type Canvas,
  type Kind,
  type Point,
  type Run,
} from './tobiwaBoard'

export type Box = { left: number; right: number; top: number; bottom: number }
/** The part of the canvas a slide draws in: `units` runs a drawing in the app's own units. */
export type View = {
  isStill: boolean
  isSmall: boolean
  /** The size of the score, and how far it sits from the corner. */
  scale: number
  inset: number
  units: (draw: () => void) => void
}

const introduced: [Kind, number][] = [
  ['echo', 4],
  ['twin', 10],
  ['surge', 19],
  ['ebb', 30],
]
// By seconds into a run, a few seconds on from where the app starts.
const speedAt = (s: number) => (s < 45 ? 70 + 1.5167 * s : Math.min(172, 82 + s * 1.25))
const pauseAt = (s: number) =>
  s < 30 ? 3.8 - s * 0.0598 : 1 / Math.min(1.22, 0.498 + (s - 30) * 0.0103)
const headStart = 9
const resultAfter = 0.6

export function newGame(box: Box) {
  let run: Run
  let t = 0
  let next = 0
  let met = new Set<Kind>()
  let kept: (Point & { t: number }) | undefined
  let isMine = false
  let best = 0
  // How close the autopilot lets a ring come before it jumps.
  let patience = 0.14

  function begin() {
    run = { start: { x: 0, y: 20 }, waves: [], jumps: [], score: 0, chain: 0, top: box.top }
    t = 0
    next = 0.5
    met = new Set()
    kept = undefined
  }
  function place(margin: number, above: number): Point {
    return {
      x: mix(box.left + margin, box.right - margin, Math.random()),
      y: mix(box.top + above, box.bottom - 40, Math.random()),
    }
  }
  function placeAwayFrom(p: Point, gap: number) {
    let q = place(26, 60)
    for (let i = 0; i < 60 && distance(q, p) < gap; i++) q = place(26, 60)
    return q
  }
  function send() {
    const v = speedAt(t + headStart)
    const p = playerAt(run, t)
    const known = introduced.filter(([, from]) => t > from).map(([kind]) => kind)
    // A new kind is shown as soon as it is due.
    const kinds: Kind[] = ['single', 'single', ...known]
    const kind = known.find((k) => !met.has(k)) ?? kinds[Math.floor(Math.random() * kinds.length)]
    met.add(kind)
    if (kind === 'ebb') {
      if (!run.waves.some((w) => w.kind === 'ebb' && w.cut == null))
        run.waves.push({ kind, x: p.x, y: p.y, t: t + 0.05, v: v * 0.8, reach: 200 })
      return
    }
    const at = t + 0.6
    const a = placeAwayFrom(p, 170)
    run.waves.push({ kind, ...a, t: at, v })
    if (kind === 'echo') run.waves.push({ kind, ...a, t: at + 0.3, v })
    if (kind === 'twin') {
      let b = placeAwayFrom(p, 150)
      for (let i = 0; i < 40 && distance(a, b) < 120; i++) b = placeAwayFrom(p, 150)
      run.waves.push({ kind, ...b, t: at, v })
    }
  }
  const threats = () => run.waves.filter((w) => w.cut == null && t >= w.t)
  function autopilot() {
    const p = playerAt(run, t)
    const live = threats()
    if (!live.some((w) => secondsLeft(w, p, t) <= patience)) return
    let top: (Point & { worth: number }) | undefined
    for (let i = 0; i < 140; i++) {
      const q = place(30, 70)
      let rings = 0
      let safe = 9
      for (const w of live) {
        const r = radiusAt(w, t)
        const after = distance(q, w) - r
        if (Math.abs(after) < 17) safe = -1
        if ((distance(p, w) - r) * after < 0) rings++
        else safe = Math.min(safe, secondsLeft(w, q, t))
      }
      if (run.waves.some((w) => t < w.t && distance(q, w) < 70)) safe = Math.min(safe, 0.3)
      if (safe < 0.5) continue
      const worth =
        rings * 3 + Math.min(2, safe) - Math.hypot(q.x, q.y) * 0.004 + Math.random() * 0.5
      if (!top || worth > top.worth) top = { ...q, worth }
    }
    if (!top) return
    jump(run, t, top)
    patience = Math.random() < 0.55 ? 0.1 : 0.12 + Math.random() * 0.3
  }
  function isRecharging() {
    const last = run.jumps[run.jumps.length - 1]
    return last != null && t - last.t < recharge
  }
  function end(killer: Run['killer']) {
    run.dead = t
    run.killer = killer
    if (isMine) best = Math.max(best, run.score)
  }
  function tap(p: Point) {
    if (run.dead != null || !isMine) {
      if (run.dead != null && isMine && t - run.dead <= resultAfter) return
      isMine = true
      begin()
      return
    }
    // A tap just before the jump is ready still counts when it is.
    if (isRecharging()) {
      kept = { ...p, t }
      return
    }
    const to = {
      x: clamp(p.x, box.left + 12, box.right - 12),
      y: clamp(p.y, box.top + 12, box.bottom - 12),
    }
    const hit = threats().find((w) => Math.abs(distance(to, w) - radiusAt(w, t)) <= touch)
    jump(run, t, to)
    if (hit && hit.cut == null) end(hit)
  }
  function step(dt: number) {
    t += dt
    if (run.dead != null) {
      if (t - run.dead > (isMine ? 14 : 1.2)) {
        isMine = false
        begin()
      }
      return
    }
    if (kept && !isRecharging()) {
      const p = kept
      kept = undefined
      if (t - p.t < 0.13) tap(p)
    }
    if (t >= next) {
      send()
      next = t + pauseAt(t + headStart)
    }
    if (!isMine && !isRecharging()) autopilot()
    const p = playerAt(run, t)
    const hit = threats().find(
      (w) => secondsLeft(w, p, t) <= 0 && Math.abs(distance(p, w) - radiusAt(w, t)) <= touch + 3,
    )
    if (hit) end(hit)
    run.waves = run.waves.filter(
      (w) => t < w.t || (w.kind === 'ebb' ? radiusAt(w, t) > 0 : radiusAt(w, t) < 540),
    )
    if (run.jumps.length > 6) run.jumps.splice(0, run.jumps.length - 3)
    if (!isMine && t > 75) begin()
  }
  function drawResult(c: Canvas, since: number) {
    const middle = { x: 0, y: 0 }
    const lap = turn * clamp(run.score / Math.max(1, best)) * ease(since / 0.6)
    c.strokeStyle = white(0.24)
    c.lineWidth = 1
    ring(c, middle, 112)
    c.strokeStyle = '#fff'
    c.lineWidth = 2.6
    ring(c, middle, 112, -turn / 4, -turn / 4 + lap)
    c.fillStyle = '#fff'
    disc(c, { x: 112 * Math.sin(lap), y: -112 * Math.cos(lap) }, 8)
    say(c, String(run.score), 0, 16, 66, 200)
    const line = !run.score
      ? 'A ring touched you'
      : run.score >= best
        ? 'Your best here'
        : best - run.score + ' short of your best'
    say(c, line, 0, 44, 15, 500, { alpha: 0.8 })
    say(c, 'Tap to play again', 0, 158, 15, 550, { alpha: clamp(since * 2 - 0.6) })
  }
  function draw(c: Canvas, view: View, clock: number) {
    const since = run.dead == null ? 0 : t - run.dead - resultAfter
    if (isMine && since > 0) return view.units(() => drawResult(c, since))
    view.units(() => drawBoard(c, run, run.dead ?? t))
    const { inset, scale } = view
    const width = drawScore(c, inset, inset - 4, scale, run.score)
    drawChain(c, inset, inset - 4, scale, width, run.chain)
    if (isMine) return
    const alpha = view.isStill ? 1 : 0.6 + 0.4 * Math.cos(clock * 2.4)
    view.units(() => say(c, 'Tap to play', 0, box.bottom - 14, 15, 600, { alpha }))
  }

  begin()
  // It opens in the middle of a run.
  for (let i = 0; i < 1560; i++) step(1 / 120)
  return { box, tap, step, draw, isMine: () => isMine }
}
