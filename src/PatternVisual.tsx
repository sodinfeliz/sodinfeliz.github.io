import { useState, type CSSProperties } from 'react'
import { Note, Options, Stories } from './EvidenceVisual'
import { closeUp, cluster, coverPhotos, photos, shuffled, typical } from './patternData'

const css = (style: Record<string, string | number>) => style as CSSProperties

// One small part, as seen from above. A look changes its body, its marking or the light on it.
const looks = [
  { body: '#1b2125', mark: '103', board: '#1f5b48' },
  { body: '#23292c', board: '#256a53', shine: true },
  { body: '#2d5478', mark: '01C', board: '#1f5b48' },
  { body: '#1a1a2b', board: '#1c2c47', lit: true },
  { body: '#7a4a2c', board: '#1f5b48' },
  { body: '#1b2125', mark: '103', board: '#1f5b48', skew: 38 },
  { board: '#1f5b48' },
  { body: '#8f9b98', board: '#8fb3a5' },
]
function Part({ look }: { look: number }) {
  const { body, mark, board, shine, lit, skew = 0 } = looks[look]
  return (
    <svg viewBox="0 0 40 32" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <path fill={board} d="M0 0h40v32H0z" />
      <path
        stroke="#fff"
        strokeOpacity=".1"
        strokeWidth="1.4"
        d="M0 5.5h8l4-5.5M40 26.500h-8l-4 5.5"
        fill="none"
      />
      <path fill="#c4a868" fillOpacity={body ? 0.6 : 0.95} d="M3 8h10v16H3zM27 8h10v16H27z" />
      {body && (
        <g transform={`rotate(${skew} 20 16)`}>
          <rect
            x="5"
            y="9"
            width="30"
            height="14"
            rx="1.2"
            fill="#02090a"
            fillOpacity=".4"
            transform="translate(.6 1.1)"
          />
          <rect x="5" y="9" width="30" height="14" rx="1.2" fill={lit ? '#4668d8' : '#c9d3d3'} />
          {lit && <path fill="#e2574f" d="M7.4 9h2v14h-2zM30.6 9h2v14h-2z" />}
          {lit && <path fill="#5fd39a" d="M9.4 9h1.600v14H9.400zM29 9h1.600v14H29z" />}
          {shine && <path fill="#fff" d="M6.2 10.500h3v11h-3zM30.8 10.500h3v11h-3z" />}
          <path fill={body} d="M11 9h18v14H11z" />
          <path fill="#fff" fillOpacity=".09" d="M11 9h18v4.500H11z" />
          {mark && (
            <text x="20" y="18.7" textAnchor="middle" fill="#e9f1ee" fontSize="7.6" fontWeight="600">
              {mark}
            </text>
          )}
        </g>
      )}
    </svg>
  )
}

const Blobs = ({ of, reach: r }: { of: { x: number; y: number }[]; reach: number }) => (
  <g>
    {/* Every circle twice, so only the outline of them all is left. */}
    {of.map(({ x, y }, i) => (
      <circle key={i} cx={x} cy={y} r={r / 2 + 0.09} />
    ))}
    {of.map(({ x, y }, i) => (
      <circle key={i} className="in" cx={x} cy={y} r={r / 2} />
    ))}
  </g>
)
// The photos gather by look, and the rare one stands out.
export function PatternCover() {
  return (
    <div className="cover demo pattern" aria-hidden="true">
      <div className="pattern-gather">
        <svg viewBox="-12 -10 24 20" className="pattern-blobs">
          {[0, 1, 2, 4, 3].map((look) => (
            <g key={look} data-rare={look === 3}>
              <Blobs of={coverPhotos.filter((photo) => photo.look === look)} reach={look === 3 ? 3.5 : 2.7} />
            </g>
          ))}
        </svg>
        {coverPhotos.map(({ look, x, y, turn, at }) => (
          <div
            key={at}
            className="pattern-photo"
            data-rare={look === 3}
            style={css({
              '--x': x,
              '--y': y,
              '--r': turn + 'deg',
              '--fx': (at % 8) * 2.9 - 10.15,
              '--fy': Math.floor(at / 8) * 2.7 - 8.1,
              '--k': at,
            })}
          >
            <Part look={look} />
          </div>
        ))}
        <div className="pattern-tag">
          Rare look<strong>6</strong>
        </div>
      </div>
    </div>
  )
}

const views = [
  { name: 'Photos', note: 'One part, photographed on 45 boards. They all carry the same name.' },
  { name: 'Map', note: 'A pretrained network places similar photos close together.' },
  { name: 'Patterns', note: 'Four looks come out, and three photos that fit none of them.' },
]
function Looks() {
  const [view, select] = useState(0)
  return (
    <>
      <div className="proof-scene pattern-map" data-view={view} aria-hidden="true">
        <svg viewBox="0 0 24.6 19.2" className="pattern-blobs">
          {[0, 1, 2, 3].map((look) => (
            <g key={look} data-rare={look === 3}>
              <Blobs of={photos.filter((photo) => photo.look === look)} reach={2.35} />
            </g>
          ))}
        </svg>
        {photos.map(({ id, look, x, y, turn, light }) => {
          const at = shuffled.indexOf(id)
          return (
            <div
              key={id}
              className="pattern-photo"
              data-odd={look > 4}
              style={css({
                '--x': x,
                '--y': y,
                '--r': turn + 'deg',
                '--l': light,
                '--fx': 1.4 + (at % 9) * 2.725,
                '--fy': 3.8 + Math.floor(at / 9) * 2.9,
              })}
            >
              <Part look={look} />
            </div>
          )
        })}
        {tags.map(([look, x, y]) => (
          <span
            key={look}
            className="pattern-name"
            data-rare={look === 3}
            style={{ left: x + 'em', top: y + 'em' }}
          >
            {photos.filter((photo) => photo.look === look).length}
          </span>
        ))}
      </div>
      <Options label="Step" options={views.map(({ name }) => name)} index={view} select={select} />
      <Note title="One part, many looks">{views[view].note}</Note>
    </>
  )
}
const tags = [
  [0, 12.3, 5.4],
  [1, 23.3, 4.4],
  [2, 13.1, 14],
  [3, 24, 13.5],
]

const reaches = [
  { name: 'Short', reach: 3, note: 'The rare photos can’t reach one another, so the look is missed.' },
  { name: 'Right', reach: 3.9, note: 'Touching circles join, so the rare look gets its own pattern.' },
  { name: 'Long', reach: 5.7, note: 'The circles reach the common look, and the rare one is lost in it.' },
]
function Reach() {
  const [index, select] = useState(0)
  const { reach, note } = reaches[index]
  const { labels, count } = cluster(closeUp, reach)
  // Two photos are within reach when circles half as wide touch.
  const circles = (edge: number) =>
    closeUp.map(({ look, x, y }, i) => (
      <circle
        key={i}
        className={edge ? undefined : 'in'}
        data-rare={look === 3 && count > 1}
        cx={x}
        cy={y}
        r={reach / 2}
        style={{ r: labels[i] < 0 ? 0 : reach / 2 + edge }}
      />
    ))
  return (
    <>
      <div className="proof-scene pattern-reach" aria-hidden="true">
        <svg viewBox="0 0 24.6 19.2" className="pattern-blobs">
          {circles(0.1)}
          {circles(0)}
        </svg>
        {closeUp.map(({ look, x, y, turn }, i) => (
          <div
            key={i}
            className="pattern-photo"
            data-out={labels[i] < 0}
            style={css({ '--x': x, '--y': y, '--r': turn + 'deg' })}
          >
            <Part look={look} />
          </div>
        ))}
        <div className="pattern-counts">
          <div>
            Patterns<strong>{count}</strong>
          </div>
          <div>
            Left out<strong>{labels.filter((label) => label < 0).length}</strong>
          </div>
        </div>
      </div>
      <Options label="Reach" options={reaches.map(({ name }) => name)} index={index} select={select} />
      <Note title="How close is close enough">{note}</Note>
    </>
  )
}

const results = [
  {
    name: 'Typical',
    note: 'The photos nearest each center stand for the rest, so a few are enough to review.',
  },
  { name: 'Rare', note: 'Only six photos show this look, so it’s the one to collect or augment first.' },
  { name: 'Outliers', note: 'Photos that fit no pattern are kept apart, to be checked by hand.' },
]
function Result() {
  const [index, select] = useState(0)
  const rows = [0, 1, 2, 3].map((look) => typical(look))
  return (
    <>
      <div className="proof-scene pattern-result" data-view={index} aria-hidden="true">
        {[...rows, photos.filter(({ look }) => look > 4)].map((row, i) => (
          <div key={i} data-on={index === 0 ? i < 4 : i === index + 2}>
            <div>
              {i < 4 ? 'Pattern ' + (i + 1) : 'Outliers'}
              <strong>{row.length}</strong>
            </div>
            {row.slice(0, 5).map(({ id, look, turn, light }) => (
              <div key={id} className="pattern-card" style={css({ '--r': turn / 2 + 'deg', '--l': light })}>
                <Part look={look} />
              </div>
            ))}
          </div>
        ))}
      </div>
      <Options label="Result" options={results.map(({ name }) => name)} index={index} select={select} />
      <Note title="What each run leaves">{results[index].note}</Note>
    </>
  )
}

const slides = [Looks, Reach, Result]
export function PatternStories() {
  return <Stories id="pattern" label="How Image Pattern Extraction works" slides={slides} />
}
