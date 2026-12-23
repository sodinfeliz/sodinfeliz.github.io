import { Fragment, useState, type CSSProperties } from 'react'
import { Icon } from './Icon'
import { Note, Options, Stories } from './EvidenceVisual'

// Synthetic examples only. No client messages are included.
// Who answers each question, and its seat in that group.
const questions = [
  {
    text: 'Should I translate my birth certificate?',
    by: 'ai',
    seat: 0,
    draft: 'Yes, please add an English translation.',
  },
  { text: 'I uploaded my pay stubs, are they okay?', by: 'staff', seat: 0 },
  {
    text: 'How many past addresses do I list?',
    by: 'ai',
    seat: 1,
    draft: 'Every address from the past five years.',
  },
  { text: 'Could you resend my invoice?', by: 'staff', seat: 1 },
]

// The entry: the message cut into its questions. On hover, the AI's strips turn over to a draft.
export function DraftingCover() {
  return (
    <div className="cover demo drafting" aria-hidden="true">
      <div className="mail-strips">
        <div>
          <div className="mail-strip">Hi! I have a few questions.</div>
        </div>
        {questions.map(({ text, by, seat, draft }, i) => (
          <div
            key={text}
            data-by={by}
            data-seat={seat}
            style={{ '--n': i + 1, '--seat': seat } as CSSProperties}
          >
            <div className="mail-strip">
              <i>{i + 1}</i>
              <span>{text}</span>
            </div>
            {draft && (
              <div className="mail-strip mail-back">
                <i>
                  <svg viewBox="0 0 24 24">
                    <path d="m5 19 1-4L16 5l3 3L9 18z" />
                  </svg>
                </i>
                <span>{draft}</span>
              </div>
            )}
          </div>
        ))}
        <div style={{ '--n': 5 } as CSSProperties}>
          <div className="mail-strip">Thank you so much!</div>
        </div>
      </div>
    </div>
  )
}

const steps = [
  ['Message', 'Clients often ask several things at once.'],
  ['Split', 'Each question is pulled out in the client’s own words.'],
  ['Route', 'Pay stubs need someone to open the file, and invoices belong to another team.'],
]
function Splitting() {
  const [step, select] = useState(0)
  return (
    <>
      <div className="proof-scene mail-split" data-stage={step}>
        <div className="mail-message">
          <small>Client</small>
          Hi!{' '}
          {questions.map(({ text }, i) => (
            <Fragment key={text}>
              <span style={{ '--k': i } as CSSProperties}>{text}</span>{' '}
            </Fragment>
          ))}
          Thanks!
        </div>
        <div className="mail-lane" aria-hidden={step !== 2}>
          AI drafts a reply
        </div>
        <div className="mail-lane" data-by="staff" aria-hidden={step !== 2}>
          Staff answer
        </div>
        {questions.map(({ text, by, seat }, i) => (
          <div
            key={text}
            className="mail-question"
            data-by={by}
            aria-hidden={step === 0}
            style={{ '--k': i, '--seat': seat } as CSSProperties}
          >
            <i>{i + 1}</i>
            <span>{text}</span>
          </div>
        ))}
      </div>
      <Options
        label="Message step"
        options={steps.map(([name]) => name)}
        index={step}
        select={select}
      />
      <Note title="Four questions in one">{steps[step][1]}</Note>
    </>
  )
}

const stages = [
  ['Question', 'Each question is answered on its own.'],
  ['Sources', 'It finds the approved answer and checks the client’s form.'],
  ['Draft', 'Staff can trace the wording back to where it came from.'],
]
function Sources() {
  const [stage, select] = useState(0)
  return (
    <>
      <div className="proof-scene mail-sources" data-stage={stage}>
        <div className="mail-ask">{questions[2].text}</div>
        <div className="mail-panel">
          <small>Approved answers</small>
          <div>Translations</div>
          <div data-found="true">
            Address history
            <div aria-hidden={stage === 0}>
              List every address from the <mark>past five years</mark>.
            </div>
          </div>
          <div>Medical exam</div>
        </div>
        <div className="mail-panel" data-source="form">
          <small>Client’s form</small>
          <div>
            Name <em>Alex Chen</em>
          </div>
          <div data-found="true">
            Addresses
            <div aria-hidden={stage === 0}>
              One saved, starting <mark data-source="form">March 2024</mark>
            </div>
          </div>
          <div>
            Employer <em>Harbor Labs</em>
          </div>
        </div>
        <div className="mail-slot" aria-hidden="true">
          <small>Draft reply</small>
        </div>
        <div className="mail-reply" aria-hidden={stage !== 2}>
          <small>Draft reply</small>
          Please list every address from the <mark>past five years</mark>. Your form starts in{' '}
          <mark data-source="form">March 2024</mark>, so please add the earlier ones.
        </div>
      </div>
      <Options
        label="Drafting step"
        options={stages.map(([name]) => name)}
        index={stage}
        select={select}
      />
      <Note title="Answers with a source">{stages[stage][1]}</Note>
    </>
  )
}

const choices = [
  {
    name: 'Use',
    sent: 'Sent as drafted',
    label: 'Recorded',
    record: 'No change',
    note: 'Staff check the draft and send it.',
  },
  {
    name: 'Edit',
    sent: 'Sent with the edit',
    label: 'Recorded',
    record: 'Small change',
    note: 'They can change any part, and the size of the change is recorded.',
  },
  {
    name: 'Dismiss',
    sent: 'Nothing sent',
    label: 'Reason recorded',
    record: 'Answered by phone',
    note: 'They can turn it down, and the reason is recorded.',
  },
]
function Deciding() {
  const [index, select] = useState(0)
  const choice = choices[index]
  return (
    <>
      <div className="proof-scene">
        <div className="mail-draft" data-dismissed={choice.name === 'Dismiss'}>
          <small>Draft reply</small>
          Please list every address from the past five years. Your form starts in March 2024, so
          please add the earlier ones{choice.name === 'Edit' && <ins> by Friday</ins>}.
          <div className="mail-basis">
            <div>
              <small>Based on</small>
              Address history
            </div>
            <div>
              <small>Before sending</small>
              <Icon name="check" />
              Check the dates
            </div>
          </div>
        </div>
        <div className="mail-outcome">
          <div>
            <small>To the client</small>
            {choice.sent}
          </div>
          <div>
            <small>{choice.label}</small>
            {choice.record}
          </div>
        </div>
      </div>
      <Options
        label="Staff decision"
        options={choices.map(({ name }) => name)}
        index={index}
        select={select}
      />
      <Note title="Nothing sends itself">{choice.note}</Note>
    </>
  )
}

const slides = [Splitting, Sources, Deciding]
export function DraftingStories() {
  return <Stories id="drafting" label="How reply drafting works" slides={slides} />
}
