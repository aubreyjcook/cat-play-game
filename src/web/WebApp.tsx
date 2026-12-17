import { useState } from 'react'
import Sidebar from './Sidebar'
import Topbar from './Topbar'

const stats = [
  { label: 'Revenue', value: '$12,430' },
  { label: 'Active users', value: '1,284' },
  { label: 'Conversion', value: '3.4%' },
]

const activity = [
  { user: 'Ada', action: 'deployed a new build', time: '2m ago' },
  { user: 'Linus', action: 'closed issue #42', time: '1h ago' },
  { user: 'Grace', action: 'invited a teammate', time: '3h ago' },
  { user: 'Alan', action: 'updated billing info', time: 'Yesterday' },
]

function WebApp() {
  const [active, setActive] = useState('dashboard')
  const [open, setOpen] = useState(false)

  return (
    <div className="flex h-svh bg-neutral-50 text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
      <Sidebar
        active={active}
        open={open}
        onSelect={setActive}
        onClose={() => setOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onMenuClick={() => setOpen(true)} />

        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-6xl p-6 sm:p-8">
            <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
            <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
              Placeholder workspace for your app.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900"
                >
                  <p className="text-sm text-neutral-500 dark:text-neutral-400">
                    {stat.label}
                  </p>
                  <p className="mt-1 text-2xl font-semibold tracking-tight">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
              <div className="border-b border-neutral-200 px-5 py-4 dark:border-neutral-800">
                <h2 className="font-semibold">Recent activity</h2>
              </div>
              <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
                {activity.map((entry) => (
                  <li
                    key={`${entry.user}-${entry.action}`}
                    className="flex items-center gap-3 px-5 py-3"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-neutral-200 text-[10px] font-medium text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">
                      {entry.user[0]}
                    </span>
                    <p className="text-sm text-neutral-700 dark:text-neutral-300">
                      <span className="font-medium">{entry.user}</span>{' '}
                      {entry.action}
                    </p>
                    <span className="ml-auto text-xs text-neutral-500 dark:text-neutral-400">
                      {entry.time}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default WebApp
