import type { CritterKind, Settings } from './types'

/** Keys in the original game, used for the per-critter behaviour table. */
export const KINDS: CritterKind[] = [
  'ball',
  'disc',
  'bee',
  'mouse',
  'bird',
  'fish',
  'fly',
  'roach',
  'snake',
  'pcmouse',
  'sasquatch',
  'yeti',
  'ufo',
  'eye',
  'ghost',
  'jelly',
  'tumble',
]

function defaultBeh(): Settings['beh'] {
  const beh = {} as Settings['beh']
  for (const kind of KINDS) {
    const toy = kind === 'ball' || kind === 'disc'
    beh[kind] = { stalk: !toy, peek: kind !== 'ghost', shake: kind !== 'snake' }
  }
  return beh
}

export function defaultSettings(): Settings {
  return {
    kind: 'mix',
    count: 1,
    session: 10,
    speed: 1,
    size: 1,
    sound: true,
    vol: 1,
    bg: 'auto',
    beh: defaultBeh(),
  }
}

const PREFIX = 'cat-play-'

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw === null ? null : (JSON.parse(raw) as T)
  } catch {
    return null
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    /* ignore storage errors */
  }
}

/** Load persisted settings, merging them over the defaults. */
export function loadSettings(): Settings {
  const base = defaultSettings()

  const vol = read<number>('vol')
  if (typeof vol === 'number' && vol > 0) base.vol = vol

  const bg = read<string>('bg')
  if (bg === 'auto' || bg === 'day' || bg === 'grey' || bg === 'night') base.bg = bg

  const beh = read<Settings['beh']>('beh')
  if (beh && typeof beh === 'object') {
    for (const kind of KINDS) {
      const saved = beh[kind]
      if (saved && typeof saved === 'object') {
        base.beh[kind] = { ...base.beh[kind], ...saved }
      }
    }
  }

  return base
}

export function saveVol(vol: number) {
  write('vol', vol)
}

export function saveBg(bg: string) {
  write('bg', bg)
}

export function saveBeh(beh: Settings['beh']) {
  write('beh', beh)
}
