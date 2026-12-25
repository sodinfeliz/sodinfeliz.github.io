import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { Note, Options, Stories } from './EvidenceVisual'
import { grove, marked, marking, orchard, plants, rock, type Point } from './labelaeSurvey'

// Everything here is drawn for the page: the surveys, the app's window and the marks. No imagery from
// GEOSAT is used, and the numbers only count what is drawn.
const work = import.meta.env.BASE_URL + 'work/'

// Drawings are 330 by 260, shown at 33em by 26em.
const at = ([x, y]: Point) => ({ left: x / 10 + 'em', top: y / 10 + 'em' })
const by = ([x, y]: Point, [fromX, fromY]: Point) =>
  ((x - fromX) / 10).toFixed(2) + 'em ' + ((y - fromY) / 10).toFixed(2) + 'em'

export function LabelaeCover() {
  return (
    <div className="cover demo labelae" aria-hidden="true">
      <div className="labelae-orchard">
        <svg viewBox="0 0 330 260">
          {orchard.map(([x, y], i) => (
            <circle
              key={i}
              className="labelae-ring"
              data-on={x < 118}
              cx={x}
              cy={y}
              r="4.3"
              style={{ '--delay': (0.1 + ((x - 118) / 210) * 0.9).toFixed(2) + 's' } as CSSProperties}
            />
          ))}
        </svg>
      </div>
    </div>
  )
}

const tools = {
  aim: 'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM12 2v5M12 17v5M2 12h5M17 12h5',
  auto: 'M7 8h10a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-5a3 3 0 0 1 3-3ZM12 8V4M9 13v1.5M15 13v1.5',
  crop: 'M7 2v15h15M2 7h15v15',
  erase: 'M9 19 4 14 14 4l6 6-9 9zM9 9l6 6M9 19h11',
  box: 'M6 6h12v12H6zM5 3.4a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2ZM19 3.4a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2ZM5 17.4a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2ZM19 17.4a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2Z',
  folder: 'M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  save: 'M12 3v11M7.5 10l4.5 4.5 4.5-4.5M4 20h16',
  poly: 'M5 8 15 4l5 9-7 7-8-4z',
  cut: 'M4 20 20 4M4.5 17.7a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6ZM19.5 2.7a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6Z',
}
type Tool = keyof typeof tools
const ToolIcon = ({ name, on }: { name: Tool; on?: boolean }) => (
  <svg viewBox="0 0 24 24" data-on={on}>
    <path d={tools[name]} />
  </svg>
)
// The highlight slides from one tool to the other as the scene plays.
const Tools = ({ names, from, to }: { names: Tool[]; from: number; to: number }) => (
  <div className="labelae-tools" style={{ '--from': from, '--to': to } as CSSProperties}>
    {names.map((name) => (
      <ToolIcon key={name} name={name} />
    ))}
  </div>
)
const Cursor = ({ start, ...rest }: { start: Point; className: string; style?: CSSProperties }) => (
  <svg {...rest} viewBox="0 0 16 24" style={{ ...at(start), ...rest.style }}>
    <path d="M1 1v19l5-4.5 3.5 7.5 3.5-1.5-3.5-7.5h6.5z" />
  </svg>
)
const Land = ({ name, children }: { name: string; children: ReactNode }) => (
  <div className="labelae-land" style={{ backgroundImage: `url('${work}labelae-${name}.svg')` }}>
    {children}
  </div>
)

const last = marked[marked.length - 1]
const [first, second, third] = marking.map((point) => by(point, last))
const large = marking[marking.length - 1]
// Where the tip of the cursor meets the edge of the last circle, before and after it is pulled.
const grab = by([large[0] + 7.1, large[1] + 9.9], last)
const pull = by([large[0] + 10.8, large[1] + 13.6], last)
const Palms = () => (
  <>
    <Land name="palms">
      <svg viewBox="0 0 330 260">
        {[...marked, ...marking.slice(0, -1)].map(([cx, cy], i) => (
          <circle
            key={i}
            className="labelae-ring"
            data-on={i < marked.length}
            {...{ cx, cy }}
            r="15"
            style={{ '--delay': 0.68 + (i - marked.length) * 0.57 + 's' } as CSSProperties}
          />
        ))}
      </svg>
      <div className="labelae-grow" style={at(large)} />
      <Cursor
        className="labelae-cursor labelae-walk"
        start={last}
        style={
          {
            '--first': first,
            '--second': second,
            '--third': third,
            '--grab': grab,
            '--pull': pull,
          } as CSSProperties
        }
      />
    </Land>
    <Tools names={['aim', 'auto', 'crop', 'erase']} from={2} to={0} />
  </>
)

const cars: Point[] = [
  [120, 64],
  [232, 66],
  [262, 178],
  [126, 177],
]
const Corners = () => [0, 1, 2, 3].map((i) => <i key={i} />)
const Vehicles = () => (
  <>
    <Land name="road">
      {cars.map(([x, y]) => (
        <div key={x} className="labelae-box" style={at([x - 5, y - 5])}>
          <b>vehicle</b>
        </div>
      ))}
      <div className="labelae-box labelae-truck">
        <b>truck</b>
        <Corners />
      </div>
      <Cursor className="labelae-cursor labelae-draw" start={[150, 106]} />
    </Land>
    <Tools names={['box', 'crop', 'folder', 'save']} from={1} to={0} />
  </>
)

const away: Point = [254, 183]
const Bananas = () => (
  <>
    <Land name="bananas">
      <svg viewBox="0 0 330 260">
        {plants.map(([cx, cy], i) => (
          <circle key={i} className="labelae-ring" data-on {...{ cx, cy }} r="13.5" />
        ))}
        <circle className="labelae-ring labelae-wrong" data-on cx={rock[0]} cy={rock[1]} r="17" />
      </svg>
      <Cursor
        className="labelae-cursor labelae-erase"
        start={away}
        style={{ '--to': by(rock, away) } as CSSProperties}
      />
    </Land>
    <Tools names={['aim', 'auto', 'crop', 'erase']} from={0} to={3} />
  </>
)

const Parcels = () => (
  <>
    <Land name="fields">
      <div className="labelae-field" />
      <div className="labelae-outline" />
      {(
        [
          [128, 78],
          [258, 168],
          [138, 182],
        ] as Point[]
      ).map((corner) => (
        <i key={corner[0]} className="labelae-corner" style={at(corner)} />
      ))}
      <i className="labelae-corner labelae-pull" style={at([206, 100])} />
      <Cursor className="labelae-cursor labelae-pull" start={[207, 101]} />
    </Land>
    <Tools names={['poly', 'cut', 'crop']} from={2} to={0} />
  </>
)

const modes = [
  {
    name: 'Palm',
    Scene: Palms,
    note: 'Each palm gets a circle, with a radius to match its crown.',
  },
  {
    name: 'Vehicle',
    Scene: Vehicles,
    note: 'Each vehicle gets a box and a class, such as vehicle or truck.',
  },
  {
    name: 'Banana',
    Scene: Bananas,
    note: 'Banana plants are circles too. The eraser takes off a wrong one.',
  },
  {
    name: 'Parcel',
    Scene: Parcels,
    note: 'Field outlines load from a map file, and each corner can be moved.',
  },
]
function Modes() {
  const [index, select] = useState(0)
  const [playing, play] = useState<number>()
  // Let the scene be seen before it plays. The last one resets by then, out of sight.
  useEffect(() => {
    const timer = setTimeout(() => play(index), 750)
    return () => clearTimeout(timer)
  }, [index])
  return (
    <>
      <div className="proof-scene" aria-hidden="true">
        <div className="labelae-plate">
          {modes.map(({ name, Scene }, i) => (
            <div
              key={name}
              className="labelae-scene"
              data-on={i === index}
              data-playing={i === playing}
            >
              <Scene />
            </div>
          ))}
        </div>
      </div>
      <Options
        label="Survey mode"
        options={modes.map(({ name }) => name)}
        index={index}
        select={select}
      />
      <Note title="Four surveys, one app">{modes[index].note}</Note>
    </>
  )
}

// The quarter of the grove that a person marks.
const byHand = ([x, y]: Point) => x < 110 && y < 67
const hands = grove.filter(byHand).length
const steps = [
  {
    name: 'Label',
    status: 'palm',
    tool: 'aim',
    count: hands,
    label: 'marked by hand',
    note: 'A person marks the trees in one part of the survey.',
  },
  {
    name: 'Train',
    status: 'training',
    tool: 'auto',
    count: 4,
    label: 'tiles to train on',
    note: 'The app cuts that part into tiles and trains a model on them.',
  },
  {
    name: 'Detect',
    status: 'palm',
    tool: 'auto',
    count: grove.length - hands,
    label: 'found by the model',
    note: 'The model marks the trees everywhere else, ready to correct.',
  },
]
function Train() {
  const [index, select] = useState(0)
  const { status, tool, count, label, note } = steps[index]
  return (
    <>
      <div className="proof-scene" data-step={index} aria-hidden="true">
        <div className="labelae-window">
          <div className="labelae-bar">
            <b>æ</b>
            <i />
            <i />
            <i />
            <span>{status}</span>
          </div>
          <div className="labelae-side">
            {(['aim', 'auto', 'crop', 'erase'] as const).map((name) => (
              <ToolIcon key={name} name={name} on={name === tool} />
            ))}
          </div>
          <div className="labelae-view">
            <svg viewBox="0 0 220 134" preserveAspectRatio="xMidYMid slice">
              <image href={work + 'labelae-grove.svg'} width="220" height="134" />
              {grove.map(([cx, cy], i) => (
                <circle
                  key={i}
                  className="labelae-ring"
                  data-on={index === 2 || byHand([cx, cy])}
                  {...{ cx, cy }}
                  r="10"
                  style={{ '--delay': (Math.hypot(cx, cy) / 320).toFixed(2) + 's' } as CSSProperties}
                />
              ))}
            </svg>
            <div className="labelae-part" />
          </div>
        </div>
        <div className="labelae-count">
          <b>{count}</b> {label}
        </div>
      </div>
      <Options
        label="Training step"
        options={steps.map(({ name }) => name)}
        index={index}
        select={select}
      />
      <Note title="Label a corner first">{note}</Note>
    </>
  )
}

const slides = [Modes, Train]
export function LabelaeStories() {
  return <Stories id="labelae" label="How Labelae Studio works" slides={slides} />
}
