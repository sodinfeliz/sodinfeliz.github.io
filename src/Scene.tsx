import { useEffect, useRef } from 'react'

const base = import.meta.env.BASE_URL + 'work/'
// The cross sections of the hood, collar and shoulders, in the source camera's coordinates.
// [height, left, right, surface depth, center depth]
const sections = [
  [81, 1406, 1412, 64, 68],
  [85, 1395, 1474, 61, 80],
  [87, 1392, 1508, 59, 88],
  [93, 1385, 1525, 54, 105],
  [109, 1364, 1540, 48, 131],
  [124, 1345, 1550, 49, 142],
  [145, 1325, 1565, 52, 160],
  [166, 1300, 1576, 55, 172],
  [185, 1277, 1585, 54, 186],
  [202, 1274, 1594, 50, 193],
  [223, 1272, 1600, 47, 202],
  [243, 1266, 1601, 43, 203],
  [260, 1260, 1600, 41, 202],
  [284, 1246, 1598, 38, 197],
  [300, 1241, 1593, 37, 192],
  [315, 1244, 1589, 35, 185],
  [336, 1257, 1583, 33, 170],
  [354, 1268, 1576, 31, 147],
  [360, 1271, 1599, 30, 145],
  [374, 1276, 1608, 33, 153],
  [386, 1284, 1614, 34, 166],
  [397, 1282, 1630, 36, 175],
  [406, 1275, 1637, 40, 181],
  [417, 1271, 1641, 51, 195],
  [423, 1246, 1648, 57, 201],
  [431, 1228, 1676, 63, 207],
  [443, 1219, 1700, 69, 212],
  [455, 1193, 1725, 70, 219],
  [465, 1167, 1741, 72, 226],
  [478, 1150, 1759, 74, 231],
  [496, 1130, 1782, 75, 237],
  [516, 1114, 1808, 76, 242],
  [529, 1103, 1816, 77, 246],
  [549, 1093, 1816, 79, 252],
  [577, 1084, 1816, 81, 258],
  [603, 1071, 1816, 84, 262],
  [613, 1054, 1816, 86, 265],
  [644, 1046, 1816, 90, 270],
  [658, 1041, 1816, 92, 275],
  [667, 1028, 1816, 95, 278],
  [694, 1019, 1816, 97, 281],
  [718, 1006, 1816, 99, 285],
  [745, 1009, 1816, 98, 289],
  [760, 999, 1816, 98, 290],
  [807, 971, 1816, 96, 291],
  [866, 949, 1816, 91, 290],
]

function geometry() {
  const data: number[] = []
  const strip = (a: number[], b: number[]) => data.push(...a, ...b)
  // Distant skyline. The subject is projected from the same camera, closer to the viewer.
  strip([0, 0, 0], [0, 866, 0])
  strip([1816, 0, 0], [1816, 866, 0])
  function point(row: number, i: number) {
    const [y, l, r, edge, peak] = sections[row]
    const x = l + ((r - l) * i) / 48
    const u = (x - l) / ((y >= 529 ? 1816 + (y - 529) * 0.42 : r) - l)
    const jacket = Math.max(0, Math.min(1, (y - 430) / 190))
    const sleeve = 44 * Math.exp(-Math.pow((u - 0.16) / 0.13, 2)) * jacket
    const depth = edge + (peak - edge) * Math.sqrt(Math.max(0, 4 * u * (1 - u))) + sleeve
    return [x, y, depth]
  }
  for (let j = 1; j < sections.length; j++) {
    for (let i = 0; i <= 48; i++) strip(point(j - 1, i), point(j, i))
  }
  return new Float32Array(data)
}
const vertex = `
  attribute vec3 position;
  uniform vec2 size;
  uniform mediump vec2 gaze;
  uniform vec2 origin;
  uniform float shift;
  uniform float framing;
  uniform float scale;
  varying vec2 uv;
  void main(){
    uv = position.xy/vec2(1816.,866.);
    float z=position.z;
    float distance=1120.-z;
    // Calibrated pinhole camera. Reproject the textured mesh from a new eye position.
    vec2 center=vec2(1450.,410.);
    vec2 world=(position.xy-center)*distance/1120.;
    vec2 eye=gaze*vec2(97.,54.);
    vec2 pixel=(world-eye)*1120./distance+center+eye*.924;
    if(z > 0.0) pixel = mix(vec2(1420.,866.),pixel,framing);
    vec2 screen=(pixel*scale+origin+vec2(z > 0.0 ? shift : 0.0,0.))/size;
    gl_Position=vec4(screen.x*2.-1.,1.-screen.y*2.,0.,1.);
  }`
const fragment = `
  precision mediump float;
  // hue-rotate(13deg) saturate(.87). A CSS filter would run over the whole scene on every rain frame.
  const mat3 grade=mat3(.838,.060,-.122,-.031,.984,.249,.193,-.044,.873);
  uniform sampler2D tex;
  uniform vec2 gaze;
  uniform float subject;
  varying vec2 uv;
  void main(){
    vec3 c=texture2D(tex,uv).rgb;
    // Mint light, with cool specular highlights from the opposite side.
    float warm=max(0.,c.r-c.b);
    float light=max(0.,c.r-c.g);
    vec3 rgb=vec3(c.r-.80*light,c.g+.84*light,c.b+.625*warm+.045*light);
    rgb+=vec3(.015,.026,.036)*(1.-c.r);
    rgb+=subject*light*vec3(.15,.34,.2)*gaze.x;
    float glint=1.-smoothstep(.0,.16,abs(uv.x-.78-gaze.x*.12));
    rgb+=subject*glint*vec3(.12,.22,.23)*c.b;
    gl_FragColor=vec4(grade*clamp(rgb,0.,1.),1.);
  }`

async function createRenderer() {
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl', { alpha: false, antialias: true, depth: false })
  if (!gl) return
  const program = gl.createProgram()!
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const sh = gl.createShader(type)!
    gl.shaderSource(sh, source)
    gl.compileShader(sh)
    gl.attachShader(program, sh)
    gl.deleteShader(sh)
  }
  gl.linkProgram(program)
  const images = ['dusk', 'explorer'].map((file) => {
    const img = new Image()
    img.src = base + file + '.webp'
    return img
  })
  await Promise.all(images.map((i) => i.decode()))
  // Reading the link status blocks the page until the GPU has compiled, so wait for it to finish.
  const parallel = gl.getExtension('KHR_parallel_shader_compile')
  while (parallel && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR))
    await new Promise((resolve) => setTimeout(resolve, 16))
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
  gl.useProgram(program)
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, geometry(), gl.STATIC_DRAW)
  const attr = gl.getAttribLocation(program, 'position')
  gl.enableVertexAttribArray(attr)
  gl.vertexAttribPointer(attr, 3, gl.FLOAT, false, 0, 0)
  const textures: WebGLTexture[] = []
  for (const img of images) {
    // One upload per frame keeps the entrance animation moving.
    await new Promise(requestAnimationFrame)
    const t = gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img)
    textures.push(t)
  }
  const uniform = (name: string) => gl.getUniformLocation(program, name)
  const shift = uniform('shift'),
    framing = uniform('framing'),
    size = uniform('size'),
    origin = uniform('origin'),
    scale = uniform('scale'),
    gaze = uniform('gaze'),
    subject = uniform('subject')
  canvas.addEventListener('webglcontextlost', () => {
    renderer = undefined
  })
  return {
    canvas,
    resize(w: number, h: number) {
      const ratio = Math.min(devicePixelRatio, 1.75)
      const width = Math.floor(w * ratio),
        height = Math.floor(h * ratio)
      // Allocating the drawing buffer waits on the GPU, so keep it when the size is the same.
      if (canvas.width !== width) canvas.width = width
      if (canvas.height !== height) canvas.height = height
      gl.viewport(0, 0, canvas.width, canvas.height)
      const { s, left, offset, framing: factor } = cameraFit(w, h)
      gl.uniform1f(shift, offset)
      gl.uniform1f(framing, factor)
      gl.uniform2f(size, w, h)
      gl.uniform2f(origin, left, -14 * s)
      gl.uniform1f(scale, s)
    },
    draw(x: number, y: number) {
      gl.uniform2f(gaze, x, y)
      gl.bindTexture(gl.TEXTURE_2D, textures[0])
      gl.uniform1f(subject, 0)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      gl.bindTexture(gl.TEXTURE_2D, textures[1])
      gl.uniform1f(subject, 1)
      for (let i = 0; i < sections.length - 1; i++) gl.drawArrays(gl.TRIANGLE_STRIP, 4 + i * 98, 98)
    },
  }
}

// Built once and reused. Rebuilding it on each visit would stall the entrance animation.
let renderer: ReturnType<typeof createRenderer> | undefined
export function prepareScene() {
  renderer ??= createRenderer().catch(() => {
    renderer = undefined
    return undefined
  })
  return renderer
}

const outline = [
  ...sections.map(([y, l]) => [l, y]),
  ...sections
    .slice()
    .reverse()
    .map(([y, , r]) => [r, y]),
]
  .map((p) => p.join(','))
  .join(' ')
function cameraFit(w: number, h: number) {
  const mobile = matchMedia('(max-width:760px),(max-aspect-ratio:4/5)').matches
  const s = Math.max(w / 1710, h / 803)
  const left = Math.max(w - 1756 * s, Math.min(-10 * s, w * (mobile ? 0.19 : 0.535) - 993 * s))
  const offset = Math.min(0, w * (mobile ? 0.755 : 0.829) - (left + 1420 * s))
  return { s, left, offset, framing: mobile ? 0.9 : 0.93 }
}

// Tracked between visits, so the camera opens where the pointer already is.
const pointer = { x: 0, y: 0 }
const rest = () => {
  pointer.x = pointer.y = 0
}
window.addEventListener('pointermove', (e) => {
  pointer.x = (e.clientX / innerWidth) * 2 - 1
  pointer.y = (e.clientY / innerHeight) * 2 - 1
})
window.addEventListener('blur', rest)
document.documentElement.addEventListener('pointerleave', rest)

export function Scene({ motion, covered }: { motion: boolean; covered: boolean }) {
  const baseView = useRef<HTMLDivElement>(null)
  const weather = useRef<HTMLCanvasElement>(null)
  const idle = useRef(false)
  // Rain on until the globe has faded in, then stop drawing behind it.
  useEffect(() => {
    if (!covered) {
      idle.current = false
      return
    }
    const timer = setTimeout(() => (idle.current = true), 450)
    return () => clearTimeout(timer)
  }, [covered])
  useEffect(() => {
    const rain = weather.current!
    const fallback = baseView.current!
    const [city, person] = Array.from(fallback.children) as HTMLElement[]
    let scale = 1
    function paint() {
      if (view) {
        view.draw(x, y)
        return
      }
      city.style.transform = 'translate3d(' + -8 * scale * x + 'px,' + -5 * scale * y + 'px,0)'
      person.style.transform =
        'translate3d(' +
        -38 * scale * x +
        'px,' +
        -22 * scale * y +
        'px,0) perspective(' +
        scale * 1120 +
        'px) rotateY(' +
        -5 * x +
        'deg) rotateX(' +
        3 * y +
        'deg)'
    }
    const ctx = rain.getContext('2d')!
    let view: Awaited<ReturnType<typeof createRenderer>>
    let w = 0,
      h = 0,
      frame = 0,
      closed = false,
      prev = 0
    let x = motion ? pointer.x : 0,
      y = motion ? pointer.y : 0
    const drops = Array.from({ length: 620 }, () => {
      const z = Math.random() ** 2
      const s = Math.random()
      // Drops of a similar depth and brightness share one stroke.
      return { u: Math.random(), v: Math.random(), z, s, group: Math.floor(z * 5) * 4 + Math.floor(s * 4) }
    })
    function resize() {
      w = rain.clientWidth
      h = rain.clientHeight
      const { s, left, offset, framing: factor } = cameraFit(w, h)
      scale = s
      person.style.left = offset + 'px'
      person.style.scale = String(factor)
      Object.assign(fallback.style, {
        width: 1816 * s + 'px',
        height: 866 * s + 'px',
        left: left + 'px',
        top: -14 * s + 'px',
        visibility: view ? 'hidden' : 'visible',
      })
      rain.width = w
      rain.height = h
      view?.resize(w, h)
      paint()
    }
    prepareScene().then((ready) => {
      if (closed || !ready) return
      view = ready
      rain.before(view.canvas)
      resize()
    })
    function tick(time: number) {
      frame = requestAnimationFrame(tick)
      if (idle.current) {
        prev = 0
        return
      }
      // Coming back, the camera opens where the pointer is instead of swinging to it.
      if (!prev) {
        x = pointer.x
        y = pointer.y
        paint()
      }
      const d = Math.min((time - prev) / 1000, 0.05)
      if (d < 1 / 65) return
      prev = time
      const speed = 1 - Math.exp(-d * 6)
      if (Math.abs(pointer.x - x) + Math.abs(pointer.y - y) > 0.0004) {
        x += (pointer.x - x) * speed
        y += (pointer.y - y) * speed
        paint()
      }
      ctx.clearRect(0, 0, w, h)
      const wind = -0.12 + x * 0.14
      ctx.strokeStyle = '#cceff5'
      const count = Math.min(drops.length, Math.floor((w * h) / 1750))
      const strokes = Array.from({ length: 20 }, () => new Path2D())
      for (let i = 0; i < count; i++) {
        const a = drops[i]
        const v = (320 + 700 * a.z) * (1 + 0.35 * a.s)
        a.v = (a.v + (v * d) / (h + 50)) % 1
        a.u = (a.u + (v * wind * d) / (w + 80) + 1) % 1
        const px = a.u * (w + 80) - 40,
          py = a.v * (h + 50) - 25
        const len = v * 0.019
        strokes[a.group].moveTo(px, py)
        strokes[a.group].lineTo(px + wind * len, py + len)
      }
      strokes.forEach((path, i) => {
        const z = (Math.floor(i / 4) + 0.5) / 5,
          s = ((i % 4) + 0.5) / 4
        ctx.globalAlpha = (0.05 + 0.18 * s) * (0.4 + 0.6 * z)
        ctx.lineWidth = 0.55 + z * 0.85
        ctx.stroke(path)
      })
    }
    const obs = new ResizeObserver(resize)
    obs.observe(rain)
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (entry.isIntersecting && motion) frame = requestAnimationFrame(tick)
    })
    if (motion) visibility.observe(rain)
    return () => {
      visibility.disconnect()
      closed = true
      cancelAnimationFrame(frame)
      obs.disconnect()
      view?.canvas.remove()
      fallback.style.visibility = ''
      ctx.clearRect(0, 0, w, h)
    }
  }, [motion])
  return (
    <div className="scene" aria-hidden="true">
      <div ref={baseView} className="still">
        <svg viewBox="0 0 1816 866">
          <filter id="mint" colorInterpolationFilters="sRGB">
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0  .84 -.84 0 0 0  .64 0 -.64 0 0  0 0 0 1 0"
              result="warm"
            />
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="0.2 .8 0 0 .005  0 1 0 0 .012  0 0 1 0 .017  0 0 0 1 0"
              result="base"
            />
            <feComposite in="warm" in2="base" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" />
          </filter>
          <image href={base + 'dusk.webp'} width="1816" height="866" filter="url(#mint)" />
        </svg>
        <svg viewBox="0 0 1816 866">
          <clipPath id="silhouette">
            <polygon points={outline} />
          </clipPath>
          <image
            href={base + 'explorer.webp'}
            width="1816"
            height="866"
            filter="url(#mint)"
            clipPath="url(#silhouette)"
          />
        </svg>
      </div>
      <canvas ref={weather} />
    </div>
  )
}
