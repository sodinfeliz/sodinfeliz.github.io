export type View = { lng: number; lat: number }

export function project(atlas: ImageData, frame: ImageData, view: View) {
  const { width: w, height: h, data: map } = atlas
  const { width: n, data: pixels } = frame
  const angle = view.lat * (Math.PI / 180)
  const sin = Math.sin(angle),
    cos = Math.cos(angle)
  // Opposite sides share latitude and depth. Project each pair once, then
  // light each pixel separately so the sun stays fixed in camera space.
  const center = (1.5 + view.lng / 360) * w
  const scale = w / (2 * Math.PI)
  function shade(dst: number, src: number, facing: number, z: number, glow: number) {
    const daylight = Math.max(0, facing - 1.05 * z)
    const brightness = 0.78 + 0.24 * facing + daylight * 0.7
    const haze = facing * glow
    const light = daylight * daylight * daylight
    pixels[dst] = map[src] * brightness + haze * 82 + light * 66
    pixels[dst + 1] = map[src + 1] * brightness + haze * 142 + light * 73
    pixels[dst + 2] = map[src + 2] * brightness + haze * 147 + light * 69
    pixels[dst + 3] = 255
  }
  for (let j = 0; j < n; j++) {
    const y = 1 - (2 * j + 1) / n
    const limit = Math.sqrt(1 - y * y)
    const row = j * n
    for (let i = Math.floor(((1 - limit) * n) / 2); i < n / 2; i++) {
      const x = (2 * i + 1) / n - 1
      const z = Math.sqrt(Math.max(0, 1 - x * x - y * y))
      const lon = Math.atan2(x, z * cos - y * sin) * scale
      const lat = Math.asin(Math.min(1, Math.max(-1, y * cos + z * sin)))
      const v = Math.min(h - 1, Math.floor(h * (0.5 - lat / Math.PI))) * w
      // The atlas is 4096 pixels wide. Wrap integer columns at the antimeridian.
      const left = (center + lon) & (w - 1)
      const right = (center - lon) & (w - 1)
      const rim2 = (1 - z) * (1 - z)
      const rim4 = rim2 * rim2
      const glow = 0.34 * rim2 + 0.77 * rim4 * rim4
      shade(4 * (row + i), 4 * (v + left), Math.max(0, 0.8 * y - 0.6 * x), z, glow)
      shade(4 * (row + n - 1 - i), 4 * (v + right), Math.max(0, 0.8 * y + 0.6 * x), z, glow)
    }
  }
}
