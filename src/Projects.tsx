import { useEffect, useState } from 'react'
import { Icon } from './Icon'

const base = import.meta.env.BASE_URL
type Project = {
  id: string
  title: string
  client: string
  headline: string
  story: string
  tools: string[]
  screen?: string
  alt?: string
  steps?: string[]
}
const apps: Project[] = [
  {
    id: 'strata',
    title: '選舉板塊',
    client: 'Independent · iOS',
    headline: 'Three decades of elections on one map.',
    story:
      'How has your neighborhood voted since 1992? I built an offline map of Taiwan’s elections through 2026. Pick a county, zoom in to a village and compare results across years.',
    tools: ['SwiftUI', 'SQLite', 'Python'],
    screen: 'nation.webp',
    alt: 'Taiwan election results by county',
  },
  {
    id: 'unfurl',
    title: 'Unfurl',
    client: 'Independent · iOS',
    headline: 'Five flags a day, one globe to fill.',
    story:
      'Everyone gets the same five flags each day. Each flag you recognize unlocks a place on your globe. I built Unfurl to connect the colors on a flag with the shape and location of its country.',
    tools: ['iOS', 'Geography', '3D globe'],
    screen: 'en-hero.jpg',
    alt: 'Daily flag game in Unfurl',
  },
  {
    id: 'ember',
    title: 'Ember',
    client: 'Independent · iOS',
    headline: 'When does that free trial end?',
    story:
      'I designed Ember to put subscriptions, renewals and free trials on one timeline. You can see what’s due next and how much you’re spending across services.',
    tools: ['iOS', 'Subscriptions', 'Reminders'],
    screen: 'mockup-dashboard.png',
    alt: 'Ember subscription dashboard',
  },
]
const work: Project[] = [
  {
    id: 'evidence',
    title: 'Document verification',
    client: 'Pacston',
    headline: 'A click takes reviewers back to the evidence.',
    story:
      'I led the backend work to link form fields to specific regions in a PDF. Reviewers can click a value to see its source and check discrepancies flagged across forms and supporting records.',
    tools: ['OCR', 'Document AI', 'Python'],
    steps: ['Scan PDF', 'Locate text', 'Link field'],
  },
  {
    id: 'drafting',
    title: 'Reply drafting',
    client: 'Pacston',
    headline: 'One message can contain several questions.',
    story:
      'I built a service that separates questions, retrieves approved guidance and case details, then drafts a reply for staff to review. I evaluated each topic separately to see which questions the model missed.',
    tools: ['LLMs', 'Retrieval', 'F1 evaluation'],
    steps: ['Questions', 'Retrieve', 'Human review'],
  },
  {
    id: 'inspection',
    title: 'iVIT AOI',
    client: 'Innodisk',
    headline: 'A second look at flagged circuit boards.',
    story:
      'I built an API that pairs machine inspection records with component images. We trained models to recheck suspected solder defects, then tested thresholds to reduce false alarms while keeping real defects visible to inspectors.',
    tools: ['FastAPI', 'PostgreSQL', 'NVIDIA TAO', 'DINOv2'],
    alt: 'Circuit board components under inspection',
  },
  {
    id: 'tao',
    title: 'TaoAnalyzer',
    client: 'Innodisk',
    headline: 'From training logs to a reviewable report.',
    story:
      'Comparing training runs meant digging through long log files. I wrote a Python package that extracts metrics from NVIDIA TAO logs, plots them and produces a PDF for model reviews.',
    tools: ['Python', 'NVIDIA TAO', 'PDF'],
    steps: ['Read logs', 'Plot data', 'Export PDF'],
  },
  {
    id: 'tracking',
    title: 'Vehicle tracking',
    client: 'GEOSAT',
    headline: 'Following vehicles across video frames.',
    story:
      'I built a pipeline that detects vehicles in aerial footage and links them into tracks with SORT. Each track doubles as a set of candidate annotations that reviewers can correct and export for training.',
    tools: ['RetinaNet', 'EfficientDet', 'SORT', 'Pascal VOC'],
  },
  {
    id: 'palms',
    title: 'Oil palm detection',
    client: 'GEOSAT',
    headline: 'Mapping oil palms in about 95% less labeling time.',
    story:
      'I worked on a pipeline that splits aerial imagery into tiles, merges overlapping predictions and converts each palm crown to a point on a map. Reviewers could correct the predictions instead of marking every tree by hand.',
    tools: ['DeepLabv3+', 'Segmentation', 'GIS'],
    alt: 'Aerial view of individually marked oil palm crowns',
  },
]
const groups = [
  { name: 'iPhone apps', items: apps },
  { name: 'AI engineering', items: work },
]
const all = [...apps, ...work]
const readProject = () => all.find((p) => p.id === location.hash.split('/')[1]) ?? apps[0]

function Preview({ project: p }: { project: Project }) {
  if (p.screen)
    return (
      <figure className={'phone ' + p.id}>
        <img src={base + p.id + '/images/' + p.screen} alt={p.alt} />
      </figure>
    )
  if (p.steps)
    return (
      <figure className="flow">
        {p.steps.map((step, i) => (
          <div key={step}>
            {i > 0 && <Icon name="arrow" />}
            <span>
              <small>0{i + 1}</small>
              {step}
            </span>
          </div>
        ))}
      </figure>
    )
  if (p.id === 'tracking')
    return (
      <video
        className="footage"
        src={base + 'work/tracking.mp4'}
        muted
        loop
        playsInline
        controls
        autoPlay={!matchMedia('(prefers-reduced-motion: reduce)').matches}
        aria-label="Aerial vehicle tracking demonstration"
      />
    )
  return (
    <figure className={'sample ' + p.id}>
      <img src={base + 'work/' + p.id + '.webp'} alt={p.alt} />
    </figure>
  )
}
export function Tags({ items }: { items: string[] }) {
  return (
    <ul className="tags">
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  )
}
export function Projects() {
  const [p, set] = useState(readProject)
  const index = all.indexOf(p)
  useEffect(() => {
    const change = () => set(readProject())
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
  return (
    <div className="explorer">
      <div
        className="tree"
        onKeyDown={(e) => {
          if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
          e.preventDefault()
          const links = e.currentTarget.querySelectorAll('a')
          const start = Array.from(links).indexOf(e.target as HTMLAnchorElement)
          const next = links[(start + links.length + (e.key === 'ArrowUp' ? -1 : 1)) % links.length]
          next.focus()
          next.click()
        }}
      >
        {groups.map((g) => (
          <div key={g.name}>
            <h2>
              <Icon name="folder" />
              {g.name}
              <span>{g.items.length}</span>
            </h2>
            {g.items.map((item) => (
              <a
                key={item.id}
                href={'#projects/' + item.id}
                aria-current={p === item ? 'true' : undefined}
              >
                <span>{item.title}</span>
                {item === p && <Icon name="arrow" />}
              </a>
            ))}
          </div>
        ))}
      </div>
      <label className="picker">
        <Icon name="folder" />
        <select
          aria-label="Choose project"
          value={p.id}
          onChange={(e) => (location.hash = 'projects/' + e.target.value)}
        >
          {groups.map((g) => (
            <optgroup label={g.name} key={g.name}>
              {g.items.map((item) => (
                <option value={item.id} key={item.id}>
                  {item.title}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <Icon name="down" />
      </label>
      <article className="detail" aria-live="polite" key={p.id}>
        <div className="preview">
          <Preview project={p} />
        </div>
        <div className="case">
          <div className="meta">
            {p.screen && (
              <img width="42" height="42" src={base + p.id + '/images/app-icon.png'} alt="" />
            )}
            <div>
              {p.client}
              <h2>{p.title}</h2>
            </div>
            <span>
              0{index + 1} / 0{all.length}
            </span>
          </div>
          <h3>{p.headline}</h3>
          <p>{p.story}</p>
          <Tags items={p.tools} />
          <div className="case-links">
            {p.screen && (
              <a
                className="inline"
                href={'https://elliotsu.com/' + p.id + '/'}
                target="_blank"
                rel="noreferrer"
              >
                Visit website <Icon name="external" />
              </a>
            )}
            <a className="inline" href={'#projects/' + all[(index + 1) % all.length].id}>
              Next project <Icon name="arrow" />
            </a>
          </div>
        </div>
      </article>
    </div>
  )
}
