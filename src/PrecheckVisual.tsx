import { useState, type CSSProperties } from 'react'
import { Note, Options, Stories } from './EvidenceVisual'

// Synthetic examples only. No client answers or documents are included.
// Each number is the width of an answer. The two that a pass flags are readable through the lens.
const answers = [
  [6, 4.6, 5.6],
  [5, 4.4, 5.6],
  [5.6, { label: 'Job title', value: 'Engineer', source: 'Letter: Data analyst', width: 5.4 }, 5],
  [4.6, 4, { label: 'ZIP code', value: '00120', source: 'Map: 00210', width: 5 }],
  [5.4, 4.4, 5.6],
]
const columns = [1.2, 9, 15.9]
function Page({ readable = false }: { readable?: boolean }) {
  return (
    <div className="lens-page">
      {answers.map((row, y) =>
        row.map((answer, x) => {
          const flagged = typeof answer === 'number' ? undefined : answer
          const width = typeof answer === 'number' ? answer : answer.width
          return (
            <div key={x + '-' + y} style={{ left: columns[x] + 'em', top: y * 5.1 - 3.7 + 'em' }}>
              {readable && flagged ? (
                <>
                  <small>{flagged.label}</small>
                  <b>{flagged.value}</b>
                  <span>{flagged.source}</span>
                </>
              ) : (
                <>
                  <i style={{ width: width / 2 + 'em' }} />
                  <i style={{ width: width + 'em' }} />
                </>
              )}
            </div>
          )
        }),
      )}
    </div>
  )
}
export function PrecheckCover() {
  return (
    <div className="cover demo precheck" aria-hidden="true">
      <div className="lens-desk">
        <Page />
        <div className="lens-glass">
          <Page readable />
        </div>
        <svg className="lens-frame" viewBox="0 0 480 480" fill="none">
          <defs>
            <linearGradient id="lens-rim" x1=".15" y1="0" x2=".85" y2="1">
              <stop stopColor="#fff0e6" />
              <stop offset=".28" stopColor="#f3b08c" />
              <stop offset=".55" stopColor="#a55f48" />
              <stop offset=".78" stopColor="#f0a985" />
              <stop offset="1" stopColor="#7d4234" />
            </linearGradient>
            <linearGradient id="lens-band" x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="#ffe6d6" />
              <stop offset=".4" stopColor="#eda27c" />
              <stop offset="1" stopColor="#7d4234" />
            </linearGradient>
            <linearGradient id="lens-grip" x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="#7b485c" />
              <stop offset=".3" stopColor="#452536" />
              <stop offset="1" stopColor="#1b0d16" />
            </linearGradient>
          </defs>
          <g transform="rotate(46 140 140)">
            <path d="M250 132h26v16h-26z" fill="url(#lens-band)" />
            <path
              d="M284 128c70-5 160-6 236-4a16 16 0 0 1 0 32c-76 2-166 1-236-4z"
              fill="url(#lens-grip)"
            />
            <path d="M292 132.5c66-4 150-5 230-3.5" stroke="#c98fa38c" strokeWidth="2.2" />
            <rect x="272" y="125" width="14" height="30" rx="4" fill="url(#lens-band)" />
          </g>
          <circle cx="140" cy="140" r="115" stroke="url(#lens-rim)" strokeWidth="10" />
          <circle cx="140" cy="140" r="109.5" stroke="#4a2230b3" strokeWidth="1.6" />
          <circle cx="140" cy="140" r="119.6" stroke="#ffffff59" strokeWidth=".8" />
          <g stroke="#fff" strokeLinecap="round">
            <path d="M70.5 75.3A95 95 0 0 1 105 51.7M119 47.5a95 95 0 0 1 9-1.7" strokeWidth="7" />
            <path d="M229 173a95 95 0 0 1-34 44" strokeOpacity=".6" strokeWidth="4" />
          </g>
        </svg>
      </div>
    </div>
  )
}

// Each section is drawn as three bars, and `flag` is the bar that a pass marks.
const sections: { name: string; bars: number[]; flag?: { bar: number; by: string } }[] = [
  { name: 'Name', bars: [5, 3.6, 4.4], flag: { bar: 1, by: 'rules' } },
  { name: 'Address', bars: [5.4, 3.2, 4.2] },
  { name: 'Arrival', bars: [3.8, 5, 3], flag: { bar: 1, by: 'llm' } },
  { name: 'Job', bars: [4.6, 5.2, 3.4], flag: { bar: 2, by: 'rules' } },
  { name: 'Employer', bars: [5.2, 3.8, 4.6], flag: { bar: 0, by: 'llm' } },
  { name: 'Family', bars: [3.4, 4.8, 4], flag: { bar: 1, by: 'mistake' } },
]
const found = [
  ['Name', 'Differs from the client record'],
  ['Job', 'A postdoc is marked permanent'],
  ['Arrival', 'Passport page not uploaded'],
  ['Employer', 'Not the one in the offer letter'],
]
const passes = [
  ['Answers', 'Reviewers used to check every answer by hand.'],
  ['Rules', 'Fixed rules compare answers with the client record and the CV.'],
  ['LLM', 'An LLM then checks every section at the same time.'],
  ['List', 'Known false alarms are dropped, and the rest go to the reviewer.'],
]
function Passes() {
  const [stage, select] = useState(0)
  return (
    <>
      <div className="proof-scene pre-form" data-stage={stage}>
        {sections.map(({ name, bars, flag }, i) => (
          <div
            key={name}
            className="pre-section"
            style={{ '--x': i % 3, '--y': Math.floor(i / 3), '--k': i } as CSSProperties}
          >
            <b>{name}</b>
            {bars.map((width, bar) => (
              <i
                key={bar}
                data-by={flag?.bar === bar ? flag.by : undefined}
                style={{ width: width + 'em' }}
              />
            ))}
            <em aria-hidden={stage !== 2}>LLM</em>
          </div>
        ))}
        <div className="pre-list" aria-hidden={stage !== 3}>
          <small>For the reviewer</small>
          {found.map(([section, issue]) => (
            <div key={section}>
              <b>{section}</b>
              {issue}
            </div>
          ))}
        </div>
      </div>
      <Options
        label="Checking step"
        options={passes.map(([name]) => name)}
        index={stage}
        select={select}
      />
      <Note title="Two passes, one list">{passes[stage][1]}</Note>
    </>
  )
}

const results = [
  {
    name: 'Mismatch',
    field: 'Job title',
    answer: 'Engineer',
    document: 'Employment letter',
    value: 'Data analyst',
    sign: '≠',
    rule: 'The title must match the letter.',
    label: 'Drafted comment',
    comment: 'Your letter says Data analyst. Please confirm your job title.',
    note: 'The answer and the letter disagree, so the field is flagged.',
  },
  {
    name: 'Missing file',
    field: 'Passport number',
    answer: 'X0000000',
    document: 'Passport',
    value: 'Not uploaded',
    sign: '?',
    rule: 'The number must match the passport.',
    label: 'Drafted comment',
    comment: 'Please upload your passport page so we can confirm the number.',
    note: 'A missing file is flagged too, since nothing can be confirmed.',
  },
  {
    name: 'Match',
    field: 'Employer',
    answer: 'Northline',
    document: 'Offer letter',
    value: 'Northline',
    sign: '=',
    rule: 'The employer must match the letter.',
    label: 'Result',
    comment: 'Nothing to flag. The answer passes.',
    note: 'Answers that hold up stay out of the reviewer’s way.',
  },
]
function Matching() {
  const [index, select] = useState(0)
  const result = results[index]
  return (
    <>
      {/* The key replays the entrance for each result. */}
      <div key={result.name} className="proof-scene pre-match" data-result={result.name}>
        <div className="pre-side">
          <small>Answer</small>
          <b>{result.answer}</b>
          <span>{result.field}</span>
        </div>
        <div className="pre-sign" aria-hidden="true">
          {result.sign}
        </div>
        <div className="pre-side" data-side="document">
          <small>Document</small>
          <b>{result.value}</b>
          <span>{result.document}</span>
        </div>
        <div className="pre-rule">
          <small>Handbook rule</small>
          {result.rule}
        </div>
        <div className="pre-comment">
          <small>{result.label}</small>
          {result.comment}
        </div>
      </div>
      <Options
        label="Result"
        options={results.map(({ name }) => name)}
        index={index}
        select={select}
      />
      <Note title="Checked with evidence">{result.note}</Note>
    </>
  )
}

const lookups = [
  ['Typed', 'The address is taken as the client typed it.'],
  ['Look up', 'Google Maps finds the place it points to.'],
  ['Compare', 'Any part that differs is flagged, and the map has the last word.'],
]
function Mapping() {
  const [stage, select] = useState(0)
  return (
    <>
      <div className="proof-scene pre-map" data-stage={stage}>
        <div className="pre-tile" aria-hidden="true">
          <svg viewBox="0 0 246 192">
            <path
              d="M-20 150C40 128 70 160 130 146S230 120 270 138V210H-20z"
              fill="#40364f"
              stroke="none"
            />
            <path d="M150 22h52v38h-52z" fill="#59504f" stroke="none" />
            <path
              d="M-10 46 260 18M-10 104 260 78M36-10 62 150M112-10 134 146M206-10 224 132"
              stroke="#8d687a"
              strokeWidth="5"
            />
            <path
              d="M-10 76 260 48M76-10 98 152M160-10 180 138M244-10 256 130M-10 128 150 112"
              stroke="#745262"
              strokeWidth="2.4"
            />
          </svg>
          <i />
          <svg className="pre-pin" viewBox="0 0 24 30" stroke="none">
            <path d="M12 29C5 20 2 16 2 11a10 10 0 0 1 20 0c0 5-3 9-10 18z" fill="#ffb48f" />
            <circle cx="12" cy="11" r="3.8" fill="#3a2433" />
          </svg>
        </div>
        <div className="pre-address">
          <small>Mailing address</small>
          <div>12 Harbor Street</div>
          <div>Harbor City</div>
          <div data-part="zip">
            <span>ZIP</span> 00120
          </div>
        </div>
        <div className="pre-place" aria-hidden={stage === 0}>
          <small>On the map</small>
          12 Harbor Street
          <br />
          Harbor City <mark>00210</mark>
        </div>
        <div className="pre-comment" aria-hidden={stage !== 2}>
          <small>Drafted comment</small>
          The map shows 00210. Please check it.
        </div>
      </div>
      <Options
        label="Address step"
        options={lookups.map(([name]) => name)}
        index={stage}
        select={select}
      />
      <Note title="Addresses on the map">{lookups[stage][1]}</Note>
    </>
  )
}

const slides = [Passes, Matching, Mapping]
export function PrecheckStories() {
  return <Stories id="precheck" label="How the questionnaire precheck works" slides={slides} />
}
