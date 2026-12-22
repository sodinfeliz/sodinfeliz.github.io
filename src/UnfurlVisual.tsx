import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Note, Options, Stories } from './EvidenceVisual'
import { deal } from './unfurlDeck'
import { gold, loadAtlas, looks, mix, paint, type Atlas, type View } from './unfurlGlobe'

// The wall's columns from the left: their width, where they start, and how many flags they hold.
// Sizes are in em from the middle of the cover, and the flags are in the order of the sheet.
const columns = [
  { width: 6.4, top: -9.6, flags: 5 },
  { width: 6.4, top: -12.6, flags: 5 },
  { width: 9.2, top: -12.95, flags: 3 },
  { width: 6.4, top: -11.4, flags: 5 },
  { width: 6.4, top: -7.8, flags: 5 },
]
const gap = 0.75
const named = { column: 2, row: 1, footer: 2.75 }
const wall = columns.flatMap(({ width, top, flags }, column) => {
  const before = columns.slice(0, column)
  const all = columns.reduce((sum, { width }) => sum + width + gap, -gap)
  const x = before.reduce((sum, { width }) => sum + width + gap, -all / 2)
  const first = before.reduce((sum, { flags }) => sum + flags, 0)
  return Array.from({ length: flags }, (_, row) => {
    const isNamed = column === named.column && row === named.row
    const isBelow = column === named.column && row > named.row
    return {
      isNamed,
      x,
      y: top + row * (width + gap) + (isBelow ? named.footer : 0),
      width,
      height: width + (isNamed ? named.footer : 0),
      place: ((first + row) / 22) * 100,
    }
  })
})
export function UnfurlCover() {
  return (
    <div className="cover demo unfurl" aria-hidden="true">
      <div className="unfurl-wall">
        {wall.map(({ isNamed, x, y, width, height, place }) => (
          <div
            key={place}
            className="unfurl-tile"
            data-named={isNamed}
            style={
              {
                '--place': place + '%',
                '--delay': Math.hypot(x + width / 2, y + height / 2) / 26 + 's',
                left: x + 'em',
                top: y + 'em',
                width: width + 'em',
                height: height + 'em',
              } as CSSProperties
            }
          >
            {isNamed && <div className="unfurl-name">Kenya</div>}
          </div>
        ))}
      </div>
    </div>
  )
}

const isStill = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// A flag cut from a sheet of `columns` by `rows`.
function Flag({
  sheet,
  column,
  row = 0,
  columns,
  rows = 1,
}: {
  sheet: string
  column: number
  row?: number
  columns: number
  rows?: number
}) {
  return (
    <i
      className={'unfurl-flag ' + sheet}
      style={{
        backgroundPosition: `${(column / (columns - 1)) * 100}% ${rows > 1 ? (row / (rows - 1)) * 100 : 0}%`,
      }}
    />
  )
}
// Days 41 to 47 of the app, one to a row.
const Dealt = ({ column, row }: { column: number; row: number }) => (
  <Flag sheet="unfurl-week" column={column} row={row} columns={5} rows={7} />
)

const days = [
  {
    name: 'Dec 13',
    full: 'Sunday, December 13',
    note: 'Everyone gets the same five. The date decides them, not a server.',
  },
  {
    name: 'Dec 14',
    full: 'Monday, December 14',
    note: 'All 197 flags are shuffled into one deck and dealt five a day.',
  },
  {
    name: 'Dec 15',
    full: 'Tuesday, December 15',
    note: 'A flag comes back only once the whole deck is out, about 39 days later.',
  },
]
function Deal() {
  const [index, select] = useState(0)
  return (
    <>
      <div className="proof-scene unfurl-days" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5, 6].map((row) => {
          const away = row - (index + 2)
          const day = days[row - 2]
          return (
            <div
              key={row}
              className="unfurl-day"
              data-on={!away}
              // The row above leaves room for the date.
              style={{ '--y': away * 4.25 + (away < 0 ? -3.75 : 0.85) + 'em' } as CSSProperties}
            >
              {day && (
                <div className="unfurl-date">
                  No. {41 + row} <span>{day.full}</span>
                </div>
              )}
              {[0, 1, 2, 3, 4].map((column) => (
                <Dealt key={column} column={column} row={row} />
              ))}
            </div>
          )
        })}
      </div>
      <Options label="Date" options={days.map(({ name }) => name)} index={index} select={select} />
      <Note title="Dealt by the date">{days[index].note}</Note>
    </>
  )
}

const outcomes = [
  {
    name: 'Guess',
    note: 'Pick a name. The other three are the flags most easily mistaken for it.',
  },
  {
    name: 'Miss',
    note: 'Both flags stand side by side, with the one thing that tells them apart.',
  },
  { name: 'Hit', note: 'A right answer tells you something about the flag and collects it.' },
]
// The names, comparisons and fact are the app's own, in the order of the sheet.
const choices = [
  {
    name: 'Luxembourg',
    apart: 'Luxembourg’s blue is a light sky blue; the Netherlands’ is a deep navy.',
  },
  { name: 'Netherlands' },
  {
    name: 'Russia',
    apart:
      'Same three colors: the Netherlands runs red, white, blue; Russia runs white, blue, red.',
  },
  {
    name: 'Croatia',
    apart: 'Croatia adds a checkered shield; the Netherlands’ is plain.',
  },
]
const answer = 1
function Guess() {
  const [index, choose] = useState(0)
  const [wrong, setWrong] = useState(0)
  const select = (step: number) => {
    if (step === 1) setWrong(0)
    choose(step)
  }
  return (
    <>
      <div className="proof-scene unfurl-guess" data-step={index}>
        <div className="unfurl-slab" data-kind="wrong" aria-hidden="true">
          <div className="unfurl-mark" data-mark={index === 1 ? 'wrong' : undefined}>
            <Flag sheet="unfurl-pair" column={wrong} columns={4} />
          </div>
          <b>{choices[wrong].name}</b>
        </div>
        <div className="unfurl-slab" data-kind="right" aria-hidden="true">
          <u />
          <u />
          <div className="unfurl-mark" data-mark={index ? 'right' : undefined}>
            <Flag sheet="unfurl-pair" column={answer} columns={4} />
          </div>
          <b>{choices[answer].name}</b>
        </div>
        <div className="unfurl-names" role="group" aria-label="Name this flag">
          {choices.map(({ name }, i) => (
            <button
              key={name}
              type="button"
              tabIndex={index ? -1 : undefined}
              aria-disabled={index > 0}
              onClick={() => {
                if (index) return
                if (i !== answer) setWrong(i)
                choose(i === answer ? 2 : 1)
              }}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="unfurl-say" aria-hidden={index !== 1}>
          {choices[wrong].apart}
        </div>
        <div className="unfurl-say" aria-hidden={index !== 2}>
          The Dutch flag began in William of Orange’s colors. By the mid-1600s, red had largely
          taken the place of orange.
        </div>
      </div>
      <Options
        label="Answer"
        options={outcomes.map(({ name }) => name)}
        index={index}
        select={select}
      />
      <Note title="A miss teaches">{outcomes[index].note}</Note>
    </>
  )
}

const world = 'unfurl/globe.json'
const eastAfrica = 'work/unfurl-near.json'
const empty: Atlas = { lands: [], dots: [] }
// Until its lands arrive, a globe is all sea.
function useAtlas(path: string) {
  const [atlas, setAtlas] = useState(empty)
  useEffect(() => {
    let isCurrent = true
    loadAtlas(path).then(
      (atlas) => isCurrent && setAtlas(atlas),
      () => {},
    )
    return () => {
      isCurrent = false
    }
  }, [path])
  return atlas
}
// Draws after every render, and again when the canvas changes size.
function useCanvas(draw: (canvas: HTMLCanvasElement) => void) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const latest = useRef(draw)
  latest.current = draw
  useEffect(() => draw(canvas.current!))
  useEffect(() => {
    const observer = new ResizeObserver(() => latest.current(canvas.current!))
    observer.observe(canvas.current!)
    return () => observer.disconnect()
  }, [])
  return canvas
}
// Calls `step` with 0 to 1 over the time given, and returns a way to stop.
function run(duration: number, step: (progress: number) => void) {
  let frame = 0
  const start = performance.now()
  const next = (now: number) => {
    const progress = isStill() ? 1 : Math.min(1, Math.max(0, (now - start) / duration))
    step(progress)
    if (progress < 1) frame = requestAnimationFrame(next)
  }
  frame = requestAnimationFrame(next)
  return () => cancelAnimationFrame(frame)
}

type Moment = View & { day: number }
const moments: (Moment & { note: string })[] = [
  {
    day: 1,
    longitude: 4,
    latitude: 24,
    note: 'Five right answers color five countries on a globe.',
  },
  {
    day: 20,
    longitude: -62,
    latitude: 12,
    note: 'With two practice rounds a day, the first flags turn gold.',
  },
  {
    day: 40,
    longitude: 20,
    latitude: 12,
    note: 'With every answer right, forty days fill all 197, most of them in gold.',
  },
]
const count = (by: 'day' | 'gold', day: number) =>
  [...deal.values()].filter((flag) => flag[by] <= day).length
// How far a country has changed color, a little after the day it is due.
const turned = (due: number, day: number) => Math.min(1, Math.max(0, (day - due + 1) * 0.8))
function World() {
  const [index, select] = useState(0)
  const [now, setNow] = useState<Moment>({ day: 0, longitude: -16, latitude: 20 })
  const atlas = useAtlas(world)
  const { missing, collected } = looks.classic
  const canvas = useCanvas((canvas) =>
    paint(canvas, atlas, now, looks.classic, (code) => {
      const flag = deal.get(code)
      if (!flag) return mix(missing, collected, 0)
      const golden = turned(flag.gold, now.day)
      return golden
        ? mix(collected, gold, golden)
        : mix(missing, collected, turned(flag.day, now.day))
    }),
  )
  const from = useRef(now)
  from.current = now
  useEffect(() => {
    const start = from.current
    const end = moments[index]
    return run(1500, (t) => {
      const eased = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2
      const between = (key: keyof Moment) => start[key] + (end[key] - start[key]) * eased
      setNow({
        day: between('day'),
        longitude: between('longitude'),
        latitude: between('latitude'),
      })
    })
  }, [index])
  const golden = count('gold', Math.round(now.day))
  return (
    <>
      <div className="proof-scene unfurl-world" aria-hidden="true">
        <canvas ref={canvas} />
        <div className="unfurl-tally">
          <b>{count('day', Math.round(now.day))}</b> of 197 collected
          {golden > 0 && (
            <span>
              <b>{golden}</b> gold
            </span>
          )}
        </div>
      </div>
      <Options
        label="Day"
        options={moments.map(({ day }) => 'Day ' + day)}
        index={index}
        select={select}
      />
      <Note title="Fill the globe">{moments[index].note}</Note>
    </>
  )
}

const waits = [
  {
    name: 'Collected',
    at: 1,
    note: 'The better you know a flag, the longer it waits before it returns.',
  },
  {
    name: 'Missed',
    at: 0,
    note: 'A miss sends it back to the start, and it returns the next day.',
  },
  { name: 'Mastered', at: 4, note: 'Still known after an eight-day wait, it turns gold.' },
]
function Waits() {
  const [index, select] = useState(0)
  return (
    <>
      <div className="proof-scene unfurl-stairs" aria-hidden="true">
        {[1, 2, 4, 8, 16, 32].map((wait, i) => (
          <div
            key={wait}
            className="unfurl-step"
            data-gold={i > 3}
            style={{ '--at': i } as CSSProperties}
          >
            <b>{wait}</b>
            {wait === 1 ? 'day' : 'days'}
          </div>
        ))}
        <div
          className="unfurl-hop"
          data-gold={waits[index].at > 3}
          style={{ '--at': waits[index].at } as CSSProperties}
        >
          <div>
            <Flag sheet="unfurl-pair" column={answer} columns={4} />
          </div>
        </div>
      </div>
      <Options label="Flag" options={waits.map(({ name }) => name)} index={index} select={select} />
      <Note title="Gold takes time">{waits[index].note}</Note>
    </>
  )
}

const modes = [
  {
    name: 'Review',
    note: 'Ten flags a round: misses first, then the longest overdue, then new ones.',
  },
  { name: 'Map', note: 'A country lights up. Pick its flag from four that fly nearby.' },
  { name: 'Color', note: 'One color is cut out of the flag. Pick the one that fills it.' },
  { name: 'Looks', note: 'A long streak earns the globe a new look. Try one on.' },
]
// A round in the app's order, with each flag's place on the sheet.
const round: [string, number, number][] = [
  ['Missed', 2, 3],
  ['Missed', 2, 4],
  ['Missed', 3, 2],
  ['16 days', 0, 3],
  ['8 days', 0, 4],
  ['8 days', 3, 3],
  ['4 days', 4, 2],
  ['New', 0, 5],
  ['New', 4, 1],
  ['New', 0, 1],
]
const neighbors = [
  { code: 'TZ', name: 'Tanzania' },
  { code: 'KE', name: 'Kenya' },
  { code: 'ET', name: 'Ethiopia' },
  { code: 'UG', name: 'Uganda' },
]
const place = 'KE'
function MapRound({ picked, pick }: { picked?: string; pick: (code: string) => void }) {
  const atlas = useAtlas(eastAfrica)
  const canvas = useCanvas((canvas) =>
    paint(canvas, atlas, { longitude: 38.5, latitude: 1.2 }, looks.classic, () => '#fffaee', {
      zoom: 0.86,
      raised: [
        ...(picked && picked !== place ? [{ code: picked, color: '#d9705f' }] : []),
        { code: place, color: picked ? '#3f9b72' : '#e2b33c' },
      ],
    }),
  )
  return (
    <>
      <div
        className="unfurl-map"
        role="img"
        aria-label="A map of East Africa with one country raised. It lies on the equator, by the sea."
      >
        <canvas ref={canvas} />
      </div>
      <div className="unfurl-choices" data-done={!!picked}>
        {neighbors.map(({ code, name }, i) => (
          <button
            key={code}
            type="button"
            className="unfurl-mark"
            data-mark={picked && code === place ? 'right' : picked === code ? 'wrong' : undefined}
            aria-label={name}
            aria-disabled={!!picked}
            onClick={() => picked || pick(code)}
          >
            <Flag sheet="unfurl-near" column={i} columns={4} />
          </button>
        ))}
      </div>
    </>
  )
}

const colors = [
  { name: 'Lime', hex: '#8eae2b' },
  { name: 'Purple', hex: '#a75fde' },
  { name: 'Green', hex: '#007847' },
  { name: 'Light blue', hex: '#3aa8dc' },
]
const missingColor = '#007847'
// A wrong color stays in the gap for a moment, then the right one follows it.
function ColorRound({ tried, attempt }: { tried: string[]; attempt: (hex: string) => void }) {
  const last = tried[tried.length - 1]
  useEffect(() => {
    if (!last || last === missingColor) return
    const timer = setTimeout(() => attempt(missingColor), 700)
    return () => clearTimeout(timer)
  }, [last])
  return (
    <>
      <div className="unfurl-country">South Africa</div>
      <div
        className="unfurl-gap"
        data-result={last && (tried[0] === missingColor ? 'right' : 'wrong')}
        aria-hidden="true"
      >
        <u style={last ? { background: last } : undefined} />
      </div>
      <div className="unfurl-choices" data-done={!!last}>
        {colors.map(({ name, hex }) => (
          <button
            key={hex}
            type="button"
            className="unfurl-mark unfurl-swatch"
            data-mark={tried.includes(hex) ? (hex === missingColor ? 'right' : 'wrong') : undefined}
            style={{ background: hex }}
            aria-label={name}
            aria-disabled={!!last}
            onClick={() => last || attempt(hex)}
          />
        ))}
      </div>
    </>
  )
}

type LookName = keyof typeof looks
const wardrobe: { look: LookName; name: string; earned: string }[] = [
  { look: 'classic', name: 'Classic', earned: 'Day 1' },
  { look: 'dusk', name: 'Dusk', earned: '7 days' },
  { look: 'lagoon', name: 'Lagoon', earned: '30 days' },
  { look: 'ink', name: 'Ink', earned: '60 days' },
  { look: 'cyberpunk', name: 'Cyberpunk', earned: '100 days' },
]
// The globe around day 30, with a little of everything on it.
const home: View = { longitude: 18, latitude: 16 }
function Wardrobe({ worn, wear }: { worn: LookName; wear: (look: LookName) => void }) {
  const atlas = useAtlas(world)
  const [spread, setSpread] = useState(1)
  const before = useRef(worn)
  const canvas = useCanvas((canvas) => {
    const dress = (name: LookName, spread?: number) => {
      const { missing, collected } = looks[name]
      const fill = (code: string) => {
        const flag = deal.get(code)
        if (flag && flag.gold <= 27) return mix(gold, gold, 1)
        return mix(missing, collected, flag && flag.day <= 34 ? 1 : 0)
      }
      paint(canvas, atlas, home, looks[name], fill, { spread })
    }
    if (before.current === worn) return dress(worn)
    dress(before.current)
    dress(worn, spread)
  })
  useEffect(() => {
    if (before.current === worn) return
    return run(650, (t) => {
      if (t === 1) before.current = worn
      setSpread(1 - (1 - t) ** 3)
    })
  }, [worn])
  return (
    <>
      <canvas ref={canvas} aria-hidden="true" />
      <div className="unfurl-looks" role="group" aria-label="Globe look">
        {wardrobe.map(({ look, name, earned }) => (
          <button
            key={look}
            type="button"
            aria-pressed={look === worn}
            style={
              {
                '--sea': looks[look].sea,
                '--land': `rgb(${looks[look].collected})`,
              } as CSSProperties
            }
            onClick={() => wear(look)}
          >
            <b>{name}</b>
            {earned}
          </button>
        ))}
      </div>
    </>
  )
}

function Modes() {
  const [index, choose] = useState(0)
  const [picked, pick] = useState<string>()
  const [tried, setTried] = useState<string[]>([])
  const [look, wear] = useState<LookName>()
  // Each mode starts over when it is opened.
  const select = (step: number) => {
    if (step === 1) pick(undefined)
    if (step === 2) setTried([])
    if (step === 3) wear(undefined)
    choose(step)
  }
  // The first change of look happens by itself, to show that there is more than one.
  useEffect(() => {
    if (index !== 3 || look) return
    const timer = setTimeout(() => wear('dusk'), 700)
    return () => clearTimeout(timer)
  }, [index, look])
  const note =
    index !== 1 || !picked
      ? modes[index].note
      : picked === place
        ? 'That is Kenya. The other choices are its nearest neighbors.'
        : 'That flag flies over the red country. The one held up is Kenya.'
  return (
    <>
      <div className="proof-scene">
        <div className="unfurl-mode unfurl-round" data-shown={index === 0} aria-hidden="true">
          {round.map(([wait, column, row], i) => (
            <div key={i} data-wait={wait}>
              <Dealt column={column} row={row} />
              {wait}
            </div>
          ))}
        </div>
        <div className="unfurl-mode" data-shown={index === 1}>
          <MapRound picked={picked} pick={pick} />
        </div>
        <div className="unfurl-mode" data-shown={index === 2}>
          <ColorRound tried={tried} attempt={(hex) => setTried((tried) => [...tried, hex])} />
        </div>
        <div className="unfurl-mode unfurl-wardrobe" data-shown={index === 3}>
          <Wardrobe worn={look ?? 'classic'} wear={wear} />
        </div>
      </div>
      <Options
        label="Practice mode"
        options={modes.map(({ name }) => name)}
        index={index}
        select={select}
      />
      <Note title="More ways to play">{note}</Note>
    </>
  )
}

const slides = [Deal, Guess, World, Waits, Modes]
export function UnfurlStories() {
  // The maps are ready by the time their slides are reached.
  useEffect(() => {
    for (const path of [world, eastAfrica]) loadAtlas(path).catch(() => {})
  }, [])
  return <Stories id="unfurl" label="How Unfurl works" slides={slides} />
}
