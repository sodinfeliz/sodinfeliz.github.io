// What the pages show on arrival, apart from the insides of a project.
// Each address must match the one its page uses, or it is downloaded twice.
const pictures = [
  'work/unfurl-wall-off.webp',
  'work/unfurl-wall-on.webp',
  'work/unfurl-lit.webp',
  'work/palms-survey.webp',
  'work/palms-cutouts.webp',
  'work/labelae-orchard.svg',
  'work/inspection-side.webp',
  'work/inspection-color.webp',
  'work/tracking-road.webp',
  'work/tracking-cars.webp',
  'work/dusk.webp',
  'ember/images/app-icon.png',
  'unfurl/images/app-icon.png',
  'tobiwa/images/app-icon.png',
  'strata/images/app-icon.png?v=382032c3',
]
// Kept so that the browser does not let go of them.
const kept: HTMLImageElement[] = []

/** Fetches the other pages' pictures and fonts once the first page is done, so none appear late. */
export function preloadPages() {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } }
  if (connection?.saveData) return
  addEventListener(
    'load',
    () => {
      for (const path of pictures) {
        const image = new Image()
        image.fetchPriority = 'low'
        image.src = import.meta.env.BASE_URL + path
        image.decode().catch(() => {})
        kept.push(image)
      }
      document.fonts.load('600 16px "Noto Sans TC"', '選舉板塊')
      document.fonts.load('16px Nunito')
    },
    { once: true },
  )
}
