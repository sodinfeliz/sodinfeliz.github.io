import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icon'

const images = import.meta.env.BASE_URL + 'strata/images/'

export function StrataPoster() {
  return (
    <div className="cover strata">
      <div className="strata-poster">
        <svg viewBox="0 0 500 400" preserveAspectRatio="none" aria-hidden="true">
          {Array.from({ length: 10 }, (_, i) => (
            <path
              key={i}
              d={`M-5 ${358 - i * 11} C145 ${206 + i * 8} 246 ${426 - i * 17} 505 ${119 + i * 10}`}
              strokeWidth={0.8 + i * i * 0.017}
            />
          ))}
        </svg>
        <div className="strata-title" aria-hidden="true">
          <img src={images + 'wordmark.svg'} alt="" />
          1992–2026
        </div>
        <div className="strata-phone">
          <img
            src={images + 'nation.webp'}
            width="840"
            height="1827"
            alt="Taiwan’s 2024 presidential election results by county and city"
          />
        </div>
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

export function StrataStories() {
  const [index, setIndex] = useState(0)
  const touch = useRef<{ clientX: number; clientY: number } | null>(null)
  const gallery = useRef<HTMLDivElement>(null)
  const story = stories[index]
  const src = images + story.image

  function step(direction: number) {
    setIndex((i) => (i + direction + stories.length) % stories.length)
  }

  useEffect(() => {
    // The close button receives focus when a project opens.
    const dialog = gallery.current?.closest('dialog')
    function navigate(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      step(event.key === 'ArrowRight' ? 1 : -1)
    }
    dialog?.addEventListener('keydown', navigate)
    return () => dialog?.removeEventListener('keydown', navigate)
  }, [])

  return (
    <div
      ref={gallery}
      className="cover strata strata-stories"
      role="group"
      aria-label="Election stories"
      aria-roledescription="carousel"
      onTouchStart={(event) => {
        touch.current = event.touches.length === 1 ? event.touches[0] : null
      }}
      onTouchCancel={() => {
        touch.current = null
      }}
      onTouchEnd={(event) => {
        const start = touch.current
        touch.current = null
        if (!start) return
        const end = event.changedTouches[0]
        const dx = end.clientX - start.clientX
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(end.clientY - start.clientY))
          step(dx < 0 ? 1 : -1)
      }}
    >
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
      <div className="story-note">
        <div aria-live="polite" aria-atomic="true">
          <span>{story.year}</span>
          <strong>{story.value}</strong> {story.caption}
        </div>
        <div className="story-controls">
          <button type="button" aria-label="Previous election story" onClick={() => step(-1)}>
            <Icon name="arrow" />
          </button>
          <span>
            {index + 1} / {stories.length}
          </span>
          <button type="button" aria-label="Next election story" onClick={() => step(1)}>
            <Icon name="arrow" />
          </button>
        </div>
      </div>
    </div>
  )
}
