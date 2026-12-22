import { useState, type CSSProperties } from 'react'
import { Note, Options, Stories } from './EvidenceVisual'

// Synthetic examples only. No client documents are included.
const lines = (...rows: [y: number, width: number, x?: number][]) =>
  rows.map(([y, width, x = 6]) => `M${x} ${y}h${width}`).join('')
const columns = (from: number, to: number) => {
  let path = lines([8, 28], [12, 18, 11])
  for (let y = from; y <= to; y += 4) path += lines([y, 12], [y, 12, 22])
  return path
}
// Pages 40 by 52: text lines, pale shapes behind them, and gold for a seal or a signature.
const pages = {
  letter: {
    text: lines([17, 28], [22, 26], [27, 28], [32, 18]),
    gold: 'M6 8h9M6 43c3-7 5-5 5-1s4-6 6-3 4 1 6-2',
  },
  cv: {
    text: lines([9, 14, 20], [14, 10, 20], [23, 28], [28, 22], [35, 28], [40, 24], [45, 16]),
    pale: 'M6 11a5 5 0 1 0 10 0a5 5 0 1 0-10 0',
  },
  diploma: {
    text: lines([14, 20, 10], [21, 14, 13], [26, 18, 11]),
    gold: 'M4 4h32v44H4zM17 38a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
  },
  paper: { text: columns(20, 44) },
  citation: {
    text: columns(20, 32) + lines([39, 26], [43, 20]),
    pale: 'M4 35h32v12H4z',
  },
  table: {
    text: lines([8, 20]) + 'M6 15h28v31H6zM6 23h28M6 31h28M6 39h28M17 15v31',
  },
  policy: {
    text: lines([24, 28], [29, 24], [34, 28], [39, 20]),
    pale: 'M4 4h32v13H4z',
  },
  report: {
    text: lines([8, 24], [13, 28], [18, 20]),
    pale: 'M7 34h5v11H7zM15 27h5v18h-5zM23 31h5v14h-5z',
  },
  scan: {
    text: 'M6 14l16-1.4M7 22l26-2.3M7 27l24-2.1M8 32l27-2.4M8 37l15-1.3',
  },
}
type Page = keyof typeof pages
function Thumbnail({ page }: { page: Page }) {
  const { text, pale, gold }: { text: string; pale?: string; gold?: string } = pages[page]
  return (
    <svg className="place-page" data-page={page} viewBox="0 0 40 52" aria-hidden="true">
      {pale && <path d={pale} fill="#d9c48f" stroke="none" />}
      <path d={text} />
      {gold && <path d={gold} stroke="#a9762a" />}
    </svg>
  )
}

// The entry: a loose page is filed behind the first sheet, and its exhibit's tab slides out.
const tabs = ['Letters', 'Diploma', 'Articles', 'Citations', 'Funding']
export function ClassificationCover() {
  return (
    <div className="cover demo classification" aria-hidden="true">
      <div className="binder">
        <Thumbnail page="scan" />
        <Thumbnail page="policy" />
        <Thumbnail page="report" />
        {tabs.map((tab, i) => (
          <div key={tab} className="binder-sheet" style={{ '--n': i } as CSSProperties}>
            <span>{tab}</span>
          </div>
        ))}
        <div className="binder-loose">
          <Thumbnail page="citation" />
        </div>
        <svg className="binder-front" viewBox="0 0 40 66">
          <path d="M4 35h32v8H4z" fill="#ffe0a0" stroke="none" />
          <path
            d={
              columns(20, 32) +
              lines([38, 26], [41, 20], [47, 27], [51, 22], [55, 25], [59, 18], [63, 24])
            }
          />
        </svg>
      </div>
    </div>
  )
}

const exhibits = [
  'Letters and CVs',
  'Diploma',
  'Articles',
  'Citations',
  'Reference docs',
  'Funding',
]
// The step that places each file, the exhibit it goes to, and its seat there from the right.
const files: {
  page: Page
  name: string
  step: number
  exhibit: number
  seat: number
}[] = [
  { page: 'policy', name: 'policy', step: 1, exhibit: 4, seat: 0 },
  { page: 'citation', name: 'li_2023', step: 2, exhibit: 3, seat: 0 },
  { page: 'scan', name: 'scan_0032', step: 3, exhibit: 5, seat: 0 },
  { page: 'letter', name: 'lee_letter', step: 2, exhibit: 0, seat: 0 },
  { page: 'table', name: 'esi_table', step: 1, exhibit: 4, seat: 1 },
  { page: 'paper', name: 'final_v3', step: 2, exhibit: 2, seat: 0 },
  { page: 'report', name: 'doc_7', step: 3, exhibit: 4, seat: 2 },
  { page: 'diploma', name: 'IMG_2041', step: 2, exhibit: 1, seat: 0 },
  { page: 'cv', name: 'lee_cv', step: 2, exhibit: 0, seat: 1 },
]
const steps = [
  ['Upload', 'Files arrive with no order to them.'],
  ['File name', 'Standard documents are known by name.'],
  ['Text', 'Text matching places five more. An LLM confirms letters and CVs.'],
  ['LLM', 'Only the last two need a full read by the LLM.'],
]
function Sorting() {
  const [step, select] = useState(0)
  return (
    <>
      <div className="proof-scene">
        {exhibits.map((exhibit, i) => (
          <div key={exhibit} className="place-exhibit" style={{ '--n': i } as CSSProperties}>
            <small>Exhibit {i + 1}</small>
            {exhibit}
          </div>
        ))}
        {files.map((file, i) => (
          <div
            key={file.name}
            className="place-file"
            data-placed={file.step <= step}
            data-now={file.step === step}
            style={
              {
                '--column': i % 3,
                '--row': Math.floor(i / 3),
                '--exhibit': file.exhibit,
                '--seat': file.seat,
                '--k': files.slice(0, i).filter((other) => other.step === file.step).length,
              } as CSSProperties
            }
          >
            <div>
              <Thumbnail page={file.page} />
              <small>{file.name}</small>
            </div>
          </div>
        ))}
      </div>
      <Options
        label="Sorting step"
        options={steps.map(([name]) => name)}
        index={step}
        select={select}
      />
      <Note title="Cheapest step first">{steps[step][1]}</Note>
    </>
  )
}

const checks = [
  ['Cites the client', 'Alex Chen'],
  ['Expected author', 'Li et al.'],
  ['Not the client’s own', 'Author list'],
]
const cited = 'Chen, A. Sensor drift. 2021'
const papers = [
  {
    name: 'Citation',
    title: 'Sensor drift in field stations',
    author: 'Wei Li',
    others: 'Ana Costa',
    references: ['Park, T. Field notes. 2018', cited, 'Silva, M. Networks. 2020'],
    passed: [true, true, true],
    note: 'All three hold, so it counts as a citation.',
  },
  {
    name: 'Own paper',
    title: 'Sensor drift at low power',
    author: 'Alex Chen',
    others: 'Robin Lee',
    references: [cited, 'Park, T. Field notes. 2018', 'Silva, M. Networks. 2020'],
    passed: [true, false, false],
    note: 'The client wrote it, so it is not a citation.',
  },
  {
    name: 'Unrelated',
    title: 'Mapping river networks',
    author: 'Wei Li',
    others: 'Tom Park',
    references: [
      'Park, T. Field notes. 2018',
      'Silva, M. Networks. 2020',
      'Costa, A. Rivers. 2017',
    ],
    passed: [false, true, true],
    note: 'It never cites the client, and that rules it out.',
  },
]
function Citation() {
  const [index, select] = useState(0)
  const paper = papers[index]
  const placed = paper.passed.every(Boolean)
  return (
    <>
      <div className="proof-scene">
        <div className="proof-paper place-paper">
          <strong>{paper.title}</strong>
          <div>
            <b data-hit={paper.passed[2]}>{paper.author}</b>, {paper.others}
          </div>
          <i />
          <strong>References</strong>
          {paper.references.map((reference) => (
            <div key={reference}>
              {reference === cited ? <b data-hit="true">{reference}</b> : reference}
            </div>
          ))}
        </div>
        <div className="place-checks">
          {checks.map(([check, detail], i) => (
            <div key={check} className="place-card" data-passed={paper.passed[i]}>
              <svg viewBox="0 0 24 24" role="img" aria-label={paper.passed[i] ? 'Yes' : 'No'}>
                <path d={paper.passed[i] ? 'm7 12.5 3.4 3.4L17 9' : 'm8 8 8 8m0-8-8 8'} />
              </svg>
              <div>
                {check}
                <small>{detail}</small>
              </div>
            </div>
          ))}
          <div className="place-result" data-placed={placed}>
            <small>Result</small>
            {placed ? 'Exhibit 4, Citations' : 'Left for the next step'}
          </div>
        </div>
      </div>
      <Options
        label="Choose a paper"
        options={papers.map((p) => p.name)}
        index={index}
        select={select}
      />
      <Note title="No LLM needed">{paper.note}</Note>
    </>
  )
}

const findings = [
  ['One document or many?', 'One'],
  ['Does it name funding?', 'Yes, a grant'],
  ['What does it look like?', 'An award letter'],
]
const fits: [string, number][] = [
  ['Letters and CVs', 24],
  ['Citations', 5],
  ['Reference docs', 30],
  ['Funding', 90],
]
const stages = [
  ['Read', 'No rule could place this scan, so an LLM reads all of it.'],
  ['Compare', 'It weighs each exhibit against what it read.'],
  ['Place', 'The file goes in, with the reason beside it.'],
]
function LastFile() {
  const [stage, select] = useState(0)
  return (
    <>
      <div className="proof-scene place-last" data-stage={stage}>
        <div className="proof-paper place-award">
          <strong>Award letter</strong>
          <div>Dear Alex Chen,</div>
          <div>We are pleased to fund your work on field sensors.</div>
          <div>
            Grant <b>No. 1024</b>
          </div>
          <div>
            Amount <b>$50,000</b>
          </div>
          <svg viewBox="0 0 60 20" aria-hidden="true">
            <path d="M2 14c6-14 10-10 10-2s8-12 12-6 8 2 12-4 6 8 20 2" />
          </svg>
        </div>
        <small className="place-name">scan_0032</small>
        <div className="place-pane" aria-hidden={stage !== 0}>
          {findings.map(([question, answer]) => (
            <div key={question} className="place-card">
              <div>
                <small>{question}</small>
                {answer}
              </div>
            </div>
          ))}
        </div>
        <div className="place-pane place-fits" aria-hidden={stage !== 1}>
          {fits.map(([exhibit, fit], i) => (
            <div key={exhibit} data-best={exhibit === 'Funding'}>
              {exhibit}
              <i style={{ '--fit': fit / 100, '--k': i } as CSSProperties} />
            </div>
          ))}
        </div>
        <div className="place-pane" aria-hidden={stage !== 2}>
          <div className="place-home">
            <small>Exhibit 6</small>
            Funding
            <Thumbnail page="scan" />
          </div>
          <div className="place-result" data-placed="true">
            <small>Reason</small>
            It names a grant and its amount.
          </div>
        </div>
      </div>
      <Options
        label="LLM step"
        options={stages.map(([name]) => name)}
        index={stage}
        select={select}
      />
      <Note title="LLM reads the rest">{stages[stage][1]}</Note>
    </>
  )
}

const slides = [Sorting, Citation, LastFile]
export function ClassificationStories() {
  return <Stories id="classification" label="How document classification works" slides={slides} />
}
