import Footer from './Footer'
import Header from './Header'

const features = [
  {
    title: 'Responsive',
    description:
      'A mobile-first layout that adapts from phone to desktop with Tailwind breakpoints.',
  },
  {
    title: 'Dark mode',
    description:
      'Follows your system preference out of the box with Tailwind dark: variants.',
  },
  {
    title: 'Type-safe',
    description:
      'React 19 and TypeScript with a small component structure that is easy to extend.',
  },
]

function App() {
  return (
    <div className="flex min-h-svh flex-col bg-white text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
      <Header />

      <main className="flex-1">
        {/* Hero */}
        <section
          id="home"
          className="mx-auto max-w-6xl scroll-mt-20 px-4 py-24 text-center sm:px-6 sm:py-32"
        >
          <h1 className="mx-auto max-w-3xl text-balance text-4xl font-semibold tracking-tight sm:text-6xl">
            A minimal starting point for your website
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg text-neutral-600 dark:text-neutral-400">
            A clean, responsive shell with a header, hero, content sections,
            and footer — ready to be customized.
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <a
              href="#contact"
              className="rounded-lg bg-neutral-950 px-5 py-2.5 text-sm font-medium text-neutral-50 transition-colors hover:bg-neutral-700 dark:bg-neutral-50 dark:text-neutral-950 dark:hover:bg-neutral-200"
            >
              Get started
            </a>
            <a
              href="#features"
              className="rounded-lg border border-neutral-300 px-5 py-2.5 text-sm font-medium transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
            >
              Learn more
            </a>
          </div>
        </section>

        {/* Features */}
        <section
          id="features"
          className="scroll-mt-20 border-t border-neutral-200 dark:border-neutral-800"
        >
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              What's included
            </h2>
            <p className="mt-3 max-w-xl text-neutral-600 dark:text-neutral-400">
              The essentials you need to start building, nothing more.
            </p>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => (
                <div
                  key={feature.title}
                  className="rounded-xl border border-neutral-200 p-6 dark:border-neutral-800"
                >
                  <h3 className="font-semibold">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* About */}
        <section
          id="about"
          className="scroll-mt-20 border-t border-neutral-200 dark:border-neutral-800"
        >
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">About</h2>
              <p className="mt-6 text-neutral-600 dark:text-neutral-400">
                Replace this placeholder copy with your own story. Each section
                sits in a max-width container with generous vertical rhythm, so
                content stays readable as you add more of it.
              </p>
            </div>
          </div>
        </section>

        {/* Contact */}
        <section
          id="contact"
          className="scroll-mt-20 border-t border-neutral-200 dark:border-neutral-800"
        >
          <div className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6 sm:py-24">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Get in touch
            </h2>
            <p className="mx-auto mt-3 max-w-md text-neutral-600 dark:text-neutral-400">
              Have a question or want to work together? Drop us a line.
            </p>
            <a
              href="mailto:hello@example.com"
              className="mt-8 inline-flex rounded-lg bg-neutral-950 px-5 py-2.5 text-sm font-medium text-neutral-50 transition-colors hover:bg-neutral-700 dark:bg-neutral-50 dark:text-neutral-950 dark:hover:bg-neutral-200"
            >
              hello@example.com
            </a>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}

export default App
