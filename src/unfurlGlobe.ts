type Vector = [number, number, number]
type Land = { code: string; rings: Vector[][] }
export type Atlas = { lands: Land[]; dots: { code: string; at: Vector }[] }
export type View = { longitude: number; latitude: number }
type Color = [number, number, number]

const radians = Math.PI / 180
const dot = (a: Vector, b: Vector) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
function sphere(longitude: number, latitude: number): Vector {
  const [l, p] = [longitude * radians, latitude * radians]
  return [Math.cos(p) * Math.cos(l), Math.cos(p) * Math.sin(l), Math.sin(p)]
}
export const mix = (a: Color, b: Color, amount: number) =>
  `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * amount))})`

const steps = (from: number, to: number, by: number) =>
  Array.from({ length: (to - from) / by + 1 }, (_, i) => from + i * by)
const graticule = [
  ...steps(0, 330, 30).map((l) => steps(-85, 85, 5).map((p) => sphere(l, p))),
  ...steps(-60, 60, 30).map((p) => steps(0, 360, 5).map((l) => sphere(l, p))),
]

// Each ring in the files is a flat list of longitudes and latitudes.
type Rings = Record<string, number[][]>
async function load(path: string): Promise<Atlas> {
  const response = await fetch(import.meta.env.BASE_URL + path)
  if (!response.ok) throw new Error(`${path}: ${response.status}`)
  const data = (await response.json()) as {
    countries: Rings
    dots?: Record<string, [number, number]>
  }
  const size = (rings: number[][]) => Math.max(...rings.map((ring) => ring.length))
  return {
    // Large countries first, so an enclave is painted over the land around it.
    lands: Object.entries(data.countries)
      .sort(([, a], [, b]) => size(b) - size(a))
      .map(([code, rings]) => ({
        code,
        rings: rings.map((ring) =>
          steps(0, ring.length - 2, 2).map((i) => sphere(ring[i], ring[i + 1])),
        ),
      })),
    dots: Object.entries(data.dots ?? {}).map(([code, at]) => ({ code, at: sphere(...at) })),
  }
}
const loaded = new Map<string, Promise<Atlas>>()
export function loadAtlas(path: string) {
  let atlas = loaded.get(path)
  if (!atlas) {
    atlas = load(path)
    atlas.catch(() => loaded.delete(path))
    loaded.set(path, atlas)
  }
  return atlas
}

// The app's own colors for each look.
export type Look = {
  sea: string
  missing: Color
  collected: Color
  line: string
  grid: string
  rim: string
  halo?: string
  isFlat?: boolean
}
const light = { line: '#1c212d2e', grid: '#ffffff8c', rim: '#fff' }
export const looks = {
  classic: { ...light, sea: '#a9d9f1', missing: [255, 250, 238], collected: [63, 155, 114] },
  dusk: { ...light, sea: '#dad0f5', missing: [255, 248, 243], collected: [180, 87, 158] },
  lagoon: { ...light, sea: '#c0e9e2', missing: [255, 251, 242], collected: [219, 106, 78] },
  ink: {
    sea: '#191b22',
    missing: [52, 56, 68],
    collected: [239, 234, 221],
    line: '#0000008c',
    grid: '#ece8de1f',
    rim: '#d9ae45',
    isFlat: true,
  },
  cyberpunk: {
    sea: '#0b0f20',
    missing: [19, 25, 53],
    collected: [31, 229, 242],
    line: '#ff3db4f2',
    grid: '#ff3db438',
    rim: '#ff3db4',
    halo: '#ff3db438',
    isFlat: true,
  },
} satisfies Record<string, Look>
export const gold: Color = [226, 179, 60]

// Paints the globe, or with `zoom` a map cut from a globe that many canvas widths in radius.
export function paint(
  canvas: HTMLCanvasElement,
  atlas: Atlas,
  view: View,
  look: Look,
  fill: (code: string) => string,
  {
    zoom,
    raised = [],
    spread,
  }: {
    zoom?: number
    raised?: { code: string; color: string }[]
    // How far a new look has spread from the foot of the globe, from 0 to 1.
    spread?: number
  } = {},
) {
  const { clientWidth: width, clientHeight: height } = canvas
  const density = Math.min(devicePixelRatio || 1, 2)
  const [pixelWidth, pixelHeight] = [width, height].map((v) => Math.round(v * density))
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth
    canvas.height = pixelHeight
  }
  const x = canvas.getContext('2d')
  if (!x || !width) return
  const disc = (cx: number, cy: number, r: number) => {
    x.beginPath()
    x.arc(cx, cy, r, 0, Math.PI * 2)
  }
  x.save()
  x.setTransform(density, 0, 0, density, 0, 0)
  if (spread === undefined) x.clearRect(0, 0, width, height)
  else {
    disc(width / 2, height, spread * height * 1.15)
    x.clip()
  }

  const [cx, cy] = [width / 2, height / 2]
  const radius = zoom ? width * zoom : width * 0.474
  const [l, p] = [view.longitude * radians, view.latitude * radians]
  const front = sphere(view.longitude, view.latitude)
  const east: Vector = [-Math.sin(l), Math.cos(l), 0]
  const north: Vector = [-Math.sin(p) * Math.cos(l), -Math.sin(p) * Math.sin(l), Math.cos(p)]
  if (!zoom) {
    disc(cx, cy, cx - 1)
    x.fillStyle = look.rim
    x.fill()
  }
  disc(cx, cy, radius)
  x.fillStyle = look.sea
  x.fill()
  x.clip()

  x.strokeStyle = look.grid
  x.lineWidth = zoom ? 1 : 0.6
  x.beginPath()
  for (const line of graticule) {
    let isDrawing = false
    for (const point of line) {
      const isInFront = dot(point, front) > 0
      const at = [cx + radius * dot(point, east), cy - radius * dot(point, north)] as const
      if (isInFront) isDrawing ? x.lineTo(...at) : x.moveTo(...at)
      isDrawing = isInFront
    }
  }
  x.stroke()

  // Points behind the globe are moved to its edge, so a country that crosses it stays closed.
  const trace = (rings: Vector[][], lift = 0) => {
    x.beginPath()
    let isVisible = false
    for (const ring of rings) {
      if (!ring.some((point) => dot(point, front) > 0)) continue
      isVisible = true
      ring.forEach((point, i) => {
        const [right, up] = [dot(point, east), dot(point, north)]
        const reach = dot(point, front) < 0 ? Math.hypot(right, up) || 1 : 1
        const at = [cx + (radius * right) / reach, cy - (radius * up) / reach - lift] as const
        i ? x.lineTo(...at) : x.moveTo(...at)
      })
      x.closePath()
    }
    return isVisible
  }
  x.lineJoin = 'round'
  for (const { code, rings } of atlas.lands) {
    if (!trace(rings)) continue
    if (look.halo) {
      x.strokeStyle = look.halo
      x.lineWidth = 3.5
      x.stroke()
    }
    x.fillStyle = fill(code)
    x.fill()
    x.strokeStyle = look.line
    x.lineWidth = zoom ? 0.9 : 0.6
    x.stroke()
  }
  for (const { code, at } of atlas.dots) {
    if (dot(at, front) < 0.05) continue
    disc(cx + radius * dot(at, east), cy - radius * dot(at, north), 1.7)
    x.fillStyle = fill(code)
    x.fill()
    x.strokeStyle = look.line
    x.lineWidth = 0.6
    x.stroke()
  }
  for (const { code, color } of raised) {
    const land = atlas.lands.find((land) => land.code === code)
    if (!land) continue
    trace(land.rings)
    x.fillStyle = '#1c212d73'
    x.fill()
    trace(land.rings, 5)
    x.fillStyle = color
    x.fill()
    x.strokeStyle = '#fff'
    x.lineWidth = 2.4
    x.stroke()
  }
  if (!look.isFlat) {
    const shade = x.createRadialGradient(
      cx - radius * 0.32,
      cy - radius * 0.38,
      radius * 0.2,
      cx,
      cy,
      radius,
    )
    shade.addColorStop(0, '#ffffff30')
    shade.addColorStop(0.55, '#ffffff00')
    shade.addColorStop(1, '#0c3a5240')
    x.fillStyle = shade
    x.fillRect(0, 0, width, height)
  }
  x.restore()
}
