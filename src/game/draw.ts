import Phaser from 'phaser'
import type { CritterKind, Vec2 } from './types'
import { cvOf, R, shade } from './kinds'
import type { Critter } from './objects/Critter'

type G = Phaser.GameObjects.Graphics

interface Rgb {
  r: number
  g: number
  b: number
}

const rgbColor = (v: Rgb): number => (v.r << 16) | (v.g << 8) | v.b

/** Emit lineTo points along a quadratic bezier (caller does moveTo + beginPath). */
function sampleQuad(g: G, x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, steps = 12) {
  for (let i = 1; i <= steps; i++) {
    const t = i / steps
    const u = 1 - t
    g.lineTo(u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1)
  }
}

/** Fill a closed elliptical arc (the arc plus the chord connecting its endpoints). */
function fillEllipseArc(g: G, cx: number, cy: number, rx: number, ry: number, start: number, end: number, steps = 16) {
  g.beginPath()
  for (let i = 0; i <= steps; i++) {
    const a = start + ((end - start) * i) / steps
    const x = cx + Math.cos(a) * rx
    const y = cy + Math.sin(a) * ry
    if (i === 0) g.moveTo(x, y)
    else g.lineTo(x, y)
  }
  g.closePath()
  g.fillPath()
}

function snakeSegs(c: Critter, n: number, cell: number): Vec2[] {
  const out: Vec2[] = [{ x: c.x, y: c.y }]
  let need = cell
  let px = c.x
  let py = c.y
  const h = c.hist
  for (let i = h.length - 1; i >= 0 && out.length < n; i--) {
    let dx = px - h[i].x
    let dy = py - h[i].y
    let d = Math.hypot(dx, dy)
    while (d >= need && out.length < n) {
      const t = need / d
      px -= dx * t
      py -= dy * t
      out.push({ x: px, y: py })
      dx = px - h[i].x
      dy = py - h[i].y
      d = Math.hypot(dx, dy)
      need = cell
    }
    need -= d
    px = h[i].x
    py = h[i].y
  }
  while (out.length < n) out.push({ x: out[out.length - 1].x, y: out[out.length - 1].y })
  return out
}

function drawBall(g: G, c: Critter) {
  const r = c.r
  g.fillStyle(c.color, 1)
  g.fillCircle(0, 0, r)
  g.fillStyle(0xffffff, 0.45)
  g.fillCircle(-r * 0.35, -r * 0.35, r * 0.3)
  g.lineStyle(r * 0.05, shade(c.color, -0.35), 0.7)
  g.strokeCircle(0, 0, r)
}

function drawDisc(g: G, c: Critter) {
  const r = c.r
  const rx = r * 1.5
  const ry = r * 0.8
  g.fillStyle(c.color, 1)
  g.fillEllipse(0, 0, rx * 2, ry * 2)
  g.lineStyle(r * 0.12, shade(c.color, -0.4), 1)
  g.strokeEllipse(0, 0, rx * 1.24, ry * 1.0)
  g.fillStyle(0x0b1a3a, 1)
  g.fillEllipse(0, 0, rx * 0.32, ry * 0.32)
  g.fillStyle(0xffffff, 0.45)
  g.fillEllipse(-rx * 0.4, -ry * 0.45, rx * 0.5, ry * 0.24)
}

function drawBee(g: G, c: Critter) {
  const r = c.r
  g.scaleCanvas(c.face, 1)
  const flap = Math.abs(Math.sin(c.ph * 3))
  g.fillStyle(0xe6f5ff, 0.75)
  g.fillEllipse(-r * 0.15, -r * 0.75, r * 0.9, (r * 0.55 * flap + r * 0.12) * 2)
  g.fillEllipse(r * 0.25, -r * 0.7, r * 0.7, (r * 0.45 * flap + r * 0.1) * 2)
  g.fillStyle(0xffd23d, 1)
  g.fillEllipse(0, 0, r * 2.1, r * 1.4)
  g.fillStyle(0x1a1a1a, 1)
  g.fillRect(-r * 0.45, -r * 0.7, r * 0.25, r * 1.4)
  g.fillRect(r * 0.05, -r * 0.7, r * 0.25, r * 1.4)
  g.fillCircle(r * 0.95, 0, r * 0.38)
  g.fillTriangle(-r * 1.05, -r * 0.12, -r * 1.45, 0, -r * 1.05, r * 0.12)
  g.fillStyle(0xffffff, 1)
  g.fillCircle(r * 1.08, -r * 0.1, r * 0.1)
}

function drawMouse(g: G, c: Critter) {
  const r = c.r
  g.rotateCanvas(c.a)
  g.lineStyle(r * 0.12, 0xcfc4bb, 1)
  const w = Math.sin(c.ph * 1.5) * r * 0.6
  g.beginPath()
  g.moveTo(-r * 1.1, 0)
  for (let i = 1; i <= 12; i++) {
    const t = i / 12
    const u = 1 - t
    const x = u * u * u * -r * 1.1 + 3 * u * u * t * -r * 1.7 + 3 * u * t * t * -r * 2.1 + t * t * t * -r * 2.6
    const y = 3 * u * u * t * w + 3 * u * t * t * -w + t * t * t * w * 0.5
    g.lineTo(x, y)
  }
  g.strokePath()
  g.fillStyle(0xb3a89f, 1)
  g.fillEllipse(0, 0, r * 2.4, r * 1.5)
  g.fillEllipse(r * 1.05, 0, r * 1.2, r * 0.9)
  g.fillStyle(0xe8c9c9, 1)
  g.fillCircle(r * 0.75, -r * 0.5, r * 0.32)
  g.fillCircle(r * 0.75, r * 0.5, r * 0.32)
  g.fillStyle(0x1a1a1a, 1)
  g.fillCircle(r * 1.3, -r * 0.18, r * 0.09)
  g.fillCircle(r * 1.3, r * 0.18, r * 0.09)
  g.fillStyle(0x6b5d55, 1)
  g.fillCircle(r * 1.65, 0, r * 0.12)
}

function drawBird(g: G, c: Critter, light: boolean) {
  const r = c.r
  const V = cvOf('bird', c.cv, light) as number[]
  g.scaleCanvas(c.face, 1)
  g.fillStyle(V[2], 1)
  g.fillTriangle(-r * 0.9, 0, -r * 1.6, -r * 0.35, -r * 1.5, r * 0.3)
  g.fillStyle(V[0], 1)
  g.fillEllipse(0, 0, r * 2, r * 1.3)
  g.fillStyle(0xf4f1e6, 1)
  g.fillEllipse(r * 0.1, r * 0.25, r * 1.2, r * 0.7)
  g.fillStyle(V[0], 1)
  g.fillCircle(r * 0.85, -r * 0.35, r * 0.45)
  g.fillStyle(V[3], 1)
  g.fillTriangle(r * 1.25, -r * 0.45, r * 1.65, -r * 0.3, r * 1.25, -r * 0.18)
  g.fillStyle(0xffffff, 1)
  g.fillCircle(r * 0.98, -r * 0.45, r * 0.13)
  g.fillStyle(0x111111, 1)
  g.fillCircle(r * 1.01, -r * 0.45, r * 0.07)
  const f = Math.sin(c.ph * 2.2)
  g.fillStyle(V[1], 1)
  g.fillTriangle(-r * 0.4, -r * 0.1, r * 0.35, -r * 0.1, -r * 0.1, -r * 0.1 - r * 1.1 * f)
}

function drawFish(g: G, c: Critter, light: boolean) {
  const r = c.r
  const V = cvOf('fish', c.cv, light) as number[]
  g.scaleCanvas(c.face, 1)
  g.rotateCanvas(Math.sin(c.ph * 0.5) * 0.12)
  const w = Math.sin(c.ph * 1.8) * r * 0.35
  g.fillStyle(V[0], 1)
  g.beginPath()
  g.moveTo(-r * 0.8, 0)
  g.lineTo(-r * 1.6, -r * 0.6 + w)
  g.lineTo(-r * 1.45, w * 0.4)
  g.lineTo(-r * 1.6, r * 0.6 + w)
  g.closePath()
  g.fillPath()
  g.fillStyle(V[1], 1)
  g.fillEllipse(0, 0, r * 2.1, r * 1.3)
  g.fillStyle(0xf4f1e6, 1)
  g.fillEllipse(r * 0.1, r * 0.25, r * 1.3, r * 0.7)
  g.fillStyle(V[3], 1)
  g.beginPath()
  g.moveTo(-r * 0.3, -r * 0.55)
  sampleQuad(g, -r * 0.3, -r * 0.55, 0, -r * 1.1, r * 0.35, -r * 0.6)
  g.closePath()
  g.fillPath()
  g.lineStyle(r * 0.06, 0x0b1a3a, 0.35)
  g.beginPath()
  g.arc(r * 0.45, 0, r * 0.45, -1.1, 1.1)
  g.strokePath()
  g.fillStyle(0xffffff, 1)
  g.fillCircle(r * 0.68, -r * 0.15, r * 0.15)
  g.fillStyle(0x111111, 1)
  g.fillCircle(r * 0.72, -r * 0.15, r * 0.08)
}

function drawFly(g: G, c: Critter) {
  const r = c.r
  g.rotateCanvas(c.a)
  const f = Math.abs(Math.sin(c.ph * 6))
  g.fillStyle(0xdcf0ff, 0.7)
  g.fillEllipse(-r * 0.1, -r * 0.7, r * 1.8, (r * (0.25 + 0.3 * f)) * 2)
  g.fillEllipse(-r * 0.1, r * 0.7, r * 1.8, (r * (0.25 + 0.3 * f)) * 2)
  g.fillStyle(0x2b2f3a, 1)
  g.fillEllipse(-r * 0.3, 0, r * 1.8, r * 1.1)
  g.fillStyle(0x3b4252, 1)
  g.fillCircle(r * 0.55, 0, r * 0.45)
  g.fillStyle(0xc8ff3d, 1)
  g.fillCircle(r * 0.75, -r * 0.28, r * 0.22)
  g.fillCircle(r * 0.75, r * 0.28, r * 0.22)
}

function drawRoach(g: G, c: Critter) {
  const r = c.r
  g.rotateCanvas(c.a)
  const st = c.sp > 0.05 ? Math.sin(c.ph * 3) * r * 0.25 : 0
  g.lineStyle(Math.max(1.5, r * 0.07), 0x4a2c16, 1)
  const offsets = [-0.45, 0, 0.45]
  for (let i = 0; i < 3; i++) {
    const o = offsets[i]
    const s = (i % 2 ? 1 : -1) * st
    g.beginPath()
    g.moveTo(r * o, -r * 0.4)
    g.lineTo(r * o + s, -r * 1.05)
    g.strokePath()
    g.beginPath()
    g.moveTo(r * o, r * 0.4)
    g.lineTo(r * o - s, r * 1.05)
    g.strokePath()
  }
  const aw = Math.sin(c.ph * 2) * r * 0.2
  g.beginPath()
  g.moveTo(r * 1.1, -r * 0.15)
  sampleQuad(g, r * 1.1, -r * 0.15, r * 1.8, -r * 0.5 + aw, r * 2.3, -r * 0.9)
  g.strokePath()
  g.beginPath()
  g.moveTo(r * 1.1, r * 0.15)
  sampleQuad(g, r * 1.1, r * 0.15, r * 1.8, r * 0.5 - aw, r * 2.3, r * 0.9)
  g.strokePath()
  g.fillStyle(0x7a4a24, 1)
  g.fillEllipse(-r * 0.1, 0, r * 2.4, r * 1.1)
  g.lineStyle(r * 0.05, 0x4a2c16, 1)
  g.beginPath()
  g.moveTo(-r * 1.2, 0)
  g.lineTo(r * 0.6, 0)
  g.strokePath()
  g.fillStyle(0xa8703c, 1)
  g.fillEllipse(r * 0.85, 0, r * 0.7, r * 0.9)
  g.fillStyle(0xffffff, 0.25)
  g.fillEllipse(-r * 0.3, -r * 0.22, r * 1.2, r * 0.2)
}

function drawSnake(g: G, c: Critter) {
  const cell = c.r * 2
  const segs = snakeSegs(c, c.len || 8, cell)
  const snap = (v: number) => Math.round(v / cell) * cell
  c.segsW = segs.map((p) => ({ x: snap(p.x), y: snap(p.y) }))
  c.cell = cell
  const hx = snap(c.x)
  const hy = snap(c.y)
  const ox = hx - c.x
  const oy = hy - c.y
  for (let i = segs.length - 1; i >= 0; i--) {
    const x = snap(segs[i].x) - c.x
    const y = snap(segs[i].y) - c.y
    g.fillStyle(i === 0 ? 0xd8ff4a : 0xb6ee2e, 1)
    g.fillRect(x - cell / 2 + 1.5, y - cell / 2 + 1.5, cell - 3, cell - 3)
    g.fillStyle(0x0b1a3a, 0.25)
    g.fillRect(x - cell / 6, y - cell / 6, cell / 3, cell / 3)
  }
  const dx = Math.round(Math.cos(c.a))
  const dy = Math.round(Math.sin(c.a))
  const px = cell / 5
  g.fillStyle(0x0b1a3a, 1)
  g.fillRect(ox + dx * cell * 0.18 - dy * cell * 0.2 - px / 2, oy + dy * cell * 0.18 + dx * cell * 0.2 - px / 2, px, px)
  if (Math.sin(c.ph * 1.3) > 0.3) {
    g.fillStyle(0xff6fae, 1)
    g.fillRect(
      ox + dx * cell * 0.5 - px / 2 + (dx ? (dx * px) / 2 : 0),
      oy + dy * cell * 0.5 - px / 2 + (dy ? (dy * px) / 2 : 0),
      dx ? cell * 0.4 : px,
      dy ? cell * 0.4 : px,
    )
  }
}

function limb(g: G, x: number, y: number, len: number, w: number, ang: number) {
  g.save()
  g.translateCanvas(x, y)
  g.rotateCanvas(ang)
  g.fillRect(-w / 2, 0, w, len)
  g.fillCircle(0, len, w * 0.55)
  g.restore()
}

function shaggy(g: G, cx: number, cy: number, rx: number, ry: number, n: number, amp: number) {
  g.beginPath()
  for (let i = 0; i <= n * 2; i++) {
    const t = (i / (n * 2)) * Math.PI * 2
    const k = i % 2 ? 1 : 1 + amp
    const x = cx + Math.cos(t) * rx * k
    const y = cy + Math.sin(t) * ry * k
    if (i) g.lineTo(x, y)
    else g.moveTo(x, y)
  }
  g.closePath()
  g.fillPath()
}

interface BipedPalette {
  fur: number
  dark: number
  face: number
  eye: number
  bob: number
  line?: number
}

function biped(g: G, c: Critter, P: BipedPalette) {
  const r = c.r
  const sw = Math.sin(c.wp)
  g.scaleCanvas(c.face, 1)
  g.scaleCanvas(0.85, 0.85)
  g.translateCanvas(0, -Math.abs(sw) * r * P.bob)
  g.fillStyle(P.dark, 1)
  limb(g, -r * 0.05, -r * 0.35, r * 0.72, r * 0.2, sw * 0.6 + 0.15)
  limb(g, -r * 0.12, r * 0.45, r * 0.5, r * 0.26, sw * 0.5)
  limb(g, r * 0.12, r * 0.45, r * 0.5, r * 0.26, -sw * 0.5)
  if (P.line) {
    g.fillStyle(P.line, 1)
    shaggy(g, 0, 0, r * 0.66, r * 0.78, 11, 0.14)
    shaggy(g, r * 0.12, -r * 0.78, r * 0.41, r * 0.39, 8, 0.16)
  }
  g.fillStyle(P.fur, 1)
  shaggy(g, 0, 0, r * 0.6, r * 0.72, 11, 0.14)
  shaggy(g, r * 0.12, -r * 0.78, r * 0.36, r * 0.34, 8, 0.16)
  g.fillStyle(P.face, 1)
  g.fillEllipse(r * 0.27, -r * 0.72, r * 0.38, r * 0.4)
  g.fillStyle(P.eye, 1)
  g.fillRect(r * 0.24, -r * 0.84, r * 0.07, r * 0.07)
  g.fillRect(r * 0.36, -r * 0.84, r * 0.07, r * 0.07)
  g.fillRect(r * 0.2, -r * 0.9, r * 0.26, r * 0.04)
  g.fillStyle(P.fur, 1)
  limb(g, r * 0.08, -r * 0.35, r * 0.72, r * 0.22, -sw * 0.6 + 0.1)
}

function drawSquatch(g: G, c: Critter) {
  biped(g, c, { fur: 0x7a4f2a, dark: 0x55361b, face: 0xc79a6b, eye: 0x1a1a1a, bob: 0.08 })
}

function drawYeti(g: G, c: Critter) {
  biped(g, c, { fur: 0xeef2f8, dark: 0xc9d3e3, face: 0x7f93b8, eye: 0x0b1a3a, bob: 0.18, line: 0x7f93b8 })
}

function drawPC(g: G, c: Critter, light: boolean) {
  const r = c.r
  const body = light ? 0x2f3440 : 0xeef1f6
  const btn = light ? 0x454c5c : 0xc9d0dc
  const gap = light ? 0x0d1016 : 0x3a4150
  const wheel = light ? 0xffd23d : 0x1b2340
  const ridge = light ? 0x7a5c00 : 0x8f9ab0
  const cableColor = light ? 0x2f3440 : 0xaeb6c6

  const L1 = r * 1.25
  const bx = c.x - Math.cos(c.a) * L1
  const by = c.y - Math.sin(c.a) * L1
  const pts: Vec2[] = [{ x: bx, y: by }]
  let len = 0
  const L = r * 6.5
  let lx = bx
  let ly = by
  for (let i = c.hist.length - 1; i >= 0 && len < L; i--) {
    if (Math.hypot(c.hist[i].x - c.x, c.hist[i].y - c.y) < L1 + 2) continue
    const d = Math.hypot(c.hist[i].x - lx, c.hist[i].y - ly)
    if (d < 6) continue
    len += d
    lx = c.hist[i].x
    ly = c.hist[i].y
    pts.push({ x: lx, y: ly })
  }
  c.cable = pts.filter((_, i) => i % 3 === 0)

  g.lineStyle(Math.max(2.5, r * 0.11), cableColor, 1)
  g.beginPath()
  let curX = pts[0].x - c.x
  let curY = pts[0].y - c.y
  g.moveTo(curX, curY)
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i].x + pts[i + 1].x) / 2 - c.x
    const my = (pts[i].y + pts[i + 1].y) / 2 - c.y
    sampleQuad(g, curX, curY, pts[i].x - c.x, pts[i].y - c.y, mx, my)
    curX = mx
    curY = my
  }
  g.strokePath()

  g.rotateCanvas(c.a)
  const w = r * 2.5
  const hh = r * 1.6
  g.fillStyle(body, 1)
  g.fillRoundedRect(-w / 2, -hh / 2, w, hh, hh * 0.48)
  g.fillStyle(btn, 1)
  g.fillRoundedRect(-w / 2, -hh / 2, w * 0.45, hh, hh * 0.48)
  g.fillStyle(gap, 1)
  g.fillRect(-w / 2 + w * 0.45 - r * 0.05, -hh / 2, r * 0.1, hh)
  g.fillRect(-w / 2, -r * 0.05, w * 0.45, r * 0.1)
  g.fillRoundedRect(-w / 2 + w * 0.12, -r * 0.24, w * 0.24, r * 0.48, r * 0.2)
  g.fillStyle(wheel, 1)
  g.fillRoundedRect(-w / 2 + w * 0.14, -r * 0.17, w * 0.2, r * 0.34, r * 0.15)
  g.lineStyle(Math.max(1, r * 0.04), ridge, 1)
  for (let i = 0; i < 4; i++) {
    const x = -w / 2 + w * 0.16 + i * w * 0.05 + ((c.wp * r * 0.05) % (w * 0.05))
    g.beginPath()
    g.moveTo(x, -r * 0.15)
    g.lineTo(x, r * 0.15)
    g.strokePath()
  }
  g.fillStyle(0xffffff, light ? 0.12 : 0.5)
  g.fillEllipse(w * 0.18, -hh * 0.22, w * 0.36, hh * 0.2)
}

function drawUfo(g: G, c: Critter) {
  const r = c.r
  g.rotateCanvas(Math.sin(c.gt * 2.2) * 0.15)
  if (c.mode === 'freeze' || c.mode === 'stalk' || c.mode === 'peekHold') {
    g.fillStyle(0xffec78, 0.25 + 0.15 * Math.sin(c.gt * 20))
    g.beginPath()
    g.moveTo(-r * 0.35, r * 0.2)
    g.lineTo(r * 0.35, r * 0.2)
    g.lineTo(r * 0.95, r * 1.7)
    g.lineTo(-r * 0.95, r * 1.7)
    g.closePath()
    g.fillPath()
  }
  g.fillStyle(0x96dcff, 0.9)
  fillEllipseArc(g, 0, -r * 0.25, r * 0.5, r * 0.45, Math.PI, 0)
  g.fillStyle(0xe3e8f2, 1)
  g.fillEllipse(0, 0, r * 2.6, r * 0.72)
  const L = [0xffd23d, 0x3d8bff, 0xffffff, 0xc8ff3d, 0xff9a00]
  for (let i = 0; i < 5; i++) {
    g.fillStyle(L[(i + Math.floor(c.gt * 6)) % 5], 1)
    g.fillCircle((i - 2) * r * 0.5, r * 0.05, r * 0.1)
  }
}

function drawEye(g: G, c: Critter) {
  const r = c.r
  g.fillStyle(0xffffff, 1)
  g.fillCircle(0, 0, r)
  g.lineStyle(1, 0xd9dde6, 0.8)
  g.strokeCircle(0, 0, r)
  g.lineStyle(1.2, 0xff5a5a, 0.6)
  const veins: [number, number][] = [
    [0.9, 0.3],
    [-0.8, 0.5],
    [0.2, -0.95],
  ]
  for (const [x, y] of veins) {
    g.beginPath()
    g.moveTo(x * r, y * r)
    sampleQuad(g, x * r, y * r, x * r * 0.7, y * r * 0.4, x * r * 0.55 + r * 0.1, y * r * 0.5)
    g.strokePath()
  }
  const ix = c.lx * r * 0.38
  const iy = c.ly * r * 0.38
  g.fillStyle(0x3d8bff, 1)
  g.fillCircle(ix, iy, r * 0.45)
  g.fillStyle(0x0b1a3a, 1)
  g.fillCircle(ix, iy, r * 0.22)
  g.fillStyle(0xffffff, 1)
  g.fillCircle(ix - r * 0.12, iy - r * 0.12, r * 0.08)
  if (c.bl > 0) {
    const k = Math.sin((1 - c.bl / 0.2) * Math.PI)
    g.fillStyle(0xe7b9a0, 1)
    fillEllipseArc(g, 0, -r, r * 1.02, r * 2 * k, Math.PI, 0)
  }
}

function drawGhost(g: G, c: Critter) {
  const r = c.r
  const v = c.vanish > 0 ? 0.12 : 1
  const ga = (0.3 + 0.7 * (0.5 + 0.5 * Math.sin(c.gt * 1.4))) * v
  g.scaleCanvas(c.face, 1)
  g.translateCanvas(0, Math.sin(c.gt * 2) * r * 0.12)
  g.fillStyle(0xf4f7ff, ga)
  g.beginPath()
  g.arc(0, -r * 0.15, r * 0.8, Math.PI, 0)
  g.lineTo(r * 0.8, r * 0.85)
  for (let i = 0; i < 4; i++) {
    const x0 = r * 0.8 - i * r * 0.4
    sampleQuad(g, x0, r * 0.85, x0 - r * 0.1, r * (0.6 + 0.15 * Math.sin(c.gt * 6 + i)), x0 - r * 0.2, r * 0.85)
    sampleQuad(g, x0 - r * 0.2, r * 0.85, x0 - r * 0.3, r * (1.05 + 0.1 * Math.sin(c.gt * 6 + i)), x0 - r * 0.4, r * 0.85)
  }
  g.closePath()
  g.fillPath()
  g.fillStyle(0x0b1a3a, ga)
  g.fillEllipse(r * 0.05, -r * 0.25, r * 0.22, r * 0.34)
  g.fillEllipse(r * 0.4, -r * 0.25, r * 0.22, r * 0.34)
  g.fillEllipse(r * 0.25, r * 0.15, r * 0.2, r * 0.26)
}

function drawJelly(g: G, c: Critter, light: boolean) {
  const r = c.r
  const p = 0.5 + 0.5 * Math.sin(c.gt * 2.4)
  const V = cvOf('jelly', c.cv, light) as Rgb[]
  g.rotateCanvas(c.a + Math.PI / 2)
  g.lineStyle(2, rgbColor(V[1]), 0.8)
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * r * 0.3
    g.beginPath()
    g.moveTo(x, 0)
    for (let y = 0; y <= r * 1.9; y += r * 0.2) {
      g.lineTo(x + Math.sin(c.gt * 3 + i + (y / r) * 2.5) * r * 0.15, y)
    }
    g.strokePath()
  }
  g.fillStyle(rgbColor(V[0]), 0.85)
  fillEllipseArc(g, 0, 0, r * (1 + 0.15 * p), r * (0.95 - 0.2 * p), Math.PI, 0)
  g.fillStyle(0xffffff, 0.35)
  g.fillEllipse(-r * 0.3, -r * 0.5, r * 0.6, r * 0.24)
}

function drawTumble(g: G, c: Critter) {
  const r = c.r
  if (!c.arcs.length) {
    for (let i = 0; i < 18; i++) {
      c.arcs.push([R(0.25, 1) * r, R(0, 6.3), R(1.5, 4), R(-0.3, 0.3) * r, R(-0.3, 0.3) * r, Math.random() < 0.35 ? 1 : 0])
    }
  }
  g.translateCanvas(0, -Math.abs(Math.sin(c.roll * 0.8)) * r * 0.3)
  g.rotateCanvas(c.roll)
  for (const a of c.arcs) {
    g.lineStyle(Math.max(2, r * 0.08), a[5] ? 0x9c7a45 : 0xd4b07a, 1)
    g.beginPath()
    g.arc(a[3], a[4], a[0], a[1], a[1] + a[2])
    g.strokePath()
  }
}

const DRAW: Record<CritterKind, (g: G, c: Critter, light: boolean) => void> = {
  ball: drawBall,
  disc: drawDisc,
  bee: drawBee,
  mouse: drawMouse,
  bird: drawBird,
  fish: drawFish,
  fly: drawFly,
  roach: drawRoach,
  snake: drawSnake,
  pcmouse: drawPC,
  sasquatch: drawSquatch,
  yeti: drawYeti,
  ufo: drawUfo,
  eye: drawEye,
  ghost: drawGhost,
  jelly: drawJelly,
  tumble: drawTumble,
}

export function drawCritter(g: G, c: Critter, light: boolean, shakeOn: boolean) {
  g.setAlpha(c.alpha)
  g.save()
  const sk = shakeOn ? c.shake : 0
  g.translateCanvas(c.x + (sk ? R(-sk, sk) : 0), c.y + (sk ? R(-sk, sk) : 0))
  if (c.kind !== 'snake') {
    g.fillStyle(0x000000, 0.28)
    g.fillEllipse(0, c.r * 0.95, c.r * 1.8, c.r * 0.44)
  }
  DRAW[c.kind](g, c, light)
  g.restore()
}
