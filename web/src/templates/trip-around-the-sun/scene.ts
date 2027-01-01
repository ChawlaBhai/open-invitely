/** A printed-paper solar system: flat light in three steps, one planet per year on a widening spiral. */
import {
  AmbientLight,
  BufferGeometry,
  CanvasTexture,
  Color,
  DataTexture,
  DoubleSide,
  Float32BufferAttribute,
  Fog,
  Group,
  Line,
  LineBasicMaterial,
  LineLoop,
  Mesh,
  MeshBasicMaterial,
  MeshToonMaterial,
  NearestFilter,
  PerspectiveCamera,
  PointLight,
  RedFormat,
  RingGeometry,
  Scene,
  Shape,
  ShapeGeometry,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from 'three'
import { ease, mix, rng, span } from '../_shared/travel'

const SKY = ['#f8e8c8', '#ffc894', '#f58a72', '#8a2f6b', '#171a4a'].map((c) => new Color(c)),
  AT = [0, 0.3, 0.56, 0.8, 0.95]
const PAIRS: [string, string, string][] = [
  ['#0e8583', '#0a6a6c', '#8fd3c2'],
  ['#f6b52b', '#e58f1c', '#fde2a0'],
  ['#24357e', '#162258', '#5b78d6'],
  ['#f28aa6', '#dd6288', '#ffd0d6'],
  ['#d8432a', '#ac2c1d', '#ff9a6b'],
  ['#8fbf6a', '#5f9850', '#d7eaa8'],
  ['#fff3d8', '#f0cd96', '#e2452b'],
  ['#7a4fb0', '#58328c', '#c9a6ec'],
]
const skin = (i: number) => {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 128
  const g = c.getContext('2d')!,
    [a, b, d] = PAIRS[i % PAIRS.length],
    r = rng(i * 31 + 7)
  g.fillStyle = a
  g.fillRect(0, 0, 256, 128)
  if (i % 4 === 0)
    for (let y = 14; y < 128; y += 26) {
      g.fillStyle = y % 52 > 20 ? b : d
      g.beginPath()
      g.moveTo(0, y)
      for (let x = 0; x <= 256; x += 8) g.lineTo(x, y + Math.sin((x / 256) * Math.PI * 4 + y) * 5)
      for (let x = 256; x >= 0; x -= 8) g.lineTo(x, y + 11 + Math.sin((x / 256) * Math.PI * 4 + y + 1) * 4)
      g.fill()
    }
  else if (i % 4 === 1)
    for (let k = 0; k < 26; k++) {
      const x = r() * 256,
        y = 12 + r() * 104,
        s = 4 + r() * 11
      g.fillStyle = k % 3 ? b : d
      for (const o of [0, -256, 256]) {
        g.beginPath()
        g.arc(x + o, y, s, 0, 7)
        g.fill()
      }
    }
  else if (i % 4 === 2)
    for (let x = 0; x < 256; x += 32) {
      g.fillStyle = b
      g.beginPath()
      g.moveTo(x, 0)
      g.bezierCurveTo(x + 34, 40, x - 18, 88, x + 16, 128)
      g.lineTo(x + 30, 128)
      g.bezierCurveTo(x, 88, x + 48, 40, x + 14, 0)
      g.fill()
    }
  else {
    g.fillStyle = b
    for (let k = 0; k < 9; k++) {
      const x = r() * 256,
        y = 24 + r() * 80
      for (const o of [0, -256, 256]) {
        g.beginPath()
        for (let q = 0; q < 7; q++)
          g.ellipse(x + o + r() * 0 + Math.cos(q) * 13, y + Math.sin(q * 1.7) * 9, 13, 8, q, 0, 7)
        g.fill()
      }
    }
    g.fillStyle = d
    g.fillRect(0, 0, 256, 12)
    g.fillRect(0, 116, 256, 12)
  }
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  return t
}
const label = (n: number) => {
  const c = document.createElement('canvas')
  c.width = c.height = 96
  const g = c.getContext('2d')!
  g.fillStyle = '#fff6e3'
  g.beginPath()
  g.arc(48, 42, 36, 0, 7)
  g.fill()
  g.beginPath()
  g.moveTo(34, 70)
  g.lineTo(48, 94)
  g.lineTo(62, 70)
  g.fill()
  g.fillStyle = '#1b2050'
  g.font = `800 ${n > 99 ? 34 : 42}px Jost, sans-serif`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(String(n), 48, 45)
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  return t
}
const star = (n: number, r0: number, r1: number) => {
  const s = new Shape()
  for (let i = 0; i <= n * 2; i++) {
    const a = (i / n) * Math.PI,
      r = i % 2 ? r0 : r1
    s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r)
  }
  return new ShapeGeometry(s)
}

export function start(canvas: HTMLCanvasElement, years: number, progress: () => number) {
  const gl = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' }),
    scene = new Scene(),
    cam = new PerspectiveCamera(56, 1, 0.1, 260),
    N = years || 12,
    marks = years > 0
  gl.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6))
  scene.fog = new Fog('#f8e8c8', 14, 62)
  const steps = new DataTexture(new Uint8Array([150, 205, 255, 255]), 4, 1, RedFormat)
  steps.minFilter = steps.magFilter = NearestFilter
  steps.needsUpdate = true
  scene.add(new AmbientLight('#fff', 1.7))
  scene.add(new PointLight('#fff', 1.75, 0, 0))
  // the sun: a flat disc of fire with three cut-paper crowns that turn against each other
  const sun = new Group()
  scene.add(sun)
  const crowns = (
    [
      [30, 4.3, 6.6, '#ffcf5c', -0.3, 0.05],
      [22, 4.1, 5.7, '#ff9a3c', -0.2, -0.08],
      [16, 3.6, 4.9, '#f2632e', -0.1, 0.12],
    ] as const
  ).map(([n, a, b, c, z, v]) => {
    const m = new Mesh(
      star(n, a, b),
      new MeshBasicMaterial({ color: c, fog: false, side: DoubleSide, depthWrite: false }),
    )
    m.position.z = z
    m.renderOrder = -3 + z
    sun.add(m)
    return { m, v }
  })
  const disc = new Mesh(new SphereGeometry(3.6, 48, 32), new MeshBasicMaterial({ color: '#e2452b', fog: false }))
  scene.add(disc)
  const face = new Group()
  sun.add(face)
  for (const [r0, r1, c] of [
    [2.7, 3.05, '#f2632e'],
    [1.75, 2.1, '#f2632e'],
    [0.8, 1.15, '#ff9a3c'],
  ] as const) {
    const m = new Mesh(new RingGeometry(r0, r1, 48), new MeshBasicMaterial({ color: c, fog: false }))
    m.position.z = 3.65
    face.add(m)
  }
  // the road of years
  const ang = (i: number) => 1.15 + i * 0.66,
    rad = (i: number) => 7.6 + i * 0.86,
    at = (i: number, o = new Vector3()) =>
      o.set(Math.cos(ang(i)) * rad(i), Math.sin(i * 1.3) * 0.7, Math.sin(ang(i)) * rad(i))
  const pts: number[] = []
  for (let i = -1; i <= N + 0.001; i += 0.04) {
    const v = at(i)
    pts.push(v.x, v.y, v.z)
  }
  const road = new BufferGeometry()
  road.setAttribute('position', new Float32BufferAttribute(pts, 3))
  const roadM = new LineBasicMaterial({ color: '#1b2050', transparent: true, opacity: 0.55 })
  scene.add(new Line(road, roadM))
  const ringM = new LineBasicMaterial({ color: '#fff6e3', transparent: true, opacity: 0, fog: false })
  for (let i = 0; i < N; i += Math.max(1, Math.round(N / 14))) {
    const g = new BufferGeometry(),
      q: number[] = []
    for (let k = 0; k < 96; k++)
      q.push(Math.cos((k / 48) * Math.PI) * rad(i), -1, Math.sin((k / 48) * Math.PI) * rad(i))
    g.setAttribute('position', new Float32BufferAttribute(q, 3))
    scene.add(new LineLoop(g, ringM))
  }
  const ball = new SphereGeometry(1, 36, 24),
    mats = PAIRS.map((_, i) => new MeshToonMaterial({ map: skin(i), gradientMap: steps })),
    r = rng(5),
    pins: Sprite[] = [],
    globes: { m: Group; b: Mesh; v: number }[] = []
  for (let i = 0; i < N; i++) {
    const g = new Group(),
      last = i === N - 1,
      s = last && marks ? 1.9 : 0.62 + r() * 0.75,
      b = new Mesh(ball, mats[(i * 3 + 1) % 8])
    b.scale.setScalar(s)
    b.rotation.z = (r() - 0.5) * 0.8
    g.add(b)
    at(i, g.position)
    if (i % 5 === 2 || last) {
      const o = new Mesh(
        new RingGeometry(s * 1.35, s * 1.95, 56),
        new MeshBasicMaterial({ color: PAIRS[(i * 3 + 1) % 8][2], side: DoubleSide }),
      )
      o.rotation.set(1.25, 0.3, 0)
      g.add(o)
    }
    if (i % 3 === 1) {
      const o = new Mesh(ball, mats[6])
      o.scale.setScalar(0.2)
      o.name = 'moon'
      g.add(o)
    }
    if (marks) {
      const p = new Sprite(new SpriteMaterial({ map: label(i + 1), transparent: true }))
      p.scale.setScalar(last ? 1.7 : 1.05)
      p.position.y = s + (last ? 1.2 : 0.8)
      g.add(p)
      pins.push(p)
    }
    scene.add(g)
    globes.push({ m: g, b, v: 0.15 + r() * 0.3 })
  }
  // cut-paper stars, four-pointed
  const starG = star(4, 0.16, 0.6),
    starM = new MeshBasicMaterial({ color: '#ffffff', side: DoubleSide, fog: false, transparent: true }),
    stars: Mesh[] = []
  for (let i = 0; i < 130; i++) {
    const m = new Mesh(starG, starM),
      a = r() * 6.28,
      q = 50 + r() * 70
    m.position.set(Math.cos(a) * q, (r() - 0.42) * 90, Math.sin(a) * q)
    m.scale.setScalar(0.6 + r() * 1.2)
    m.lookAt(0, 0, 0)
    scene.add(m)
    stars.push(m)
  }
  const look = new Vector3(),
    a = new Vector3(),
    b = new Vector3(),
    sky = new Color()
  let p = progress(),
    wide = false,
    w = 0,
    h = 0,
    f = 0,
    on = true,
    t = 0,
    last = 0
  const size = () => {
    w = canvas.clientWidth
    h = canvas.clientHeight
    if (!w || !h) return
    gl.setSize(w, h, false)
    cam.aspect = w / h
    wide = w > h
    cam.fov = wide ? 46 : 62
    cam.updateProjectionMatrix()
  }
  const draw = (n: number) => {
    f = requestAnimationFrame(draw)
    const dt = Math.min(0.05, (n - last) / 1000 || 0)
    last = n
    t += dt
    p += (progress() - p) * Math.min(1, dt * 7)
    let k = 0
    while (k < 3 && p > AT[k + 1]) k++
    sky.copy(SKY[k]).lerp(SKY[k + 1], span(p, AT[k], AT[k + 1]))
    gl.setClearColor(sky)
    ;(scene.fog as Fog).color.copy(sky)
    const go = ease(span(p, 0, 0.13)),
      up = ease(span(p, 0.8, 0.96)),
      y = span(p, 0.06, 0.84) * (N - 1)
    // three places of the camera: under the sun, along the road, high above it all
    a.set(wide ? 0 : 0, 1.4, 17)
    look.set(wide ? -6.2 : 0, wide ? 1 : 5.4, 0)
    const A = ang(y) - (wide ? 0.5 : 0.42),
      R = rad(y) + (wide ? 5.4 : 5)
    b.set(Math.cos(A) * R, 2.6 + Math.sin(y * 0.7) * 0.7, Math.sin(A) * R)
    a.lerp(b, go)
    at(y + 0.9, b).multiplyScalar(wide ? 0.72 : 0.8)
    b.y += wide ? 0.4 : 0.2
    look.lerp(b, go)
    const Rm = rad(N - 1) + 2.4,
      tall = (Rm / Math.tan((cam.fov * Math.PI) / 360) / Math.min(1, w / h)) * (wide ? 1.42 : 1)
    b.set(Math.cos(A) * 3, tall, Math.sin(A) * 3 + 2)
    a.lerp(b, up)
    look.multiplyScalar(1 - up)
    cam.position.copy(a)
    cam.lookAt(look)
    const fog = scene.fog as Fog
    fog.near = mix(14, 300, up)
    fog.far = mix(62, 900, up)
    cam.far = 600
    cam.updateProjectionMatrix()
    sun.lookAt(cam.position)
    for (const c of crowns) c.m.rotation.z += c.v * dt
    const beat = 1 + Math.sin(t * 1.4) * 0.012
    sun.scale.setScalar(beat)
    disc.scale.setScalar(beat)
    roadM.color.set(p > 0.7 ? '#fff6e3' : '#1b2050')
    ringM.opacity = up * 0.28
    starM.opacity = mix(0.75, 1, span(p, 0.5, 0.9))
    const pin = 1 - span(p, 0.74, 0.82)
    for (const s of pins) s.material.opacity = pin
    const born = ease(span(p, 0.012, 0.07))
    for (let i = 2; i < globes.length; i++) globes[i].m.scale.setScalar(Math.max(0.001, born))
    for (const g of globes) {
      g.b.rotation.y += g.v * dt
      const o = g.m.getObjectByName('moon')
      if (o) o.position.set(Math.cos(t * g.v * 4) * 2, 0.3, Math.sin(t * g.v * 4) * 2)
    }
    gl.render(scene, cam)
  }
  const wake = () => {
    const run = on && !document.hidden
    if (run && !f) {
      last = performance.now()
      f = requestAnimationFrame(draw)
    } else if (!run && f) {
      cancelAnimationFrame(f)
      f = 0
    }
  }
  const ro = new ResizeObserver(size)
  ro.observe(canvas)
  const io = new IntersectionObserver((e) => {
    on = e[e.length - 1].isIntersecting
    wake()
  })
  io.observe(canvas)
  document.addEventListener('visibilitychange', wake)
  size()
  wake()
  return () => {
    cancelAnimationFrame(f)
    f = 1
    ro.disconnect()
    io.disconnect()
    document.removeEventListener('visibilitychange', wake)
    scene.traverse((o) => {
      const m = o as Mesh
      m.geometry?.dispose?.()
    })
    mats.forEach((m) => {
      m.map?.dispose()
      m.dispose()
    })
    pins.forEach((s) => {
      s.material.map?.dispose()
      s.material.dispose()
    })
    gl.dispose()
  }
}
