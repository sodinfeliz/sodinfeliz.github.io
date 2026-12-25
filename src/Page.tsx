import { useEffect, useState } from 'react'
import { Icon, Brand } from './Icon'
import { ProjectCover } from './Projects'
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
      <a aria-label="LinkedIn" href="https://www.linkedin.com/in/elliot-su/" target="_blank" rel="noreferrer">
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
export function Skills() {
  const [index, setIndex] = useState(0)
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
            <div key={name} className={i === index ? 'skill open' : 'skill'}>
              <div className="skill-text">
                <h2>{name}</h2>
                <p>{text}</p>
                <small>{tools.join(' · ')}</small>
              </div>
              <div className="skill-proof gallery">
                {proof.map(([id, title]) => (
                  <a key={id} href={base + 'work/#projects/' + id}>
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
      ['labelae', 'Labelae Studio'],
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
            Have a role in mind, a question about my work, or an idea for an app? I’d love to hear from you.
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
