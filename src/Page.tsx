import { useEffect, useState } from 'react'
import { Icon, Brand } from './Icon'

const base = import.meta.env.BASE_URL
const github = 'https://github.com/sodinfeliz'
const email = 'elliotsu.dev@gmail.com'
type Day = { date: string; count: number; level: number }
function Activity() {
  const [days, setDays] = useState<Day[]>()
  useEffect(() => {
    const request = new AbortController()
    const timer = setTimeout(() => request.abort(), 6500)
    fetch('https://github-contributions-api.jogruber.de/v4/sodinfeliz?y=last', {
      signal: request.signal,
      referrerPolicy: 'no-referrer',
    })
      .then((res) => res.json())
      .then((data) => {
        if (!Array.isArray(data.contributions)) throw Error()
        setDays(data.contributions.slice(-364))
      })
      .catch(() => setDays([]))
      .finally(() => clearTimeout(timer))
    return () => {
      clearTimeout(timer)
      request.abort()
    }
  }, [])
  return (
    <div className="activity">
      <a className="inline" href={github} target="_blank" rel="noreferrer">
        <Brand name="GitHub" /> GitHub activity <Icon name="external" />
      </a>
      {days?.length ? (
        <>
          <div className="heatmap" aria-hidden="true">
            {days.map((d) => (
              <i key={d.date} data-level={d.level} title={d.date + ' · ' + d.count + ' contributions'} />
            ))}
          </div>
          <p>
            {days.reduce((n, d) => n + d.count, 0).toLocaleString('en-US')} contributions over{' '}
            {days.length} days
          </p>
        </>
      ) : (
        <p>{days ? 'View my latest contributions on GitHub.' : 'Loading contributions…'}</p>
      )}
    </div>
  )
}

export function Socials() {
  return (
    <div className="socials">
      <a aria-label="GitHub" href={github} target="_blank" rel="noreferrer">
        <Brand name="GitHub" />
      </a>
      <a
        aria-label="LinkedIn"
        href="https://www.linkedin.com/in/elliot-su/"
        target="_blank"
        rel="noreferrer"
      >
        <Brand name="LinkedIn" />
      </a>
    </div>
  )
}
export function About() {
  return (
    <section id="about" className="chapter">
      <div className="about-banner">
        <img src={base + 'work/palms.webp'} alt="Aerial survey of an oil palm plantation" />
        <div className="frame">
          <p className="eyebrow">About me</p>
          <h1>
            My first models
            <br />
            counted trees.
          </h1>
          <a className="inline" href={base + 'work/#projects/palms'}>
            Explore the project <Icon name="external" />
          </a>
        </div>
        <span className="legend">
          <i />
          Each dot marks one oil palm
        </span>
      </div>
      <div className="frame about">
        <div className="bio">
          <p>
            I’m Elliot, an AI engineer based in Taipei. For my master’s in applied mathematics, I used
            drone imagery to count oil palms and look for signs of disease.
          </p>
          <p>
            Since then, I’ve worked with factory inspectors and legal teams. I like building tools that
            let people check a model’s work, right down to a solder joint or a line on a scanned page.
          </p>
          <p>
            Outside work, I make iPhone apps. Two of them grew out of my fascination with maps, from the
            flags of the world to the way Taiwan votes.
          </p>
        </div>
        <Activity />
      </div>
    </section>
  )
}

const skills = [
  {
    name: 'Computer vision',
    text: 'Detecting defects, segmenting aerial imagery and tracking objects across frames.',
    tools: ['PyTorch', 'OpenCV', 'DINOv2', 'NVIDIA TAO'],
    id: 'inspection',
  },
  {
    name: 'Document AI',
    text: 'Matching extracted fields to their source and checking drafts against approved guidance.',
    tools: ['OCR', 'LLMs', 'RAG', 'Evaluation'],
    id: 'evidence',
  },
  {
    name: 'Backend engineering',
    text: 'Building APIs and processing pipelines for documents and machine inspection data.',
    tools: ['Python', 'FastAPI', 'PostgreSQL', 'Docker', 'AWS'],
    id: 'drafting',
  },
  {
    name: 'iOS development',
    text: 'Designing interactive maps and building offline apps around local data.',
    tools: ['Swift', 'SwiftUI', 'SQLite'],
    id: 'strata',
  },
]
const marks = ['vision', 'document', 'data', 'phone'] as const
// A family of evolving cross sections, echoing the surface of the globe.
function Field({ index }: { index: number }) {
  return (
    <svg className="field" viewBox="0 0 440 320" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="strand" x1="0" y1=".15" x2=".96" y2=".83">
          <stop stopColor="#b1ffce" />
          <stop offset=".48" stopColor="#73e9c1" />
          <stop offset="1" stopColor="#378897" />
        </linearGradient>
      </defs>
      <g stroke="url(#strand)" strokeWidth=".85">
        {Array.from({ length: 52 }, (_, i) => {
          const t = i / 51
          const a = i * 3.5 + index * 33
          return (
            <ellipse
              key={i}
              cx={123 + 190 * t}
              cy={161 + 19 * Math.sin(6 * t + index)}
              rx={96 + 30 * Math.sin(t * Math.PI)}
              ry={45 + 38 * t}
              transform={
                'rotate(' + a + ' ' + (123 + 190 * t) + ' ' + (161 + 19 * Math.sin(6 * t + index)) + ')'
              }
            />
          )
        })}
      </g>
    </svg>
  )
}
export function Skills() {
  const [index, setIndex] = useState(0)
  return (
    <section id="skills" className="chapter frame split">
      <div>
        <p className="eyebrow">Expertise</p>
        <h1>What I do</h1>
        <Field index={index} />
      </div>
      <div className="specialties">
        {skills.map((s, i) => (
          <a
            onPointerEnter={() => setIndex(i)}
            onFocus={() => setIndex(i)}
            key={s.id}
            href={base + 'work/#projects/' + s.id}
          >
            <Icon name={marks[i]} />
            <div>
              <h2>{s.name}</h2>
              <p>{s.text}</p>
              <small>{s.tools.join('  ·  ')}</small>
            </div>
            <Icon name="external" />
          </a>
        ))}
      </div>
    </section>
  )
}

const jobs = [
  {
    company: 'Pacston Technologies',
    location: 'Taipei',
    role: 'Senior AI Engineer',
    dates: 'Jul 2025 – Oct 2026',
    summary: 'Built document verification and reply drafting tools for legal teams.',
    detail:
      'I linked form fields to their sources in PDFs and added checks for blurry or cropped scans. For replies, I evaluated how well the model handled each type of question.',
    links: [
      ['evidence', 'Document verification'],
      ['drafting', 'Reply drafting'],
    ],
  },
  {
    company: 'Innodisk Corporation',
    location: 'New Taipei',
    role: 'Senior AI Engineer',
    dates: 'Nov 2023 – Jul 2025',
    summary: 'Developed computer vision systems for factory inspection.',
    detail:
      'I connected inspection machines to a shared API, tested anomaly detection models for circuit boards and wrote a package for comparing training runs.',
    links: [
      ['inspection', 'iVIT AOI'],
      ['tao', 'TaoAnalyzer'],
    ],
  },
  {
    company: 'GEOSAT Aerospace & Technology',
    location: 'Tainan',
    role: 'AI Engineer',
    dates: 'Sep 2019 – Feb 2023',
    summary: 'Turned aerial imagery into maps and training data.',
    detail:
      'I worked on palm detection, built a pipeline to track vehicles in aerial video and developed a desktop annotation tool for large raster images.',
    links: [
      ['tracking', 'Vehicle tracking'],
      ['palms', 'Oil palm detection'],
    ],
  },
]
export function Experience() {
  return (
    <section id="experience" className="frame chapter split">
      <div>
        <p className="eyebrow">Experience</p>
        <h1>Where I’ve worked</h1>
      </div>
      <div className="positions">
        {jobs.map((job, i) => (
          <details key={job.company} open={i === 0}>
            <summary>
              <div>
                <small>{job.dates}</small>
                <h2>{job.company}</h2>
                <p>
                  {job.role} <span>{job.location}, Taiwan</span>
                </p>
              </div>
              <Icon name="plus" />
            </summary>
            <div className="more">
              <p>
                {job.summary} {job.detail}
              </p>
              <div>
                {job.links.map(([id, name]) => (
                  <a key={id} href={base + 'work/#projects/' + id} className="inline">
                    {name}
                    <Icon name="external" />
                  </a>
                ))}
              </div>
            </div>
          </details>
        ))}
      </div>
    </section>
  )
}
export function Contact() {
  const [state, set] = useState<'idle' | 'copied' | 'failed'>('idle')
  useEffect(() => {
    if (state === 'idle') return
    const timer = setTimeout(() => set('idle'), 3200)
    return () => clearTimeout(timer)
  }, [state])
  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      set('copied')
    } catch {
      set('failed')
    }
  }
  return (
    <section id="contact" className="chapter">
      <div className="horizon" aria-hidden="true" />
      <div className="frame">
        <div>
          <p className="availability">
            <i />
            Open to work
          </p>
          <h1>Get in touch</h1>
          <p>
            Have a role in mind, a question about my work, or an idea for an app? I’d love to hear from
            you.
          </p>
          <div className="reach">
            <a href={'mailto:' + email}>
              {email}
              <Icon name="external" />
            </a>
            <button className="circle" onClick={copy} title="Copy email" aria-label="Copy email address">
              <Icon name={state === 'copied' ? 'check' : 'copy'} />
            </button>
          </div>
          <small role="status">
            {state === 'copied'
              ? 'Copied to clipboard.'
              : state === 'failed'
                ? 'Select the email address to copy it manually.'
                : ''}
          </small>
        </div>
        <footer>
          <span>© {new Date().getFullYear()} Elliot Su</span>
          <Socials />
          <a href={base}>
            Home <Icon name="arrow" />
          </a>
        </footer>
      </div>
    </section>
  )
}
