import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icon'

const PI = Math.PI,
  rad = PI / 180
const start = { lng: 103, lat: 16 }
const W = 540,
  H = 486,
  cx = 263,
  cy = 241,
  R = 199
type View = typeof start
type Atlas = { countries: Record<string, number[][]> }

// Sample the same geography as Unfurl. This texture stays flat while the camera turns.
function makeAtlas(data: Atlas) {
  const c = document.createElement('canvas')
  c.width = 1440
  c.height = 720
  const ctx = c.getContext('2d')!
  for (const rings of Object.values(data.countries)) {
    for (const ring of rings) {
      ctx.beginPath()
      for (let i = 0; i < ring.length; i += 2) ctx.lineTo(720 + 4 * ring[i], 360 - 4 * ring[i + 1])
      ctx.fill()
    }
  }
  return ctx.getImageData(0, 0, 1440, 720).data
}
const screen: { x: number; y: number; z: number; light: number; seed: number }[] = []
for (let j = -46; j <= 46; j++)
  for (let i = -57; i <= 57; i++) {
    const x = i / 57,
      y = j / 46,
      zz = 1 - x * x - y * y
    if (zz <= 0) continue
    const z = Math.sqrt(zz)
    const light = Math.min(1, Math.max(0.18, -0.43 * x + 0.58 * y + 0.74 * z))
    const noise = Math.sin(i * 27.117 + j * 4.923) * 7231
    screen.push({ x, y, z, light, seed: noise - Math.floor(noise) })
  }

function paint(ctx: CanvasRenderingContext2D, view: View, mask: Uint8ClampedArray, marker: SVGGElement) {
  const sin = Math.sin(view.lat * rad),
    cos = Math.cos(view.lat * rad)
  ctx.clearRect(0, 0, W, H)
  ctx.save()
  ctx.translate(cx, cy)
  ctx.beginPath()
  ctx.arc(0, 0, R, 0, PI * 2)
  ctx.clip()
  const sea = ctx.createRadialGradient(-58, -82, 5, 0, 0, R)
  sea.addColorStop(0, '#12302f')
  sea.addColorStop(0.85, '#091818')
  sea.addColorStop(1, '#0e302c')
  ctx.fillStyle = sea
  ctx.fillRect(-R, -R, 2 * R, 2 * R)
  // Orthographic projection, with the far hemisphere hidden.
  function project(lng: number, lat: number) {
    const a = (lng - view.lng) * rad,
      b = lat * rad
    const x = Math.sin(a) * Math.cos(b),
      z = Math.cos(a) * Math.cos(b),
      y = Math.sin(b)
    return [R * x, R * (sin * z - cos * y), sin * y + cos * z]
  }
  ctx.beginPath()
  for (let axis = 0; axis < 2; axis++)
    for (let fixed = axis ? -75 : -180; fixed < (axis ? 90 : 180); fixed += 15) {
      const limit = axis ? 180 : 90
      let pen = false
      for (let v = -limit; v <= limit; v += 3) {
        const [x, y, z] = axis ? project(v, fixed) : project(fixed, v)
        if (z >= 0) pen ? ctx.lineTo(x, y) : ctx.moveTo(x, y)
        pen = z >= 0
      }
    }
  ctx.lineWidth = 0.53
  ctx.strokeStyle = 'rgba(121,222,189,.23)'
  ctx.stroke()
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = 'bold 5.1px monospace'
  const chars = 'o%#8@X0*+'
  for (const { x, y, z, light, seed } of screen) {
    const lng = view.lng + Math.atan2(x, z * cos - y * sin) / rad
    const lat = Math.asin(y * cos + z * sin) / rad
    const u = Math.floor((lng * 4 + 2160) % 1440),
      v = Math.max(0, Math.min(719, Math.floor(360 - 4 * lat)))
    const land = mask[(v * 1440 + u) * 4 + 3] > 100
    if (land) {
      ctx.fillStyle =
        light > 0.8 ? '#9cffcb' : light > 0.55 ? '#55f6aa' : light > 0.34 ? '#33d99f' : '#34d4b0'
      ctx.globalAlpha = (0.6 + light * 0.4) * (0.7 + 0.3 * seed)
      ctx.fillText(chars[Math.floor(seed * chars.length)], x * R, -y * R)
    } else {
      ctx.globalAlpha = 0.13 + (0.28 * light + 0.16 * (1 - z)) * seed
      ctx.fillStyle = '#54bda3'
      ctx.fillRect(x * R - 0.49, -y * R - 0.49, 0.98, 0.98)
    }
  }
  ctx.restore()
  const [x, y, z] = project(121.565, 25.034)
  marker.setAttribute('transform', 'translate(' + (cx + x) + ' ' + (cy + y) + ')')
  marker.style.visibility = z > 0.02 ? 'visible' : 'hidden'
}

export function Globe() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const marker = useRef<SVGGElement>(null)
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
      pin = marker.current!,
      ctx = node.getContext('2d')
    if (!ctx) {
      setFailed(true)
      return
    }
    let frame = 0
    const controller = new AbortController()
    fetch(import.meta.env.BASE_URL + 'unfurl/globe.json', { signal: controller.signal })
      .then((r) => r.json())
      .then((atlas: Atlas) => {
        if (controller.signal.aborted) return
        const mask = makeAtlas(atlas)
        ctx.scale(2, 2)
        redraw.current = () => {
          if (!frame)
            frame = requestAnimationFrame(() => {
              frame = 0
              paint(ctx, camera.current, mask, pin)
            })
        }
        redraw.current()
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true)
      })
    return () => {
      cancelAnimationFrame(frame)
      controller.abort()
    }
  }, [])
  return (
    <div className="scope">
      <canvas
        ref={canvas}
        width={W * 2}
        height={H * 2}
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
          const k = 185 / e.currentTarget.clientWidth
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
      <svg className="instrument" viewBox="0 0 540 486" aria-hidden="true">
        <g fill="none" stroke="currentColor">
          <circle cx={cx} cy={cy} r={R} opacity=".44" />
          <circle cx={cx} cy={cy} r="211" strokeWidth="5" strokeDasharray=".8 5.83" opacity=".44" />
          <circle cx={cx} cy={cy} r="224" strokeDasharray="1 12" opacity=".35" />
          <path
            d="M26 241h25m424 0h25M263 9v17m0 430v17M48 53h12m-6-6v12m414-6h12m-6-6v12M48 427h12m-6-6v12m414-6h12m-6-6v12"
            opacity=".65"
          />
        </g>
        <g ref={marker} style={{ visibility: 'hidden' }}>
          <circle r="14" fill="#ffb565" opacity=".15" className="pulse" />
          <circle r="8.5" fill="#17231e" stroke="#ffc284" strokeWidth="1.2" />
          <circle r="4.2" fill="#ffb364" />
          {!reset && (
            <g>
              <path d="M6-6 63-63H95" stroke="#ffc180" fill="none" strokeWidth="1.1" />
              <rect x="94" y="-78" width="102" height="29" rx="3" fill="#0c1719" stroke="#8c694b" />
              <text x="145" y="-59" textAnchor="middle" fill="#ffc180" fontSize="13" fontWeight="600">
                TAIPEI, TW
              </text>
            </g>
          )}
        </g>
      </svg>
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
  )
}
