import { useEffect, useState, type CSSProperties } from 'react'
import { Icon, Brand } from './Icon'
import { ProjectCover, all as projects, readProject, useCaseStudy } from './Projects'
import { EvidenceCover } from './EvidenceVisual'
import { InspectionCover } from './InspectionVisual'
import { PalmsCover } from './PalmsVisual'
import { StrataCover } from './StrataVisual'
import { UnfurlCover } from './UnfurlVisual'

const base = import.meta.env.BASE_URL
const github = 'https://github.com/sodinfeliz'
const email = 'elliotsu.dev@gmail.com'
export function Socials({ named = false }: { named?: boolean }) {
  return (
    <div className="socials">
      <a aria-label="GitHub" href={github} target="_blank" rel="noreferrer">
        <Brand name="GitHub" />
        {named && 'GitHub'}
      </a>
      <a aria-label="LinkedIn" href="https://www.linkedin.com/in/elliot-su/" target="_blank" rel="noreferrer">
        <Brand name="LinkedIn" />
        {named && 'LinkedIn'}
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
          I’m Elliot, an AI engineer in Taipei with a background in applied mathematics. I like turning
          complicated things into something people can see and check for themselves, both at work and in the
          iPhone apps I design, build and ship on my own in my spare time.
        </p>
      </div>
      <div className="looks">
        {looks.map(({ id, year, end, text, Cover }, i) => (
          <button
            key={id}
            type="button"
            className={i === open ? 'open' : undefined}
            aria-expanded={i === open}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(i)}
            onFocus={() => setOpen(i)}
            onClick={() => setOpen(i)}
          >
            <span className="look-art" aria-hidden="true">
              <Cover />
            </span>
            <b>{end}</b>
            <small>{year}</small>
            <span className="look-text">{text}</span>
          </button>
        ))}
      </div>
    </section>
  )
}

const pick = (ids: string[]) => ids.map((id) => projects.find((p) => p.id === id)!)
/** A shared or refreshed link to a project opens the group that the project is in. */
const groupOf = (groups: string[][]) =>
  Math.max(
    0,
    groups.findIndex((ids) => ids.includes(readProject()?.id ?? '')),
  )

const skills = [
  {
    name: 'iOS & desktop apps',
    text: 'Designed and built from the first sketch, for iPhone on my own and for the desktop at work.',
    tools: ['SwiftUI', 'SQLite', 'CloudKit', 'PySide6'],
    proof: [
      ['strata', 'Strata'],
      ['unfurl', 'Unfurl'],
      ['labelae', 'Labelae Studio'],
    ],
  },
  {
    name: 'LLM applications',
    text: 'Services around language models that draft from approved answers, and leave what they can’t answer to people.',
    tools: ['Claude', 'OpenAI', 'Agent Skills', 'Prompt caching'],
    proof: [
      ['drafting', 'Reply drafting'],
      ['precheck', 'Questionnaire precheck'],
      ['classification', 'Document classification'],
    ],
  },
  {
    name: 'Document AI',
    text: 'Scans turned into answers that point back to the page, after a check that the page can be read at all.',
    tools: ['OCR', 'GROBID', 'OpenCV', 'Vision LLMs'],
    proof: [
      ['evidence', 'Document verification'],
      ['quality', 'Scan quality checks'],
      ['classification', 'Document classification'],
    ],
  },
  {
    name: 'Evaluation',
    text: 'One test for every model, on labeled data, so a change is shown to help or hurt before it ships.',
    tools: ['Labeled sets', 'F1', 'ROC', 'scikit-learn'],
    proof: [
      ['tao', 'TaoAnalyzer'],
      ['drafting', 'Reply drafting'],
      ['inspection', 'iVIT AOI'],
    ],
  },
  {
    name: 'Computer vision',
    text: 'Models trained to find small things in big pictures, from palm crowns to solder joints.',
    tools: ['PyTorch', 'DeepLabv3+', 'DINOv2', 'NVIDIA TAO'],
    proof: [
      ['palms', 'Oil palm detection'],
      ['inspection', 'iVIT AOI'],
      ['tracking', 'Vehicle tracking'],
    ],
  },
  {
    name: 'Backend & cloud',
    text: 'Models shipped as services, with queues for the slow work and a way back when something fails.',
    tools: ['FastAPI', 'PostgreSQL', 'Docker', 'AWS'],
    proof: [
      ['inspection', 'iVIT AOI'],
      ['evidence', 'Document verification'],
      ['quality', 'Scan quality checks'],
    ],
  },
]
const skillProjects = skills.map(({ proof }) => proof.map(([id]) => id))
export function Skills() {
  const [index, setIndex] = useState(() => groupOf(skillProjects))
  const { link, study } = useCaseStudy(pick(skillProjects[index]))
  return (
    <section id="skills" className="chapter frame">
      <div className="skills-head">
        <div>
          <p className="eyebrow">Expertise</p>
          <h1>What I do</h1>
        </div>
        <p>
          <span>I have worked on aerial surveys, circuit boards and scanned documents.</span>{' '}
          <span>The data changed with every job, but the way I work did not.</span>{' '}
          <span>I clean the data, test every model the same way, and ship something people use.</span>
        </p>
      </div>
      <div className="skills">
        <div className="skill-names">
          {skills.map(({ name }, i) => (
            <button
              key={name}
              type="button"
              aria-pressed={i === index}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setIndex(i)}
              onClick={() => setIndex(i)}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="skill-stage">
          {skills.map(({ name, text, tools, proof }, i) => (
            <div
              key={name}
              className={i === index ? 'skill open' : 'skill'}
              // A phone lists every group, so a tap also says which one Next project follows.
              onClickCapture={() => setIndex(i)}
            >
              <div className="skill-text">
                <h2>{name}</h2>
                <p>{text}</p>
                <small>{tools.join(' · ')}</small>
              </div>
              <div className="skill-proof gallery">
                {proof.map(([id, title]) => (
                  <a key={id} {...link(id)}>
                    <span className="skill-art" aria-hidden="true">
                      <ProjectCover id={id} />
                    </span>
                    <b>{title}</b>
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      {study}
    </section>
  )
}

type Job = {
  company: string
  location: string
  role: string
  start: string
  end?: string
  text: string
  projects: { id: string; name: string; start: string; end?: string; color: string }[]
}
const jobs: Job[] = [
  {
    company: 'Independent',
    location: 'Taipei',
    role: 'iOS developer',
    start: 'Nov 2026',
    text: 'After Pacston I set aside time to design and build iPhone apps of my own. Unfurl came first, then Strata and Tobiwa, and Ember kept growing alongside them.',
    projects: [
      { id: 'ember', name: 'Ember', start: 'Feb 2026', color: '#f08a4b' },
      { id: 'unfurl', name: 'Unfurl', start: 'Nov 2026', color: '#86e3ee' },
      { id: 'strata', name: 'Strata', start: 'Dec 2026', color: '#f0ab88' },
      { id: 'tobiwa', name: 'Tobiwa', start: 'Dec 2026', color: '#eef3f2' },
    ],
  },
  {
    company: 'Pacston Technologies',
    location: 'Taipei',
    role: 'Senior AI Engineer',
    start: 'Jul 2025',
    end: 'Oct 2026',
    text: 'Built document verification and reply drafting tools for legal teams. I linked form fields to their sources in PDFs and added checks for blurry or cropped scans. For replies, I evaluated how well the model handled each type of question.',
    projects: [
      {
        id: 'classification',
        name: 'Document classification',
        start: 'Jul 2025',
        end: 'Oct 2026',
        color: '#ffd98f',
      },
      { id: 'evidence', name: 'Document verification', start: 'Sep 2025', end: 'Dec 2025', color: '#a5f3d6' },
      {
        id: 'precheck',
        name: 'Questionnaire precheck',
        start: 'Mar 2026',
        end: 'Apr 2026',
        color: '#f08fb0',
      },
      { id: 'drafting', name: 'Reply drafting', start: 'Apr 2026', end: 'Oct 2026', color: '#a9cbff' },
      { id: 'quality', name: 'Scan quality checks', start: 'Aug 2026', end: 'Oct 2026', color: '#7cc3df' },
    ],
  },
  {
    company: 'Innodisk Corporation',
    location: 'New Taipei',
    role: 'Senior AI Engineer',
    start: 'Nov 2023',
    end: 'Jul 2025',
    text: 'Developed computer vision systems for factory inspection. I connected inspection machines to a shared API, tested anomaly detection models for circuit boards and wrote a package for comparing training runs.',
    projects: [
      { id: 'inspection', name: 'iVIT AOI', start: 'Nov 2023', end: 'Jul 2025', color: '#b9b4ff' },
      { id: 'pattern', name: 'Pattern extraction', start: 'Jan 2024', end: 'Feb 2024', color: '#7fd9b0' },
      { id: 'tao', name: 'TaoAnalyzer', start: 'Mar 2024', end: 'Aug 2024', color: '#c9a8ff' },
    ],
  },
  {
    company: 'GEOSAT Aerospace & Technology',
    location: 'Tainan',
    role: 'AI Engineer',
    start: 'Sep 2019',
    end: 'Feb 2023',
    text: 'Turned aerial imagery into maps and training data. I worked on palm detection, built a pipeline to track vehicles in aerial video and developed a desktop annotation tool for large raster images.',
    projects: [
      { id: 'palms', name: 'Oil palm detection', start: 'Oct 2019', end: 'Apr 2020', color: '#ffd84d' },
      { id: 'labelae', name: 'Labelae Studio', start: 'Jul 2020', end: 'Oct 2022', color: '#b4b8ff' },
      { id: 'tracking', name: 'Vehicle tracking', start: 'Aug 2020', end: 'Sep 2020', color: '#c8f560' },
    ],
  },
]

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const toMonth = (date: string) => Number(date.slice(4)) * 12 + months.indexOf(date.slice(0, 3))
const thisMonth = new Date().getFullYear() * 12 + new Date().getMonth()
const period = (start: string, end = 'present') =>
  (start.slice(4) === end.slice(4) ? start.slice(0, 3) : start) + ' – ' + end
function duration(start: string, end: string) {
  const total = toMonth(end) - toMonth(start) + 1
  const years = Math.floor(total / 12)
  return [years && years + ' yr', total % 12 && (total % 12) + ' mo'].filter(Boolean).join(' ')
}

/** The role’s projects as bars on a calendar that runs from its first month to its last. */
function Calendar({ job, link }: { job: Job; link: ReturnType<typeof useCaseStudy>['link'] }) {
  const first = toMonth(job.start)
  const after = (job.end ? toMonth(job.end) : Math.max(thisMonth, first)) + 1
  const total = after - first
  const at = (month: number) => (Math.min(Math.max(month - first, 0), total) / total) * 100
  const step = total <= 3 ? 1 : total <= 18 ? 3 : total <= 24 ? 6 : 12
  const ticks = Array.from({ length: total }, (_, i) => first + i).filter((month) => month % step === 0)
  const few = job.projects.length < 4
  return (
    <div
      className={few ? 'job-calendar few' : 'job-calendar'}
      style={{ '--rows': job.projects.length } as CSSProperties}
    >
      <div className="job-months" aria-hidden="true">
        {ticks.map((month, i) => {
          const year = Math.floor(month / 12)
          const name = months[month % 12]
          return (
            <i key={month} style={{ left: at(month) + '%' }}>
              {/* A label this close to the edge would run out of the panel. */}
              {at(month) < 93 && (
                <span>{step === 12 ? year : i === 0 || month % 12 === 0 ? name + ' ' + year : name}</span>
              )}
            </i>
          )
        })}
      </div>
      {job.projects.map(({ id, name, start, end, color }) => {
        const project = projects.find((p) => p.id === id)!
        const left = at(toMonth(start))
        const right = end ? at(toMonth(end) + 1) : 100
        const bar = [
          'job-bar',
          !end && 'ongoing',
          toMonth(start) < first && 'earlier',
          end && left > 62 && 'late',
        ]
        return (
          <a
            key={id}
            className="job-project"
            {...link(id)}
            style={{ '--color': color, '--left': left + '%', '--right': 100 - right + '%' } as CSSProperties}
          >
            {project.icon ? (
              <img className="job-art app-icon" src={base + project.icon} alt="" />
            ) : (
              <span className="job-art" aria-hidden="true">
                <ProjectCover id={id} />
              </span>
            )}
            <span className="job-name">
              <b>{name}</b>
              {few && <small>{project.headline}</small>}
            </span>
            <span className={bar.filter(Boolean).join(' ')}>
              <i />
              <small>{end ? period(start, end) : 'Since ' + start}</small>
            </span>
          </a>
        )
      })}
    </div>
  )
}
const jobProjects = jobs.map((job) => job.projects.map(({ id }) => id))
export function Experience() {
  const [index, setIndex] = useState(() => groupOf(jobProjects))
  const { link, study } = useCaseStudy(pick(jobProjects[index]))
  return (
    <section id="experience" className="chapter frame">
      <div className="jobs-side">
        <p className="eyebrow">Experience</p>
        <h1>Where I’ve worked</h1>
        <div className="job-list">
          {jobs.map(({ company, role, start, end }, i) => (
            <button
              key={company}
              type="button"
              aria-pressed={i === index}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setIndex(i)}
              onClick={() => setIndex(i)}
            >
              <small>{period(start, end)}</small>
              <b>{company}</b>
              <span>{role}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="jobs">
        {jobs.map((job, i) => (
          <div
            key={job.company}
            className={i === index ? 'job open' : 'job'}
            onClickCapture={() => setIndex(i)}
          >
            <div className="job-head">
              <div>
                <h2>{job.company}</h2>
                <p>
                  <strong>{job.role}</strong> <span>{job.location}, Taiwan</span>
                </p>
              </div>
              <small>
                {period(job.start, job.end)}
                {job.end && <span>{duration(job.start, job.end)}</span>}
              </small>
            </div>
            <p className="job-text">{job.text}</p>
            <Calendar job={job} link={link} />
          </div>
        ))}
      </div>
      {study}
    </section>
  )
}
// The four pieces of the logo, in the units of Monogram.
const panes = [
  [10, 2, 36, 2, 29, 9, 8, 9],
  [6.5, 14, 28, 14, 21, 21, 4.5, 21],
  [3, 27, 28, 27, 21, 34, 1, 34],
  [
    42, 2, 63, 2, 56, 9, 44, 9, 39, 14, 56, 14, 59, 18, 43, 34, 26, 34, 33, 27, 41, 27, 47, 21, 30, 21, 27,
    17,
  ],
].map((flat) => Array.from({ length: flat.length / 2 }, (_, i) => [flat[i * 2] - 1, flat[i * 2 + 1] - 2]))
/** The logo as a window onto Taipei, with the tower in the E and the moon in the S. */
function LogoWindow() {
  return (
    <div className="logo-window" aria-hidden="true">
      {panes.map((points, i) => (
        <div
          key={i}
          style={
            {
              '--i': i,
              clipPath: `polygon(${points.map(([x, y]) => `${(x / 62) * 100}% ${(y / 32) * 100}%`)})`,
            } as CSSProperties
          }
        >
          <img src={base + 'work/dusk.webp'} alt="" />
          <svg viewBox="0 0 62 32" fill="none">
            <polygon points={points.join(' ')} />
            <polygon points={points.join(' ')} />
          </svg>
        </div>
      ))}
    </div>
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
    <section
      id="contact"
      className="chapter"
      onPointerMove={({ currentTarget, clientX, clientY }) => {
        // The view shifts a little against its frame, as it does through a real window.
        currentTarget.style.setProperty('--look-x', String(clientX / innerWidth - 0.5))
        currentTarget.style.setProperty('--look-y', String(clientY / innerHeight - 0.5))
      }}
    >
      <div className="frame">
        <div className="contact">
          <div>
            <p className="availability">
              <i />
              Open to work
            </p>
            <h1>Get in touch</h1>
            <p>
              Have a role in mind, a question about my work, or an idea for an app? I’d love to hear from you.
            </p>
            <div className="reach">
              <a href={'mailto:' + email}>{email}</a>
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
            <Socials named />
          </div>
          <LogoWindow />
        </div>
        <footer>
          <span>© {new Date().getFullYear()} Elliot Su</span>
          <a href={base}>
            Home <Icon name="arrow" />
          </a>
        </footer>
      </div>
    </section>
  )
}
