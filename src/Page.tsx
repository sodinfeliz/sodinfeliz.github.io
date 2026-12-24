import { useEffect, useState } from 'react'
import { Icon, Brand } from './Icon'
import { SkillDiagram } from './SkillDiagram'
import { EvidenceCover } from './EvidenceVisual'
import { InspectionCover } from './InspectionVisual'
import { PalmsCover } from './PalmsVisual'
import { StrataCover } from './StrataVisual'
import { UnfurlCover } from './UnfurlVisual'

const base = import.meta.env.BASE_URL
const github = 'https://github.com/sodinfeliz'
const email = 'elliotsu.dev@gmail.com'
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
const looks = [
  {
    id: 'palms',
    year: '2019',
    end: 'trees from the air.',
    text: 'My first models counted oil palms in drone imagery, for a master’s in applied mathematics.',
    Cover: PalmsCover,
  },
  {
    id: 'inspection',
    year: '2023',
    end: 'solder joints.',
    text: 'When a machine flagged a circuit board, my tools gave it a second look.',
    Cover: InspectionCover,
  },
  {
    id: 'evidence',
    year: '2025',
    end: 'lines on a page.',
    text: 'For legal teams, I linked every answer to the place it came from.',
    Cover: EvidenceCover,
  },
  {
    id: 'unfurl',
    year: '2026',
    end: 'every flag there is.',
    text: 'Unfurl teaches the flags of the world, five a day.',
    Cover: UnfurlCover,
  },
  {
    id: 'strata',
    year: '2026',
    end: 'how my home votes.',
    text: 'Strata draws Taiwan’s elections, village by village.',
    Cover: StrataCover,
  },
]
export function About() {
  const [open, setOpen] = useState(0)
  return (
    <section id="about" className="chapter frame">
      <div className="about-head">
        <div>
          <p className="eyebrow">About me</p>
          <h1>I look closely at</h1>
        </div>
        <p>
          I’m Elliot, an AI engineer in Taipei. I build tools that let people check a model’s work, and
          iPhone apps about what I’m curious about.
        </p>
      </div>
      <div className="looks">
        {looks.map(({ id, year, end, text, Cover }, i) => (
          <a
            key={id}
            className={i === open ? 'open' : undefined}
            href={base + 'work/#projects/' + id}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(i)}
            onFocus={(e) => e.currentTarget.matches(':focus-visible') && setOpen(i)}
            onClick={(e) => {
              // A first tap opens the row, a second goes to its project.
              if (i === open) return
              e.preventDefault()
              setOpen(i)
            }}
          >
            <span className="look-art" aria-hidden="true">
              <Cover />
            </span>
            <b>{end}</b>
            <small>{year}</small>
            <span className="look-text">{text}</span>
          </a>
        ))}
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
export function Skills() {
  const [index, setIndex] = useState(0)
  return (
    <section id="skills" className="chapter frame split">
      <div>
        <p className="eyebrow">Expertise</p>
        <h1>What I do</h1>
        <SkillDiagram kind={marks[index]} />
      </div>
      <div className="specialties">
        {skills.map((s, i) => (
          <a
            className={i === index ? 'active' : undefined}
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
            <Icon name="arrow" />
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
      ['classification', 'Document classification'],
      ['precheck', 'Questionnaire precheck'],
      ['quality', 'Scan quality checks'],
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
                  <strong>{job.role}</strong> <span>{job.location}, Taiwan</span>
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
                    <Icon name="arrow" />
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
              <Icon name="mail" />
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
