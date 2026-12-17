import Phaser from 'phaser'
import type { FoodItem, GameBridge, Insets, Particle, Settings } from '../types'
import { BG, bgKey, TRAIL, pal, pick, R } from '../kinds'
import { CatAudio } from '../audio'
import { drawCritter } from '../draw'
import { bounds, isPeekMode, makeCritter, updateCritter } from '../objects/Critter'
import type { Critter, World } from '../objects/Critter'
import { defaultSettings } from '../settings'

export class MainScene extends Phaser.Scene {
  bridge: GameBridge = {
    settings: defaultSettings(),
    phase: 'menu',
    started: false,
    onCatch: () => {},
    onSessionEnd: () => {},
    ensureAudio: () => {},
  }
  audio = new CatAudio()

  private critters: Critter[] = []
  private food: FoodItem[] = []
  private foodT = 0
  private parts: Particle[] = []

  private foodGfx!: Phaser.GameObjects.Graphics
  private partsGfx!: Phaser.GameObjects.Graphics

  private ins: Insets = { top: 0, right: 0, bottom: 0, left: 0 }
  private lastPhase = 'menu'
  private endAt = Infinity
  private finished = false

  constructor() {
    super('MainScene')
  }

  create() {
    const injected = this.registry.get('bridge') as GameBridge | undefined
    if (injected) this.bridge = injected
    this.bridge.ensureAudio = () => this.audio.ensure()

    this.foodGfx = this.add.graphics().setDepth(1)
    this.partsGfx = this.add.graphics().setDepth(10)

    // Idle preview behind the menu.
    this.critters = [makeCritter(this, this.world, 'ball', false), makeCritter(this, this.world, 'bee', false)]

    this.input.on('pointerdown', this.handlePointerDown, this)
    this.scale.on('resize', this.handleResize, this)
    this.handleResize()
  }

  private get world(): World {
    return {
      settings: this.bridge.settings,
      width: this.scale.width,
      height: this.scale.height,
      ins: this.ins,
      food: this.food,
      audio: this.audio,
    }
  }

  private handleResize() {
    // Keep critters clear of browser chrome on notched devices.
    this.ins = { top: 0, right: 0, bottom: 0, left: 0 }
  }

  update(_time: number, delta: number) {
    const dt = Math.min(0.05, delta / 1000)
    const settings: Settings = this.bridge.settings
    const phase = this.bridge.phase

    this.audio.setVolume(settings.vol)
    this.audio.enabled = settings.sound
    this.audio.width = this.scale.width
    this.audio.liveFlag = phase === 'playing'

    const key = bgKey(settings)
    this.cameras.main.setBackgroundColor(BG[key])
    const light = key !== 'night'

    // Phase transitions.
    if (phase !== this.lastPhase) {
      if (phase === 'playing' && this.lastPhase !== 'paused') {
        this.spawnAll()
        this.endAt = Date.now() + settings.session * 60000
        this.finished = false
      }
      if (phase === 'done') {
        this.clearCritters()
      }
      if (phase === 'paused') {
        this.audio.tickLoops([])
      }
      this.lastPhase = phase
    }

    const simulate = phase === 'playing' || (phase === 'menu' && !this.bridge.started)

    if (simulate) {
      const world = this.world
      for (const c of this.critters) {
        updateCritter(c, dt, world)
        c.roll += (c.x - c.px) / c.r
        c.px = c.x
        if (TRAIL[c.kind] && c.hidden <= 0) {
          if (c.kind === 'snake' && !isPeekMode(c.mode)) c.a = Math.round(c.a / (Math.PI / 2)) * (Math.PI / 2)
          const h = c.hist
          const last = h[h.length - 1]
          if (!last || Math.hypot(last.x - c.x, last.y - c.y) > 1) h.push({ x: c.x, y: c.y })
          if (h.length > 600) h.splice(0, h.length - 600)
        }
      }
      this.feed(dt)
      this.audio.tickLoops(this.critters)

      if (phase === 'playing' && settings.session && Date.now() > this.endAt && !this.finished) {
        this.finished = true
        this.bridge.onSessionEnd()
      }
    } else if (phase !== 'paused') {
      this.audio.tickLoops([])
    }

    // Render critters.
    for (const c of this.critters) {
      c.gfx.clear()
      if (c.hidden <= 0) drawCritter(c.gfx, c, light, settings.beh[c.kind]?.shake !== false)
    }

    // Render snake food.
    this.foodGfx.clear()
    this.foodGfx.fillStyle(light ? 0x0b1a3a : 0xffffff, 1)
    for (const f of this.food) {
      if (Math.sin(f.t * 8) > -0.6) this.foodGfx.fillRect(f.x - f.s / 2, f.y - f.s / 2, f.s, f.s)
    }

    // Render catch/food particles.
    this.partsGfx.clear()
    this.parts = this.parts.filter((p) => (p.l -= dt) > 0)
    for (const p of this.parts) {
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.vy += 300 * dt
      this.partsGfx.fillStyle(p.c, Math.max(0, p.l))
      this.partsGfx.fillCircle(p.x, p.y, p.s)
    }
  }

  private spawnAll() {
    this.clearCritters()
    for (let i = 0; i < this.bridge.settings.count; i++) {
      this.critters.push(makeCritter(this, this.world, this.bridge.settings.kind, false))
    }
  }

  private clearCritters() {
    for (const c of this.critters) c.destroy()
    this.critters = []
    this.food = []
  }

  private feed(dt: number) {
    const snakes = this.critters.filter((c) => c.kind === 'snake' && c.hidden <= 0)
    if (!snakes.length) {
      this.food = []
      return
    }
    for (const f of this.food) f.t += dt
    const cell = snakes[0].r * 2
    if (this.food.length < Math.min(4, snakes.length * 2)) {
      this.foodT -= dt
      if (this.foodT <= 0) {
        this.foodT = R(1, 3)
        const b = bounds(cell, this.world)
        this.food.push({
          x: Math.round(R(b.x0, b.x1) / cell) * cell,
          y: Math.round(R(b.y0, b.y1) / cell) * cell,
          s: cell * 0.6,
          t: 0,
        })
      }
    }
    for (const c of snakes) {
      for (let i = this.food.length - 1; i >= 0; i--) {
        const f = this.food[i]
        if (Math.abs(f.x - c.x) < cell * 0.9 && Math.abs(f.y - c.y) < cell * 0.9) {
          this.food.splice(i, 1)
          c.len = Math.min(30, (c.len || 8) + 2)
          this.audio.blip()
          for (let j = 0; j < 8; j++) {
            const a = R(0, 6.3)
            const v = R(60, 180)
            this.parts.push({
              x: f.x,
              y: f.y,
              vx: Math.cos(a) * v,
              vy: Math.sin(a) * v,
              l: R(0.3, 0.6),
              s: R(2, 4),
              c: 0xd8ff4a,
            })
          }
        }
      }
    }
  }

  private handlePointerDown(pointer: Phaser.Input.Pointer) {
    if (this.bridge.phase !== 'playing') return
    const x = pointer.worldX
    const y = pointer.worldY

    for (const c of this.critters) {
      if (c.hidden > 0) continue
      const ext = c.kind === 'disc' ? 1.6 : c.kind === 'mouse' || c.kind === 'roach' ? 1.7 : c.kind === 'fly' ? 2.4 : 1.5
      const body =
        (c.kind === 'snake' && c.segsW.length && c.segsW.some((g) => Math.max(Math.abs(x - g.x), Math.abs(y - g.y)) < c.cell)) ||
        (c.kind === 'pcmouse' && c.cable.length && c.cable.some((g) => Math.hypot(x - g.x, y - g.y) < c.r * 0.9))

      if (body || Math.hypot(x - c.x, y - c.y) < c.r * ext) {
        this.bridge.onCatch()
        this.audio.squeak()
        for (let i = 0; i < 18; i++) {
          const a = R(0, 6.3)
          const s = R(80, 320)
          this.parts.push({
            x: c.x,
            y: c.y,
            vx: Math.cos(a) * s,
            vy: Math.sin(a) * s - 120,
            l: R(0.5, 1),
            s: R(2, 5),
            c: pick(pal(this.bridge.settings)),
          })
        }
        c.hidden = R(0.8, 1.8)
        break
      }
    }
  }
}
