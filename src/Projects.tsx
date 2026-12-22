import { useEffect, useState, useRef } from 'react'
import { Icon } from './Icon'
import { ClassificationCover, ClassificationStories } from './ClassificationVisual'
import { DraftingCover, DraftingStories } from './DraftingVisual'
import { EvidenceCover, EvidenceStories } from './EvidenceVisual'
import { StrataCover, StrataStories } from './StrataVisual'
import { PalmsCover, PalmsStories } from './PalmsVisual'
import { PrecheckCover, PrecheckStories } from './PrecheckVisual'
import { QualityCover, QualityStories } from './QualityVisual'
import { TaoCover, TaoStories } from './TaoVisual'
import { UnfurlCover, UnfurlStories } from './UnfurlVisual'

const base = import.meta.env.BASE_URL
type Project = {
  id: string
  title: string
  lang?: string
  client: string
  headline: string
  intro?: string
  story: string
  tools: string[]
  facts?: [string, string][]
  screens?: { first: string; second: string; width: number; height: number }
  icon?: string
  alt?: string
}
const all: Project[] = [
  {
    id: 'evidence',
    title: 'Document verification',
    client: 'Pacston',
    headline: 'A click takes reviewers back to the evidence.',
    intro:
      'A service that finds each questionnaire answer in an applicant’s documents and marks where it sits on the page, so reviewers can check it in one click.',
    story:
      'I led a team of five building a service that finds each questionnaire answer in an applicant’s supporting documents and returns where it sits on the page. An LLM picks the value, OCR locates it, and reviewers click a field to see the matching box in the source. I built the shared OCR and rotation pipeline, the step that ties each answer to its box, and detectors for travel documents, birth certificates, pay stubs, employment letters and diplomas.',
    tools: ['OCR', 'Document AI', 'LLMs', 'FastAPI', 'AWS'],
    facts: [
      ['Role', 'Project lead'],
      ['Period', 'Sep – Dec 2025'],
      ['Team', '5 people'],
    ],
  },
  {
    id: 'strata',
    title: 'Strata | 選舉板塊',
    lang: 'zh-Hant',
    client: 'Independent · iOS',
    headline: 'Taiwan’s elections, village by village.',
    story:
      'I built Strata to explore how Taiwan votes. Its offline map brings together election results from 1992 to 2026, so you can compare regions or see how voting patterns have changed in your own neighborhood.',
    tools: ['SwiftUI', 'SQLite', 'Python'],
    icon: 'strata/images/app-icon.png?v=382032c3',
  },
  {
    id: 'palms',
    title: 'Oil palm detection',
    client: 'GEOSAT',
    headline: 'Mapping oil palms in about 95% less labeling time.',
    story:
      'Counting oil palms meant marking every tree by hand across whole plantation surveys. I trained a segmentation model that finds the crowns, and built the pipeline around it: it cuts the imagery into tiles, merges the overlapping predictions and turns each crown into a point on the map. Reviewers correct those points instead of placing them. It grew out of my master’s thesis, which I wrote with GEOSAT’s drone surveys.',
    tools: ['PyTorch', 'DeepLabv3+', 'OpenCV', 'GDAL'],
    facts: [
      ['Role', 'Contributor'],
      ['Period', 'Oct 2019 – Apr 2020'],
    ],
  },
  {
    id: 'unfurl',
    icon: 'unfurl/images/app-icon.png',
    title: 'Unfurl',
    client: 'Independent · iOS',
    headline: 'Five flags a day, one globe to fill.',
    story:
      'Everyone gets the same five flags each day, and each one you recognize lights up its country on your globe. I built Unfurl to connect the colors on a flag with the shape and location of its country. There is no account and no server: the date decides the puzzle, and progress stays on the phone and in iCloud.',
    tools: ['SwiftUI', 'Canvas', 'StoreKit', 'iCloud'],
    facts: [
      ['Role', 'Sole developer'],
      ['Period', 'Nov 2026 – present'],
    ],
  },
  {
    id: 'drafting',
    title: 'Reply drafting',
    client: 'Pacston',
    headline: 'One message can contain several questions.',
    story:
      'Staff answered client messages by hand, though many asked things the firm already had approved answers for. I was the main developer of a service that splits each message into questions, drafts replies from approved answers and the client’s own form, and leaves the rest to staff. I also built the tools that score it against labeled messages.',
    tools: ['FastAPI', 'Claude', 'Agent Skills', 'MySQL', 'AWS'],
    facts: [
      ['Role', 'Main developer'],
      ['Period', 'Apr – Oct 2026'],
    ],
  },
  {
    id: 'classification',
    title: 'Document classification',
    client: 'Pacston',
    headline: 'Rules place most files. An LLM reads the rest.',
    story:
      'Clients used to sort petition documents into exhibits by hand. I was the main developer of a service that sorts them: file name rules and text matching place what they can, and only the leftovers get a full read by an LLM, which is slower and costs more. Each file comes back with its exhibit and the reason it belongs there.',
    tools: ['FastAPI', 'GROBID', 'Document AI', 'LLMs', 'AWS'],
    facts: [
      ['Role', 'Main developer'],
      ['Period', 'Jul 2025 – Oct 2026'],
    ],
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
    id: 'precheck',
    title: 'Questionnaire precheck',
    client: 'Pacston',
    headline: 'Catching wrong answers before a reviewer starts.',
    story:
      'Reviewers checked every questionnaire answer by hand and could still miss two that disagreed. This service does a first pass. Fixed rules compare answers with the client record, then an LLM checks each section against its handbook and the uploaded documents. I was the main developer: I merged the checks into two phases and rebuilt how documents, CVs and addresses are read.',
    tools: ['FastAPI', 'LLMs', 'Document AI', 'PostgreSQL', 'Google Maps'],
    facts: [
      ['Role', 'Main developer'],
      ['Period', 'Mar – Apr 2026'],
      ['Team', '3 people'],
    ],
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
    icon: 'ember/images/app-icon.png',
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
    id: 'quality',
    title: 'Scan quality checks',
    client: 'Pacston',
    headline: 'Spotting a bad scan while the original is still at hand.',
    story:
      'Unusable uploads were often noticed only at review, when the applicant might no longer have the original. I built a service that checks each page on upload. It finds the printed text, measures its blur, contrast and letter height, and fails a page only when the evidence is clear. If a page can’t be judged, it says so.',
    tools: ['OpenCV', 'NumPy', 'FastAPI', 'PostgreSQL', 'AWS'],
    facts: [
      ['Role', 'Main developer'],
      ['Period', 'Aug – Oct 2026'],
    ],
  },
  {
    id: 'tao',
    title: 'TaoAnalyzer',
    client: 'Innodisk',
    headline: 'From scattered results to one report.',
    story:
      'NVIDIA TAO spreads a model’s results across a training log, a table of scores and the dataset files, so every review meant writing the analysis by hand. I built a Python package that reads all three, compares every cutoff, picks out the images worth checking, and puts it all in one PDF. It was used to review the inspection models behind iVIT AOI.',
    tools: ['Python', 'NVIDIA TAO', 'pandas', 'scikit-learn', 'ReportLab'],
    facts: [
      ['Role', 'Sole developer'],
      ['Period', 'Mar – Aug 2024'],
    ],
  },
]
const apps = all.filter((p) => p.icon)
const work = all.filter((p) => !p.icon)
const categories = ['All', 'iPhone apps', 'AI engineering'] as const
const readProject = () => all.find((p) => location.hash === '#projects/' + p.id)

function prepareScreens({ currentTarget }: React.SyntheticEvent<HTMLAnchorElement>) {
  // The dialog reuses both screenshots at a larger size. Never block a click on decoding.
  for (const image of currentTarget.querySelectorAll<HTMLImageElement>('.devices img')) {
    image.decode().catch(() => {})
  }
}

function Visual({ p, full = false }: { p: Project; full?: boolean }) {
  if (p.id === 'tao') return full ? <TaoStories /> : <TaoCover />
  if (p.id === 'evidence') return full ? <EvidenceStories /> : <EvidenceCover />
  if (p.id === 'drafting') return full ? <DraftingStories /> : <DraftingCover />
  if (p.id === 'precheck') return full ? <PrecheckStories /> : <PrecheckCover />
  if (p.id === 'quality') return full ? <QualityStories /> : <QualityCover />
  if (p.id === 'classification') return full ? <ClassificationStories /> : <ClassificationCover />
  if (p.id === 'palms') return full ? <PalmsStories /> : <PalmsCover />
  if (p.id === 'strata') return full ? <StrataStories /> : <StrataCover />
  if (p.id === 'unfurl') return full ? <UnfurlStories /> : <UnfurlCover />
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
          loading={full ? 'eager' : 'lazy'}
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
            {p.icon && <img width="38" height="38" src={base + p.icon} alt="" />}
            <div>
              {p.client}
              <h2 id="case-title" aria-live="polite" lang={p.lang}>
                {p.title}
              </h2>
            </div>
          </div>
          <h3>{p.headline}</h3>
          {p.facts && (
            <dl className="facts">
              {p.facts.map(([term, value]) => (
                <div key={term}>
                  <dt>{term}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          )}
          <p>{p.story}</p>
          <small>{p.tools.join('  ·  ')}</small>
          <div className="case-links">
            {p.icon && (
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
  const isLarge = (p: Project) => items === all && (p.id === 'strata' || p.id === 'palms')
  const upcoming = items[active ? (items.indexOf(active) + 1) % items.length : 0]
  function selectCategory(category: string) {
    history.replaceState({ ...history.state, category }, '')
    choose(category)
  }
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
            <button key={c} aria-pressed={c === filter} onClick={() => selectCategory(c)}>
              {c}
            </button>
          ))}
        </div>
      </div>
      <div className={featured ? 'gallery overview' : 'gallery'} key={filter}>
        {items.map((p) => (
          <a
            key={p.id}
            className={p === featured ? 'featured' : isLarge(p) ? 'large' : undefined}
            href={'#projects/' + p.id}
            aria-haspopup="dialog"
            onPointerEnter={prepareScreens}
            onFocus={prepareScreens}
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
                <p>{p.intro ?? p.headline}</p>
                <div className="inline">
                  View project <Icon name="arrow" />
                </div>
              </div>
            ) : (
              <div className="caption">
                <div>
                  <h2 lang={p.lang}>{p.title}</h2>
                  {isLarge(p) && <p>{p.headline}</p>}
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
