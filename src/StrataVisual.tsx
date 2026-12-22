import { Icon } from './Icon'
import { useCarousel } from './useCarousel'
import { villages } from './strataVillages'

const images = import.meta.env.BASE_URL + 'strata/images/'

// The entry: villages as tiles, each with the votes that separated its top two candidates.
// Huilai is lit at rest and Chaoyang on hover.
export function StrataCover() {
  return (
    <div className="cover demo village-map" aria-hidden="true">
      <div>
        <svg viewBox="0 0 1 1">
          <defs>
            <linearGradient id="village-light" x1="0.1" y1="0" x2="0.3" y2="1">
              <stop stopColor="#7b5040" />
              <stop offset="1" stopColor="#573428" />
            </linearGradient>
            <linearGradient id="village-dark" x1="0.1" y1="0" x2="0.3" y2="1">
              <stop stopColor="#5f3b2f" />
              <stop offset="1" stopColor="#442820" />
            </linearGradient>
            <linearGradient id="village-edge" x1="0" y1="0" x2="0.2" y2="1">
              <stop stopColor="#ffe4d4" stopOpacity="0.46" />
              <stop offset="0.5" stopColor="#ffe4d4" stopOpacity="0.12" />
              <stop offset="1" stopColor="#ffe4d4" stopOpacity="0.07" />
            </linearGradient>
          </defs>
          <g>
            {villages.map(({ d, dark }) => (
              <path key={d} d={d} fill={`url(#village-${dark ? 'dark' : 'light'})`} />
            ))}
          </g>
          {villages.map(({ d, lit }) => lit && <path key={lit} className={'lit ' + lit} d={d} />)}
        </svg>
        {villages.map(
          ({ label, lit }) =>
            label && (
              <div
                key={label.name}
                className={lit && 'big ' + lit}
                style={{ left: label.x + 'em', top: label.y + 'em' }}
              >
                <small>{label.name}</small>
                <b>{label.gap}</b>
                {lit && <span>votes apart</span>}
              </div>
            ),
        )}
      </div>
    </div>
  )
}

const stories = [
  {
    scene: 'flips',
    image: 'compare2.webp',
    alt: 'Stripes show the 2022 winner’s party over the 2026 winner’s color in places that changed hands.',
    year: '2022 → 2026',
    value: '10 of 22',
    caption: 'counties and cities changed hands.',
  },
  {
    scene: 'village',
    image: 'voted.webp',
    alt: 'Presidential results in Huilai Village, Taichung. The top two candidates received 4,100 and 3,993 votes.',
    year: 'Taichung · 2024',
    value: '107',
    caption: 'votes between first and second in Huilai Village.',
  },
  {
    scene: 'city',
    image: 'overview.webp',
    alt: 'Kaohsiung’s election history and the 2006 mayoral result. Chen Chu won with 49.4% of the vote.',
    year: 'Kaohsiung · 2006',
    value: '1,114',
    caption: 'votes decided the mayoral race.',
  },
]

function PosterArt() {
  return (
    <>
      <svg viewBox="0 0 500 400" preserveAspectRatio="none" aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => (
          <path
            key={i}
            d={`M-5 ${358 - i * 11} C145 ${206 + i * 8} 246 ${426 - i * 17} 505 ${119 + i * 10}`}
            strokeWidth={0.8 + i * i * 0.017}
          />
        ))}
      </svg>
      <div className="strata-phone">
        <img
          src={images + 'nation.webp'}
          width="840"
          height="1827"
          alt="Taiwan’s 2024 presidential election results by county and city"
          draggable={false}
        />
      </div>
    </>
  )
}

export function StrataStories() {
  // The poster comes first, then the stories.
  const count = stories.length + 1
  const { index, step, bind } = useCarousel(count)
  const story = index > 0 ? stories[index - 1] : undefined
  const src = story && images + story.image

  return (
    <div
      {...bind}
      className="cover strata strata-stories"
      role="group"
      aria-label="Election stories"
      aria-roledescription="carousel"
    >
      {story ? (
        <div key={story.scene} className={'story-art ' + story.scene}>
          <div>
            <img src={src} alt={story.alt} draggable={false} />
          </div>
          {story.scene !== 'flips' && (
            <div>
              <img src={src} alt="" draggable={false} />
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="strata-poster">
            <PosterArt />
          </div>
          {/* Holds the art's place, so the controls stay where the other stories have them. */}
          <div className="story-art" />
        </>
      )}
      <div className="story-note">
        <div aria-live="polite" aria-atomic="true">
          {story ? (
            <>
              <span>{story.year}</span>
              <strong>{story.value}</strong> {story.caption}
            </>
          ) : (
            <div className="strata-title">
              <img src={images + 'wordmark.svg'} alt="選舉板塊" />
              1992–2026
            </div>
          )}
        </div>
        <div className="story-controls">
          <button type="button" aria-label="Previous election story" onClick={() => step(-1)}>
            <Icon name="arrow" />
          </button>
          <span>
            {index + 1} / {count}
          </span>
          <button type="button" aria-label="Next election story" onClick={() => step(1)}>
            <Icon name="arrow" />
          </button>
        </div>
      </div>
    </div>
  )
}
