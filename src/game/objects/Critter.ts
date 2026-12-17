import Phaser from 'phaser'
import type {
  Bounds,
  CritterKind,
  CritterChoice,
  FoodItem,
  Insets,
  Mode,
  Settings,
  Side,
  Vec2,
  VoiceEvent,
} from '../types'
import { IDLE, KIND, OUT, TRAIL, pal, pick, R } from '../kinds'
import type { CatAudio } from '../audio'

/** Everything the movement code needs from the owning scene. */
export interface World {
  settings: Settings
  width: number
  height: number
  ins: Insets
  food: FoodItem[]
  audio: CatAudio
}

const PEEK_MODES = new Set<Mode>(['toEdge', 'away', 'peekIn', 'peekHold', 'peekOut', 'emerge'])

export function isPeekMode(mode: Mode): boolean {
  return PEEK_MODES.has(mode)
}

export class Critter {
  gfx: Phaser.GameObjects.Graphics

  kind: CritterKind = 'ball'
  r = 30
  x = 0
  y = 0
  a = 0
  sp = 0
  tgt = 1
  mode: Mode = 'move'
  t = 0
  color = 0xffffff
  shake = 0
  ph = 0
  face = 1
  hidden = 0
  alpha = 1
  cv = 0

  len = 8
  hist: Vec2[] = []
  segsW: Vec2[] = []
  cell = 0
  cable: Vec2[] = []
  arcs: number[][] = []
  roll = 0
  gt = 0
  wp = 0
  vanish = 0
  bl = 0
  lk: Vec2 = { x: 0, y: 0 }
  lx = 0
  ly = 0
  side: Side = 'l'
  retreated = 0
  lastV = 0
  freezeT = 0
  px = 0

  constructor(scene: Phaser.Scene) {
    this.gfx = scene.add.graphics()
    this.gfx.setDepth(2)
  }

  destroy() {
    this.gfx.destroy()
  }
}

export function bounds(r: number, world: World): Bounds {
  const { ins, width: W, height: H } = world
  return { x0: ins.left + r, y0: ins.top + r, x1: W - ins.right - r, y1: H - ins.bottom - r }
}

function trailBehind(c: Critter, ang: number) {
  c.hist = []
  const L = c.kind === 'snake' ? c.r * 2 * 32 : c.r * 16
  for (let d = L; d >= 0; d -= c.r) {
    c.hist.push({ x: c.x + Math.cos(ang) * d, y: c.y + Math.sin(ang) * d })
  }
}

/** (Re)initialize a critter's state in place. `kind` may be 'mix' to pick randomly. */
export function initState(c: Critter, kind: CritterChoice, fromEdge: boolean, world: World) {
  const k: CritterKind = kind === 'mix' ? pick(Object.keys(KIND) as CritterKind[]) : kind
  c.kind = k
  c.r = KIND[k].r * world.settings.size * (Math.min(world.width, world.height) < 500 ? 0.85 : 1)

  const b = bounds(c.r, world)
  let x = R(b.x0, b.x1)
  let y = R(b.y0, b.y1)
  if (fromEdge) {
    const s = Math.floor(R(0, 4))
    if (s === 0) x = b.x0
    else if (s === 1) x = b.x1
    else if (s === 2) y = b.y0
    else y = b.y1
  }

  const a = Math.atan2(world.height / 2 - y + R(-150, 150), world.width / 2 - x + R(-150, 150))

  c.x = x
  c.y = y
  c.a = a
  c.sp = 0
  c.tgt = 1
  c.mode = 'move'
  c.t = R(1, 3)
  c.color = pick(pal(world.settings))
  c.shake = 0
  c.ph = R(0, 9)
  c.face = 1
  c.hidden = 0
  c.alpha = fromEdge ? 0 : 1
  c.cv = c.kind === 'bird' || c.kind === 'fish' || c.kind === 'jelly' ? Math.floor(Math.random() * 6) : 0
  c.len = 8
  c.segsW = []
  c.cell = 0
  c.cable = []
  c.arcs = []
  c.roll = 0
  c.gt = 0
  c.wp = 0
  c.vanish = 0
  c.bl = 0
  c.lk = { x: 0, y: 0 }
  c.lx = 0
  c.ly = 0
  c.side = 'l'
  c.retreated = 0
  c.lastV = 0
  c.freezeT = 0
  c.px = x

  if (k === 'snake') {
    c.a = Math.round(a / (Math.PI / 2)) * (Math.PI / 2)
    c.len = 8
  }
  if (TRAIL[k]) trailBehind(c, c.a + Math.PI)
}

export function makeCritter(scene: Phaser.Scene, world: World, kind: CritterChoice, fromEdge: boolean): Critter {
  const c = new Critter(scene)
  initState(c, kind, fromEdge, world)
  return c
}

function nearestSide(c: Critter, world: World): Side {
  const { ins, width: W, height: H } = world
  const d: Record<Side, number> = {
    l: c.x - ins.left,
    r: W - ins.right - c.x,
    t: c.y - ins.top,
    b: H - ins.bottom - c.y,
  }
  return (Object.keys(d) as Side[]).sort((a, b) => d[a] - d[b])[0]
}

function depth(c: Critter, world: World): number {
  const { ins, width: W, height: H } = world
  const s = c.side
  return s === 'l' ? c.x - ins.left : s === 'r' ? W - ins.right - c.x : s === 't' ? c.y - ins.top : H - ins.bottom - c.y
}

function glide(c: Critter, dt: number, ang: number, tgt: number, rate: number, world: World) {
  c.a = ang
  c.sp += (tgt - c.sp) * Math.min(1, dt * rate)
  const base = 200 * world.settings.speed * Math.sqrt(world.settings.size) * (KIND[c.kind].spd || 1)
  const vx = Math.cos(ang) * c.sp * base
  const vy = Math.sin(ang) * c.sp * base
  c.x += vx * dt
  c.y += vy * dt
  if (Math.abs(vx) > 8) c.face = vx > 0 ? 1 : -1
  c.ph += dt * (4 + c.sp * 14)
}

function placeOff(c: Critter, world: World) {
  const sides: Side[] = ['l', 'r', 't', 'b']
  c.side = Math.random() < 0.5 ? c.side : pick(sides)
  const b = bounds(c.r, world)
  const o = c.r * 2.4
  const { ins, width: W, height: H } = world
  if (c.side === 'l') {
    c.x = ins.left - o
    c.y = R(b.y0, b.y1)
  } else if (c.side === 'r') {
    c.x = W - ins.right + o
    c.y = R(b.y0, b.y1)
  } else if (c.side === 't') {
    c.y = ins.top - o
    c.x = R(b.x0, b.x1)
  } else {
    c.y = H - ins.bottom + o
    c.x = R(b.x0, b.x1)
  }
  if (TRAIL[c.kind]) trailBehind(c, OUT[c.side])
}

function peekStep(c: Critter, dt: number, world: World) {
  const IN = OUT[c.side] + Math.PI
  switch (c.mode) {
    case 'toEdge':
      glide(c, dt, OUT[c.side], 1.3, 5, world)
      if (depth(c, world) < -c.r * 2.3) {
        c.mode = 'away'
        c.t = R(1, 3)
        c.sp = 0
      }
      break
    case 'away':
      c.t -= dt
      if (c.t <= 0) {
        placeOff(c, world)
        c.mode = 'peekIn'
      }
      break
    case 'peekIn':
      glide(c, dt, IN, 0.45, 4, world)
      if (depth(c, world) > c.r * 0.2) {
        c.mode = 'peekHold'
        c.t = R(0.8, 2)
        c.sp = 0
        world.audio.voice(c, 'peek')
      }
      break
    case 'peekHold':
      c.t -= dt
      c.ph += dt * 2
      if (Math.random() < dt * 2.5) c.shake = c.shake ? 0 : R(1.5, 3.5)
      if (c.t <= 0) {
        c.shake = 0
        if (!c.retreated && Math.random() < 0.45) {
          c.retreated = 1
          c.mode = 'peekOut'
        } else {
          c.retreated = 0
          c.mode = 'emerge'
        }
      }
      break
    case 'peekOut':
      glide(c, dt, OUT[c.side], 1.6, 8, world)
      if (depth(c, world) < -c.r * 2.3) {
        c.mode = 'away'
        c.t = R(0.5, 1.4)
        c.sp = 0
      }
      break
    case 'emerge':
      glide(c, dt, IN, 1.4, 8, world)
      if (depth(c, world) > c.r * 1.3) {
        c.mode = 'dart'
        c.t = R(0.3, 0.6)
        c.tgt = 2
        c.a = IN + R(-0.6, 0.6)
      }
      break
    default:
      break
  }
}

function nextMode(c: Critter, world: World) {
  const bh = world.settings.beh[c.kind] ?? { stalk: false, peek: false, shake: false }
  if (bh.peek && Math.random() < 0.1) {
    c.mode = 'toEdge'
    c.side = nearestSide(c, world)
    c.shake = 0
    c.retreated = 0
    return
  }
  if (bh.stalk && Math.random() < 0.18) {
    c.mode = 'stalk'
    c.t = R(2, 5)
    c.tgt = R(0.12, 0.28)
    c.shake = 0
    return
  }
  const w = KIND[c.kind].w
  const r = Math.random()
  let m: Mode = 'move'
  let d = R(1.2, 3.5)
  if (r < w[0]) {
    m = 'move'
    d = R(1, 3.5)
  } else if (r < w[0] + w[1]) {
    m = 'freeze'
    d = R(0.5, 2.2)
  } else if (r < w[0] + w[1] + w[2]) {
    m = 'dart'
    d = R(0.25, 0.8)
    c.a += R(-1, 1)
  } else {
    m = bh.shake === false ? 'freeze' : 'shake'
    d = R(0.35, 1)
  }
  c.mode = m
  c.t = d
  world.audio.voice(c, m as VoiceEvent)
  c.tgt = m === 'move' ? R(0.7, 1.2) : m === 'freeze' ? 0 : m === 'dart' ? R(2, 2.8) : 0.12
  c.shake = m === 'shake' ? R(4, 9) : 0
  if (Math.random() < 0.2 && (c.kind === 'ball' || c.kind === 'disc')) c.color = pick(pal(world.settings))
}

export function updateCritter(c: Critter, dt: number, world: World) {
  if (c.hidden > 0) {
    c.hidden -= dt
    if (c.hidden <= 0) initState(c, c.kind, true, world)
    return
  }
  if (c.alpha < 1) c.alpha = Math.min(1, c.alpha + dt * 2)

  const k = KIND[c.kind]
  c.gt += dt
  c.wp += dt * c.sp * 7
  if (Math.random() < (IDLE[c.kind] || 0) * dt) world.audio.voice(c, 'idle')

  if (c.kind === 'ghost') {
    c.vanish -= dt
    if (c.vanish <= -1 && Math.random() < 0.2 * dt) c.vanish = R(0.8, 1.8)
  }
  if (c.kind === 'eye') {
    c.bl -= dt
    if (c.bl < -1 && Math.random() < 0.5 * dt) c.bl = 0.2
    if (!c.lk || Math.random() < 0.8 * dt) c.lk = { x: R(-1, 1), y: R(-1, 1) }
    c.lx += (c.lk.x - c.lx) * Math.min(1, dt * 6)
    c.ly += (c.lk.y - c.ly) * Math.min(1, dt * 6)
  }

  if (c.kind === 'snake' && world.food.length && (c.mode === 'move' || c.mode === 'stalk') && Math.random() < 2.2 * dt) {
    let f = world.food[0]
    let best = Infinity
    for (const q of world.food) {
      const d = Math.hypot(q.x - c.x, q.y - c.y)
      if (d < best) {
        best = d
        f = q
      }
    }
    const dx = f.x - c.x
    const dy = f.y - c.y
    let na = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : Math.PI) : dy > 0 ? Math.PI / 2 : -Math.PI / 2
    if (Math.abs(Math.cos(na - c.a) + 1) < 0.01) na = Math.abs(dx) > Math.abs(dy) ? (dy > 0 ? Math.PI / 2 : -Math.PI / 2) : dx > 0 ? 0 : Math.PI
    c.a = na
  }

  if (PEEK_MODES.has(c.mode)) {
    peekStep(c, dt, world)
    return
  }
  c.t -= dt
  if (c.t <= 0) nextMode(c, world)
  if (PEEK_MODES.has(c.mode)) {
    peekStep(c, dt, world)
    return
  }

  if (c.kind === 'snake' && c.mode !== 'freeze' && Math.random() < 1.1 * dt) c.a += (Math.random() < 0.5 ? 1 : -1) * (Math.PI / 2)

  if (c.mode === 'stalk') {
    c.a += (Math.random() - 0.5) * k.turn * dt * 0.8
  } else if (c.mode !== 'freeze') {
    c.a += (Math.random() - 0.5) * k.turn * dt * 4
    if (Math.random() < k.sharp * dt) c.a += (Math.random() < 0.5 ? -1 : 1) * R(0.7, 2.2)
  } else if (Math.random() < dt * 1.5) {
    c.shake = 3
    c.freezeT = 0.12
  }
  if (c.freezeT > 0) {
    c.freezeT -= dt
    if (c.freezeT <= 0 && c.mode === 'freeze') c.shake = 0
  }

  c.sp += (c.tgt - c.sp) * Math.min(1, dt * (c.mode === 'dart' ? 10 : 5))
  const base = 200 * world.settings.speed * Math.sqrt(world.settings.size) * (KIND[c.kind].spd || 1)
  const vx = Math.cos(c.a) * c.sp * base
  const vy = Math.sin(c.a) * c.sp * base
  c.x += vx * dt
  c.y += vy * dt
  if (Math.abs(vx) > 8) c.face = vx > 0 ? 1 : -1
  c.ph += dt * (4 + c.sp * 14)

  const b = bounds(c.r, world)
  let hit = false
  let hx = false
  if (c.x < b.x0) {
    c.x = b.x0
    c.a = Math.PI - c.a
    hit = true
    hx = true
  }
  if (c.x > b.x1) {
    c.x = b.x1
    c.a = Math.PI - c.a
    hit = true
    hx = true
  }
  if (c.y < b.y0) {
    c.y = b.y0
    c.a = -c.a
    hit = true
  }
  if (c.y > b.y1) {
    c.y = b.y1
    c.a = -c.a
    hit = true
  }

  if (hit) world.audio.voice(c, 'bounce')
  if (hit && c.kind === 'snake') {
    c.a = hx ? (c.y < world.height / 2 ? Math.PI / 2 : -Math.PI / 2) : c.x < world.width / 2 ? 0 : Math.PI
    if (Math.random() < 0.2) {
      c.mode = 'shake'
      c.t = R(0.3, 0.5)
      c.tgt = 0.15
      c.shake = R(3, 6)
    }
  } else if (hit) {
    c.a += R(-0.35, 0.35)
    if (c.kind === 'ball' || c.kind === 'disc') c.color = pick(pal(world.settings))
    if (Math.random() < 0.25) {
      c.mode = 'shake'
      c.t = R(0.3, 0.6)
      c.tgt = 0.15
      c.shake = R(4, 8)
    }
  }
}
