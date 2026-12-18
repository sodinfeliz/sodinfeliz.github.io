import { useEffect, useState, useRef } from 'react'
import { Icon } from './Icon'
import { ProjectDemo, type DemoId } from './ProjectDemo'

const base = import.meta.env.BASE_URL
type Project = {
  id: string
  title: string
  lang?: string
  client: string
  headline: string
  story: string
  tools: string[]
  screens?: { first: string; second: string; width: number; height: number }
  alt?: string
  demo?: DemoId
}
const all: Project[] = [
  {
    id: 'evidence',
    title: 'Document verification',
    client: 'Pacston',
    headline: 'A click takes reviewers back to the evidence.',
    story:
      'I led the backend work to link form fields to specific regions in a PDF. Reviewers can click a value to see its source and check discrepancies flagged across forms and supporting records.',
    tools: ['OCR', 'Document AI', 'Python'],
    demo: 'evidence',
  },
  {
    id: 'strata',
    title: '選舉板塊',
    lang: 'zh-Hant',
    client: 'Independent · iOS',
    headline: 'Three decades of elections on one map.',
    story:
      'How has your neighborhood voted since 1992? I built an offline map of Taiwan’s elections through 2026. Pick a county, zoom in to a village and compare results across years.',
    tools: ['SwiftUI', 'SQLite', 'Python'],
    screens: {
      first: 'strata/images/nation.webp',
      second: 'strata/images/compare2.webp',
      width: 840,
      height: 1827,
    },
    alt: 'Taiwan election results by county',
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
  {
    id: 'unfurl',
    title: 'Unfurl',
    client: 'Independent · iOS',
    headline: 'Five flags a day, one globe to fill.',
    story:
      'Everyone gets the same five flags each day. Each flag you recognize unlocks a place on your globe. I built Unfurl to connect the colors on a flag with the shape and location of its country.',
    tools: ['iOS', 'Geography', '3D globe'],
    screens: {
      first: 'unfurl/images/en-hero.jpg',
      second: 'work/unfurl-quiz.webp',
      width: 644,
      height: 1400,
    },
    alt: 'Daily flag game in Unfurl',
  },
  {
    id: 'drafting',
    title: 'Reply drafting',
    client: 'Pacston',
    headline: 'One message can contain several questions.',
    story:
      'I built a service that separates questions, retrieves approved guidance and case details, then drafts a reply for staff to review. I evaluated each topic separately to see which questions the model missed.',
    tools: ['LLMs', 'Retrieval', 'F1 evaluation'],
    demo: 'drafting',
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
    id: 'ember',
    title: 'Ember',
    client: 'Independent · iOS',
    headline: 'When does that free trial end?',
    story:
      'I designed Ember to put subscriptions, renewals and free trials on one timeline. You can see what’s due next and how much you’re spending across services.',
    tools: ['iOS', 'Subscriptions', 'Reminders'],
    screens: {
      first: 'work/ember-dashboard.webp',
      second: 'work/ember-insights.webp',
      width: 900,
      height: 1773,
    },
    alt: 'Ember subscription dashboard',
  },
  {
    id: 'tao',
    title: 'TaoAnalyzer',
    client: 'Innodisk',
    headline: 'From training logs to a reviewable report.',
    story:
      'Comparing training runs meant digging through long log files. I wrote a Python package that extracts metrics from NVIDIA TAO logs, plots them and produces a PDF for model reviews.',
    tools: ['Python', 'NVIDIA TAO', 'PDF'],
    demo: 'tao',
  },
]
const apps = all.filter((p) => p.screens)
const work = all.filter((p) => !p.screens)
const categories = ['All', 'iPhone apps', 'AI engineering'] as const
const readProject = () => all.find((p) => location.hash === '#projects/' + p.id)
function Visual({ p, full = false }: { p: Project; full?: boolean }) {
  if (p.demo) return <ProjectDemo id={p.demo} full={full} />
  if (full && p.id === 'strata')
    return (
      <figure className="cover strata flips">
        <div className="flip-map">
          <img
            src={base + 'strata/images/compare2.webp'}
            alt="Map of Taiwan showing changes in local election winners by county and city"
          />
        </div>
        <figcaption>
          <span>2022 → 2026</span>
          <strong>10 of 22</strong> counties and cities changed parties.
        </figcaption>
      </figure>
    )
  if (p.screens)
    return (
      <div className={'cover devices ' + p.id}>
        <div className="orbits" />
        <img
          loading="lazy"
          className="second"
          src={base + p.screens.second}
          width={p.screens.width}
          height={p.screens.height}
          alt=""
        />
        <img
          loading={full || p.id === 'strata' ? 'eager' : 'lazy'}
          className="first"
          src={base + p.screens.first}
          width={p.screens.width}
          height={p.screens.height}
          alt={p.alt}
        />
      </div>
    )
  if (p.id === 'tracking')
    return (
      <div className="cover tracking">
        <video
          src={base + (full ? 'work/tracking.mp4' : 'work/tracking-preview.mp4') + '#t=0.1'}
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
      <img loading={full ? 'eager' : 'lazy'} src={base + 'work/' + p.id + '.webp'} alt={p.alt} />
      {p.id === 'inspection' && (
        <div className="targets" aria-hidden="true">
          {[1, 2, 3, 4].map((i) => (
            <span key={i}>0{i}</span>
          ))}
        </div>
      )}
    </div>
  )
}
function CaseStudy({
  p,
  close,
  next,
  upcoming,
}: {
  p: Project
  close: () => void
  next: () => void
  upcoming: Project
}) {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const el = dialog.current!
    el.showModal()
    return () => el.close()
  }, [])
  useEffect(() => {
    dialog.current?.scrollTo(0, 0)
    dialog.current?.querySelector<HTMLButtonElement>('.dismiss')?.focus({ preventScroll: true })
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
            {p.screens && (
              <img width="38" height="38" src={base + p.id + '/images/app-icon.png'} alt="" />
            )}
            <div>
              {p.client}
              <h2 id="case-title" aria-live="polite" lang={p.lang}>
                {p.title}
              </h2>
            </div>
          </div>
          <h3>{p.headline}</h3>
          <p>{p.story}</p>
          <small>{p.tools.join('  ·  ')}</small>
          <div className="case-links">
            {p.screens && (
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
              <span>
                <span className="next-label">Next project</span>
                <span lang={upcoming.lang}>{upcoming.title}</span>
              </span>
              <Icon name="arrow" />
            </button>
          </div>
        </article>
      </div>
    </dialog>
  )
}
export function Projects() {
  const [active, set] = useState(readProject)
  const [filter, choose] = useState<string>(() => history.state?.category ?? 'All')
  const items = filter === categories[1] ? apps : filter === categories[2] ? work : all
  useEffect(() => {
    function change() {
      if (history.state?.category) choose(history.state.category)
      set(readProject())
    }
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
  const featured = items === all ? all[0] : undefined
  const upcoming = items[active ? (items.indexOf(active) + 1) % items.length : 0]
  function next() {
    history.replaceState(history.state, '', '#projects/' + upcoming.id)
    set(upcoming)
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
      <div className={featured ? 'gallery overview' : 'gallery'} key={filter}>
        {items.map((p) => (
          <a
            key={p.id}
            className={p === featured ? 'featured' : undefined}
            href={'#projects/' + p.id}
            aria-haspopup="dialog"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
              e.preventDefault()
              history.pushState({ portfolioCase: true, category: filter }, '', e.currentTarget.hash)
              set(p)
            }}
          >
            <Visual p={p} />
            {p === featured ? (
              <div className="feature-copy">
                <small>{p.client}</small>
                <h2>{p.title}</h2>
                <p>{p.headline}</p>
                <div className="inline">
                  View project <Icon name="arrow" />
                </div>
              </div>
            ) : (
              <div className="caption">
                <div>
                  <h2 lang={p.lang}>{p.title}</h2>
                  <span>{p.client}</span>
                </div>
                <Icon name="plus" />
              </div>
            )}
          </a>
        ))}
      </div>
      {active && <CaseStudy upcoming={upcoming} p={active} close={close} next={next} />}
    </section>
  )
}
