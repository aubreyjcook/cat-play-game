import type { CritterKind, VoiceEvent } from './types'

export interface VoiceTarget {
  kind: CritterKind
  x: number
  hidden: number
  lastV: number
}

export interface LoopTarget {
  kind: CritterKind
  x: number
  sp: number
  alpha: number
  hidden: number
}

interface LoopNode {
  kind: CritterKind
  g: GainNode
  o1: OscillatorNode
  o2: OscillatorNode
  pan: StereoPannerNode | null
  nodes: AudioScheduledSourceNode[]
}

type OscType = OscillatorType

export class CatAudio {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private noiseBuf: AudioBuffer | null = null
  private loops = new Map<LoopTarget, LoopNode>()

  enabled = true
  volume = 1
  /** Current game width, for stereo panning. */
  width = 1
  /** Set by the scene each frame: sounds only play while a hunt is live. */
  liveFlag = false

  setVolume(v: number) {
    this.volume = v
    if (this.master) this.master.gain.value = v
  }

  /** Create (once) and resume the audio context. Call from a user gesture. */
  ensure() {
    if (!this.ctx) {
      const Ctor: typeof AudioContext | undefined =
        window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!Ctor) return
      this.ctx = new Ctor()
      this.master = this.ctx.createGain()
      this.master.gain.value = this.volume
      this.master.connect(this.ctx.destination)
    }
    if (this.ctx.state !== 'running') {
      this.ctx.resume().catch(() => {})
    }
  }

  private out(): GainNode | null {
    return this.ctx && this.master ? this.master : null
  }

  private live(): boolean {
    return this.enabled && !!this.ctx && this.liveFlag
  }

  private panFor(x: number): number {
    return Math.max(-0.8, Math.min(0.8, (x / Math.max(1, this.width)) * 1.6 - 0.8))
  }

  private dest(x: number): { node: AudioNode; pan: StereoPannerNode | null } {
    const o = this.out()
    if (!o || !this.ctx || !this.ctx.createStereoPanner) return { node: o as AudioNode, pan: null }
    const p = this.ctx.createStereoPanner()
    p.pan.value = this.panFor(x)
    p.connect(o)
    return { node: p, pan: p }
  }

  tone(x: number, f0: number, f1: number, dur: number, type: OscType, gain: number, delay = 0, vib?: [number, number]) {
    if (!this.ctx) return
    try {
      const t = this.ctx.currentTime + delay
      const o = this.ctx.createOscillator()
      const g = this.ctx.createGain()
      o.type = type
      o.frequency.setValueAtTime(f0, t)
      o.frequency.exponentialRampToValueAtTime(f1, t + dur)
      if (vib) {
        const l = this.ctx.createOscillator()
        const lg = this.ctx.createGain()
        l.frequency.value = vib[0]
        lg.gain.value = vib[1]
        l.connect(lg)
        lg.connect(o.frequency)
        l.start(t)
        l.stop(t + dur + 0.05)
      }
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(gain, t + Math.min(0.03, dur / 3))
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
      o.connect(g)
      g.connect(this.dest(x).node)
      o.start(t)
      o.stop(t + dur + 0.02)
    } catch {
      /* ignore */
    }
  }

  noise(x: number, dur: number, ftype: BiquadFilterType, freq: number, gain: number, delay = 0) {
    if (!this.ctx) return
    try {
      if (!this.noiseBuf) {
        this.noiseBuf = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.5, this.ctx.sampleRate)
        const data = this.noiseBuf.getChannelData(0)
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      }
      const t = this.ctx.currentTime + delay
      const src = this.ctx.createBufferSource()
      const f = this.ctx.createBiquadFilter()
      const g = this.ctx.createGain()
      src.buffer = this.noiseBuf
      f.type = ftype
      f.frequency.value = freq
      g.gain.setValueAtTime(gain, t)
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
      src.connect(f)
      f.connect(g)
      g.connect(this.dest(x).node)
      src.start(t, Math.random() * 0.3)
      src.stop(t + dur + 0.02)
    } catch {
      /* ignore */
    }
  }

  /** One-shot voice triggered by a movement event. */
  voice(c: VoiceTarget, e: VoiceEvent) {
    if (!this.live() || c.hidden > 0 || !VOICE[c.kind] || !this.ctx) return
    const now = this.ctx.currentTime
    if (c.lastV && now - c.lastV < 0.45) return
    c.lastV = now
    VOICE[c.kind]!(this, c, e)
  }

  /** Continuous loops: bee buzz, fly whine, UFO hum. */
  tickLoops(critters: LoopTarget[]) {
    if (!this.ctx) return
    for (const [c, l] of this.loops) {
      if (!critters.includes(c) || c.kind !== l.kind || !this.live() || c.hidden > 0) this.stopLoop(c, l)
    }
    if (!this.live()) return
    for (const c of critters) {
      const L = LOOP[c.kind]
      if (!L || c.hidden > 0) continue
      let l = this.loops.get(c)
      if (!l) {
        try {
          const g = this.ctx.createGain()
          g.gain.value = 0
          const f = this.ctx.createBiquadFilter()
          f.type = 'bandpass'
          f.frequency.value = L.filt
          f.Q.value = 0.8
          const d = this.dest(c.x)
          f.connect(g)
          g.connect(d.node)
          const o1 = this.ctx.createOscillator()
          const o2 = this.ctx.createOscillator()
          o1.type = o2.type = L.type
          o1.connect(f)
          o2.connect(f)
          const nodes: AudioScheduledSourceNode[] = [o1, o2]
          if (L.lfo) {
            const lo = this.ctx.createOscillator()
            const lg = this.ctx.createGain()
            lo.frequency.value = L.lfo[0]
            lg.gain.value = L.lfo[1]
            lo.connect(lg)
            lg.connect(o1.frequency)
            lg.connect(o2.frequency)
            lo.start()
            nodes.push(lo)
          }
          o1.start()
          o2.start()
          l = { kind: c.kind, g, o1, o2, pan: d.pan, nodes }
          this.loops.set(c, l)
        } catch {
          continue
        }
      }
      const t = this.ctx.currentTime
      const sp = c.sp || 0
      const fr = L.f(sp)
      l.o1.frequency.setTargetAtTime(fr, t, 0.08)
      l.o2.frequency.setTargetAtTime(fr + L.det, t, 0.08)
      l.g.gain.setTargetAtTime(L.g(sp) * (c.alpha || 1), t, 0.1)
      if (l.pan) l.pan.pan.setTargetAtTime(this.panFor(c.x), t, 0.1)
    }
  }

  private stopLoop(c: LoopTarget, l: LoopNode) {
    if (!this.ctx) return
    try {
      const t = this.ctx.currentTime
      l.g.gain.cancelScheduledValues(t)
      l.g.gain.setTargetAtTime(0, t, 0.05)
      l.nodes.forEach((n) => n.stop && n.stop(t + 0.3))
    } catch {
      /* ignore */
    }
    this.loops.delete(c)
  }

  /** Short two-note blip (snake eats food). */
  blip() {
    if (!this.enabled || !this.ctx) return
    try {
      const t = this.ctx.currentTime
      const o = this.ctx.createOscillator()
      const g = this.ctx.createGain()
      o.type = 'square'
      o.frequency.setValueAtTime(880, t)
      o.frequency.setValueAtTime(1320, t + 0.05)
      g.gain.setValueAtTime(0.06, t)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12)
      const out = this.out()
      if (!out) return
      o.connect(g)
      g.connect(out)
      o.start(t)
      o.stop(t + 0.13)
    } catch {
      /* ignore */
    }
  }

  /** Catch squeak. */
  squeak() {
    if (!this.enabled || !this.ctx) return
    try {
      const t = this.ctx.currentTime
      const o = this.ctx.createOscillator()
      const g = this.ctx.createGain()
      o.type = 'sine'
      o.frequency.setValueAtTime(2200 + Math.random() * 1000, t)
      o.frequency.exponentialRampToValueAtTime(4200 + Math.random() * 1400, t + 0.08)
      o.frequency.exponentialRampToValueAtTime(1800 + Math.random() * 800, t + 0.16)
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(0.3, t + 0.02)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2)
      const out = this.out()
      if (!out) return
      o.connect(g)
      g.connect(out)
      o.start(t)
      o.stop(t + 0.22)
    } catch {
      /* ignore */
    }
  }
}

// ---- voice/loop definitions (ported from the original) ----

type VoiceFn = (a: CatAudio, c: VoiceTarget, e: VoiceEvent) => void

const R = (a: number, b: number) => a + Math.random() * (b - a)

const VOICE: Partial<Record<CritterKind, VoiceFn>> = {
  bird: (a, c, e) => {
    if (e === 'move' || e === 'dart' || e === 'bounce') return
    const n = 2 + Math.floor(R(0, 3))
    const b = R(3000, 3800)
    for (let i = 0; i < n; i++) a.tone(c.x, b, b * R(1.3, 1.6), 0.06, 'sine', 0.2, i * 0.09)
  },
  mouse: (a, c, e) => {
    if (e !== 'dart' && e !== 'peek' && e !== 'idle') return
    a.tone(c.x, R(2400, 3000), R(3800, 4800), 0.1, 'sine', 0.16)
  },
  yeti: (a, c, e) => {
    if (e !== 'freeze' && e !== 'peek' && e !== 'idle') return
    if (e !== 'idle' && Math.random() < 0.5) return
    const f = R(760, 880)
    a.tone(c.x, f, f * 0.85, 0.2, 'triangle', 0.18, 0, [7, 12])
    a.tone(c.x, f * 1.04, f * 0.88, 0.24, 'triangle', 0.18, 0.3, [7, 12])
  },
  sasquatch: (a, c, e) => {
    if (e !== 'freeze' && e !== 'peek' && e !== 'idle') return
    if (e !== 'idle' && Math.random() < 0.5) return
    a.tone(c.x, 450, 950, 0.22, 'triangle', 0.16)
    a.tone(c.x, 480, 1050, 0.22, 'triangle', 0.16, 0.3)
  },
  ghost: (a, c, e) => {
    if (e !== 'peek' && e !== 'idle') return
    a.tone(c.x, 520, 420, 0.8, 'sine', 0.12, 0, [6, 18])
  },
  fish: (a, c, e) => {
    if (e !== 'idle' && e !== 'freeze') return
    const n = 1 + Math.floor(R(0, 3))
    for (let i = 0; i < n; i++) a.tone(c.x, R(280, 380), R(1000, 1500), 0.06, 'sine', 0.14, i * R(0.08, 0.16))
  },
  jelly: (a, c, e) => {
    if (e !== 'idle' && e !== 'peek') return
    a.tone(c.x, 700, 240, 0.16, 'sine', 0.12)
  },
  roach: (a, c, e) => {
    if (e !== 'dart' && e !== 'idle') return
    const n = 6 + Math.floor(R(0, 6))
    for (let i = 0; i < n; i++) a.noise(c.x, 0.012, 'highpass', 3500, 0.12, i * 0.028)
  },
  pcmouse: (a, c, e) => {
    if (e !== 'dart' && e !== 'freeze' && e !== 'idle') return
    a.noise(c.x, 0.008, 'bandpass', 2600, 0.35)
    a.noise(c.x, 0.008, 'bandpass', 2600, 0.35, 0.09)
  },
  tumble: (a, c, e) => {
    if (e !== 'bounce' && e !== 'idle') return
    a.noise(c.x, 0.28, 'highpass', 2200, 0.08)
  },
  eye: (a, c, e) => {
    if (e !== 'idle') return
    a.tone(c.x, 1800, 2400, 0.04, 'sine', 0.08)
  },
  ball: (a, c, e) => {
    if (e === 'bounce') a.tone(c.x, 240, 520, 0.12, 'sine', 0.14)
  },
  disc: (a, c, e) => {
    if (e === 'bounce') a.tone(c.x, 900, 1300, 0.07, 'triangle', 0.08)
  },
}

interface LoopSpec {
  type: OscType
  f: (sp: number) => number
  det: number
  filt: number
  g: (sp: number) => number
  lfo?: [number, number]
}

const LOOP: Partial<Record<CritterKind, LoopSpec>> = {
  bee: { type: 'sawtooth', f: (sp) => 170 + 60 * sp, det: 4, filt: 450, g: (sp) => 0.05 * (0.25 + (0.75 * Math.min(sp, 1.6)) / 1.6) },
  fly: { type: 'sawtooth', f: (sp) => 320 + 140 * sp, det: 6, filt: 1100, g: (sp) => 0.035 * (0.2 + (0.8 * Math.min(sp, 1.6)) / 1.6) },
  ufo: { type: 'sine', f: (sp) => 520 + 40 * sp, det: 0, filt: 2000, g: () => 0.045, lfo: [5, 60] },
}
