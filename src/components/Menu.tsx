import type { ReactNode } from 'react'
import type { BackgroundKey, CritterChoice, Lang, Settings } from '../game/types'
import { KINDS } from '../game/settings'
import { STR } from '../game/i18n'

interface ChipsProps<T extends string | number> {
  value: T
  options: { v: T; label: string }[]
  onSelect: (v: T) => void
}

function Chips<T extends string | number>({ value, options, onSelect }: ChipsProps<T>) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((o) => (
        <button
          key={String(o.v)}
          type="button"
          aria-pressed={value === o.v}
          onClick={() => onSelect(o.v)}
          className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
            value === o.v
              ? 'bg-blue-600 text-white'
              : 'bg-[#e7e0c8] text-neutral-700 hover:bg-neutral-200 dark:bg-neutral-700 dark:text-neutral-200'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

interface RowProps {
  label: string
  children: ReactNode
}

function Row({ label, children }: RowProps) {
  return (
    <div className="mt-4">
      <span className="mb-2 block text-sm text-neutral-500 dark:text-neutral-400">{label}</span>
      {children}
    </div>
  )
}

interface MenuProps {
  settings: Settings
  lang: Lang
  isResume: boolean
  onChange: (patch: Partial<Settings>) => void
  onLang: (lang: Lang) => void
  onStart: () => void
  onFullscreen: () => void
}

export default function Menu({ settings, lang, isResume, onChange, onLang, onStart, onFullscreen }: MenuProps) {
  const t = STR[lang]

  const setBeh = (kind: keyof Settings['beh'], flag: 'stalk' | 'peek' | 'shake') => {
    onChange({
      beh: {
        ...settings.beh,
        [kind]: { ...settings.beh[kind], [flag]: !settings.beh[kind][flag] },
      },
    })
  }

  return (
    <div className="absolute inset-0 z-20 overflow-y-auto bg-[rgba(5,12,30,0.55)]">
      <div className="mx-auto my-6 w-full max-w-[420px] rounded-[28px] rounded-bl-lg bg-[#f6f1df] px-6 py-5 text-[#1b2340] dark:bg-[#1c2747] dark:text-[#f2efe3]">
        <h1 className="text-3xl font-semibold">Kattelek</h1>
        <p className="mb-3 mt-1 text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">{t.intro}</p>

        <Row label={t.lang}>
          <Chips<Lang>
            value={lang}
            options={[
              { v: 'en', label: 'English' },
              { v: 'no', label: 'Norsk' },
              { v: 'sv', label: 'Svenska' },
            ]}
            onSelect={onLang}
          />
        </Row>

        <Row label={t.critter}>
          <Chips<CritterChoice>
            value={settings.kind}
            options={[{ v: 'mix', label: t.mix }, ...KINDS.map((k) => ({ v: k as CritterChoice, label: t.names[k] }))]}
            onSelect={(kind) => onChange({ kind })}
          />
        </Row>

        <Row label={t.howmany}>
          <Chips<number>
            value={settings.count}
            options={[
              { v: 1, label: '1' },
              { v: 2, label: '2' },
              { v: 3, label: '3' },
            ]}
            onSelect={(count) => onChange({ count })}
          />
        </Row>

        <Row label={t.session}>
          <Chips<number>
            value={settings.session}
            options={[
              { v: 5, label: '5 min' },
              { v: 10, label: '10 min' },
              { v: 15, label: '15 min' },
              { v: 0, label: t.nolimit },
            ]}
            onSelect={(session) => onChange({ session })}
          />
        </Row>

        <Row label={t.bg}>
          <Chips<BackgroundKey>
            value={settings.bg}
            options={[
              { v: 'auto', label: t.auto },
              { v: 'day', label: t.day },
              { v: 'grey', label: t.grey },
              { v: 'night', label: t.night },
            ]}
            onSelect={(bg) => onChange({ bg })}
          />
          <p className="mt-2 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">{t.autotip}</p>
        </Row>

        <Row label={t.speed}>
          <input
            type="range"
            min={0.4}
            max={2}
            step={0.1}
            value={settings.speed}
            onChange={(e) => onChange({ speed: Number(e.target.value) })}
            className="w-full accent-blue-600"
          />
        </Row>

        <Row label={t.size}>
          <input
            type="range"
            min={0.6}
            max={1.8}
            step={0.1}
            value={settings.size}
            onChange={(e) => onChange({ size: Number(e.target.value) })}
            className="w-full accent-blue-600"
          />
        </Row>

        <details className="mt-4">
          <summary className="cursor-pointer py-1 text-sm font-medium">{t.behsum}</summary>
          <p className="mt-1 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">{t.behtip}</p>
          <div className="mt-2 grid grid-cols-[1fr_auto_auto_auto] items-center gap-x-2 gap-y-1.5">
            <span />
            <span className="text-center text-xs text-neutral-500 dark:text-neutral-400">{t.stalk}</span>
            <span className="text-center text-xs text-neutral-500 dark:text-neutral-400">{t.peek}</span>
            <span className="text-center text-xs text-neutral-500 dark:text-neutral-400">{t.shake}</span>
            {KINDS.map((kind) => (
              <BehRow key={kind} name={t.names[kind]} stalk={settings.beh[kind].stalk} peek={settings.beh[kind].peek} shake={settings.beh[kind].shake} onToggle={(flag) => setBeh(kind, flag)} on={t.on} off={t.off} />
            ))}
          </div>
        </details>

        <Row label={t.sound}>
          <Chips<number>
            value={settings.sound ? 1 : 0}
            options={[
              { v: 1, label: t.sqon },
              { v: 0, label: t.off },
            ]}
            onSelect={(v) => onChange({ sound: v === 1 })}
          />
        </Row>

        <Row label={t.vol}>
          <input
            type="range"
            min={0.1}
            max={1.5}
            step={0.05}
            value={settings.vol}
            onChange={(e) => onChange({ vol: Number(e.target.value) })}
            className="w-full accent-blue-600"
          />
        </Row>

        <button
          type="button"
          onClick={onStart}
          className="mt-5 w-full rounded-2xl bg-[#ffd23d] px-4 py-3.5 text-base font-semibold text-[#1b2340]"
        >
          {isResume ? t.resume : t.start}
        </button>
        <button
          type="button"
          onClick={onFullscreen}
          className="mt-2 w-full rounded-2xl bg-[#e7e0c8] px-4 py-2.5 text-sm text-[#1b2340] dark:bg-neutral-700 dark:text-neutral-200"
        >
          {t.fs}
        </button>
        <p className="mt-3 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">{t.gtip}</p>
      </div>
    </div>
  )
}

interface BehRowProps {
  name: string
  stalk: boolean
  peek: boolean
  shake: boolean
  onToggle: (flag: 'stalk' | 'peek' | 'shake') => void
  on: string
  off: string
}

function BehRow({ name, stalk, peek, shake, onToggle, on, off }: BehRowProps) {
  const flags = [
    { key: 'stalk' as const, value: stalk },
    { key: 'peek' as const, value: peek },
    { key: 'shake' as const, value: shake },
  ]
  return (
    <>
      <span className="text-sm">{name}</span>
      {flags.map((f) => (
        <button
          key={f.key}
          type="button"
          aria-pressed={f.value}
          onClick={() => onToggle(f.key)}
          className={`min-w-[54px] rounded-full px-2 py-1 text-xs font-medium transition-colors ${
            f.value ? 'bg-blue-600 text-white' : 'bg-[#e7e0c8] text-neutral-500 dark:bg-neutral-700 dark:text-neutral-400'
          }`}
        >
          {f.value ? on : off}
        </button>
      ))}
    </>
  )
}
