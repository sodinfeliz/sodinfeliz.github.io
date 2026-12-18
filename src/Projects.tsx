import { useEffect, useState, useRef } from 'react'
import { Icon } from './Icon'

const base = import.meta.env.BASE_URL
type Project = {
  id: string
  title: string
  lang?: string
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
    lang: 'zh-Hant',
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
const all = [...apps, ...work]
const categories = ['All', 'iPhone apps', 'AI engineering'] as const
const otherScreen: Record<string, string> = {
  strata: 'compare2.webp',
  unfurl: 'en-quiz.png',
  ember: 'mockup-insights.png',
}
const readProject = () => all.find((p) => location.hash === '#projects/' + p.id)
function Graphic({ id }: { id: string }) {
  // Abstract illustrations stand in for private documents and training reports.
  return (
    <svg className="graphic" viewBox="0 0 360 270" fill="none" stroke="currentColor" aria-hidden="true">
      {id === 'tao' ? (
        <>
          <path d="M50 55V217H318M50 177H318M50 137H318M50 97H318M50 57H318" opacity=".27" />
          {Array.from({ length: 17 }, (_, i) => (
            <path
              key={i}
              d={
                'M50 ' +
                (187 + i) +
                ' C108 ' +
                (185 + i) +
                ' 90 ' +
                (72 + i * 8) +
                ' 145 ' +
                (115 + i * 3) +
                ' S218 ' +
                (194 - i * 5) +
                ' 260 ' +
                (90 + i * 4) +
                ' T318 ' +
                (65 + i * 5)
              }
              opacity={1 - i * 0.045}
              strokeWidth="1.6"
            />
          ))}
          <circle cx="318" cy="65" r="4" fill="currentColor" />
        </>
      ) : id === 'drafting' ? (
        <>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={'translate(' + (58 + (i % 2) * 96) + ' ' + (41 + i * 66) + ')'}>
              <path
                d="M14 0h118q14 0 14 14v28q0 14-14 14H14L0 65V14Q0 0 14 0Z"
                fill="currentColor"
                fillOpacity={i === 1 ? 0.25 : 0.07}
              />
              <path d="M18 19h110M18 29h90M18 39h60" strokeWidth="2" opacity=".6" />
            </g>
          ))}
        </>
      ) : (
        <>
          <g transform="rotate(-12 140 140)">
            <rect x="80" y="43" width="135" height="182" rx="5" fill="#112f31" strokeOpacity=".6" />
            <path
              d="M99 70h65M99 89h98M99 100h90M99 111h98M99 152h98M99 163h88M99 174h98M99 201h32"
              strokeWidth="3"
              opacity=".45"
            />
            <rect x="94" y="120" width="106" height="22" fill="currentColor" fillOpacity=".14" />
            <path d="M100 131h73" strokeWidth="3" />
          </g>
          <path d="M204 119L244 89H298" strokeDasharray="3 3" />
          <circle cx="244" cy="89" r="3" fill="currentColor" />
          <rect x="229" y="104" width="89" height="37" rx="6" fill="#194541" />
          <path d="M241 123h42m8-2 5 5 10-10" strokeWidth="2" />
        </>
      )}
    </svg>
  )
}
function Visual({ p, full = false }: { p: Project; full?: boolean }) {
  if (p.screen)
    return (
      <div className={'cover devices ' + p.id}>
        <div className="orbits" />
        <img
          loading="lazy"
          className="second"
          src={base + p.id + '/images/' + otherScreen[p.id]}
          alt=""
        />
        <img
          loading={full ? 'eager' : 'lazy'}
          className="first"
          src={base + p.id + '/images/' + p.screen}
          alt={p.alt}
        />
      </div>
    )
  if (p.id === 'tracking')
    return (
      <div className="cover tracking">
        <video
          src={base + 'work/tracking.mp4#t=0.1'}
          preload="metadata"
          muted
          loop
          playsInline
          controls={full}
          autoPlay={full && !matchMedia('(prefers-reduced-motion: reduce)').matches}
          aria-label="Aerial vehicle tracking demonstration"
        />
      </div>
    )
  return (
    <div className={'cover ' + p.id}>
      {p.steps ? (
        <Graphic id={p.id} />
      ) : (
        <img loading={full ? 'eager' : 'lazy'} src={base + 'work/' + p.id + '.webp'} alt={p.alt} />
      )}
    </div>
  )
}
function CaseStudy({ p, close, next }: { p: Project; close: () => void; next: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const el = dialog.current!
    el.showModal()
    return () => el.close()
  }, [])
  useEffect(() => {
    dialog.current?.scrollTo(0, 0)
  }, [p])
  return (
    <dialog
      ref={dialog}
      aria-labelledby="case-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
    >
      <div className="case">
        <button className="circle dismiss" aria-label="Close project" onClick={close}>
          <Icon name="close" />
        </button>
        <Visual key={p.id} p={p} full />
        <article>
          <div className="client">
            {p.screen && (
              <img width="38" height="38" src={base + p.id + '/images/app-icon.png'} alt="" />
            )}
            <div>
              {p.client}
              <h2 id="case-title" lang={p.lang}>
                {p.title}
              </h2>
            </div>
          </div>
          <h3>{p.headline}</h3>
          <p>{p.story}</p>
          {p.steps && (
            <ol>
              {p.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          )}
          <small>{p.tools.join('  ·  ')}</small>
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
            <button className="inline" onClick={next}>
              Next project <Icon name="arrow" />
            </button>
          </div>
        </article>
      </div>
    </dialog>
  )
}
export function Projects() {
  const [active, set] = useState(readProject)
  const [filter, choose] = useState<string>('All')
  const items = filter === categories[1] ? apps : filter === categories[2] ? work : all
  useEffect(() => {
    function change() {
      set(readProject())
    }
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
  function next() {
    if (!active) return
    const project = all[(all.indexOf(active) + 1) % all.length]
    history.replaceState(history.state, '', '#projects/' + project.id)
    set(project)
  }
  function close() {
    if (history.state?.portfolioCase) history.back()
    else {
      history.replaceState(null, '', location.pathname + location.search)
      set(undefined)
    }
  }
  return (
    <section className="chapter frame" id="projects">
      <div className="work-head">
        <div>
          <p className="eyebrow">Portfolio</p>
          <h1>Selected work</h1>
        </div>
        <div className="filters" role="group" aria-label="Filter projects">
          {categories.map((c) => (
            <button key={c} aria-pressed={c === filter} onClick={() => choose(c)}>
              {c}
            </button>
          ))}
        </div>
      </div>
      <div className="gallery" key={filter}>
        {items.map((p) => (
          <a
            key={p.id}
            href={'#projects/' + p.id}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
              e.preventDefault()
              history.pushState({ portfolioCase: true }, '', e.currentTarget.hash)
              set(p)
            }}
          >
            <Visual p={p} />
            <div className="caption">
              <div>
                <h2 lang={p.lang}>{p.title}</h2>
                <span>{p.client}</span>
              </div>
              <Icon name="external" />
            </div>
          </a>
        ))}
      </div>
      {active && <CaseStudy p={active} close={close} next={next} />}
    </section>
  )
}
