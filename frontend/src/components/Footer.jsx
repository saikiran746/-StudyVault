import { Link } from 'react-router-dom'

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2'

const EXPLORE_LINKS = [
  { label: 'Features', href: '/#features' },
  { label: 'How it works', href: '/#how-it-works' },
  { label: 'Roadmap', href: '/#roadmap' },
]

const CURRENT_YEAR = new Date().getFullYear()

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="border-t border-slate-200/80 bg-white">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 py-12 lg:grid-cols-[1.4fr_1fr] lg:px-8">
        <div className="max-w-sm">
          <Link
            to="/"
            onClick={scrollToTop}
            className={`inline-flex items-center gap-2.5 rounded-xl ${FOCUS_RING}`}
            aria-label="StudyVault home"
          >
            <img
              src="/studyvault-mark.svg"
              alt=""
              width="36"
              height="36"
              className="h-9 w-9"
            />
            <span className="text-xl font-bold tracking-[-0.025em] text-slate-950">
              Study<span className="text-brand-600">Vault</span>
            </span>
          </Link>
          <p className="mt-4 text-sm leading-6 text-slate-600">
            A student notes and study material management system for uploading, organizing,
            searching, sharing and downloading academic resources.
          </p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
            Foundation release · Milestone 1
          </p>
        </div>

        <div className="grid grid-cols-2 gap-8">
          <div>
            <h3 className="text-sm font-semibold text-slate-950">Explore</h3>
            <ul className="mt-4 space-y-3 text-sm">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className={`rounded text-slate-600 transition hover:text-brand-700 ${FOCUS_RING}`}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-950">Get started</h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <Link
                  to="/notes"
                  className={`rounded text-slate-600 transition hover:text-brand-700 ${FOCUS_RING}`}
                >
                  Browse notes preview
                </Link>
              </li>
              <li>
                <a
                  href="/#get-started"
                  className={`rounded text-slate-600 transition hover:text-brand-700 ${FOCUS_RING}`}
                >
                  Get started
                </a>
              </li>
              <li>
                <a
                  href="/#roadmap"
                  className={`rounded text-slate-600 transition hover:text-brand-700 ${FOCUS_RING}`}
                >
                  View roadmap
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-100">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-6 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <p>© {CURRENT_YEAR} StudyVault. Built for focused learning.</p>
          <p>Version 0.1.0 · Foundation milestone</p>
        </div>
      </div>
    </footer>
  )
}
