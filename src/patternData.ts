// Every photo is drawn, and every position is made up. No factory pictures are included.
export type Photo = { id: number; look: number; x: number; y: number; turn: number; light: number }

let seed = 7
const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646

// How one part looks, how many photos show it, and where they land on the map, in em.
const groups = [
  { size: 16, x: 5.9, y: 5.5 },
  { size: 11, x: 17.9, y: 4.6 },
  { size: 9, x: 8.3, y: 14.1 },
  { size: 6, x: 19.7, y: 13.6 },
]
const oddOnes = [
  [12.2, 8.9],
  [1.5, 14.6],
  [13.9, 17],
]
/** The nearest places on a honeycomb, each moved a little. */
function around(size: number, cx: number, cy: number, wide = 1.86, tall = 1.62, loose = 0.42) {
  const places = []
  for (let row = -4; row <= 4; row++)
    for (let col = -4; col <= 4; col++) places.push([(col + (row % 2) / 2) * wide, row * tall])
  return places
    .sort((a, b) => Math.hypot(...a) - Math.hypot(...b))
    .slice(0, size)
    .map(([x, y]) => [cx + x + (random() - 0.5) * loose, cy + y + (random() - 0.5) * loose])
}
const places = [
  ...groups.flatMap(({ size, x, y }, look) => around(size, x, y).map((at) => ({ look, at }))),
  ...oddOnes.map((at, i) => ({ look: 5 + i, at })),
]
export const photos: Photo[] = places.map(({ look, at: [x, y] }, id) => ({
  id,
  look,
  x,
  y,
  turn: (random() - 0.5) * 9,
  light: 0.9 + random() * 0.22,
}))
// The order they were taken in, which mixes every look.
export const shuffled = photos.map(({ id }) => id)
for (let i = shuffled.length - 1; i > 0; i--) {
  const j = Math.floor(random() * (i + 1))
  ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
}

/** DBSCAN: a photo with enough others in reach starts a pattern, and -1 belongs to none. */
export function cluster(points: { x: number; y: number }[], reach: number, enough = 5) {
  const near = points.map((a) =>
    points.flatMap((b, i) => (Math.hypot(a.x - b.x, a.y - b.y) <= reach ? [i] : [])),
  )
  const labels = points.map(() => -1)
  let count = 0
  points.forEach((_, start) => {
    if (labels[start] !== -1 || near[start].length < enough) return
    const queue = [start]
    while (queue.length) {
      const next = queue.pop()!
      if (labels[next] !== -1) continue
      labels[next] = count
      if (near[next].length >= enough) queue.push(...near[next])
    }
    count++
  })
  return { labels, count }
}
/** A pattern's photos, nearest its center first. */
export function typical(look: number) {
  const own = photos.filter((photo) => photo.look === look)
  const mean = (axis: 'x' | 'y') => own.reduce((sum, photo) => sum + photo[axis], 0) / own.length
  const [x, y] = [mean('x'), mean('y')]
  return own.sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))
}

// The cover has its own arrangement, measured from its middle: the rare look there, and a group in each corner.
const rare = [
  [0, -1.95],
  [-1.22, 0],
  [1.22, 0],
  [-2.44, 1.95],
  [0, 1.95],
  [2.44, 1.95],
].map(([x, y]) => [x, y - 1.2])
const scene = [
  ...rare.map((at) => ({ look: 3, at })),
  ...around(14, -9.2, -6.3).map((at) => ({ look: 0, at })),
  ...around(12, 8.9, -5.7).map((at) => ({ look: 1, at })),
  ...around(12, -8.9, 5.8).map((at) => ({ look: 2, at })),
  ...around(12, 9.1, 6.3).map((at) => ({ look: 4, at })),
]
const order = scene.map((_, i) => i).sort(() => random() - 0.5)
export const coverPhotos = scene.map(({ look, at: [x, y] }, i) => ({
  look,
  x,
  y,
  turn: (random() - 0.5) * 9,
  at: order[i],
}))

// A closer view of the rare look beside a common one, whose photos sit closer together.
export const closeUp = [
  ...around(10, 6.5, 8.6, 2.6, 2.25, 0.24).map((at) => ({ look: 2, at })),
  ...around(6, 17.3, 8.9, 3.4, 2.95, 0.24).map((at) => ({ look: 3, at })),
].map(({ look, at: [x, y] }) => ({ look, x, y, turn: (random() - 0.5) * 9 }))
