const items = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'projects', label: 'Projects' },
  { id: 'team', label: 'Team' },
  { id: 'reports', label: 'Reports' },
  { id: 'settings', label: 'Settings' },
]

type NavListProps = {
  active: string
  onSelect: (id: string) => void
}

function NavList({ active, onSelect }: NavListProps) {
  return (
    <nav className="flex flex-col gap-1 p-3">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          className={`rounded-md px-3 py-2 text-left text-sm font-medium transition-colors ${
            item.id === active
              ? 'bg-neutral-950 text-neutral-50 dark:bg-neutral-50 dark:text-neutral-950'
              : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-neutral-50'
          }`}
          onClick={() => onSelect(item.id)}
        >
          {item.label}
        </button>
      ))}
    </nav>
  )
}

type SidebarProps = NavListProps & {
  open: boolean
  onClose: () => void
}

export default function Sidebar({ active, open, onSelect, onClose }: SidebarProps) {
  return (
    <>
      {/* Static column on desktop */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-neutral-200 bg-neutral-50 lg:flex dark:border-neutral-800 dark:bg-neutral-900">
        <div className="flex h-16 items-center border-b border-neutral-200 px-6 text-lg font-semibold tracking-tight dark:border-neutral-800">
          Acme App
        </div>
        <NavList active={active} onSelect={onSelect} />
      </aside>

      {/* Overlay drawer on mobile */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-neutral-950/50"
            aria-hidden="true"
            onClick={onClose}
          />
          <aside className="absolute inset-y-0 left-0 flex w-64 flex-col border-r border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
            <div className="flex h-16 items-center justify-between border-b border-neutral-200 px-6 dark:border-neutral-800">
              <span className="text-lg font-semibold tracking-tight">Acme App</span>
              <button
                type="button"
                className="rounded-md p-2 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-neutral-50"
                aria-label="Close navigation"
                onClick={onClose}
              >
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
            <NavList active={active} onSelect={onSelect} />
          </aside>
        </div>
      )}
    </>
  )
}
