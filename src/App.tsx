import GameCanvas from './components/GameCanvas'

export default function App() {
  return (
    <div className="relative h-svh w-full overflow-hidden bg-[#4c7d52]">
      <GameCanvas />

      <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-center pt-3">
        <p className="rounded-full bg-black/25 px-4 py-1.5 text-sm font-medium text-white/90 backdrop-blur">
          🐾 Cat Play — tap the critters!
        </p>
      </div>
    </div>
  )
}
