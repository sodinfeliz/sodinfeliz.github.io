import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icon'
import { project, type View } from './globeProjection'

const rad = Math.PI / 180
const start = { lng: 143, lat: -9 }
const atlasUrl = import.meta.env.BASE_URL + 'work/earth.webp'

// The atlas is only requested when someone approaches the globe control.
export function preloadGlobe() {
  const image = new Image()
  image.src = atlasUrl
}

function readAtlas(image: HTMLImageElement) {
  const sheet = document.createElement('canvas')
  sheet.width = image.naturalWidth
  sheet.height = image.naturalHeight
  const ctx = sheet.getContext('2d')!
  ctx.drawImage(image, 0, 0)
  const atlas = ctx.getImageData(0, 0, sheet.width, sheet.height)
  sheet.width = 0
  return atlas
}

function renderer(
  canvas: HTMLCanvasElement,
  marker: HTMLDivElement,
  atlas: ImageData,
  worker?: Worker,
) {
  const target = canvas.getContext('2d')!
  let frame: ImageData
  let busy = false
  let latest: { view: View; size: number } | undefined

  function display(view: View, result: ImageData) {
    frame = result
    if (canvas.width !== frame.width) canvas.width = canvas.height = frame.width
    target.putImageData(frame, 0, 0)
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
  }

  // Keep only the newest camera position while the worker owns the pixel buffer.
  function draw() {
    if (busy || !latest) return
    const { view, size } = latest
    latest = undefined
    if (frame?.width !== size) frame = target.createImageData(size, size)
    if (worker) {
      busy = true
      worker.postMessage({ view, frame }, [frame.data.buffer])
    } else {
      project(atlas, frame, view)
      display(view, frame)
    }
  }

  if (worker) {
    worker.onmessage = ({ data }: MessageEvent<{ view: View; frame: ImageData }>) => {
      busy = false
      display(data.view, data.frame)
      draw()
    }
    worker.postMessage(atlas, [atlas.data.buffer])
  }

  return (view: View, moving = false) => {
    const size = moving
      ? 512
      : Math.min(1600, Math.ceil(canvas.offsetWidth * Math.min(2, devicePixelRatio)))
    latest = { view, size }
    draw()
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
      Math.abs(camera.current.lng - start.lng) > 0.1 ||
        Math.abs(camera.current.lat - start.lat) > 0.1,
    )
    redraw.current()
  }
  useEffect(() => {
    const node = canvas.current!,
      pin = marker.current!
    const image = new Image()
    let worker: Worker | undefined
    let paint: ReturnType<typeof renderer> | undefined
    let frame = 0
    let timer = 0
    let closed = false

    const full = () => paint?.(camera.current)
    redraw.current = () => {
      if (!paint || frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        paint?.(camera.current, true)
        window.clearTimeout(timer)
        timer = window.setTimeout(full, 110)
      })
    }
    function startRendering() {
      if (closed) return
      paint = renderer(node, pin, readAtlas(image), worker)
      full()
    }
    // Load the worker alongside the map. Rebuild locally if workers are blocked.
    image.src = atlasUrl
    try {
      worker = new Worker(new URL('./globe.worker.ts', import.meta.url), { type: 'module' })
      worker.onerror = () => {
        worker?.terminate()
        worker = undefined
        if (paint) startRendering()
      }
    } catch {
      worker = undefined
    }
    image
      .decode()
      .then(startRendering)
      .catch(() => {
        if (!closed) setFailed(true)
      })
    window.addEventListener('resize', redraw.current)
    return () => {
      closed = true
      window.removeEventListener('resize', redraw.current)
      window.clearTimeout(timer)
      cancelAnimationFrame(frame)
      worker?.terminate()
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
