import { useState } from 'react'
import { Icon } from './Icon'

// Synthetic examples only. No client documents or training results are included.
const fields = [
  ['Name', 'Alex Chen'],
  ['Role', 'Data analyst'],
  ['Start date', '12 May 2022'],
]
function Evidence({ index }: { index: number }) {
  const [label, value] = fields[index]
  return (
    <div className="source-scene">
      <div className="record">
        <div className="stationery">
          <i />
          Northline
        </div>
        <div className="record-title">Employment record</div>
        {fields.map(([name, text], i) => (
          <div className="record-row" key={name}>
            <span>{name}</span>
            <b data-hit={i === index}>{text}</b>
          </div>
        ))}
      </div>
      <div className="extracted" data-row={index}>
        <span>
          {label}
          <Icon name="check" />
        </span>
        <b>{value}</b>
      </div>
    </div>
  )
}

const questions = [
  {
    topic: 'Receipt',
    question: 'Did you get my file?',
    source: 'Upload log',
    detail: 'Design.pdf received May 12',
    reply: 'We received Design.pdf on May 12.',
  },
  {
    topic: 'Next step',
    question: 'What happens next?',
    source: 'Review guide',
    detail: 'Staff review before follow-up',
    reply: 'Our team will review it and let you know if anything is missing.',
  },
]
function Draft({ index }: { index: number }) {
  const active = questions[index]
  return (
    <div className="draft-scene">
      <div className="incoming">
        {questions.map((q, i) => (
          <span key={q.topic} data-hit={index === i}>
            {q.question}{' '}
          </span>
        ))}
      </div>
      <div className="reference">
        <Icon name="document" />
        <div>
          <b>{active.source}</b>
          <br />
          {active.detail}
        </div>
      </div>
      <div className="outgoing">
        <b>Draft reply</b>
        {active.reply}
      </div>
    </div>
  )
}

const runs = [
  [32, 40, 37, 49, 54, 61, 56, 65, 69, 74, 71, 78, 79, 84, 82, 86],
  [25, 30, 38, 44, 45, 43, 49, 55, 53, 64, 62, 60, 73, 72, 77, 79],
]
function Report({ index }: { index: number }) {
  const epoch = [5, 10, 16][index] - 1
  const x = (i: number) => 30 + i * 20
  const y = (score: number) => 196 - 1.65 * score
  return (
    <div className="plot-scene">
      <div>Validation accuracy</div>
      <svg viewBox="0 0 344 212" aria-hidden="true" fill="none">
        {[0, 25, 50, 75, 100].map((value) => (
          <g key={value}>
            <text fill="#cec9e3" x="0" y={y(value) + 4} fontSize="12">
              {value}
            </text>
            <path stroke="#dad3ff38" d={'M30 ' + y(value) + 'h300'} />
          </g>
        ))}
        <path d={'M' + x(epoch) + ' 20v176'} stroke="#fff9" strokeDasharray="3 4" />
        {runs.map((run, i) => (
          <g key={i} stroke={i ? '#beacff' : '#8ef4d3'}>
            <polyline
              points={run.map((v, n) => x(n) + ',' + y(v)).join(' ')}
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <circle cx={x(epoch)} cy={y(run[epoch])} r="5" strokeWidth="3" fill="#1b1831" />
          </g>
        ))}
      </svg>
      <div className="series">
        <span>Run A {runs[0][epoch]}%</span>
        <span>Run B {runs[1][epoch]}%</span>
      </div>
    </div>
  )
}
const demos = {
  evidence: {
    Component: Evidence,
    options: fields.map(([name]) => name),
    label: 'Locate a field',
    initial: 1,
  },
  drafting: {
    Component: Draft,
    options: questions.map((q) => q.topic),
    label: 'Select a question',
    initial: 0,
  },
  tao: {
    Component: Report,
    options: ['Epoch 5', 'Epoch 10', 'Epoch 16'],
    label: 'Compare runs',
    initial: 1,
  },
}
export type DemoId = keyof typeof demos
export function ProjectDemo({ id, full }: { id: DemoId; full: boolean }) {
  const { Component, options, label, initial } = demos[id]
  const [index, select] = useState(initial)
  return (
    <div className={'cover demo ' + id}>
      <div className="sample" aria-hidden={!full}>
        <div className="sample-label">{full ? label + ' · ' : ''}Sample data</div>
        <div className="sample-stage" aria-live={full ? 'polite' : 'off'} aria-atomic="true">
          <Component index={index} />
        </div>
        {full && (
          <div className="sample-options" role="group" aria-label={label}>
            {options.map((option, i) => (
              <button key={option} type="button" aria-pressed={i === index} onClick={() => select(i)}>
                {option}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
