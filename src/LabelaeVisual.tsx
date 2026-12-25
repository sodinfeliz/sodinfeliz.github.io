import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { Note, Options, Stories } from './EvidenceVisual'
import {
  grove,
  marked,
  marking,
  orchard,
  plants,
  rock,
  scores,
  survey,
  type Point,
} from './labelaeSurvey'

// Everything here is drawn for the page: the surveys, the app's window and the marks. No imagery from
// GEOSAT is used, and the counts are of what is drawn. The second and third slides follow the
// app's code, but the size of the survey, its coordinates, the scores, the input size and the list of
// models are made up.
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

const delay = (seconds: number) => ({ '--delay': seconds.toFixed(2) + 's' }) as CSSProperties

// The app's window, with one view played step by step.
type Step = {
  name: string
  status: string
  tool: Tool
  count: ReactNode
  label: string
  note: string
}
function Walkthrough({
  title,
  label,
  steps,
  children,
}: {
  title: string
  label: string
  steps: Step[]
  children: (index: number) => ReactNode
}) {
  const [index, select] = useState(0)
  const step = steps[index]
  return (
    <>
      <div className="proof-scene" data-step={index} aria-hidden="true">
        <div className="labelae-window">
          <div className="labelae-bar">
            <b>æ</b>
            <i />
            <i />
            <i />
            <span>{step.status}</span>
          </div>
          <div className="labelae-side">
            {(['aim', 'auto', 'crop', 'erase'] as const).map((name) => (
              <ToolIcon key={name} name={name} on={name === step.tool} />
            ))}
          </div>
          <div className="labelae-view">{children(index)}</div>
        </div>
        <div className="labelae-count">
          <b>{step.count}</b> {step.label}
        </div>
      </div>
      <Options
        label={label}
        options={steps.map(({ name }) => name)}
        index={index}
        select={select}
      />
      <Note title={title}>{step.note}</Note>
    </>
  )
}

// The survey is drawn 290 units wide and laid out at 16.75em, and stands for 60,000 pixels of 5 cm.
const unit = 16.75 / 290
const pixels = 60000 / 290
const close = { scale: 3, x: -1.95, y: -4.5 }
const aside = { scale: 0.77, x: 0.55, y: 1.1 }
const placed = (view: typeof close) => `translate(${view.x}em, ${view.y}em) scale(${view.scale})`
const pair = (x: number, y: number) => x.toFixed(2) + 'em ' + y.toFixed(2) + 'em'
// The magnifier stops at the first three. All five leave for the table.
const rows = [73, 93, 104, 30, 136].map((i) => survey[i])
const stops = rows.slice(0, 3)
// The lens is 6.6em wide, centered on the cursor, and shows 1.9 times what the canvas does.
const inLens = close.scale * unit * 1.9
const lens = Object.fromEntries(
  stops.flatMap(([x, y], i) => [
    ['--at' + i, pair(close.x + x * unit * close.scale, close.y + y * unit * close.scale)],
    ['--in' + i, pair(3.3 - x * inLens, 3.3 - y * inLens)],
  ]),
) as CSSProperties
// As the app does it: from the corner of the image, each pixel times its size.
const place = ([x, y]: Point) =>
  [412000 + x * pixels * 0.05, 158400 - y * pixels * 0.05].map((value) =>
    value.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
  )
const surveying: Step[] = [
  {
    name: 'Open',
    status: 'image loaded',
    tool: 'aim',
    count: '2.9 billion',
    label: 'pixels in one image',
    note: 'A survey this big opens shrunk to 20,000 pixels on its long side.',
  },
  {
    name: 'Zoom',
    status: 'palm',
    tool: 'aim',
    count: '3×',
    label: 'the detail on screen',
    note: 'Hold the right button, and a magnifier reads that spot from the original file.',
  },
  {
    name: 'Save',
    status: 'save done',
    tool: 'aim',
    count: survey.length,
    label: 'palms with coordinates',
    note: 'Each mark is saved with its place on the map, not just its place in the image.',
  },
]
const Pins = () =>
  stops.map(([cx, cy], i) => (
    <circle
      key={i}
      className="labelae-ring labelae-pin"
      {...{ cx, cy }}
      r="3.4"
      style={delay(0.95 + i * 0.85)}
    />
  ))
const Survey = () => (
  <Walkthrough title="Pinned to the map" label="Survey step" steps={surveying}>
    {() => (
      <>
        <div
          className="labelae-survey"
          style={{ '--close': placed(close), '--aside': placed(aside) } as CSSProperties}
        >
          <img src={work + 'labelae-survey.svg'} alt="" />
          <img src={work + 'labelae-survey-small.png'} alt="" />
          <svg viewBox="0 0 290 232">
            <path
              className="labelae-graticule"
              d="M58 0V232M116 0V232M174 0V232M232 0V232M0 58H290M0 116H290M0 174H290"
            />
            {survey.map(([cx, cy], i) => (
              <circle
                key={i}
                className="labelae-ring labelae-saved"
                {...{ cx, cy }}
                r="3.2"
                style={delay(0.45 + Math.hypot(cx, cy) / 420)}
              />
            ))}
            <Pins />
          </svg>
        </div>
        <div className="labelae-ruler">60,000 px</div>
        <div className="labelae-ruler">48,000 px</div>
        <div className="labelae-lens" style={lens}>
          <div>
            <div style={{ width: 290 * inLens + 'em', height: 232 * inLens + 'em' }}>
              <img src={work + 'labelae-survey.svg'} alt="" />
              <svg viewBox="0 0 290 232">
                <Pins />
              </svg>
            </div>
          </div>
          <b>original</b>
          <Cursor className="labelae-pointer" start={[30, 32.5]} />
        </div>
        <div className="labelae-table">
          <small>palm_gis_pos.csv</small>
          {rows.map(([x, y], i) => {
            // From the palm on the map to where this row begins.
            const from = pair(
              aside.x + x * unit * aside.scale - 13.75,
              aside.y + y * unit * aside.scale - (2.5 + i * 1.55),
            )
            return (
              <div key={i} style={delay(0.75 + i * 0.22)}>
                <i style={{ '--from': from } as CSSProperties} />
                {place([x, y]).map((value) => (
                  <span key={value}>{value}</span>
                ))}
              </div>
            )
          })}
          <small>{survey.length - rows.length} more rows</small>
        </div>
      </>
    )}
  </Walkthrough>
)

// The corner of the grove that a person marks. The training window around it is 110 by 66.
const byHand = ([x, y]: Point) => x < 110 && y < 67
const hands = grove.filter(byHand)
// The window is cut into squares of 44, each half over the last. Most of them teach the model.
const tiles = [0, 22].flatMap((y) => [0, 22, 44, 66].map((x): Point => [x, y]))
const checks = [2, 5]
// The model is saved each time its score beats all the rounds before it.
const bests = scores.filter(([, y], i) => scores.slice(0, i).every(([, before]) => y < before))
const best = bests[bests.length - 1]
// Each run is kept in a folder named for the time it was trained.
const runs = ['22-10-4-16-20', '22-9-27-11-5', '22-9-14-9-42']

const training: Step[] = [
  {
    name: 'Label',
    status: 'palm',
    tool: 'aim',
    count: hands.length,
    label: 'marked by hand',
    note: 'Mark a few trees by hand, then draw a box around them to train on.',
  },
  {
    name: 'Cut',
    status: 'cutting tiles',
    tool: 'auto',
    count: tiles.length,
    label: 'overlapping tiles',
    note: 'The box is cut into overlapping tiles. Six teach the model, two check it.',
  },
  {
    name: 'Train',
    status: 'training',
    tool: 'auto',
    count: 1,
    label: 'model kept of 100',
    note: 'DeepLabV3+ trains for 100 rounds, and only the best-scoring one is kept.',
  },
  {
    name: 'Pick',
    status: 'model loaded',
    tool: 'auto',
    count: runs.length,
    label: 'models to pick from',
    note: 'The new model loads by itself, or open one from an earlier run.',
  },
  {
    name: 'Find',
    status: 'detect',
    tool: 'auto',
    count: grove.length - hands.length,
    label: 'found by the model',
    note: 'Draw a box on the rest. The model maps where trees are likely, then marks each.',
  },
]
const Grove = () => <image href={work + 'labelae-grove.svg'} width="220" height="134" />
const Training = () => (
  <div className="labelae-panel labelae-training">
    <div className="labelae-fields">
      <div>
        Input <b>512</b>
      </div>
      <div>
        Epoch <b>100</b>
      </div>
      <div>
        Batch <b>2</b>
      </div>
      <strong>TRAIN</strong>
    </div>
    <svg viewBox="0 0 180 52">
      <path className="labelae-grid" d="M4 4H176M4 19H176M4 34H176M4 49H176" />
      <path className="labelae-curve" pathLength="1" d={'M' + scores.join('L')} />
      {bests.map(([cx, cy]) => (
        <circle
          key={cx}
          className="labelae-best"
          data-last={cx === best[0]}
          {...{ cx, cy }}
          r={cx === best[0] ? 3.4 : 1.5}
          style={delay(0.35 + ((cx - 4) / 172) * 1.8)}
        />
      ))}
    </svg>
    <em style={{ left: (best[0] / 180) * 100 + '%' }}>best score</em>
    <small>DeepLabV3+</small>
    <small>epoch 100</small>
  </div>
)
const Runs = () => (
  <div className="labelae-panel labelae-runs">
    <small>run</small>
    {runs.map((run, i) => (
      <div key={run}>
        <i />
        <span>
          <b>{run}</b>model_best
        </span>
        {i === 0 && <em>new</em>}
      </div>
    ))}
  </div>
)
const Train = () => (
  <Walkthrough title="Trained inside the app" label="Training step" steps={training}>
    {(index) => (
      <>
        <svg className="labelae-map" viewBox="0 0 220 134" preserveAspectRatio="xMinYMin slice">
          <radialGradient id="labelae-heat">
            <stop stopColor="#fff" />
            <stop offset=".45" stopColor="#ffd9f2" stopOpacity=".85" />
            <stop offset="1" stopColor="#ffb3e6" stopOpacity="0" />
          </radialGradient>
          <Grove />
          {grove.map(([cx, cy], i) => (
            <g key={i}>
              {!byHand([cx, cy]) && (
                <circle
                  className="labelae-heat"
                  {...{ cx, cy }}
                  r="13"
                  style={delay(0.5 + Math.hypot(cx, cy) / 400)}
                />
              )}
              <circle
                className="labelae-ring"
                data-on={index === 4 || byHand([cx, cy])}
                {...{ cx, cy }}
                r="10"
                style={delay(1.5 + Math.hypot(cx, cy) / 320)}
              />
            </g>
          ))}
        </svg>
        <div className="labelae-part">
          <div className="labelae-tile" />
        </div>
        <div className="labelae-tray">
          {tiles.map(([x, y], i) => (
            <svg
              key={i}
              viewBox={`${x} ${y} 44 44`}
              data-check={checks.includes(i)}
              style={delay(0.55 + i * 0.28)}
            >
              <Grove />
              {hands.map(([cx, cy]) => (
                <circle key={cx} {...{ cx, cy }} r="4.5" />
              ))}
            </svg>
          ))}
        </div>
        <Training />
        <Runs />
        <div className="labelae-region" />
      </>
    )}
  </Walkthrough>
)

const slides = [Modes, Survey, Train]
export function LabelaeStories() {
  return <Stories id="labelae" label="How Labelae Studio works" slides={slides} />
}
