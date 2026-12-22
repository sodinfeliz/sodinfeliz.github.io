import { useState, type CSSProperties } from 'react'
import { Note, Options, Stories } from './EvidenceVisual'

// Synthetic examples only. No training results or board images are included.

type Point = [number, number]
const line = (points: Point[]) =>
  'M' + points.map(([x, y]) => x.toFixed(2) + ' ' + y.toFixed(2)).join('L')

// The entry: every line of a training log stands up and is cut at its own loss.
const log = [
  0.92, 0.78, 0.66, 0.57, 0.5, 0.44, 0.4, 0.365, 0.335, 0.31, 0.29, 0.28, 0.295, 0.32, 0.35, 0.385,
  0.41,
]
const lowest = log.indexOf(Math.min(...log))
// In em. The sheet is as big as the card, 25 by 20.1, and its lines are 1.5 wide.
const height = (loss: number) => 1.6 + loss * 16.4
const cuts = log.map((loss, i): Point => [0.5 + i * 1.5, 20.1 - height(loss)])
// A smooth curve through the cuts, run past both edges of the card.
const loss = [[-1, 0.8] as Point, ...cuts, [26, 11.3] as Point].flatMap(([x, y], i, all) => {
  const next = all[i + 1]
  if (!next) return [[x, y] as Point]
  const before = all[i - 1] ?? [x, y]
  const after = all[i + 2] ?? next
  return Array.from({ length: 8 }, (_, step): Point => {
    const t = step / 8
    const at = (axis: 0 | 1) => {
      const from = [x, y][axis]
      const to = next[axis]
      return (
        (1 - t) ** 3 * from +
        3 * t * (1 - t) ** 2 * (from + (to - before[axis]) / 6) +
        3 * t * t * (1 - t) * (to - (after[axis] - from) / 6) +
        t ** 3 * to
      )
    }
    return [at(0), at(1)]
  })
})
const underLoss = `polygon(${loss.map(([x, y]) => `${x.toFixed(2)}em ${y.toFixed(2)}em`).join()}, 26em 21em, -1em 21em)`
export function TaoCover() {
  const [x] = cuts[lowest]
  return (
    <div className="cover demo tao" aria-hidden="true">
      <div className="log-desk" style={{ '--best': x + 'em' } as CSSProperties}>
        <div className="log-sheet">
          <div className="log-lines" style={{ clipPath: underLoss }}>
            {log.map((value, i) => (
              <div
                key={i}
                data-best={i === lowest}
                style={{ '--k': i, height: height(value) + 1.3 + 'em' } as CSSProperties}
              >
                <span>
                  {`{"epoch": ${i + 1}, "val_loss": ${value.toFixed(2)}, "step": ${(i + 1) * 480}, "lr": 0.0005}`}
                </span>
              </div>
            ))}
          </div>
          <svg viewBox="0 0 25 20.1" fill="none">
            <path d={line(loss)} />
            <path d={line(loss)} />
          </svg>
          <i style={{ top: cuts[lowest][1] + 'em' }} />
        </div>
        <div className="log-best">
          Best epoch
          <strong>{lowest + 1}</strong>
        </div>
      </div>
    </div>
  )
}

const parts: [string, number][] = [
  ['Capacitor', 412],
  ['Resistor', 366],
  ['Connector', 188],
  ['Chip', 124],
  ['LED', 70],
]
function Parts() {
  return parts.map(([name, count], i) => {
    const width = (count / parts[0][1]) * 72
    return (
      <g key={name} transform={`translate(0 ${i * 20})`}>
        <text x="42" y="14" textAnchor="end">
          {name}
        </text>
        <path fill="#6a4fd0" d={`M47 5h${width}a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H47z`} />
        <text className="tao-key" x={width + 53} y="14">
          {count}
        </text>
      </g>
    )
  })
}

const training = [
  0.86, 0.66, 0.53, 0.44, 0.37, 0.31, 0.27, 0.23, 0.2, 0.18, 0.16, 0.15, 0.13, 0.12, 0.11, 0.1,
]
const validation = [
  0.8, 0.62, 0.5, 0.43, 0.37, 0.33, 0.3, 0.27, 0.25, 0.24, 0.22, 0.21, 0.22, 0.24, 0.25, 0.27,
]
const best = validation.indexOf(Math.min(...validation))
function Loss() {
  const place = (loss: number, i: number): Point => [6 + i * 6.6, 96 - loss * 98]
  const [x, y] = place(validation[best], best)
  return (
    <>
      <path d="M4 96h104" stroke="#c8c1de" />
      <path d={line(training.map(place))} stroke="#8a80ad" strokeWidth="1.8" />
      <path d={line(validation.map(place))} stroke="#6a4fd0" strokeWidth="2.2" />
      <path d={`M${x} 40v56`} stroke="#6a4fd0" strokeDasharray="2 3" />
      <circle cx={x} cy={y} r="3.6" fill="#fbfaff" stroke="#6a4fd0" strokeWidth="2.2" />
      <text className="tao-key" x={x} y="34" textAnchor="middle">
        Epoch {best + 1}
      </text>
      <text x="110" y="72">
        Validation
      </text>
      <text x="110" y="89">
        Training
      </text>
    </>
  )
}

// Share of good boards stopped, then share of defects caught.
const curve: Point[] = [
  [0, 0],
  [0, 0.64],
  [0.02, 0.72],
  [0.05, 0.82],
  [0.07, 0.9],
  [0.2, 0.92],
  [0.24, 1],
  [1, 1],
]
const area = curve
  .slice(1)
  .reduce((sum, [x, y], i) => sum + ((x - curve[i][0]) * (y + curve[i][1])) / 2, 0)
function Roc() {
  const path = line(curve.map(([x, y]) => [16 + x * 100, 84 - y * 78]))
  return (
    <>
      <path d="M16 6v78h100" stroke="#c8c1de" />
      <path d="M16 84 116 6" stroke="#c8c1de" strokeDasharray="2 3" />
      <path d={path + 'V84H16z'} fill="#6a4fd018" />
      <path d={path} stroke="#6a4fd0" strokeWidth="2.2" />
      <text x="66" y="95" textAnchor="middle">
        False calls
      </text>
      <text transform="translate(9 45) rotate(-90)" textAnchor="middle">
        Caught
      </text>
    </>
  )
}

const files = [
  {
    name: 'Dataset',
    file: 'dataset.csv',
    raw: `input,golden,label
C12/001,C12/ref,PASS
C12/002,C12/ref,PASS
C14/001,C14/ref,PASS
R03/001,R03/ref,PASS
R03/002,R03/ref,NG
U02/001,U02/ref,PASS
U02/002,U02/ref,PASS
J01/001,J01/ref,PASS
L05/001,L05/ref,NG`,
    title: 'Images per part',
    Graph: Parts,
    facts: [
      ['Images', parts.reduce((sum, [, count]) => sum + count, 0).toLocaleString('en-US')],
      ['Defects', '4%'],
    ],
    note: 'What the model learned from, and how few defects there are.',
  },
  {
    name: 'Training',
    file: 'status.json',
    raw: [9, 10, 11, 12]
      .map(
        (i) =>
          `{"epoch": ${i + 1},\n "loss": ${training[i].toFixed(2)},\n "val_loss": ${validation[i].toFixed(2)}}`,
      )
      .join('\n'),
    title: 'Loss by epoch',
    Graph: Loss,
    facts: [
      ['Best epoch', String(best + 1)],
      ['Loss', validation[best].toFixed(2)],
    ],
    note: 'The log becomes a curve, with the best epoch marked.',
  },
  {
    name: 'Scores',
    file: 'inference.csv',
    raw: `object,label,score
C12,PASS,0.04
C14,PASS,0.09
R03,PASS,0.12
U02,NG,0.71
R07,PASS,0.06
J01,PASS,0.22
C18,PASS,0.03
L05,NG,0.58
R11,PASS,0.11`,
    title: 'Every cutoff at once',
    Graph: Roc,
    facts: [
      ['Area', area.toFixed(2)],
      ['Images', '232'],
    ],
    note: 'One score per image becomes the trade-off across every cutoff.',
  },
]
function Report() {
  const [index, select] = useState(0)
  const { name, file, raw, title, Graph, facts, note } = files[index]
  return (
    <>
      <div className="proof-scene">
        <div className="tao-file">
          <b>{file}</b>
          <pre>{raw}</pre>
        </div>
        <div className="tao-pages">
          <div className="tao-page">
            {/* The key replays the entrance for each section. */}
            <div key={name}>
              <h4>{name}</h4>
              <div>{title}</div>
              <svg viewBox="0 0 150 104" fill="none" strokeLinejoin="round" aria-hidden="true">
                <Graph />
              </svg>
              <div className="tao-facts">
                {facts.map(([label, value]) => (
                  <div key={label}>
                    {label}
                    <strong>{value}</strong>
                  </div>
                ))}
              </div>
            </div>
            <div className="tao-sections" aria-hidden="true">
              {files.map((section, i) => (
                <i key={section.name} data-current={i === index} />
              ))}
            </div>
          </div>
        </div>
      </div>
      <Options
        label="Report section"
        options={files.map((section) => section.name)}
        index={index}
        select={select}
      />
      <Note title="Three files, one report">{note}</Note>
    </>
  )
}

// One dot a board. Each entry is how many boards score in that step of 0.05.
const good = [5, 8, 7, 4, 3, 1, 1, 1]
const defects = [0, 0, 0, 0, 1, 0, 1, 0, 1, 0, 2, 0, 2, 1, 0, 1, 1]
const count = (steps: number[]) => steps.reduce((sum, n) => sum + n, 0)
const cutoffs = [
  { name: 'Low', step: 4, note: 'Nothing slips through, but six good boards are stopped.' },
  { name: 'Middle', step: 6, note: 'Fewer good boards are stopped, and one defect gets past.' },
  { name: 'High', step: 8, note: 'No good board is stopped, but two defects get past.' },
]
function Cutoff() {
  const [index, select] = useState(0)
  const { step, note } = cutoffs[index]
  const boards = (kind: 'good' | 'defect', steps: number[]) =>
    steps.flatMap((n, x) =>
      Array.from({ length: n }, (_, y) => (
        <i
          key={kind + x + '-' + y}
          data-kind={kind}
          data-wrong={x >= step === (kind === 'good')}
          style={{ '--x': x, '--y': y } as CSSProperties}
        />
      )),
    )
  return (
    <>
      <div className="proof-scene">
        <div className="tao-plot" style={{ '--cutoff': step } as CSSProperties}>
          <div aria-hidden="true">
            {boards('good', good)}
            {boards('defect', defects)}
          </div>
          <div className="tao-axis" />
          <div className="tao-cutoff">Cutoff</div>
          <div className="tao-legend">
            <span data-kind="good">Good boards</span>
            <span data-kind="defect">Defects</span>
          </div>
          <small>Like the reference</small>
          <small>Different</small>
        </div>
        <div className="tao-counts">
          <div>
            Good boards stopped
            <strong>
              {count(good.slice(step))} <small>of {count(good)}</small>
            </strong>
          </div>
          <div>
            Defects caught
            <strong>
              {count(defects.slice(step))} <small>of {count(defects)}</small>
            </strong>
          </div>
        </div>
      </div>
      <Options
        label="Cutoff"
        options={cutoffs.map(({ name }) => name)}
        index={index}
        select={select}
      />
      <Note title="Where to set the cutoff">{note}</Note>
    </>
  )
}

type Fault = 'missing' | 'light' | 'bridge'
const pins = [28, 45, 62, 79]
function Board({ fault, label }: { fault?: Fault; label: string }) {
  return (
    <svg
      viewBox="-3 -19 122 122"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      strokeLinejoin="round"
      role="img"
      aria-label={label}
    >
      <path fill="#1c5a4c" d="M-10-30h140v150H-10z" />
      <path
        stroke="#2f7d69"
        strokeWidth="4"
        d="M-10 6h30l12 16M49-30v50M66-30v50M130 4H98L84 22M-10 104h34l9-9M49 120V96M66 120V96M130 102H94l-10-7"
      />
      <rect x="15" y="14" width="86" height="88" rx="2" stroke="#d6ebe2" opacity=".55" />
      {pins.map((x) => (
        <g key={x}>
          <rect x={x} y="19" width="9" height="15" rx="1.5" fill="#d9c08a" />
          <rect x={x} y="82" width="9" height="15" rx="1.5" fill="#d9c08a" />
        </g>
      ))}
      {fault !== 'missing' && (
        <>
          {pins.map((x) => (
            <g key={x} fill="#e6eaee">
              <rect x={x + 1.5} y="24" width="6" height="14" rx="1" />
              <rect x={x + 1.5} y="78" width="6" height="14" rx="1" />
            </g>
          ))}
          <rect x="21" y="35" width="74" height="46" rx="3" fill="#20232b" />
          <rect x="21" y="35" width="74" height="4" rx="2" fill="#3b404c" />
          <circle cx="30" cy="72" r="3" fill="#4a505e" />
          <text x="58" y="62" textAnchor="middle">
            A4 07
          </text>
        </>
      )}
      {fault === 'bridge' && (
        <>
          <path
            fill="#f3f6f8"
            stroke="#8b98a1"
            strokeWidth="1.2"
            d="M44 85c2-4 8-1 13.5-1S69 81 72 85v7c-3 4-9 1-14.5 1S46 96 44 92z"
          />
          <path stroke="#fff" strokeWidth="2" strokeLinecap="round" d="M50 87h13" />
        </>
      )}
      {fault === 'light' && (
        <>
          <radialGradient id="tao-light" cx=".72" cy=".2" r="1">
            <stop stopColor="#fffbe8" stopOpacity=".92" />
            <stop offset=".5" stopColor="#fff3c4" stopOpacity=".42" />
            <stop offset="1" stopColor="#ffedb0" stopOpacity=".12" />
          </radialGradient>
          <path fill="url(#tao-light)" d="M-10-30h140v150H-10z" />
        </>
      )}
    </svg>
  )
}

const limit = 0.3
const cases: {
  name: string
  fault: Fault
  score: number
  good: boolean
  look: string
  note: string
}[] = [
  {
    name: 'Clear defect',
    fault: 'missing',
    score: 0.81,
    good: false,
    look: 'A board with its chip missing',
    note: 'The highest-scoring defect. The part is missing.',
  },
  {
    name: 'False call',
    fault: 'light',
    score: 0.38,
    good: true,
    look: 'A good board under a bright light',
    note: 'The highest-scoring good board. Only the light is different.',
  },
  {
    name: 'Missed defect',
    fault: 'bridge',
    score: 0.22,
    good: false,
    look: 'A board with solder joining two pins',
    note: 'The lowest-scoring defect. Solder joins two of the pins.',
  },
]
function Cases() {
  const [index, select] = useState(0)
  const { name, fault, score, good, look, note } = cases[index]
  return (
    <>
      <div className="proof-scene">
        <figure className="tao-board">
          <Board label="A good board with its chip in place" />
          <figcaption>Reference</figcaption>
        </figure>
        <figure key={name} className="tao-board">
          <Board fault={fault} label={look} />
          <figcaption>This board</figcaption>
        </figure>
        <div className="tao-score">
          <div>
            Score <strong>{score.toFixed(2)}</strong>
          </div>
          <div className="tao-level">
            <u style={{ width: score * 100 + '%' }} />
            <span style={{ left: limit * 100 + '%' }}>Cutoff</span>
          </div>
          <dl>
            {(
              [
                ['Actual', good],
                ['Model says', score < limit],
              ] as const
            ).map(([label, isGood]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd data-kind={isGood ? 'good' : 'defect'}>{isGood ? 'Good' : 'Defect'}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <Options
        label="Board"
        options={cases.map(({ name }) => name)}
        index={index}
        select={select}
      />
      <Note title="Boards worth a look">{note}</Note>
    </>
  )
}

const slides = [Report, Cutoff, Cases]
export function TaoStories() {
  return <Stories id="tao" label="How TaoAnalyzer works" slides={slides} />
}
