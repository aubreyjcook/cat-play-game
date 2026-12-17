/** The kinds of critters a cat can hunt. */
export type CritterKind =
  | 'ball'
  | 'disc'
  | 'bee'
  | 'mouse'
  | 'bird'
  | 'fish'
  | 'fly'
  | 'roach'
  | 'snake'
  | 'pcmouse'
  | 'sasquatch'
  | 'yeti'
  | 'ufo'
  | 'eye'
  | 'ghost'
  | 'jelly'
  | 'tumble'

/** What a "mix" selection resolves to: any concrete kind. */
export type CritterChoice = CritterKind | 'mix'

export type BackgroundKey = 'auto' | 'day' | 'grey' | 'night'

export type Lang = 'en' | 'no' | 'sv'

/** UI phases that drive what the Phaser scene is doing. */
export type Phase = 'menu' | 'playing' | 'paused' | 'done'

/** Optional prey behaviors that can be toggled per critter. */
export interface BehaviorFlags {
  stalk: boolean
  peek: boolean
  shake: boolean
}

export interface Settings {
  kind: CritterChoice
  count: number
  /** Session length in minutes; 0 means no limit. */
  session: number
  speed: number
  size: number
  sound: boolean
  vol: number
  bg: BackgroundKey
  beh: Record<CritterKind, BehaviorFlags>
}

export interface Insets {
  top: number
  right: number
  bottom: number
  left: number
}

export interface Bounds {
  x0: number
  y0: number
  x1: number
  y1: number
}

export type Side = 'l' | 'r' | 't' | 'b'

export type Mode = 'move' | 'freeze' | 'dart' | 'shake' | 'stalk' | 'toEdge' | 'away' | 'peekIn' | 'peekHold' | 'peekOut' | 'emerge'

export type VoiceEvent = 'move' | 'dart' | 'bounce' | 'peek' | 'idle' | 'freeze' | 'shake'

export interface Vec2 {
  x: number
  y: number
}

export interface FoodItem {
  x: number
  y: number
  s: number
  t: number
}

export interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  l: number
  s: number
  c: number
}

/** Mutable bridge the React shell shares with the running Phaser scene. */
export interface GameBridge {
  settings: Settings
  phase: Phase
  started: boolean
  onCatch: () => void
  onSessionEnd: () => void
  ensureAudio: () => void
}
