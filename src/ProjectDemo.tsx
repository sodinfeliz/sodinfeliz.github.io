import { useState } from 'react'
import { Icon } from './Icon'

// Synthetic examples only. No client documents or training results are included.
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

const steps = ['Rules', 'Text match', 'LLM']
const exhibits = ['Identity', 'Degrees', 'Articles', 'Funding']
const files = [
  { type: 'Passport', name: 'passport_scan.pdf', step: 0, why: 'Named as a passport', exhibit: 0 },
  { type: 'Article', name: 'final_v3.pdf', step: 1, why: 'Title and author match', exhibit: 2 },
  { type: 'Letter', name: 'scan_0032.pdf', step: 2, why: 'Reads as a funding letter', exhibit: 3 },
]
function Classify({ index }: { index: number }) {
  const file = files[index]
  return (
    <div className="sort-scene">
      <div className="reference">
        <Icon name="document" />
        <div>
          <b>{file.name}</b>
          <br />
          {file.why}
        </div>
      </div>
      <div className="sort-steps">
        {steps.map((step, i) => (
          <span key={step} data-hit={i === file.step} data-passed={i < file.step}>
            {step}
          </span>
        ))}
      </div>
      <div className="sort-exhibits">
        {exhibits.map((exhibit, i) => (
          <div key={exhibit} data-hit={i === file.exhibit}>
            <small>Exhibit {i + 1}</small>
            {exhibit}
          </div>
        ))}
      </div>
    </div>
  )
}

const answers = [
  {
    label: 'Name',
    value: 'Alex Chan',
    source: 'Client record',
    comment: 'Your record says Alex Chen. Which spelling is right?',
  },
  {
    label: 'Job title',
    value: 'Engineer',
    source: 'Employment letter',
    comment: 'Your letter says Data analyst. Please confirm your title.',
  },
  {
    label: 'Address',
    value: '12 Harbor Street',
    source: 'Address check',
    comment: 'Please add the city and postal code.',
  },
]
function Precheck({ index }: { index: number }) {
  return (
    <div className="check-scene">
      <div className="check-form">
        {answers.map((answer, i) => (
          <div key={answer.label} data-hit={i === index}>
            <small>{answer.label}</small>
            {answer.value}
          </div>
        ))}
      </div>
      <div className="check-comment">
        <b>{answers[index].source}</b>
        {answers[index].comment}
      </div>
    </div>
  )
}

// How far each reading reaches along its bar. Anything short of the cutoff fails.
const cutoff = 45
const scans = [
  { name: 'Clear', readings: [86, 82, 74], verdict: 'Pass' },
  { name: 'Blurry', readings: [22, 71, 74], verdict: 'Too blurry. Scan it again.' },
  { name: 'Faint', readings: [68, 18, 74], verdict: 'Too faint. Scan it again.' },
]
function Quality({ index }: { index: number }) {
  const scan = scans[index]
  return (
    <div className="scan-scene">
      <div className="scan-page" data-scan={scan.name}>
        <strong>Birth certificate</strong>
        {['Alex Chen', '8 March 1994', 'Harbor City', 'Robin Chen'].map((line) => (
          <div key={line}>{line}</div>
        ))}
      </div>
      <div className="scan-readings">
        {['Sharpness', 'Contrast', 'Letter height'].map((label, i) => (
          <div key={label} data-fail={scan.readings[i] < cutoff}>
            {label}
            <i style={{ backgroundSize: scan.readings[i] + '% 100%' }}>
              <u style={{ left: cutoff + '%' }} />
            </i>
          </div>
        ))}
        <b data-fail={scan.verdict !== 'Pass'}>{scan.verdict}</b>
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
  drafting: {
    Component: Draft,
    options: questions.map((q) => q.topic),
    label: 'Select a question',
    initial: 0,
  },
  classification: {
    Component: Classify,
    options: files.map((file) => file.type),
    label: 'Choose a file',
    initial: 1,
  },
  precheck: {
    Component: Precheck,
    options: answers.map((answer) => answer.label),
    label: 'Choose an answer',
    initial: 1,
  },
  quality: {
    Component: Quality,
    options: scans.map((scan) => scan.name),
    label: 'Choose a scan',
    initial: 1,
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
