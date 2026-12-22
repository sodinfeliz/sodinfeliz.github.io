import { useState, type CSSProperties } from 'react'
import { Note, Options, Stories } from './EvidenceVisual'

// Synthetic examples only. No client answers or documents are included.
// The entry: every answer on its own tile. The two that differ from a document say what it has.
const answers: { label: string; value: string; source?: string }[][] = [
  [
    { label: 'Full name', value: 'Alex Chen' },
    { label: 'Employer', value: 'Northline' },
    { label: 'Job title', value: 'Engineer', source: 'Letter: Data analyst' },
    { label: 'Degree', value: 'BSc Statistics' },
    { label: 'Hours a week', value: '40' },
  ],
  [
    { label: 'City', value: 'Harbor City' },
    { label: 'Date of birth', value: '8 March 1994' },
    { label: 'Arrival', value: '3 August 2021' },
    { label: 'ZIP code', value: '00120', source: 'Map: 00210' },
    { label: 'Phone', value: '555 0142' },
  ],
]
export function PrecheckCover() {
  return (
    <div className="cover demo precheck" aria-hidden="true">
      <div className="answer-wall">
        {answers.map((column, i) => (
          <div key={i}>
            {column.map(({ label, value, source }) => (
              <div key={label} data-flagged={source !== undefined}>
                <small>{label}</small>
                <b>{value}</b>
                {source && <span>{source}</span>}
              </div>
            ))}
          </div>
        ))}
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
