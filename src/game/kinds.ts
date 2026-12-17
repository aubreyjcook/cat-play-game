import type { CritterKind, Settings, Side } from './types'

export const hex = (s: string): number => parseInt(s.slice(1), 16)

export const R = (a: number, b: number): number => a + Math.random() * (b - a)

export function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

/** Darken (p<0) or lighten (p>0) a 0xRRGGBB color. */
export function shade(color: number, p: number): number {
  const r = (color >> 16) & 255
  const g = (color >> 8) & 255
  const b = color & 255
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v + (p < 0 ? v * p : (255 - v) * p))))
  return (f(r) << 16) | (f(g) << 8) | f(b)
}

// Cats are dichromats: blues and yellows read strongest, reds look dull.
export const PALETTE: number[] = ['#ffd23d', '#3d8bff', '#ffffff', '#5fe0ff', '#d8ff4a', '#ffae1a', '#8f7bff'].map(hex)

// On light backgrounds, white and pale blue swap for dark navy and deep blue for contrast.
export const LIGHT_PALETTE: number[] = ['#ffd23d', '#1d4cb8', '#0b1a3a', '#ff9a00', '#5b3cff', '#ffe600', '#0a7a5c'].map(hex)

export const BG: Record<'night' | 'day' | 'grey', number> = {
  night: hex('#0b1a3a'),
  day: hex('#bfe3ff'),
  grey: hex('#9aa0aa'),
}

export function bgKey(settings: Settings): 'night' | 'day' | 'grey' {
  if (settings.bg !== 'auto') return settings.bg as 'night' | 'day' | 'grey'
  const h = new Date().getHours()
  return h >= 7 && h < 19 ? 'day' : 'night'
}

export function isLight(settings: Settings): boolean {
  return bgKey(settings) !== 'night'
}

export function pal(settings: Settings): number[] {
  return isLight(settings) ? LIGHT_PALETTE : PALETTE
}

export interface KindSpec {
  r: number
  turn: number
  sharp: number
  w: [number, number, number, number]
  spd?: number
}

export const KIND: Record<CritterKind, KindSpec> = {
  ball: { r: 34, turn: 0.4, sharp: 0.15, w: [0.65, 0.1, 0.15, 0.1] },
  disc: { r: 40, turn: 0.08, sharp: 0.12, w: [0.75, 0.05, 0.1, 0.1] },
  bee: { r: 26, turn: 3.2, sharp: 0.9, w: [0.6, 0.05, 0.2, 0.15] },
  mouse: { r: 30, turn: 1.1, sharp: 0.5, w: [0.4, 0.32, 0.24, 0.04] },
  bird: { r: 32, turn: 1.3, sharp: 0.35, w: [0.6, 0.1, 0.25, 0.05] },
  fish: { r: 32, turn: 0.7, sharp: 0.25, w: [0.7, 0.12, 0.15, 0.03] },
  fly: { r: 16, turn: 5, sharp: 1.6, w: [0.5, 0.2, 0.2, 0.1] },
  roach: { r: 26, turn: 1.4, sharp: 0.7, w: [0.35, 0.3, 0.33, 0.02] },
  snake: { r: 13, turn: 0, sharp: 0.7, w: [0.6, 0.15, 0.2, 0.05] },
  pcmouse: { r: 32, turn: 1, sharp: 0.5, w: [0.45, 0.25, 0.27, 0.03] },
  sasquatch: { r: 34, turn: 0.6, sharp: 0.3, w: [0.55, 0.3, 0.1, 0.05], spd: 0.75 },
  yeti: { r: 34, turn: 0.7, sharp: 0.3, w: [0.55, 0.2, 0.15, 0.1], spd: 0.8 },
  ufo: { r: 32, turn: 1, sharp: 0.5, w: [0.5, 0.25, 0.2, 0.05] },
  eye: { r: 28, turn: 0.8, sharp: 0.3, w: [0.55, 0.2, 0.15, 0.1], spd: 0.8 },
  ghost: { r: 30, turn: 0.9, sharp: 0.2, w: [0.7, 0.15, 0.1, 0.05], spd: 0.7 },
  jelly: { r: 28, turn: 0.5, sharp: 0.1, w: [0.8, 0.15, 0, 0.05], spd: 0.5 },
  tumble: { r: 28, turn: 0.3, sharp: 0.2, w: [0.6, 0.1, 0.2, 0.1] },
}

/** Critters that leave a trailing history (used for the snake body and PC mouse cable). */
export const TRAIL: Partial<Record<CritterKind, 1>> = { snake: 1, pcmouse: 1 }

/** How often (per second) each critter makes an unprompted sound. */
export const IDLE: Partial<Record<CritterKind, number>> = {
  bird: 0.35,
  mouse: 0.12,
  yeti: 0.09,
  sasquatch: 0.09,
  ghost: 0.08,
  fish: 0.3,
  jelly: 0.15,
  roach: 0.25,
  tumble: 0.3,
  eye: 0.1,
  pcmouse: 0.12,
}

interface Rgb {
  r: number
  g: number
  b: number
}

const rgb = (s: string): Rgb => {
  const [r, g, b] = s.split(',').map(Number)
  return { r, g, b }
}

/** Colour variants for bird/fish (4-tone palettes) and jellyfish (2-tone rgbs). */
export const CV = {
  bird: [
    { d: ['#3d8bff', '#1d4cb8', '#2a5fd6', '#ffd23d'], l: ['#3d8bff', '#1d4cb8', '#2a5fd6', '#ffd23d'] },
    { d: ['#ffd23d', '#e0a800', '#d9a400', '#ff8a00'], l: ['#ffc400', '#d99a00', '#d99a00', '#e06a00'] },
    { d: ['#5fe0ff', '#2a9fc4', '#1fa5c9', '#ffd23d'], l: ['#0a8fb5', '#066a88', '#0a7a9a', '#ffd23d'] },
    { d: ['#8f7bff', '#5b3cff', '#6a52e0', '#ffd23d'], l: ['#6a52e0', '#4527d6', '#4f35c0', '#ffd23d'] },
    { d: ['#ffae1a', '#e08a00', '#d98400', '#fff3c4'], l: ['#ff9a00', '#d97800', '#cc7000', '#fff3c4'] },
    { d: ['#ffffff', '#c8d3e6', '#aebbd4', '#ff9a00'], l: ['#0b1a3a', '#2b3a63', '#142550', '#ffd23d'] },
  ].map((v) => ({ d: v.d.map(hex), l: v.l.map(hex) })),
  fish: [
    { d: ['#ffae1a', '#3d8bff', '#5fe0ff', '#ffd23d'], l: ['#ff9a00', '#1d4cb8', '#3d8bff', '#ffd23d'] },
    { d: ['#3d8bff', '#ffd23d', '#ffe680', '#ffae1a'], l: ['#1d4cb8', '#ffc400', '#ffd23d', '#ff9a00'] },
    { d: ['#ffd23d', '#ff9a00', '#ffc266', '#ffd23d'], l: ['#1d4cb8', '#e07800', '#ff9a00', '#ffc400'] },
    { d: ['#ffd23d', '#8f7bff', '#b8aaff', '#5fe0ff'], l: ['#ffc400', '#5b3cff', '#8f7bff', '#0a8fb5'] },
    { d: ['#3d8bff', '#aab4c8', '#e8edf6', '#5fe0ff'], l: ['#ff9a00', '#2b3a63', '#5b6a88', '#1d4cb8'] },
  ].map((v) => ({ d: v.d.map(hex), l: v.l.map(hex) })),
  jelly: [
    { d: ['143,123,255', '200,190,255'], l: ['91,60,255', '110,90,230'] },
    { d: ['95,224,255', '190,240,255'], l: ['10,143,181', '50,160,195'] },
    { d: ['255,210,61', '255,235,150'], l: ['255,190,0', '230,165,0'] },
    { d: ['61,139,255', '170,200,255'], l: ['29,76,184', '60,100,200'] },
    { d: ['255,174,26', '255,215,150'], l: ['255,140,0', '220,120,0'] },
    { d: ['240,245,255', '255,255,255'], l: ['11,26,58', '43,58,99'] },
  ].map((v) => ({ d: v.d.map(rgb), l: v.l.map(rgb) })),
}

/** Resolve a critter's variant colors (bird/fish return 4 numbers, jelly returns 2 rgbs). */
export function cvOf(kind: CritterKind, index: number, light: boolean): number[] | Rgb[] {
  const list = (CV as Record<string, { d: number[] | Rgb[]; l: number[] | Rgb[] }[]>)[kind]
  if (!list) return []
  const variant = list[index % list.length]
  return light ? variant.l : variant.d
}

/** Angle pointing out of each edge (used by the peek behavior). */
export const OUT: Record<Side, number> = { l: Math.PI, r: 0, t: -Math.PI / 2, b: Math.PI / 2 }
