import { useState, type CSSProperties } from 'react'
import { Note, Options, Stories } from './EvidenceVisual'

// Synthetic examples only. No client documents or measured results are included.
// Each letter of the word is damaged in one way. `level` is its made-up reading, in percent.
const slips = [
  { letter: 's', name: 'Clear', level: 84, shift: -1.1 },
  { letter: 'c', name: 'Blurred', level: 24, shift: 0.9 },
  { letter: 'a', name: 'Faint', level: 30, shift: -0.5 },
  { letter: 'n', name: 'Too small', level: 18, shift: 1.3 },
]
// The letter n in 8 by 8 pixels, from 0 for paper to 3 for full ink.
const coarse = '3312332033322331331002323300013233000132330001323300013233000132'
export function QualityCover() {
  return (
    <div className="cover demo quality" aria-hidden="true">
      <div className="slip-desk">
        <svg width="0" height="0">
          <filter id="slip-worn" x="0" y="0" width="1" height="1">
            <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4" />
            <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -6 4.1" />
            <feComposite in="SourceGraphic" operator="in" />
          </filter>
        </svg>
        <div className="slip-row">
          {slips.map(({ letter, name, level, shift }, i) => (
            <div
              key={letter}
              className="slip"
              data-name={name}
              style={{ '--k': i, '--shift': shift + 'em', '--level': level + '%' } as CSSProperties}
            >
              <div className="slip-label">
                <span>{name}</span>
                {name !== 'Clear' && <span>Clear</span>}
              </div>
              {name === 'Too small' ? (
                <>
                  <div className="slip-grid" />
                  <svg className="slip-pixels" viewBox="0 0 8 8" shapeRendering="crispEdges">
                    {[...coarse].map((ink, n) => (
                      <path
                        key={n}
                        d={`M${n % 8} ${Math.floor(n / 8)}h1v1h-1z`}
                        fillOpacity={+ink / 3}
                      />
                    ))}
                  </svg>
                </>
              ) : (
                name !== 'Clear' && <b className="slip-damaged">{letter}</b>
              )}
              <b>{letter}</b>
              <div className="slip-ruler">
                <i />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

const lines = [
  'Birth certificate',
  'Alex Chen',
  'Born 8 March 1994',
  'Harbor City Hospital',
  'Mother: Robin Chen',
  'Registered in 1994',
]

const steps = [
  ['Scan', 'An upload mixes print with photos, stamps and handwriting.'],
  ['Text', 'It finds the lines that are clearly printed text.'],
  ['The rest', 'Everything else is left out, so it can’t skew the readings.'],
]
function Finding() {
  const [stage, select] = useState(0)
  return (
    <>
      <div className="proof-scene qc-find" data-stage={stage}>
        <div className="qc-page">
          {lines.map((line, i) => (
            <div key={line} style={{ '--k': i } as CSSProperties}>
              <span>{line}</span>
            </div>
          ))}
          <svg className="qc-photo" viewBox="0 0 40 48" aria-hidden="true">
            <path d="M0 0h40v48H0z" fill="#9fb4bf" />
            <circle cx="20" cy="19" r="8" fill="#5f7884" />
            <path d="M4 48c0-12 7-17 16-17s16 5 16 17z" fill="#5f7884" />
          </svg>
          <svg
            className="qc-stamp"
            viewBox="0 0 60 60"
            fill="none"
            stroke="#b5566b"
            strokeWidth="2.2"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="30" cy="30" r="27" />
            <circle cx="30" cy="30" r="19" />
            <path d="m30 18 3.5 8 8.5.8-6.5 5.7 2 8.5-7.5-4.6-7.5 4.6 2-8.5-6.5-5.7 8.5-.8z" />
          </svg>
          <svg
            className="qc-signature"
            viewBox="0 0 90 30"
            fill="none"
            stroke="#2f5a94"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M3 22C10 4 17 2 15 12S6 28 13 24 26 8 29 10s-4 13 0 12 8-10 11-9-2 10 2 9 7-9 10-8-1 8 3 7 9-6 13-6 10 2 16-2" />
          </svg>
        </div>
        {['Photo', 'Stamp', 'Handwriting'].map((name) => (
          <div key={name} className="qc-tag" data-name={name} aria-hidden={stage !== 2}>
            {name}
          </div>
        ))}
      </div>
      <Options
        label="Detection step"
        options={steps.map(([name]) => name)}
        index={stage}
        select={select}
      />
      <Note title="Only print is measured">{steps[stage][1]}</Note>
    </>
  )
}

// Every graph runs from y 14 to y 74.
const bracket = (x: number, top: number, bottom: number) => (
  <path className="qc-bracket" d={`M${x - 4} ${top}h4V${bottom}h-4`} />
)
// Brightness across three strokes: paper at the top, ink at the bottom.
function Swing({ clear }: { clear: boolean }) {
  return (
    <>
      <path d="M12 14h97M12 74h97" stroke="#d3eefb3d" strokeDasharray="2 3" />
      <path
        className="qc-curve"
        d={
          clear
            ? 'M12 14h7l3 60h12l3-60h14l3 60h12l3-60h14l3 60h12l3-60h7'
            : 'M12 29c6 0 10 21 16 21s10-21 16-21 10 21 16 21 10-21 16-21 10 21 16 21 10-21 16-21'
        }
      />
      {clear ? bracket(114, 14, 74) : bracket(114, 29, 50)}
    </>
  )
}
function Contrast({ clear }: { clear: boolean }) {
  return (
    <>
      <rect x="12" y="14" width="44" height="60" rx="5" fill="#f4f7f5" />
      <rect
        x="60"
        y="14"
        width="44"
        height="60"
        rx="5"
        fill={clear ? '#1f3440' : '#c9d3d4'}
        stroke="#d3eefb66"
      />
      <text x="34" y="48" fill="#4d6672">
        Paper
      </text>
      <text x="82" y="48" fill={clear ? '#fff' : '#4d6672'}>
        Ink
      </text>
    </>
  )
}
const pixels = ['.###.', '....#', '.####', '#...#', '.####']
function Height({ clear }: { clear: boolean }) {
  const count = clear ? 20 : 5
  const size = 60 / count
  return (
    <>
      <path d="M30 14h60v60H30z" fill="#f4f7f5" />
      {clear ? (
        <text className="qc-letter" x="60" y="73.5" textLength="50">
          a
        </text>
      ) : (
        <path
          fill="#24404d"
          d={pixels
            .flatMap((row, y) =>
              [...row].map((pixel, x) =>
                pixel === '#' ? `M${30 + x * size} ${14 + y * size}h${size}v${size}h-${size}z` : '',
              ),
            )
            .join('')}
        />
      )}
      <path
        stroke="#7fa0ae"
        strokeWidth=".35"
        d={Array.from(
          { length: count + 1 },
          (_, i) => `M30 ${14 + i * size}h60M${30 + i * size} 14v60`,
        ).join('')}
      />
      {bracket(100, 14, 74)}
    </>
  )
}
const readings = [
  {
    name: 'Blur',
    Graph: Swing,
    results: ['Deep swing', 'Shallow swing'],
    note: 'Sharp print swings from paper to ink and back. Blur flattens that swing.',
  },
  {
    name: 'Contrast',
    Graph: Contrast,
    results: ['Far apart', 'Too close'],
    note: 'Faded ink is compared with the paper right around it.',
  },
  {
    name: 'Letter height',
    Graph: Height,
    results: ['20 pixels tall', '5 pixels tall'],
    note: 'Small letters have too few pixels to read, whatever the file claims.',
  },
]
function Measuring() {
  const [index, select] = useState(0)
  const { name, Graph, results, note } = readings[index]
  return (
    <>
      {/* The key replays the entrance for each reading. */}
      <div key={name} className="proof-scene qc-compare" data-reading={name}>
        {['Clear scan', 'This scan'].map((scan, i) => (
          <div key={scan} className="qc-column">
            <div className="qc-word">
              <small>{scan}</small>
              <span>Harbor</span>
            </div>
            <svg viewBox="0 0 120 88" fill="none" aria-hidden="true">
              <Graph clear={i === 0} />
            </svg>
            <b>{results[i]}</b>
          </div>
        ))}
      </div>
      <Options
        label="Reading"
        options={readings.map((reading) => reading.name)}
        index={index}
        select={select}
      />
      <Note title="Three readings">{note}</Note>
    </>
  )
}

// Each level is how far a reading reaches along its bar. Anything short of the cutoff fails.
const cutoff = 45
const verdicts = [
  {
    name: 'Pass',
    levels: [86, 82, 74],
    result: 'Pass',
    detail: 'Every reading is clear.',
    note: 'A page passes when all three readings are good.',
  },
  {
    name: 'Fail',
    levels: [20, 24, 74],
    result: 'Too blurry and too faint',
    detail: 'Scan the page again.',
    note: 'A page fails only on clear evidence, with every reason given at once.',
  },
  {
    name: 'Can’t tell',
    levels: undefined,
    result: 'No verdict',
    detail: 'There is no printed text to measure.',
    note: 'When a page can’t be judged, it says so instead of guessing.',
  },
]
function Judging() {
  const [index, select] = useState(0)
  const { name, levels, result, detail, note } = verdicts[index]
  return (
    <>
      <div className="proof-scene qc-verdict" data-verdict={name}>
        <div className="qc-scan">
          {levels ? (
            lines.map((line) => <div key={line}>{line}</div>)
          ) : (
            <svg
              viewBox="0 0 80 100"
              fill="none"
              stroke="#2f5a94"
              strokeWidth="1.5"
              strokeLinecap="round"
              role="img"
              aria-label="A handwritten page"
            >
              {[14, 8, 16, 10, 4].map((tail, i) => (
                <path
                  key={i}
                  d={`M6 ${16 + i * 17}c4-9 7-7 6-1s4 5 7-1 5-5 5 0 5 4 8-1 5-6 6 0 5 4 8 0 6-5 7 0 5 3 ${tail} -1`}
                />
              ))}
            </svg>
          )}
        </div>
        <div className="qc-levels">
          {['Sharpness', 'Contrast', 'Letter height'].map((label, i) => {
            const level = levels?.[i]
            const state = level === undefined ? 'None' : level < cutoff ? 'Too low' : 'Good'
            return (
              <div key={label} data-state={state}>
                {label}
                <em>{state}</em>
                <i>
                  <u style={{ width: (level ?? 0) + '%' }} />
                </i>
              </div>
            )
          })}
        </div>
        <div className="qc-result">
          <b>{result}</b>
          {detail}
        </div>
      </div>
      <Options
        label="Verdict"
        options={verdicts.map((verdict) => verdict.name)}
        index={index}
        select={select}
      />
      <Note title="A reason, or no verdict">{note}</Note>
    </>
  )
}

const slides = [Finding, Measuring, Judging]
export function QualityStories() {
  return <Stories id="quality" label="How the scan quality checks work" slides={slides} />
}
