import type { CSSProperties, ReactNode } from 'react'
import { useState } from 'react'
import { Note, Options, Stories } from './EvidenceVisual'
import {
  batch,
  defectScores,
  goodScores,
  loss,
  lossAt,
  oddScores,
  parts,
  seen,
  trainedDefects,
  trainedGood,
} from './inspectionData'

// Every picture is rendered from a made-up board, and every number is an example. No factory
// photos, records or results are included.
const picture = (name: string) => import.meta.env.BASE_URL + 'work/inspection-' + name + '.webp'

// One corner of a board under two lights. The colored one shows the pin without solder.
export function InspectionCover() {
  return (
    <div className="cover demo inspection" aria-hidden="true">
      <div className="inspection-sweep">
        <img src={picture('side')} alt="" loading="lazy" />
        <img src={picture('color')} alt="" loading="lazy" />
        <u />
        <i />
      </div>
    </div>
  )
}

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
      <div className={'proof-scene inspection-' + scene} data-step={step} aria-hidden="true">
        {children(step)}
      </div>
      <Options label={label} options={views.map(({ name }) => name)} index={step} select={select} />
      <Note title={title}>{views[step].note}</Note>
    </>
  )
}

// Pictures in one place, of which one is shown.
function Fade({ names, shown }: { names: string[]; shown: number }) {
  return names.map((name, i) => <img key={name} src={picture(name)} alt="" data-on={i === shown} />)
}

function Count({ value, children }: { value: number; children: string }) {
  return (
    <div className="inspection-count">
      <b>{value}</b>
      <span>{children}</span>
    </div>
  )
}

function Record() {
  return (
    <Slide
      scene="record inspection-plate"
      title="The machine’s record"
      label="Part of the record"
      views={[
        {
          name: 'Photo',
          note: 'An inspection machine photographs the solder on every board.',
        },
        {
          name: 'Record',
          note: 'For each part it doubts, it writes down what, where and why.',
        },
        {
          name: 'Part',
          note: 'The API joins the two, so every flagged part has its own picture.',
        },
      ]}
    >
      {() => (
        <>
          <div className="inspection-view">
            <div className="inspection-shot" />
            <div className="inspection-hit" />
          </div>
          <dl>
            <div>
              <dt>Part</dt>
              <dd>C14</dd>
            </div>
            <div>
              <dt>Machine says</dt>
              <dd>Missing part</dd>
            </div>
            <div>
              <dt>Corners</dt>
              <dd>506, 458 to 1031, 743</dd>
            </div>
          </dl>
        </>
      )}
    </Slide>
  )
}

const lamps = [
  { angle: 70, color: '#ff7a6e' },
  { angle: 42, color: '#7ff0a0' },
  { angle: 13, color: '#8a8cff' },
]
function Lights() {
  return (
    <Slide
      scene="lights inspection-plate"
      title="One part, three lights"
      label="Light"
      views={[
        {
          name: 'Solder',
          note: 'Colored lamps turn slope into color: flat is red, steep is blue.',
        },
        {
          name: 'Even',
          note: 'Even light shows the part as you’d see it, markings and all.',
        },
        {
          name: 'Low',
          note: 'Light from the side picks out edges and leaves flat metal dark.',
        },
      ]}
    >
      {(step) => (
        <>
          <Fade names={['solder', 'uniform', 'low']} shown={step} />
          <svg className="inspection-rig" viewBox="0 0 100 58">
            <path className="inspection-dome" d="M10 46a40 40 0 0 1 80 0" />
            {lamps.flatMap(({ angle, color }) =>
              [-1, 1].map((side) => {
                const turn = (angle * Math.PI) / 180
                const x = 50 + side * 40 * Math.cos(turn)
                const y = 46 - 40 * Math.sin(turn)
                return (
                  <g
                    key={side * angle}
                    data-on={step < 2 || angle === 13}
                    style={{ '--lamp': step ? '#fff' : color } as CSSProperties}
                  >
                    <path d={`M${x} ${y}L50 45`} />
                    <circle cx={x} cy={y} r="4.4" />
                  </g>
                )
              }),
            )}
            <path className="inspection-floor" d="M4 52h92" />
            <rect x="39" y="43" width="22" height="9" rx="1.5" />
          </svg>
        </>
      )}
    </Slide>
  )
}

// Where the known good part and the part in question land on the map.
const landings = [
  { home: [60, 133], here: [76, 126], verdict: 'Close match' },
  { home: [60, 133], here: [137, 96], verdict: 'Too far' },
  { home: [134, 160], here: [145, 153], verdict: 'Close match' },
]
const place = ([x, y]: number[]) => ({ translate: x / 10 + 'em ' + y / 10 + 'em' })
function Compare() {
  return (
    <Slide
      scene="map inspection-plate"
      title="Next to a good one"
      label="Part to compare"
      views={[
        {
          name: 'Good',
          note: 'The model turns photos into a map, where parts that look alike sit together.',
        },
        {
          name: 'Defect',
          note: 'One end has no solder, so it lands far from every good part.',
        },
        {
          name: 'New type',
          note: 'It learned to compare, so it can judge types it hasn’t seen.',
        },
      ]}
    >
      {(step) => (
        <>
          <Fade names={['map', 'map-new']} shown={step === 2 ? 1 : 0} />
          <svg viewBox="0 0 246 192">
            {seen.map(([x, y]) => (
              <circle key={x + ' ' + y} cx={x} cy={y} r="1.75" />
            ))}
            {landings.map(({ home, here }, i) => (
              <g key={i} data-on={i === step}>
                <path d={`M43 61L${home}M203 61L${here}`} />
                <path className="inspection-gap" d={`M${home}L${here}`} />
              </g>
            ))}
          </svg>
          <small style={{ left: '7.1em' }}>Capacitors</small>
          <small style={{ left: '24.4em' }}>Resistors</small>
          <small style={{ left: '16em', top: '21em' }} data-on={step === 2}>
            LEDs
          </small>
          <i style={place(landings[step].home)} />
          <i className="inspection-here" style={place(landings[step].here)} />
          <figure>
            <Fade names={['golden', 'led-golden']} shown={step === 2 ? 1 : 0} />
            <figcaption>Known good</figcaption>
          </figure>
          <figure className="inspection-mine">
            <Fade names={['pass', 'fail', 'led']} shown={step} />
            <figcaption>This part</figcaption>
          </figure>
          <strong>{landings[step].verdict}</strong>
        </>
      )}
    </Slide>
  )
}

const pieces = [0, 1, 2, 3, 4]
function Strip({ name }: { name: string }) {
  return (
    <div className="inspection-strip">
      {pieces.map((i) => (
        <div
          key={i}
          data-odd={name === 'strip' && i === 3}
          style={
            {
              '--i': i,
              backgroundImage: `url(${picture(name)})`,
              backgroundPosition: i * 25 + '% 0',
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
function Pieces() {
  return (
    <Slide
      scene="long"
      title="Long parts go in pieces"
      label="How the part is read"
      views={[
        {
          name: 'Whole',
          note: 'Squeezed to fit the model, a long connector loses its detail.',
        },
        {
          name: 'Pieces',
          note: 'Cut up, each piece is compared with the same piece of a good one.',
        },
      ]}
    >
      {(step) => (
        <>
          <small>Known good</small>
          <Strip name="strip-golden" />
          <small>This part</small>
          <Strip name="strip" />
          <div className="inspection-close" data-on={step === 0}>
            <img src={picture('strip')} alt="" />
            <span>
              What the model
              <br />
              gets to see
            </span>
          </div>
          <div className="inspection-close" data-on={step === 1}>
            <div />
            <span>
              Two pins joined
              <br />
              by solder
            </span>
          </div>
        </>
      )}
    </Slide>
  )
}

// A tile of the picture sheet, five across and three down.
const tile = (i: number) => ({
  backgroundPosition: (i % 5) * 25 + '% ' + Math.floor(i / 5) * 50 + '%',
})
function Rare() {
  return (
    <Slide
      scene="rare"
      title="Defects are rare"
      label="Training data"
      views={[
        {
          name: 'All parts',
          note: 'Almost every photo shows a good part, so there are few defects to learn from.',
        },
        {
          name: 'One batch',
          note: 'Defects are drawn more often, so training keeps seeing them.',
        },
      ]}
    >
      {(step) => (
        <>
          {[parts, batch].map((tiles, i) => (
            <div key={i} className="inspection-tiles" data-on={i === step}>
              {tiles.map((number, j) => (
                <i key={j} data-odd={number === 3} style={tile(number)} />
              ))}
            </div>
          ))}
          <Count value={[1, 3][step]}>
            {['defect among 112 parts', 'defects in a batch of 32'][step]}
          </Count>
        </>
      )}
    </Slide>
  )
}

function Dots({ points, step, defect }: { points: number[][][]; step: number; defect?: boolean }) {
  return points.map((stops, i) => (
    <circle
      key={i}
      className="inspection-dot"
      data-defect={defect}
      r={defect ? 3.3 : 2.7}
      style={at(stops[step])}
    />
  ))
}
const at = ([x, y]: number[]) => ({ translate: x + 'px ' + y + 'px' })
function Learn() {
  return (
    <Slide
      scene="learn inspection-plate"
      title="Learning what’s close"
      label="Training progress"
      views={[
        {
          name: 'Start',
          note: 'Before training, good parts and defects land all over.',
        },
        {
          name: 'Early',
          note: 'Training pulls good parts in and pushes defects out.',
        },
        {
          name: 'Trained',
          note: 'Now there’s a gap, and even parts it never saw land where they should.',
        },
      ]}
    >
      {(step) => (
        <>
          <svg viewBox="0 0 246 192">
            <circle className="inspection-near" cx="123" cy="71" r="34" />
            <Dots points={trainedGood} step={step} />
            <Dots points={trainedDefects} step={step} defect />
            <circle cx="123" cy="71" r="4.2" fill="#fff" />
            <path d="M0 143h246" stroke="#ffffff1f" />
            <path d={loss} stroke="#a9a6ff" strokeWidth="1.8" />
            <circle className="inspection-now" r="3.6" style={at(lossAt[step])} />
          </svg>
          <ul>
            <li data-kind="known">Known good</li>
            <li>Good</li>
            <li data-kind="defect">Defect</li>
          </ul>
          <small>
            Training
            <br />
            loss
          </small>
        </>
      )}
    </Slide>
  )
}

function Improve() {
  return (
    <Slide
      scene="improve"
      title="Look, fix, train again"
      label="Training round"
      views={[
        {
          name: 'Score',
          note: 'After each round, every part gets a score. Two are out of place.',
        },
        {
          name: 'Look',
          note: 'One was labeled wrong. The other has a look the model rarely saw.',
        },
        {
          name: 'Fix',
          note: 'The label is fixed, and the rare look gets more examples.',
        },
        {
          name: 'Retrain',
          note: 'The next round separates them, and the search starts again.',
        },
      ]}
    >
      {(step) => {
        const round = step === 3 ? 1 : 0
        const fixed = step > 1
        return (
          <>
            <div className="inspection-scores">
              <svg viewBox="0 0 246 92">
                <path className="inspection-cutoff" d="M123 9v62" />
                {goodScores.map((stops, i) => (
                  <circle key={i} className="inspection-dot" r="2.9" style={at(stops[round])} />
                ))}
                {defectScores.map((stops, i) => (
                  <circle
                    key={i}
                    className="inspection-dot"
                    data-defect
                    r="2.9"
                    style={at(stops[round])}
                  />
                ))}
                {oddScores.map((stops, i) => (
                  <circle
                    key={i}
                    className="inspection-dot"
                    data-odd
                    data-defect={i === 1 && !fixed}
                    r="2.9"
                    style={at(stops[round])}
                  />
                ))}
                <path d="M14 71h218" stroke="#ffffff40" />
              </svg>
              <span>Close match</span>
              <span className="inspection-cutoff">Cutoff</span>
              <span>Far apart</span>
              <ul>
                <li>Good</li>
                <li data-kind="defect">Defect</li>
              </ul>
              <Count value={round ? 0 : 2}>
                {round ? 'out of place in round 2' : 'out of place in round 1'}
              </Count>
            </div>
            <figure>
              <img src={picture('pass')} alt="" />
              <figcaption data-on={!fixed} data-kind="defect">
                Marked as a defect
              </figcaption>
              <figcaption data-on={fixed} data-kind="good">
                Label fixed: good
              </figcaption>
            </figure>
            <figure>
              {[0, 1, 2].map((i) => (
                <img key={i} src={picture('rare')} alt="" data-on={fixed || i === 2} />
              ))}
              <figcaption data-on={!fixed}>Good, but a rare look</figcaption>
              <figcaption data-on={fixed} data-kind="good">
                More like it added
              </figcaption>
            </figure>
          </>
        )
      }}
    </Slide>
  )
}

const flagged = Array.from({ length: 15 }, (_, i) => i)
const defects = [3, 7, 10]
function Recheck() {
  return (
    <Slide
      scene="queue"
      title="Fewer parts to check"
      label="Parts to check"
      views={[
        {
          name: 'Flagged',
          note: 'The machine plays it safe, so many good parts get flagged too.',
        },
        {
          name: 'Rechecked',
          note: 'Close matches are cleared, and people look at what’s left.',
        },
      ]}
    >
      {(step) => (
        <>
          {flagged.map((i) => (
            <div
              key={i}
              data-cleared={step === 1 && !defects.includes(i)}
              style={{ '--wait': ((i % 5) + Math.floor(i / 5)) * 45 + 'ms' } as CSSProperties}
            >
              <i style={tile(i)} />
              <svg viewBox="0 0 24 24">
                <path d="m6 12.5 4 4 8-9" />
              </svg>
            </div>
          ))}
          <Count value={[15, 3][step]}>
            {['flagged by the machine', 'left to check by hand'][step]}
          </Count>
        </>
      )}
    </Slide>
  )
}

const slides = [Record, Lights, Compare, Pieces, Rare, Learn, Improve, Recheck]
export function InspectionStories() {
  return <Stories id="inspection" label="How iVIT AOI rechecks a board" slides={slides} />
}
