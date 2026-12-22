import { useState, type ReactNode } from 'react'
import { Icon } from './Icon'
import { useCarousel } from './useCarousel'

// Synthetic examples only. No client documents are included.
export function EvidenceCover() {
  return (
    <div className="cover demo evidence">
      <div className="sample" aria-hidden="true">
        <div className="sample-stage">
          <div className="source-scene">
            <div className="record">
              <div className="stationery">
                <i />
                Northline
              </div>
              <div className="record-title">Employment record</div>
              <div className="record-row">
                <span>Name</span>
                <b>Alex Chen</b>
              </div>
              <div className="record-row">
                <span>Role</span>
                <b data-hit="true">Data analyst</b>
              </div>
              <div className="record-row">
                <span>Start date</span>
                <b>12 May 2022</b>
              </div>
            </div>
            <div className="extracted">
              <span>
                Role
                <Icon name="check" />
              </span>
              <b>Data analyst</b>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function Options({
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

function Note({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="proof-note" aria-live="polite" aria-atomic="true">
      <strong>{title}</strong>
      <span>{children}</span>
    </div>
  )
}

const mark = (text: string) => <b className="proof-hit">{text}</b>
const types = ['Passport', 'Birth certificate', 'Diploma']
function Documents() {
  const [index, select] = useState(0)
  const place = (i: number) => ({
    'data-depth': (i - index + types.length) % types.length,
    'aria-hidden': i !== index,
  })
  return (
    <>
      <div className="proof-scene">
        <div className="proof-paper proof-passport" {...place(0)}>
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
        </div>
        <div className="proof-paper proof-birth" {...place(1)}>
          <strong>Birth certificate</strong>
          <div>
            <small>Date of birth</small>8 March 1994
          </div>
          <div>
            <small>Place of birth</small>
            Harbor City
          </div>
          <div>
            <small>Name of child</small>
            {mark('Alex Chen')}
          </div>
          <div>
            <small>Mother</small>
            Robin Chen
          </div>
        </div>
        <div className="proof-paper proof-diploma" {...place(2)}>
          <strong>Harbor University</strong>
          <small>This certifies that</small>
          <div>{mark('Alex Chen')}</div>
          <small>has been awarded the degree of</small>
          Bachelor of Science in Statistics
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <circle cx="20" cy="20" r="17" fill="#266a62" />
            <circle cx="20" cy="20" r="12.5" fill="none" stroke="#fffcf0" strokeWidth="1.2" />
            <path
              d="m20 12 2.4 5 5.4.7-4 3.8 1 5.4-4.8-2.6-4.8 2.6 1-5.4-4-3.8 5.4-.7z"
              fill="#fffcf0"
            />
          </svg>
        </div>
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
function Words({ children }: { children: string }) {
  return children.split(' ').map((word, i) => (
    <span key={i}>
      {i > 0 && ' '}
      <span className="proof-word">{word}</span>
    </span>
  ))
}
function Letter({ hit }: { hit?: number }) {
  const answer = (i: number) => (
    <span className="proof-answer" data-hit={i === hit}>
      <Words>{answers[i][1]}</Words>
    </span>
  )
  return (
    <div className="proof-paper proof-letter">
      <div className="proof-brand">
        <i />
        Northline
      </div>
      <strong>
        <Words>Employment letter</Words>
      </strong>
      <div className="proof-text">
        <Words>We confirm that</Words>
        <br />
        {answer(0)} <Words>has worked as a</Words>
        <br />
        {answer(1)} <Words>since</Words>
        <br />
        {answer(2)}.
      </div>
      <div className="proof-sign">
        <svg viewBox="0 0 90 30" fill="none" stroke="#2c5f62" strokeWidth="1.7" aria-hidden="true">
          <path d="M4 22C12 4 20 2 18 14s-8 12-4 6S30 8 32 14s-4 10 2 6 8-12 12-8-4 10 2 8 10-10 14-6 4 6 22-2" />
        </svg>
        <small>HR manager</small>
      </div>
    </div>
  )
}

const stages = [
  ['Scan', 'Pages can arrive sideways or upside down.'],
  ['Read', 'OCR finds every word and which way is up.'],
  ['Extract', 'A model picks the answers from the text.'],
  ['Match', 'Each answer is tied to the page.'],
]
function Process() {
  const [index, select] = useState(0)
  const [hover, setHover] = useState<number>()
  return (
    <>
      <div
        className="proof-scene proof-process"
        data-stage={stages[index][0].toLowerCase()}
        data-hover={hover !== undefined}
      >
        <div className="proof-values" aria-hidden={index < 2}>
          {answers.map(([label, value], i) => (
            <div
              key={label}
              data-hit={i === hover}
              onPointerEnter={() => setHover(i)}
              onPointerLeave={() => setHover(undefined)}
            >
              <small>{label}</small>
              {value}
            </div>
          ))}
        </div>
        <Letter hit={hover} />
        {/* One unit is a tenth of an em in the scene. */}
        <svg className="proof-links" viewBox="0 0 246 192" fill="none" aria-hidden="true">
          {['M69 69C84 69 80 86 95 86', 'M69 103H95', 'M69 137C84 137 80 119 95 119'].map((d, i) => (
            <path key={d} pathLength="1" d={d} data-hit={i === hover} />
          ))}
        </svg>
      </div>
      <Options
        label="Choose a step"
        options={stages.map(([name]) => name)}
        index={index}
        select={select}
      />
      <Note title="From scan to source">{stages[index][1]}</Note>
    </>
  )
}

function Review() {
  const [index, select] = useState(1)
  return (
    <>
      <div className="proof-scene proof-review">
        <div className="proof-paper proof-under" />
        <Letter hit={index} />
        <div className="proof-form" role="group" aria-label="Questionnaire">
          <small>Questionnaire</small>
          {answers.map(([label, value], i) => (
            <button key={label} type="button" aria-pressed={i === index} onClick={() => select(i)}>
              <span>
                <small>{label}</small>
                {value}
              </span>
              <Icon name="arrow" />
            </button>
          ))}
        </div>
      </div>
      <Note title="Click an answer">The letter opens at the words that support it.</Note>
    </>
  )
}

const slides = [Documents, Process, Review]
export function EvidenceStories() {
  const { index, step, bind } = useCarousel(slides.length)
  const Slide = slides[index]
  return (
    <div
      {...bind}
      className="cover evidence evidence-stories"
      role="group"
      aria-label="How document verification works"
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
