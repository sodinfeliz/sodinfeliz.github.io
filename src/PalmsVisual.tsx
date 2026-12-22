import { useEffect, useState, type CSSProperties } from 'react'
import { Note, Options, Stories } from './EvidenceVisual'
import { crowns, field, missed, touching } from './palmsField'
import { tiles } from './palmsTiles'

// The photo and the points are real. The cut-out crowns, their areas and the three mistakes are
// illustrations.
export function PalmsCover() {
  return (
    <div className="cover demo palms" aria-hidden="true">
      <div className="palms-wall">
        <div>
          {tiles.map(({ x, y, width, height, points }, i) => (
            <div
              key={i}
              className="palms-lot"
              style={
                {
                  '--x': x + 'em',
                  '--y': y + 'em',
                  '--delay': Math.hypot(x + width / 2, y + height / 2) / 28 + 's',
                  width: width + 'em',
                  height: height + 'em',
                } as CSSProperties
              }
            >
              <div className="palms-read">
                {points.map(([left, top]) => (
                  <i key={left + ' ' + top} style={{ left: left + 'em', top: top + 'em' }} />
                ))}
              </div>
              {i === 0 && (
                <div className="palms-total">
                  Palms found <b>{points.length}</b>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

const joins = [
  { name: 'Survey', note: 'One aerial survey is far too large for a model to read at once.' },
  { name: 'Tiles', note: 'The tiles overlap, so a palm cut by one edge is whole in the next.' },
  { name: 'Merged', note: 'Overlaps are averaged into one map, so no palm is counted twice.' },
]
function Tiles() {
  const [index, select] = useState(0)
  return (
    <>
      <div className="proof-scene palms-survey" data-step={index} aria-hidden="true">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="palms-tile"
            style={{ '--column': i % 3, '--row': Math.floor(i / 3) } as CSSProperties}
          >
            {i < 2 && <u />}
          </div>
        ))}
        <div className="palms-merged">
          <u />
        </div>
      </div>
      <Options
        label="Survey step"
        options={joins.map(({ name }) => name)}
        index={index}
        select={select}
      />
      <Note title="Cut up, then put back">{joins[index].note}</Note>
    </>
  )
}

const finds = [
  { name: 'Crowns', note: 'A count needs a single point for each tree, not a box around it.' },
  { name: 'Areas', note: 'The model marks the pixels that belong to a palm.' },
  {
    name: 'Points',
    note: 'Each area becomes its center. Crowns that touch are split with circles.',
  },
]
function Crowns() {
  const [index, select] = useState(0)
  const centers = [...crowns.map(({ center }) => center), ...touching.centers]
  return (
    <>
      <div className="proof-scene palms-plate palms-crowns" data-step={index} aria-hidden="true">
        <svg viewBox="0 0 150 117.07">
          <defs>
            <radialGradient id="palms-glow">
              <stop stopColor="#fff08a" stopOpacity=".95" />
              <stop offset="1" stopColor="#ffa01c" stopOpacity=".72" />
            </radialGradient>
          </defs>
          <g className="palms-areas" fill="url(#palms-glow)">
            {crowns.map(({ outline }) => (
              <path key={outline} d={outline} />
            ))}
            <path d={touching.outline} />
          </g>
          <g className="palms-centers">
            {touching.centers.map(([x, y]) => (
              <circle key={x} className="palms-split" cx={x} cy={y} r="14.5" />
            ))}
            {centers.map(([x, y]) => (
              <circle key={x + ' ' + y} className="palms-point" cx={x} cy={y} r="1.5" />
            ))}
          </g>
        </svg>
        <div className="palms-tag">Two crowns, one area</div>
      </div>
      <Options
        label="Detection step"
        options={finds.map(({ name }) => name)}
        index={index}
        select={select}
      />
      <Note title="One point per palm">{finds[index].note}</Note>
    </>
  )
}

const checks = [
  { name: 'By hand', note: 'Before, someone had to mark every palm in the survey.' },
  { name: 'Predicted', note: 'Now the points are already there. Click the three that need a fix.' },
  {
    name: 'Corrected',
    note: 'A few clicks finish the field, and every point has its place on the map.',
  },
]
const mistakes = [
  { name: 'Not a palm', action: 'Remove the point on the track', at: [207, 150] },
  ...missed.map((i) => ({ name: 'Missed', action: 'Add the missed palm', at: field[i] })),
]
const marked = 6
// Plate units to em.
const scale = 19.2 / 312
function Review() {
  const [index, choose] = useState(0)
  const [fixed, setFixed] = useState<number[]>([])
  const left = mistakes.length - fixed.length
  const select = (step: number) => {
    setFixed([])
    choose(step)
  }
  useEffect(() => {
    if (left) return
    const timer = setTimeout(() => select(2), 700)
    return () => clearTimeout(timer)
  }, [left])
  const [count, label] = [
    [field.length, 'palms to mark by hand'],
    [left, 'left to fix'],
    [field.length, 'palms, saved in map coordinates'],
  ][index]
  const shown = (i: number) => {
    if (index === 0) return i < marked
    const mistake = missed.indexOf(i)
    return index === 2 || mistake < 0 || fixed.includes(mistake + 1)
  }
  const [cursorX, cursorY] = field[marked - 1]
  return (
    <>
      <div className="proof-scene palms-plate palms-review" data-step={index}>
        <svg viewBox="0 0 399.75 312" aria-hidden="true">
          {field.map(([x, y], i) => (
            <g key={i} style={{ '--delay': fixed.length ? '0s' : x / 800 + 's' } as CSSProperties}>
              {index === 0 && i >= marked && (
                <circle className="palms-todo" cx={x} cy={y} r="8.5" />
              )}
              <circle className="palms-point" data-shown={shown(i)} cx={x} cy={y} r="3.4" />
            </g>
          ))}
          <circle
            className="palms-point"
            data-shown={index === 1 && !fixed.includes(0)}
            cx={mistakes[0].at[0]}
            cy={mistakes[0].at[1]}
            r="3.4"
          />
          {mistakes.map(({ at: [x, y] }, i) => (
            <circle
              key={i}
              className="palms-ring"
              data-kind={i === 0 ? 'wrong' : fixed.includes(i) || index === 2 ? 'added' : 'missed'}
              data-shown={i === 0 ? index === 1 && !fixed.includes(0) : index > 0}
              cx={x}
              cy={y}
              r="12"
            />
          ))}
          {index === 0 && (
            <path
              className="palms-cursor"
              transform={`translate(${cursorX + 1} ${cursorY + 1})`}
              d="M0 0v19l5-4.5 3.5 7.5 3.5-1.5-3.5-7.5h6.5z"
            />
          )}
        </svg>
        {mistakes.map(({ name, action, at: [x, y] }, i) => (
          <button
            key={i}
            type="button"
            className="palms-fix"
            data-kind={i === 0 ? 'wrong' : 'missed'}
            aria-label={action}
            disabled={index !== 1 || fixed.includes(i)}
            style={{ '--x': x * scale + 'em', '--y': y * scale + 'em' } as CSSProperties}
            onClick={() => setFixed([...fixed, i])}
          >
            <span>{name}</span>
          </button>
        ))}
        <div className="palms-count">
          <b>{count}</b> {label}
        </div>
      </div>
      <Options
        label="Labeling step"
        options={checks.map(({ name }) => name)}
        index={index}
        select={select}
      />
      <Note title="Fix a few, not all">{checks[index].note}</Note>
    </>
  )
}

const slides = [Tiles, Crowns, Review]
export function PalmsStories() {
  return <Stories id="palms" label="How oil palm detection works" slides={slides} />
}
