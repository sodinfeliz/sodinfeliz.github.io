import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icon'

const PI = Math.PI,
  rad = PI / 180
const start = { lng: 106, lat: 14 }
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
for (let j = -57; j <= 57; j++)
  for (let i = -71; i <= 71; i++) {
    const x = i / 71,
      y = j / 57,
      zz = 1 - x * x - y * y
    if (zz <= 0) continue
    const z = Math.sqrt(zz)
    const light = Math.min(1, Math.max(0.1, -0.49 * x + 0.65 * y + 0.71 * z))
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
  const sea = ctx.createRadialGradient(-108, -134, 1, -3, -2, R + 4)
  sea.addColorStop(0, '#185853')
  sea.addColorStop(0.83, '#061113')
  sea.addColorStop(1, '#08141d')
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
  ctx.strokeStyle = 'rgba(134,229,208,.31)'
  ctx.stroke()
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = 'bold 4px monospace'
  const chars = '·:+=x%#8@'
  for (const { x, y, z, light, seed } of screen) {
    const lng = view.lng + Math.atan2(x, z * cos - y * sin) / rad
    const lat = Math.asin(y * cos + z * sin) / rad
    const u = Math.floor((lng * 4 + 2160) % 1440),
      v = Math.max(0, Math.min(719, Math.floor(360 - 4 * lat)))
    const land = mask[(v * 1440 + u) * 4 + 3] > 100
    if (land) {
      ctx.fillStyle =
        light > 0.84 ? '#d2fff0' : light > 0.66 ? '#88ffda' : light > 0.36 ? '#51efbb' : '#40cfbd'
      ctx.globalAlpha = (0.65 + light * 0.35) * (0.78 + 0.22 * seed)
      ctx.fillText(chars[Math.floor(2 + light * 2 + seed * 5)], x * R, -y * R)
    } else {
      ctx.globalAlpha = 0.08 + (0.32 * light + 0.15 * (1 - z)) * seed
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
      <svg className="sky" viewBox="0 0 540 486" aria-hidden="true">
        {Array.from({ length: 290 }, (_, i) => {
          const x = 263 + 365 * Math.sin(341.93 * i + 6),
            y = 241 + 261 * Math.sin(i * 57.04 + 1)
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={i % 9 === 0 ? 1.05 : 0.65}
              opacity={0.12 + (i % 7) * 0.078}
              fill="#bde8e2"
            />
          )
        })}
        <path
          d="M30 95h8m-4-4v8M439 45h6m-3-3v6M496 359h9m-4.5-4.5v9M131 445h7m-3.5-3.5v7"
          stroke="#c3fdea"
          strokeWidth=".9"
          opacity=".78"
        />
        <path
          d="M-15 241a278 73 0 0 1 556 0"
          transform="rotate(-26 263 241)"
          stroke="#8affdb"
          strokeOpacity=".38"
          strokeWidth=".85"
          fill="none"
        />
      </svg>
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
        <defs>
          <radialGradient id="atmo">
            <stop offset="0.70" stopColor="#001820" stopOpacity="0" />
            <stop offset=".88" stopColor="#38c4b7" stopOpacity=".05" />
            <stop offset=".97" stopColor="#52ffd0" stopOpacity=".12" />
            <stop offset="1" stopColor="#a1ffe1" stopOpacity=".48" />
          </radialGradient>
          <linearGradient id="sunlight" x1=".21" y1=".05" x2=".87" y2=".75">
            <stop stopColor="#caffea" stopOpacity=".99" />
            <stop offset=".36" stopColor="#7bf5c4" stopOpacity=".4" />
            <stop offset=".78" stopColor="#4ccfb5" stopOpacity=".08" />
            <stop offset="1" stopColor="#5bcab2" stopOpacity=".32" />
          </linearGradient>
          <linearGradient id="orbit" x1="0" y1=".5" x2="1" y2=".5">
            <stop stopColor="#76b6ab" stopOpacity=".56" />
            <stop offset=".4" stopColor="#cdfbea" stopOpacity=".14" />
            <stop offset=".92" stopColor="#c6ffed" stopOpacity=".82" />
            <stop offset="1" stopColor="#6deacd" stopOpacity=".32" />
          </linearGradient>
        </defs>
        <g fill="none" stroke="currentColor">
          <circle cx={cx} cy={cy} r={R} fill="url(#atmo)" opacity=".36" stroke="none" />
          <circle cx={cx} cy={cy} r={R} stroke="url(#sunlight)" strokeWidth="1.2" />
          <circle cx={cx} cy={cy} r="214" strokeWidth="4" strokeDasharray=".8 5.92" opacity=".5" />
          <circle cx={cx} cy={cy} r="217" strokeWidth="9" strokeDasharray="1 33.085" opacity=".67" />
          <path d="M27 241h19m434 0h19M263 5v14m0 444v14" opacity=".78" />
          <g transform="rotate(-26 263 241)">
            <path d="M-15 241a278 73 0 0 0 556 0" stroke="url(#orbit)" strokeWidth="1" />
            <g transform="translate(61 291)">
              <circle r="10" fill="#8effdf" fillOpacity=".1" stroke="none" />
              <circle r="3.2" fill="#e6fff9" stroke="#87ffe3" strokeWidth="1.6" className="satellite" />
            </g>
          </g>
        </g>
        <g ref={marker} style={{ visibility: 'hidden' }}>
          <circle r="14" fill="#ffb565" opacity=".15" className="pulse" />
          <circle r="9" fill="#162226" stroke="#ffc284" strokeWidth="1.2" />
          <circle r="4.8" fill="#ffc778" className="pinlight" />
          {!reset && (
            <g>
              <path d="M6-6 86-86H122" stroke="#ffc180" fill="none" strokeWidth="1.1" />
              <rect x="121" y="-101" width="106" height="30" rx="4" fill="#171d20" stroke="#886946" />
              <text
                x="174"
                y="-81"
                textAnchor="middle"
                fill="#ffc180"
                fontSize="13"
                letterSpacing=".7"
                fontWeight="600"
              >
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
