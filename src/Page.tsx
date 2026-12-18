import { useEffect, useState } from 'react'
import type { WindowId } from './App'
import { Icon, Brand } from './Icon'
import { Projects, Tags } from './Projects'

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

function About() {
  return (
    <div className="about">
      <div className="bio">
        <h2>Hi, I’m Elliot.</h2>
        <p>
          I’m an AI engineer based in Taipei. My first computer vision problem was counting oil palms
          from the air. For my master’s in applied mathematics, I used drone imagery to count trees and
          look for signs of disease.
        </p>
        <p>
          Since then, I’ve worked with factory inspectors and legal teams. I like building tools that let
          people check a model’s work, right down to a solder joint or a line on a scanned page.
        </p>
        <p>
          Outside work, I make iPhone apps. Two of them reflect a long-running curiosity about maps, from
          the flags of the world to the way Taiwan votes.
        </p>
        <a className="inline" href="#projects">
          Explore my projects <Icon name="arrow" />
        </a>
      </div>
      <div className="profile">
        <dl>
          <dt>location</dt>
          <dd>Taipei, Taiwan</dd>
          <dt>degree</dt>
          <dd>M.S. Applied Mathematics</dd>
          <dt>editor</dt>
          <dd>VS Code + Vim</dd>
          <dt>shell</dt>
          <dd>zsh</dd>
        </dl>
        <Activity />
      </div>
    </div>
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
function Skills() {
  return (
    <div className="skills">
      {skills.map((s, i) => (
        <a href={'#projects/' + s.id} key={s.id}>
          <span>0{i + 1}</span>
          <div>
            <h2>{s.name}</h2>
            <p>{s.text}</p>
          </div>
          <Tags items={s.tools} />
          <Icon name="arrow" />
        </a>
      ))}
    </div>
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
function Experience() {
  return (
    <div className="timeline">
      {jobs.map((job, i) => (
        <details key={job.company} open={i === 0}>
          <summary>
            <span className="dates">
              {job.dates}
              <small>{job.location}, Taiwan</small>
            </span>
            <span className="job">
              <strong>{job.company}</strong>
              <span>{job.role}</span>
              <span>{job.summary}</span>
            </span>
            <Icon name="down" />
          </summary>
          <div className="more">
            <p>{job.detail}</p>
            <div>
              {job.links.map(([id, name]) => (
                <a key={id} href={'#projects/' + id} className="inline">
                  {name}
                  <Icon name="arrow" />
                </a>
              ))}
            </div>
          </div>
        </details>
      ))}
    </div>
  )
}
function Contact() {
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
    <div className="contact">
      <p>
        I’m open to new roles. If you’re working on computer vision, document AI or an iPhone app, I’d
        love to hear about it.
      </p>
      <div className="reach">
        <a href={'mailto:' + email}>{email}</a>
        <button onClick={copy} title="Copy email" aria-label="Copy email address">
          <Icon name={state === 'copied' ? 'check' : 'copy'} />
        </button>
      </div>
      <small role="status">
        {state === 'copied'
          ? 'Copied to clipboard.'
          : state === 'failed'
            ? 'Select the address above to copy it manually.'
            : ''}
      </small>
      <div className="networks">
        <a className="inline" href={github} target="_blank" rel="noreferrer">
          <Brand name="GitHub" />
          GitHub
          <Icon name="external" />
        </a>
        <a
          className="inline"
          href="https://www.linkedin.com/in/elliot-su/"
          target="_blank"
          rel="noreferrer"
        >
          <Brand name="LinkedIn" />
          LinkedIn
          <Icon name="external" />
        </a>
      </div>
    </div>
  )
}

const pages = {
  about: ['cat about.md', 'About me', About],
  skills: ['cat skills.yml', 'Skills', Skills],
  experience: ['git log --oneline', 'Experience', Experience],
  projects: ['ls ~/projects', 'Projects', Projects],
  contact: ['cat contact.txt', 'Get in touch', Contact],
} as const
export function Page({ active }: { active: WindowId }) {
  if (active === 'home') return null
  const [cmd, title, Content] = pages[active]
  return (
    <section className={'page ' + active + '-page'}>
      <div className="prompt">
        <span>elliot@su</span>
        <b>:</b>
        <em>~</em>
        <i>❯</i>
        {cmd}
      </div>
      <h1>{title}</h1>
      <Content />
    </section>
  )
}
