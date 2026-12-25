import { Link } from 'react-router-dom'
import Icon from '../components/Icon.jsx'

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2'

export default function NotesPage() {
  return (
    <section className="relative isolate overflow-hidden py-20 sm:py-28" aria-labelledby="notes-heading">
      <div
        className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[26rem] w-[26rem] -translate-x-1/2 rounded-full bg-brand-100/60 blur-3xl"
        aria-hidden="true"
      />

      <div className="mx-auto max-w-2xl px-6 text-center">
        <span className="eyebrow">Coming next</span>

        <div className="mx-auto mt-7 flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-brand-600 shadow-card ring-1 ring-brand-100">
          <Icon name="bookOpen" className="h-8 w-8" />
        </div>

        <h1
          id="notes-heading"
          className="mt-6 text-3xl font-bold tracking-[-0.03em] text-slate-950 sm:text-5xl"
        >
          Your notes library is on its way.
        </h1>

        <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
          Browsing, uploading, searching and sharing study materials are planned for upcoming
          milestones. StudyVault&apos;s foundation is ready. Head back to see the roadmap or
          check the live backend connection.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to="/"
            className={`inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-600/20 transition hover:bg-brand-700 ${FOCUS_RING}`}
          >
            <Icon name="arrowLeft" className="h-4 w-4" />
            Back to home
          </Link>
          <a
            href="/#roadmap"
            className={`inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-brand-200 hover:text-brand-700 ${FOCUS_RING}`}
          >
            See the roadmap
            <Icon name="arrowRight" className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  )
}
