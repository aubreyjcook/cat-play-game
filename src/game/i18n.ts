import type { CritterKind, Lang } from './types'

export interface Strings {
  lang: string
  intro: string
  critter: string
  mix: string
  howmany: string
  session: string
  nolimit: string
  bg: string
  auto: string
  day: string
  grey: string
  night: string
  autotip: string
  speed: string
  size: string
  behsum: string
  behtip: string
  stalk: string
  peek: string
  sound: string
  sqon: string
  vol: string
  shake: string
  off: string
  on: string
  start: string
  resume: string
  fs: string
  gtip: string
  goodhunt: string
  after: string
  again: string
  caught: (n: number) => string
  over: string
  settings: string
  title: string
  catch1: string
  catchN: string
  names: Record<CritterKind, string>
}

export const STR: Record<Lang, Strings> = {
  en: {
    lang: 'Language',
    intro: 'Put the tablet flat on the floor, pick a critter, and let your cat hunt. Tap the critter to catch it.',
    critter: 'Critter',
    mix: 'Mix',
    howmany: 'How many',
    session: 'Session length',
    nolimit: 'No limit',
    bg: 'Background',
    auto: 'Auto',
    day: 'Light blue',
    grey: 'Grey',
    night: 'Night blue',
    autotip: 'Auto uses light blue in the daytime and night blue in the evening (7 pm to 7 am).',
    speed: 'Speed',
    size: 'Size',
    behsum: 'Stalk, peek and shake, per critter',
    behtip: 'Stalk: creeps slowly for a few seconds. Peek: hides off the edge, then peeks back in. Shake: jitters in place.',
    stalk: 'Stalk',
    peek: 'Peek',
    sound: 'Sound',
    sqon: 'Sounds on',
    vol: 'Volume',
    shake: 'Shake',
    off: 'Off',
    on: 'On',
    start: 'Start hunting',
    resume: 'Resume with these settings',
    fs: 'Full screen',
    gtip: 'The ⚙ in the corner reopens this menu. When a session ends, finish with a real toy or a treat so your cat gets a catch.',
    goodhunt: 'Good hunt',
    after: 'Now give a toy to pounce on, or a treat. Ending with a real catch keeps screen play satisfying instead of frustrating.',
    again: 'Play again',
    caught: (n: number) => 'Your cat caught ' + n + (n === 1 ? ' critter.' : ' critters.'),
    over: 'Session over.',
    settings: 'Settings',
    title: 'Cat Play — screen game for cats',
    catch1: 'catch',
    catchN: 'catches',
    names: {
      ball: 'Ball',
      disc: 'Disc',
      bee: 'Bee',
      mouse: 'Mouse',
      bird: 'Bird',
      fish: 'Fish',
      fly: 'Fly',
      roach: 'Cockroach',
      snake: 'Snake',
      pcmouse: 'PC mouse',
      sasquatch: 'Sasquatch',
      yeti: 'Yeti',
      ufo: 'UFO',
      eye: 'Eyeball',
      ghost: 'Ghost',
      jelly: 'Jellyfish',
      tumble: 'Tumbleweed',
    },
  },
  no: {
    lang: 'Språk',
    intro: 'Legg nettbrettet flatt på gulvet, velg et dyr og la katten jakte. Trykk på dyret for å fange det.',
    critter: 'Dyr',
    mix: 'Miks',
    howmany: 'Hvor mange',
    session: 'Øktlengde',
    nolimit: 'Ingen grense',
    bg: 'Bakgrunn',
    auto: 'Auto',
    day: 'Lyseblå',
    grey: 'Grå',
    night: 'Nattblå',
    autotip: 'Auto bruker lyseblå på dagtid og nattblå om kvelden (kl. 19 til 07).',
    speed: 'Fart',
    size: 'Størrelse',
    behsum: 'Snik, titt og rist, per dyr',
    behtip: 'Snik: kryper sakte i noen sekunder. Titt: gjemmer seg utenfor kanten og titter inn igjen. Rist: rister på stedet.',
    stalk: 'Snik',
    peek: 'Titt',
    sound: 'Lyd',
    sqon: 'Lyd på',
    vol: 'Volum',
    shake: 'Rist',
    off: 'Av',
    on: 'På',
    start: 'Start jakten',
    resume: 'Fortsett med disse innstillingene',
    fs: 'Fullskjerm',
    gtip: '⚙ i hjørnet åpner denne menyen igjen. Når økten er over, avslutt med en ekte leke eller en godbit så katten får en fangst.',
    goodhunt: 'God jakt',
    after: 'Gi katten en leke å kaste seg over, eller en godbit. En ekte fangst til slutt gjør skjermleken tilfredsstillende i stedet for frustrerende.',
    again: 'Spill igjen',
    caught: (n: number) => 'Katten fanget ' + n + (n === 1 ? ' dyr.' : ' dyr.'),
    over: 'Økten er over.',
    settings: 'Innstillinger',
    title: 'Kattelek — skjermlek for katter',
    catch1: 'fangst',
    catchN: 'fangster',
    names: {
      ball: 'Ball',
      disc: 'Skive',
      bee: 'Bie',
      mouse: 'Mus',
      bird: 'Fugl',
      fish: 'Fisk',
      fly: 'Flue',
      roach: 'Kakerlakk',
      snake: 'Slange',
      pcmouse: 'PC-mus',
      sasquatch: 'Sasquatch',
      yeti: 'Yeti',
      ufo: 'UFO',
      eye: 'Øyeeple',
      ghost: 'Spøkelse',
      jelly: 'Manet',
      tumble: 'Steppeløper',
    },
  },
  sv: {
    lang: 'Språk',
    intro: 'Lägg surfplattan plant på golvet, välj ett djur och låt katten jaga. Tryck på djuret för att fånga det.',
    critter: 'Djur',
    mix: 'Mix',
    howmany: 'Hur många',
    session: 'Passets längd',
    nolimit: 'Ingen gräns',
    bg: 'Bakgrund',
    auto: 'Auto',
    day: 'Ljusblå',
    grey: 'Grå',
    night: 'Nattblå',
    autotip: 'Auto använder ljusblått på dagen och nattblått på kvällen (kl. 19 till 07).',
    speed: 'Fart',
    size: 'Storlek',
    behsum: 'Smyg, kika och skaka, per djur',
    behtip: 'Smyg: kryper långsamt några sekunder. Kika: gömmer sig utanför kanten och kikar sedan in igen. Skaka: skakar på stället.',
    stalk: 'Smyg',
    peek: 'Kika',
    sound: 'Ljud',
    sqon: 'Ljud på',
    vol: 'Volym',
    shake: 'Skaka',
    off: 'Av',
    on: 'På',
    start: 'Börja jaga',
    resume: 'Fortsätt med dessa inställningar',
    fs: 'Helskärm',
    gtip: '⚙ i hörnet öppnar menyn igen. När passet är slut, avsluta med en riktig leksak eller en godbit så katten får en fångst.',
    goodhunt: 'Bra jagat',
    after: 'Ge katten en leksak att kasta sig över, eller en godbit. En riktig fångst på slutet gör skärmleken tillfredsställande i stället för frustrerande.',
    again: 'Spela igen',
    caught: (n: number) => 'Katten fångade ' + n + (n === 1 ? ' djur.' : ' djur.'),
    over: 'Passet är slut.',
    settings: 'Inställningar',
    title: 'Kattelek — skärmlek för katter',
    catch1: 'fångst',
    catchN: 'fångster',
    names: {
      ball: 'Boll',
      disc: 'Skiva',
      bee: 'Bi',
      mouse: 'Mus',
      bird: 'Fågel',
      fish: 'Fisk',
      fly: 'Fluga',
      roach: 'Kackerlacka',
      snake: 'Orm',
      pcmouse: 'Datormus',
      sasquatch: 'Sasquatch',
      yeti: 'Yeti',
      ufo: 'UFO',
      eye: 'Ögonglob',
      ghost: 'Spöke',
      jelly: 'Manet',
      tumble: 'Tumbleweed',
    },
  },
}

export function translate(lang: Lang, key: keyof Strings): unknown {
  const table = STR[lang] ?? STR.en
  return table[key] !== undefined ? table[key] : STR.en[key]
}

const LANG_KEY = 'cat-play-lang'

export function loadLang(): Lang {
  try {
    const l = localStorage.getItem(LANG_KEY)
    if (l && STR[l as Lang]) return l as Lang
  } catch {
    /* ignore */
  }
  return 'en'
}

export function saveLang(lang: Lang) {
  try {
    localStorage.setItem(LANG_KEY, lang)
  } catch {
    /* ignore */
  }
}
