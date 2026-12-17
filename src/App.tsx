import { useEffect, useRef, useState } from 'react'
import GameCanvas from './components/GameCanvas'
import Menu from './components/Menu'
import { loadSettings, saveBeh, saveBg, saveVol } from './game/settings'
import { STR, loadLang, saveLang } from './game/i18n'
import type { GameBridge, Lang, Phase, Settings } from './game/types'

async function requestFullscreen() {
  const el = document.documentElement as HTMLElement & { webkitRequestFullscreen?: () => void }
  try {
    const fullscreenEl = document.fullscreenElement ?? (document as unknown as { webkitFullscreenElement?: Element }).webkitFullscreenElement
    if (fullscreenEl) return
    if (el.requestFullscreen) {
      const p = el.requestFullscreen()
      if (p && p.catch) p.catch(() => {})
    } else if (el.webkitRequestFullscreen) {
      el.webkitRequestFullscreen()
    }
  } catch {
    /* ignore */
  }
}

async function keepAwake() {
  try {
    const nav = navigator as Navigator & { wakeLock?: { request: (type: 'screen') => Promise<unknown> } }
    if (nav.wakeLock) await nav.wakeLock.request('screen')
  } catch {
    /* ignore */
  }
}

export default function App() {
  const [settings, setSettings] = useState<Settings>(() => loadSettings())
  const [lang, setLang] = useState<Lang>(() => loadLang())
  const [phase, setPhase] = useState<Phase>('menu')
  const [started, setStarted] = useState(false)
  const [catches, setCatches] = useState(0)

  const bridgeRef = useRef<GameBridge>({
    settings,
    phase: 'menu',
    started: false,
    onCatch: () => setCatches((n) => n + 1),
    onSessionEnd: () => setPhase('done'),
    ensureAudio: () => {},
  })

  useEffect(() => {
    bridgeRef.current.settings = settings
    bridgeRef.current.phase = phase
    bridgeRef.current.started = started
  }, [settings, phase, started])

  useEffect(() => {
    saveVol(settings.vol)
  }, [settings.vol])

  useEffect(() => {
    saveBg(settings.bg)
  }, [settings.bg])

  useEffect(() => {
    saveBeh(settings.beh)
  }, [settings.beh])

  useEffect(() => {
    saveLang(lang)
    document.documentElement.lang = lang === 'no' ? 'nb' : lang
    document.title = STR[lang].title
  }, [lang])

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === 'visible' && phase === 'playing') void keepAwake()
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [phase])

  const start = () => {
    bridgeRef.current.ensureAudio()
    if (phase !== 'paused') setCatches(0)
    setStarted(true)
    setPhase('playing')
    void requestFullscreen()
    void keepAwake()
  }

  const fullscreen = () => {
    void requestFullscreen()
  }

  const t = STR[lang]
  const isResume = phase === 'paused'

  return (
    <div className="relative h-svh w-full overflow-hidden bg-[#0b1a3a]">
      <GameCanvas bridgeRef={bridgeRef} />

      {(phase === 'playing' || phase === 'paused') && (
        <div className="pointer-events-none absolute bottom-3 left-4 z-10 text-sm text-white/40">
          {catches ? `${catches} ${catches === 1 ? t.catch1 : t.catchN}` : ''}
        </div>
      )}

      {phase === 'playing' && (
        <button
          type="button"
          aria-label={t.settings}
          onClick={() => setPhase('paused')}
          className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-xl text-white/40"
        >
          ⚙
        </button>
      )}

      {phase !== 'playing' && phase !== 'done' && (
        <Menu
          settings={settings}
          lang={lang}
          isResume={isResume}
          onChange={(patch) => setSettings((s) => ({ ...s, ...patch }))}
          onLang={setLang}
          onStart={start}
          onFullscreen={fullscreen}
        />
      )}

      {phase === 'done' && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[rgba(5,12,30,0.55)] p-4">
          <div className="w-full max-w-[420px] rounded-[28px] rounded-bl-lg bg-[#f6f1df] px-6 py-5 text-[#1b2340] dark:bg-[#1c2747] dark:text-[#f2efe3]">
            <h1 className="text-3xl font-semibold">{t.goodhunt}</h1>
            <p className="mb-1 mt-2 text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">
              {catches ? t.caught(catches) : t.over}
            </p>
            <p className="text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">{t.after}</p>
            <button
              type="button"
              onClick={() => setPhase('menu')}
              className="mt-4 w-full rounded-2xl bg-[#ffd23d] px-4 py-3.5 text-base font-semibold text-[#1b2340]"
            >
              {t.again}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
