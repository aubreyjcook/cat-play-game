const year = new Date().getFullYear()

const links = [
  { href: 'https://github.com/', label: 'GitHub' },
  { href: 'https://x.com/', label: 'X' },
  { href: '#home', label: 'Privacy' },
  { href: '#home', label: 'Terms' },
]

export default function Footer() {
  return (
    <footer className="border-t border-neutral-200 dark:border-neutral-800">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6">
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          © {year} Acme. All rights reserved.
        </p>
        <nav className="flex items-center gap-6">
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-sm text-neutral-500 transition-colors hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-neutral-50"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  )
}
