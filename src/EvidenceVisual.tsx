import { useState, type ComponentType, type CSSProperties, type ReactNode } from 'react'
import { Icon } from './Icon'
import { useCarousel } from './useCarousel'

// Synthetic examples only. No client documents are included.
export function Options({
  label,
  options,
  index,
  select,
}: {
  label: string
  options: string[]
  index: number
  select: (index: number) => void
}) {
  return (
    <div className="sample-options" role="group" aria-label={label}>
      {options.map((option, i) => (
        <button key={option} type="button" aria-pressed={i === index} onClick={() => select(i)}>
          {option}
        </button>
      ))}
    </div>
  )
}

export function Note({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="proof-note" aria-live="polite" aria-atomic="true">
      <strong>{title}</strong>
      <span>{children}</span>
    </div>
  )
}

const mark = (text: string) => <b className="proof-hit">{text}</b>
// Depth 0 is the front of the stack.
type Place = { 'data-depth': number; 'aria-hidden': boolean }
const placeIn = (index: number, count: number) => (i: number): Place => ({
  'data-depth': (i - index + count) % count,
  'aria-hidden': i !== index,
})
function Passport({ place, children }: { place?: Place; children?: ReactNode }) {
  return (
    <div className="proof-paper proof-passport" {...place}>
      <div className="proof-heading">
        Passport <span>Specimen</span>
      </div>
      <div className="proof-fields">
        <svg viewBox="0 0 50 63" aria-hidden="true">
          <path d="M0 0h50v63H0z" fill="#b9cfc8" />
          <circle cx="25" cy="25" r="10" fill="#6d948b" />
          <path d="M5 63c0-17 9-25 20-25s20 8 20 25" fill="#6d948b" />
        </svg>
        <div>
          <small>Surname</small>
          {mark('CHEN')}
        </div>
        <div>
          <small>Given name</small>
          {mark('ALEX')}
        </div>
        <div>
          <small>Nationality</small>
          UTOPIA
        </div>
        <div>
          <small>Date of birth</small>
          08 MAR 1994
        </div>
        <div>
          <small>Passport no.</small>
          X0000000
        </div>
        <div>
          <small>Expires</small>
          14 JUN 2031
        </div>
      </div>
      <div className="proof-mrz" aria-hidden="true">
        {'P<UTOCHEN<<ALEX'.padEnd(35, '<')}
        <br />
        {'X0000000<0UTO9403080X3106140'.padEnd(35, '<')}
      </div>
      {children}
    </div>
  )
}
function Birth({
  place,
  hit,
  children,
}: {
  place?: Place
  hit: 'name' | 'date'
  children?: ReactNode
}) {
  return (
    <div className="proof-paper proof-birth" {...place}>
      <strong>Birth certificate</strong>
      <div>
        <small>Date of birth</small>
        {hit === 'date' ? mark('8 March 1994') : '8 March 1994'}
      </div>
      <div>
        <small>Place of birth</small>
        Harbor City
      </div>
      <div>
        <small>Name of child</small>
        {hit === 'name' ? mark('Alex Chen') : 'Alex Chen'}
      </div>
      <div>
        <small>Mother</small>
        Robin Chen
      </div>
      {children}
    </div>
  )
}
function Diploma({ place, hit }: { place?: Place; hit: 'name' | 'degree' }) {
  return (
    <div className="proof-paper proof-diploma" {...place}>
      <strong>Harbor University</strong>
      <small>This certifies that</small>
      <div>{hit === 'name' ? mark('Alex Chen') : 'Alex Chen'}</div>
      <small>has been awarded the degree of</small>
      {hit === 'degree' ? mark('Bachelor of Science') : 'Bachelor of Science'} in Statistics
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r="17" fill="#266a62" />
        <circle cx="20" cy="20" r="12.5" fill="none" stroke="#fffcf0" strokeWidth="1.2" />
        <path
          d="m20 12 2.4 5 5.4.7-4 3.8 1 5.4-4.8-2.6-4.8 2.6 1-5.4-4-3.8 5.4-.7z"
          fill="#fffcf0"
        />
      </svg>
    </div>
  )
}

const types = ['Passport', 'Birth certificate', 'Diploma']
function Documents() {
  const [index, select] = useState(0)
  const place = placeIn(index, types.length)
  return (
    <>
      <div className="proof-scene">
        <Passport place={place(0)} />
        <Birth place={place(1)} hit="name" />
        <Diploma place={place(2)} hit="name" />
      </div>
      <Options label="Choose a document" options={types} index={index} select={select} />
      <Note title="Nine document types">Each type has its own detector.</Note>
    </>
  )
}

const answers = [
  ['Name', 'Alex Chen'],
  ['Job title', 'Data analyst'],
  ['Start date', '12 May 2022'],
]
const order = (name: '--i' | '--k', value: number) => ({ [name]: value }) as CSSProperties
// `from` is the first word's place in the letter, so OCR can box them in reading order.
function Words({ from, children }: { from: number; children: string }) {
  return children.split(' ').map((word, i) => (
    <span key={i}>
      {i > 0 && ' '}
      <span className="proof-word" style={order('--i', from + i)}>
        {word}
      </span>
    </span>
  ))
}
function Letter({ hit, place, children }: { hit?: number; place?: Place; children?: ReactNode }) {
  const answer = (i: number, from: number) => (
    <span className="proof-answer" data-hit={i === hit} style={order('--k', i)}>
      <Words from={from}>{answers[i][1]}</Words>
    </span>
  )
  return (
    <div className="proof-paper proof-letter" {...place}>
      <div className="proof-brand">
        <i />
        <Words from={0}>Northline</Words>
      </div>
      <strong>
        <Words from={1}>Employment letter</Words>
      </strong>
      <div className="proof-text">
        <Words from={3}>We confirm that</Words>
        <br />
        {answer(0, 6)} <Words from={8}>has worked as a</Words>
        <br />
        {answer(1, 12)} <Words from={14}>since</Words>
        <br />
        {answer(2, 15)}.
      </div>
      <div className="proof-sign">
        <svg viewBox="0 0 90 30" fill="none" stroke="#2c5f62" strokeWidth="1.7" aria-hidden="true">
          <path d="M4 22C12 4 20 2 18 14s-8 12-4 6S30 8 32 14s-4 10 2 6 8-12 12-8-4 10 2 8 10-10 14-6 4 6 22-2" />
        </svg>
        <small>
          <Words from={18}>HR manager</Words>
        </small>
      </div>
      {children}
    </div>
  )
}

const tag = (text: string) => (
  <span className="proof-tag">
    {text}
    <Icon name="check" />
  </span>
)
// Left, top, width and height of the outlines that carry the wall on behind the text.
const outlines = [
  [-14.6, -2.5, 14.7, 10.2],
  [-30.2, -2.5, 14.7, 10.2],
  [-10.2, 8.6, 10.9, 14],
  [-22, 8.6, 10.9, 14],
  [-35.5, 8.6, 12.6, 11],
  [-14.6, -13.6, 14.7, 10.2],
]
export function EvidenceCover() {
  return (
    <div className="cover demo evidence" aria-hidden="true">
      <div className="proof-wall">
        {outlines.map(([left, top, width, height]) => (
          <i
            key={left + ' ' + top}
            style={{
              left: left + 'em',
              top: top + 'em',
              width: width + 'em',
              height: height + 'em',
            }}
          />
        ))}
        <Passport>{tag('Name')}</Passport>
        <Diploma hit="degree" />
        <Letter hit={1}>{tag('Job title')}</Letter>
        <Birth hit="date">{tag('Date of birth')}</Birth>
        <div className="proof-paper proof-stub">
          <div className="proof-brand">
            <i />
            Northline
          </div>
          <strong>Pay stub</strong>
          <div>
            <span>Employee</span>
            Alex Chen
          </div>
          <div>
            <span>Employer</span>
            {mark('Northline')}
          </div>
        </div>
      </div>
    </div>
  )
}

const checks = [
  ['Words read', '20'],
  ['Unclear marks', '1 dropped'],
  ['Page angle', '90°, turned'],
]
const links = ['M69 69C84 69 80 86 95 86', 'M69 103H95', 'M69 137C84 137 80 119 95 119']
const stages = [
  ['Scan', 'Large scans are shrunk to fit OCR.'],
  ['Read', 'OCR reads the page, then turns it upright.'],
  ['Extract', 'Each document has its own fields to find.'],
  ['Match', 'Each value fills in from the page.'],
]
const stage = (index: number) => stages[index][0].toLowerCase()
function Process() {
  const [{ index, from }, setStep] = useState({ index: 0, from: 0 })
  const [hover, setHover] = useState<number>()
  return (
    <>
      <div
        className="proof-scene proof-process"
        data-stage={stage(index)}
        data-from={stage(from)}
        data-hover={hover !== undefined}
      >
        <div className="proof-original" aria-hidden="true">
          Original scan
        </div>
        <Letter hit={hover} />
        <div className="proof-size" aria-hidden="true">
          1,000 px
        </div>
        <div className="proof-ask" aria-hidden="true">
          Fields to find
        </div>
        <div className="proof-slots" aria-hidden={index === 0}>
          {answers.map(([label, value], i) => (
            <div
              key={label}
              className="proof-slot"
              data-hit={i === hover}
              style={order('--k', i)}
              onPointerEnter={() => setHover(i)}
              onPointerLeave={() => setHover(undefined)}
            >
              <div className="proof-check" aria-hidden={index !== 1}>
                <small>{checks[i][0]}</small>
                {checks[i][1]}
              </div>
              <div className="proof-field" aria-hidden={index < 2}>
                <small>{label}</small>
                <i />
                <b aria-hidden={index < 3}>{value}</b>
              </div>
            </div>
          ))}
        </div>
        {/* One unit is a tenth of an em in the scene. */}
        <svg className="proof-links" viewBox="0 0 246 192" fill="none" aria-hidden="true">
          {links.map((d, i) => (
            <path key={d} pathLength="1" d={d} data-hit={i === hover} style={order('--k', i)} />
          ))}
        </svg>
      </div>
      <Options
        label="Choose a step"
        options={stages.map(([name]) => name)}
        index={index}
        select={(next) => next !== index && setStep({ index: next, from: index })}
      />
      <Note title="From scan to source">{stages[index][1]}</Note>
    </>
  )
}

const questions = [
  ['Name', 'Alex Chen'],
  ['Date of birth', '8 March 1994'],
  ['Job title', 'Data analyst'],
]
function Review() {
  const [index, select] = useState<number>()
  const front = index ?? 0
  const place = placeIn(front, questions.length)
  return (
    <>
      <div className="proof-scene proof-review" data-moved={index !== undefined}>
        <div className="proof-paper proof-under" />
        <Passport place={place(0)} />
        <Birth place={place(1)} hit="date" />
        <Letter place={place(2)} hit={1} />
        <div className="proof-form" role="group" aria-label="Questionnaire">
          <small>Questionnaire</small>
          {questions.map(([label, value], i) => (
            <button
              key={label}
              type="button"
              aria-pressed={i === front}
              onClick={() => i !== front && select(i)}
            >
              <span>
                <small>{label}</small>
                {value}
              </span>
              <Icon name="arrow" />
            </button>
          ))}
        </div>
      </div>
      <Note title="Click an answer">Each answer opens the document behind it.</Note>
    </>
  )
}

export function Stories({
  id,
  label,
  slides,
}: {
  id: string
  label: string
  slides: ComponentType[]
}) {
  const { index, step, bind } = useCarousel(slides.length)
  const Slide = slides[index]
  return (
    <div
      {...bind}
      className={'cover evidence-stories ' + id}
      role="group"
      aria-label={label}
      aria-roledescription="carousel"
    >
      <Slide />
      <div className="story-controls">
        <button type="button" aria-label="Previous slide" onClick={() => step(-1)}>
          <Icon name="arrow" />
        </button>
        <span>
          {index + 1} / {slides.length}
        </span>
        <button type="button" aria-label="Next slide" onClick={() => step(1)}>
          <Icon name="arrow" />
        </button>
      </div>
    </div>
  )
}

const slides = [Documents, Process, Review]
export function EvidenceStories() {
  return <Stories id="evidence" label="How document verification works" slides={slides} />
}
