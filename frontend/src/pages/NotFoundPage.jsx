import { Link } from 'react-router-dom'

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2'

export default function NotFoundPage() {
  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center px-6 py-24 text-center sm:py-32">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-600">404</p>
      <h1 className="mt-4 text-4xl font-bold tracking-[-0.03em] text-slate-950 sm:text-5xl">
        This page isn&apos;t in the vault.
      </h1>
      <p className="mt-4 text-base leading-7 text-slate-600">
        The page you&apos;re looking for doesn&apos;t exist or may have moved.
      </p>
      <Link
        to="/"
        className={`mt-8 inline-flex items-center justify-center rounded-xl bg-brand-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-600/20 transition hover:bg-brand-700 ${FOCUS_RING}`}
      >
        Back to home
      </Link>
    </section>
  )
}
