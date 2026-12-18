import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icon'

const rad = Math.PI / 180
const start = { lng: 143, lat: -9 }
type View = typeof start

// The night map combines the Unfurl coastline with illustrated terrain and city lights.
function renderer(canvas: HTMLCanvasElement, marker: HTMLDivElement, atlas: HTMLImageElement) {
  const sheet = document.createElement('canvas')
  const w = atlas.naturalWidth
  sheet.width = w
  const h = atlas.naturalHeight
  sheet.height = h
  const ctx = sheet.getContext('2d')!
  ctx.drawImage(atlas, 0, 0)
  const map = ctx.getImageData(0, 0, w, h).data
  sheet.width = 0
  const target = canvas.getContext('2d')!
  return (view: View, moving = false) => {
    const n = moving
      ? 512
      : Math.min(1600, Math.ceil(canvas.offsetWidth * Math.min(2, devicePixelRatio)))
    if (canvas.width !== n) canvas.width = canvas.height = n
    const frame = target.createImageData(n, n)
    const pixels = frame.data
    const sin = Math.sin(view.lat * rad),
      cos = Math.cos(view.lat * rad)
    const a = (121.565 - view.lng) * rad,
      b = 25.034 * rad
    const east = Math.sin(a) * Math.cos(b),
      north = Math.sin(b),
      front = Math.cos(a) * Math.cos(b)
    marker.style.left = 50 + 50 * east + '%'
    marker.style.top = 50 - 50 * (north * cos - front * sin) + '%'
    marker.hidden = north * sin + front * cos < 0.01
    // Inverse orthographic projection. The light stays fixed in camera space.
    for (let j = 0; j < n; j++) {
      const y = 1 - (2 * j + 1) / n
      const limit = Math.sqrt(1 - y * y)
      const end = Math.ceil(((1 + limit) * n) / 2)
      for (let i = Math.floor(((1 - limit) * n) / 2); i < end; i++) {
        const x = (2 * i + 1) / n - 1
        const z = Math.sqrt(Math.max(0, 1 - x * x - y * y))
        const lon = Math.atan2(x, z * cos - y * sin)
        const lat = Math.asin(Math.min(1, Math.max(-1, y * cos + z * sin)))
        const u = Math.floor((w * (1.5 + view.lng / 360 + lon / (2 * Math.PI))) % w)
        const v = Math.min(h - 1, Math.floor(h * (0.5 - lat / Math.PI)))
        const src = 4 * (v * w + u),
          dst = 4 * (j * n + i)
        // Daylight skims the upper left limb and fades into the night side.
        const facing = Math.max(0, 0.8 * y - 0.6 * x)
        const daylight = Math.max(0, facing - 1.05 * z)
        const brightness = 0.78 + 0.24 * facing + daylight * 0.7
        const rim = 1 - z
        const haze = facing * (0.34 * rim * rim + 0.77 * rim ** 8)
        const light = daylight * daylight * daylight
        pixels[dst] = map[src] * brightness + haze * 82 + light * 66
        pixels[dst + 1] = map[src + 1] * brightness + haze * 142 + light * 73
        pixels[dst + 2] = map[src + 2] * brightness + haze * 147 + light * 69
        pixels[dst + 3] = 255
      }
    }
    target.putImageData(frame, 0, 0)
  }
}

export function Globe() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const marker = useRef<HTMLDivElement>(null)
  const camera = useRef({ ...start })
  const redraw = useRef(() => {})
  const drag = useRef<{ x: number; y: number; from: View } | null>(null)
  const [reset, setReset] = useState(false)
  const [failed, setFailed] = useState(false)
  function rotate(lng: number, lat: number) {
    camera.current = { lng: lng % 360, lat: Math.max(-75, Math.min(75, lat)) }
    setReset(
      Math.abs(camera.current.lng - start.lng) > 0.1 || Math.abs(camera.current.lat - start.lat) > 0.1,
    )
    redraw.current()
  }
  useEffect(() => {
    const node = canvas.current!,
      pin = marker.current!
    const image = new Image()
    let frame = 0
    let timer = 0
    const fail = () => setFailed(true)
    image.onerror = fail
    image.onload = () => {
      try {
        const paint = renderer(node, pin, image)
        const full = () => paint(camera.current)
        redraw.current = () => {
          if (!frame)
            frame = requestAnimationFrame(() => {
              frame = 0
              paint(camera.current, true)
              window.clearTimeout(timer)
              timer = window.setTimeout(full, 110)
            })
        }
        full()
        window.addEventListener('resize', redraw.current)
      } catch {
        fail()
      }
    }
    image.src = import.meta.env.BASE_URL + 'work/earth.webp'
    return () => {
      window.removeEventListener('resize', redraw.current)
      image.onload = image.onerror = null
      window.clearTimeout(timer)
      cancelAnimationFrame(frame)
    }
  }, [])
  return (
    <div className="globe-stage">
      <div className="scope">
        <div className="planet" hidden={failed}>
          <canvas
            ref={canvas}
            width={800}
            height={800}
            tabIndex={failed ? -1 : 0}
            role="application"
            aria-label="Globe centered on East Asia. Drag or use the arrow keys to rotate. Home resets to Taipei."
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              drag.current = { x: e.clientX, y: e.clientY, from: camera.current }
            }}
            onPointerMove={(e) => {
              const d = drag.current
              if (!d || !e.currentTarget.hasPointerCapture(e.pointerId)) return
              const k = 146 / e.currentTarget.clientWidth
              rotate(d.from.lng + (d.x - e.clientX) * k, d.from.lat + (e.clientY - d.y) * k)
            }}
            onLostPointerCapture={() => {
              drag.current = null
            }}
            onKeyDown={(e) => {
              const { lng, lat } = camera.current
              if (e.key === 'Home') rotate(start.lng, start.lat)
              else if (e.key === 'ArrowLeft') rotate(lng - 10, lat)
              else if (e.key === 'ArrowRight') rotate(lng + 10, lat)
              else if (e.key === 'ArrowUp') rotate(lng, lat + 10)
              else if (e.key === 'ArrowDown') rotate(lng, lat - 10)
              else return
              e.preventDefault()
            }}
          />

          <div ref={marker} className="geo" aria-hidden="true" hidden>
            <i className="pulse" />
            {!reset && <span>Taipei, TW</span>}
          </div>
        </div>
        {failed ? (
          <span className="fallback">Taipei, Taiwan</span>
        ) : reset ? (
          <button className="reset" onClick={() => rotate(start.lng, start.lat)}>
            <Icon name="reset" /> Recenter
          </button>
        ) : (
          <span className="rotate">
            <Icon name="move" />
            Drag to rotate
          </span>
        )}
      </div>
    </div>
  )
}
