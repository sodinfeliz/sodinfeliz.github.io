import { useState, type CSSProperties } from 'react'
import { Note, Options, Stories } from './EvidenceVisual'
import { best, guesses } from './trackingBoxes'
import { cars } from './trackingCars'

// The boxes, scores and numbers are the pipeline's own, from one five-second clip. The road behind
// the traffic is a still. Only the corrected box on the last slide is drawn by hand.
const work = import.meta.env.BASE_URL + 'work/'

export function TrackingCover() {
  return (
    <div className="cover demo tracking" aria-hidden="true">
      <div className="tracking-road">
        {cars.map(({ id, from, by, box, picture, row }) => (
          <div
            key={id}
            className="tracking-car"
            data-named={id === 13}
            data-beside={id === 12}
            data-heading={by[0] < 0 ? 'left' : 'right'}
            style={
              {
                left: from[0] + 'em',
                top: from[1] + 'em',
                '--move': by[0] + 'em ' + by[1] + 'em',
                '--width': box[0] + 'em',
                '--height': box[1] + 'em',
              } as CSSProperties
            }
          >
            <u />
            <div
              className="tracking-photo"
              style={{
                width: picture[0] + 'em',
                height: picture[1] + 'em',
                backgroundPositionY: -row + 'em',
              }}
            />
            <div className="tracking-found">
              <b>{id}</b>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

const views = [
  {
    name: 'Frame',
    count: '3840 × 2160',
    label: 'pixels in every frame',
    note: 'The drone films in 4K, but a detector can’t read that much at once.',
  },
  {
    name: 'Window',
    count: '1920 × 1024',
    label: 'pixels for the model to read',
    note: 'The camera hovers, so one fixed window can follow the road.',
  },
]
function Region() {
  const [index, select] = useState(0)
  const { count, label, note } = views[index]
  return (
    <>
      <div className="proof-scene tracking-region" data-step={index} aria-hidden="true">
        <div className="tracking-view">
          <div className="tracking-frame">
            <div className="tracking-window" />
          </div>
        </div>
        <div className="tracking-count">
          <b>{count}</b> {label}
        </div>
      </div>
      <Options
        label="Part of the frame"
        options={views.map(({ name }) => name)}
        index={index}
        select={select}
      />
      <Note title="Look where the road is">{note}</Note>
    </>
  )
}

const finds = [
  {
    name: 'Guesses',
    count: 876,
    label: 'guesses in one frame',
    note: 'The detector offers hundreds of boxes, many on the same car.',
  },
  {
    name: 'Best',
    count: 47,
    label: 'left after the overlaps go',
    note: 'Where boxes mostly overlap, only the strongest stays.',
  },
  {
    name: 'Sure',
    count: 36,
    label: 'boxes over 50% sure',
    note: 'Anything under 50% is dropped, like the second box on the truck.',
  },
]
// The close-up, in pixels of the original video.
const closeUp = { width: 340, height: 265.37 }
function Detect() {
  const [index, select] = useState(0)
  const { count, label, note } = finds[index]
  // Boxes cut off by the edge have no room for a score.
  const scored = best.filter(([x, y, , , score]) => score > 0.5 && x > 0 && y > 14)
  return (
    <>
      <div
        className="proof-scene tracking-plate tracking-detect"
        data-step={index}
        aria-hidden="true"
      >
        <svg viewBox={`0 0 ${closeUp.width} ${closeUp.height}`}>
          <g className="tracking-guesses">
            {guesses.map(([x, y, width, height, score], i) => (
              <rect key={i} {...{ x, y, width, height }} rx="2" opacity={0.18 + score / 2} />
            ))}
          </g>
          <g className="tracking-best">
            {best.map(([x, y, width, height, score], i) => (
              <rect key={i} {...{ x, y, width, height }} rx="2" data-sure={score > 0.5} />
            ))}
          </g>
        </svg>
        {scored.map(([x, y, width, , score]) => (
          <div
            key={x}
            className="tracking-score"
            style={{
              left: ((x + width / 2) / closeUp.width) * 100 + '%',
              top: (y / closeUp.height) * 100 + '%',
            }}
          >
            {Math.round(score * 100)}%
          </div>
        ))}
        <div className="tracking-count">
          <b>{count}</b> {label}
        </div>
      </div>
      <Options
        label="Detection step"
        options={finds.map(({ name }) => name)}
        index={index}
        select={select}
      />
      <Note title="One box per vehicle">{note}</Note>
    </>
  )
}

type Clip = { name: string; file: string; alt: string; note: string }
function Film({ label, title, clips }: { label: string; title: string; clips: Clip[] }) {
  const [index, select] = useState(0)
  const { file, alt, note } = clips[index]
  return (
    <>
      <div className="proof-scene tracking-plate">
        <picture>
          <source
            media="(prefers-reduced-motion: reduce)"
            srcSet={work + 'tracking-' + file + '.webp'}
          />
          <img src={work + 'tracking-' + file + '.gif'} width="640" height="499" alt={alt} />
        </picture>
      </div>
      <Options
        label={label}
        options={clips.map(({ name }) => name)}
        index={index}
        select={select}
      />
      <Note title={title}>{note}</Note>
    </>
  )
}
const Follow = () => (
  <Film
    label="What is drawn"
    title="Same car, same number"
    clips={[
      {
        name: 'Boxes',
        file: 'boxes',
        alt: 'Traffic on a motorway from above, with a box on each vehicle',
        note: 'On its own, a detector starts over in every frame.',
      },
      {
        name: 'Tracks',
        file: 'tracks',
        alt: 'The same traffic, with a number and a trail on each vehicle',
        note: 'Tracking links each box to the last, so a car keeps its number.',
      },
    ]}
  />
)
const Hidden = () => (
  <Film
    label="Time out of sight"
    title="Under the sign"
    clips={[
      {
        name: '10 frames',
        file: 'kept',
        alt: 'Car 15 passes under a sign gantry and comes out still numbered 15',
        note: 'Car 15 goes unseen for 10 frames. Its speed says where to look.',
      },
      {
        name: '12 frames',
        file: 'lost',
        alt: 'Car 5 passes under a sign gantry and comes out numbered 43',
        note: 'Car 5 goes unseen for 12, two past the limit, so it returns as 43.',
      },
    ]}
  />
)

const labels = [
  {
    name: 'Predicted',
    note: 'Each box is saved as a draft label. This one misses the cab. Fix it.',
    box: { xmin: 2722, ymin: 666, xmax: 2838, ymax: 695 },
  },
  {
    name: 'Corrected',
    note: 'Now it’s a training example. Adjusting a box beats drawing it.',
    box: { xmin: 2721, ymin: 665, xmax: 2850, ymax: 698 },
  },
]
// The truck's picture shows 250 pixels of the frame from this corner.
const corner = { x: 2662, y: 628 }
const scale = 24.6 / 250
function Label() {
  const [index, select] = useState(0)
  const { box, note } = labels[index]
  const { xmin, ymin, xmax, ymax } = box
  return (
    <>
      <div className="proof-scene tracking-label" data-step={index}>
        <div className="tracking-truck">
          <div
            className="tracking-box"
            style={
              {
                left: (xmin - corner.x) * scale + 'em',
                top: (ymin - corner.y) * scale + 'em',
                width: (xmax - xmin) * scale + 'em',
                height: (ymax - ymin) * scale + 'em',
              } as CSSProperties
            }
          >
            <span>vehicle</span>
            {[0, 1, 2, 3].map((i) => (
              <i key={i} />
            ))}
            <button
              type="button"
              aria-label="Stretch the box over the cab"
              disabled={index === 1}
              onClick={() => select(1)}
            />
          </div>
        </div>
        <div className="tracking-file" aria-hidden="true">
          <small>frame-00000.xml</small>
          <div>
            &lt;name&gt;<b>vehicle</b>&lt;/name&gt;
          </div>
          {Object.entries(box).map(([key, value]) => (
            <div key={key}>
              &lt;{key}&gt;<b data-new={index === 1}>{value}</b>&lt;/{key}&gt;
            </div>
          ))}
        </div>
      </div>
      <Options
        label="Label step"
        options={labels.map(({ name }) => name)}
        index={index}
        select={select}
      />
      <Note title="Boxes become labels">{note}</Note>
    </>
  )
}

const slides = [Region, Detect, Follow, Hidden, Label]
export function TrackingStories() {
  return <Stories id="tracking" label="How vehicle tracking works" slides={slides} />
}
