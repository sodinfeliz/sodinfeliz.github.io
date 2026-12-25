import { useEffect, useState, useRef, type MouseEvent } from 'react'
import { Icon } from './Icon'
import { ClassificationCover, ClassificationStories } from './ClassificationVisual'
import { DraftingCover, DraftingStories } from './DraftingVisual'
import { EmberCover, EmberStories } from './EmberVisual'
import { EvidenceCover, EvidenceStories } from './EvidenceVisual'
import { InspectionCover, InspectionStories } from './InspectionVisual'
import { LabelaeCover, LabelaeStories } from './LabelaeVisual'
import { StrataCover, StrataStories } from './StrataVisual'
import { PalmsCover, PalmsStories } from './PalmsVisual'
import { PatternCover, PatternStories } from './PatternVisual'
import { PrecheckCover, PrecheckStories } from './PrecheckVisual'
import { QualityCover, QualityStories } from './QualityVisual'
import { TaoCover, TaoStories } from './TaoVisual'
import { TobiwaCover, TobiwaStories } from './TobiwaVisual'
import { TrackingCover, TrackingStories } from './TrackingVisual'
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
  icon?: string
}
// The last ones are under More work, on smaller cards.
export const all: Project[] = [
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
    id: 'drafting',
    title: 'Reply drafting',
    client: 'Pacston',
    headline: 'Draft replies that answer every question.',
    story:
      'Staff answered client messages by hand, though many asked things the firm already had approved answers for. I was the main developer of a service that splits each message into questions, drafts replies from approved answers and the client’s own form, and leaves the rest to staff. I also built the tools that score it against labeled messages.',
    tools: ['FastAPI', 'Claude', 'Agent Skills', 'MySQL', 'AWS'],
    facts: [
      ['Role', 'Main developer'],
      ['Period', 'Apr – Oct 2026'],
    ],
  },
  {
    id: 'labelae',
    title: 'Labelae Studio',
    client: 'GEOSAT',
    headline: 'One desktop app to label a whole survey.',
    story:
      'Generic labeling tools couldn’t open a survey image billions of pixels across, or keep a label tied to its place on the map. I designed and built a desktop app that does both, with a mode for palms, bananas, vehicles and field parcels. It cuts each image into training tiles, and in the tree modes it trains a model and finds the trees itself. It was the tool behind the oil palm work.',
    tools: ['PySide6', 'GDAL', 'OpenCV', 'Shapely', 'PyTorch'],
    facts: [
      ['Role', 'Sole developer'],
      ['Period', 'Jul 2020 – Oct 2022'],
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
    id: 'inspection',
    title: 'iVIT AOI',
    client: 'Innodisk',
    headline: 'A second look at flagged circuit boards.',
    story:
      'Inspection machines play it safe, so most of the solder joints they flag turn out to be fine, and someone still has to check each one. iVIT AOI takes a second look first. I built the API and database that turn the machines’ records and photos into training data, then trained models that judge each part against a good one, fixing labels and filling gaps in the data between rounds.',
    tools: ['FastAPI', 'PostgreSQL', 'NVIDIA TAO', 'Siamese network', 'DINOv2'],
    facts: [
      ['Role', 'Contributor'],
      ['Period', 'Nov 2023 – Jul 2025'],
    ],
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
    id: 'tobiwa',
    icon: 'tobiwa/images/app-icon.png',
    title: 'Tobiwa',
    client: 'Independent · iOS',
    headline: 'Tap to jump each ring in time.',
    story:
      'A one-tap arcade game in black and white. Rings spread across the screen, a tap jumps you anywhere, and waiting a moment longer pays more. I designed and built all of it. The rules run apart from the drawing, so thousands of simulated runs could set the pace, and AI reviewers score each build. It’s coming soon to the App Store.',
    tools: ['SwiftUI', 'SpriteKit', 'StoreKit 2', 'Game Center', 'iCloud'],
    facts: [
      ['Role', 'Sole developer'],
      ['Period', 'Dec 2026 – present'],
    ],
  },
  {
    id: 'ember',
    icon: 'ember/images/app-icon.png',
    title: 'Ember',
    client: 'Independent · iOS',
    headline: 'Know when each free trial ends.',
    story:
      'Subscriptions are easy to start and easy to forget. Ember shows what the next week will cost, counts down every free trial, and keeps the history of each bill. I designed and built all of it. There’s no account and no bank login: what you add stays on the phone, and in your own iCloud if you turn on sync.',
    tools: ['SwiftUI', 'SwiftData', 'CloudKit', 'WidgetKit', 'Vision'],
    facts: [
      ['Role', 'Sole developer'],
      ['Period', 'Feb 2026 – present'],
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
  {
    id: 'pattern',
    title: 'Pattern extraction',
    client: 'Innodisk',
    headline: 'Finding every look one part can have.',
    story:
      'The same part can look different from board to board, with another vendor, marking or light. A model that has mostly seen the common looks may flag a good but rare one. I built a command-line tool that describes each photo with a pretrained network, groups the similar ones into patterns, and saves the most typical photos of each. It was used to study the datasets behind iVIT AOI.',
    tools: ['PyTorch', 'ResNet', 't-SNE', 'DBSCAN', 'Plotly'],
    facts: [
      ['Role', 'Sole developer'],
      ['Period', 'Jan – Feb 2024'],
    ],
  },
  {
    id: 'tracking',
    title: 'Vehicle tracking',
    client: 'GEOSAT',
    headline: 'Following vehicles across video frames.',
    story:
      'Following traffic in drone footage takes two answers for every frame: where the vehicles are, and which one is which. I built a pipeline that finds them with RetinaNet or EfficientDet and links them into tracks with SORT. It can also save its boxes as draft labels, so reviewers correct them instead of drawing every one, and the corrected set can train the next model.',
    tools: ['TensorFlow', 'RetinaNet', 'EfficientDet', 'SORT', 'OpenCV'],
    facts: [
      ['Role', 'Sole developer'],
      ['Period', 'Aug – Sep 2020'],
    ],
  },
]
const apps = all.filter((p) => p.icon)
const work = all.filter((p) => !p.icon)
const categories = ['All', 'iPhone apps', 'AI engineering'] as const
export const readProject = () => all.find((p) => location.hash === '#projects/' + p.id)

export function ProjectCover({ id, full = false }: { id: string; full?: boolean }) {
  if (id === 'tao') return full ? <TaoStories /> : <TaoCover />
  if (id === 'pattern') return full ? <PatternStories /> : <PatternCover />
  if (id === 'evidence') return full ? <EvidenceStories /> : <EvidenceCover />
  if (id === 'drafting') return full ? <DraftingStories /> : <DraftingCover />
  if (id === 'precheck') return full ? <PrecheckStories /> : <PrecheckCover />
  if (id === 'quality') return full ? <QualityStories /> : <QualityCover />
  if (id === 'classification') return full ? <ClassificationStories /> : <ClassificationCover />
  if (id === 'palms') return full ? <PalmsStories /> : <PalmsCover />
  if (id === 'tracking') return full ? <TrackingStories /> : <TrackingCover />
  if (id === 'labelae') return full ? <LabelaeStories /> : <LabelaeCover />
  if (id === 'inspection') return full ? <InspectionStories /> : <InspectionCover />
  if (id === 'strata') return full ? <StrataStories /> : <StrataCover />
  if (id === 'unfurl') return full ? <UnfurlStories /> : <UnfurlCover />
  if (id === 'tobiwa') return full ? <TobiwaStories /> : <TobiwaCover />
  if (id === 'ember') return full ? <EmberStories /> : <EmberCover />
  return null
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
        <ProjectCover key={p.id} id={p.id} full />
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
/** Opens a project over the page it was picked on, so closing it leaves the visitor where they were. */
export function useCaseStudy(items: Project[], state?: object) {
  const [active, set] = useState(readProject)
  useEffect(() => {
    const change = () => set(readProject())
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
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
  const link = (id: string) => ({
    href: '#projects/' + id,
    'aria-haspopup': 'dialog' as const,
    onClick: (e: MouseEvent<HTMLAnchorElement>) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      e.preventDefault()
      history.pushState({ portfolioCase: true, ...state }, '', e.currentTarget.hash)
      set(readProject())
    },
  })
  return { link, study: active && <CaseStudy upcoming={upcoming} p={active} close={close} next={next} /> }
}
export function Projects() {
  const [filter, choose] = useState<string>(() => history.state?.category ?? 'All')
  const items = filter === categories[1] ? apps : filter === categories[2] ? work : all
  useEffect(() => {
    function change() {
      if (history.state?.category) choose(history.state.category)
    }
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
  const featured = items === all ? all[0] : undefined
  const others = items.filter((p) => p !== featured)
  // Rows of three, then as many rows of four as it takes for no card to be left over.
  const large = others.length - (others.length % 3) * 4
  const smaller = others.slice(large)
  function selectCategory(category: string) {
    history.replaceState({ ...history.state, category }, '')
    choose(category)
  }
  const { link, study } = useCaseStudy(items, { category: filter })
  const card = (p: Project) => (
    <a key={p.id} {...link(p.id)}>
      <ProjectCover id={p.id} />
      <div className="caption">
        <h2 lang={p.lang}>{p.title}</h2>
        <span>{p.client}</span>
        <p>{p.headline}</p>
      </div>
    </a>
  )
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
      <div className="gallery" key={filter}>
        {items === apps ? (
          <div className="apps">
            {apps.map((p) => (
              <a key={p.id} {...link(p.id)}>
                <div className="app-name">
                  <img src={base + p.icon} alt="" />
                  <h2 lang={p.lang}>{p.title}</h2>
                </div>
                <div className="app-cover">
                  <ProjectCover id={p.id} />
                </div>
                <p>{p.headline}</p>
              </a>
            ))}
          </div>
        ) : (
          <>
            {featured && (
              <a className="featured" {...link(featured.id)}>
                <ProjectCover id={featured.id} />
                <div className="feature-copy">
                  <small>{featured.client}</small>
                  <h2>{featured.title}</h2>
                  <p>{featured.intro ?? featured.headline}</p>
                  <div className="inline">
                    View project <Icon name="arrow" />
                  </div>
                </div>
              </a>
            )}
            {others.slice(0, large).map(card)}
            {smaller.length > 0 && (
              <div className="work-more">
                <h2>More work</h2>
                {smaller.map(card)}
              </div>
            )}
          </>
        )}
      </div>
      {study}
    </section>
  )
}
