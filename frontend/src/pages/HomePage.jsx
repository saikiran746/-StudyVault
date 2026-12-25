import { Link } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import WorkspacePreview from '../components/WorkspacePreview.jsx'
import { useBackendHealth } from '../hooks/useBackendHealth.js'

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2'

const HERO_HIGHLIGHTS = ['Organize by course', 'Search every note', 'Share with classmates']

const FEATURES = [
  {
    title: 'Upload without the clutter',
    description:
      'Bring PDFs, slides, lecture notes and readings into one tidy, course-based vault.',
    icon: 'upload',
  },
  {
    title: 'Find anything in seconds',
    description:
      'Search by subject, topic, file type or keyword instead of digging through folders.',
    icon: 'search',
  },
  {
    title: 'Share with your study circle',
    description:
      'Share a single note or a complete subject collection with classmates you trust.',
    icon: 'share',
  },
  {
    title: 'Download when you need it',
    description:
      'Keep your materials close at hand and download any file for offline revision.',
    icon: 'download',
  },
  {
    title: 'Organized around your courses',
    description:
      'Group materials by semester, subject and topic so every revision session starts clear.',
    icon: 'folder',
  },
  {
    title: 'Privacy-minded from the start',
    description:
      'Plan secure accounts and permission-based sharing before the first upload goes live.',
    icon: 'shield',
  },
]

const WORKFLOW_STEPS = [
  {
    number: '01',
    title: 'Create your vault',
    description:
      'Sign in to your personal StudyVault workspace and set up your current semester.',
    icon: 'folder',
  },
  {
    number: '02',
    title: 'Add your materials',
    description:
      'Upload notes, slides and readings, then sort them into clear subject collections.',
    icon: 'upload',
  },
  {
    number: '03',
    title: 'Search, share, repeat',
    description:
      'Find what you need in seconds, download it for revision and share it with classmates.',
    icon: 'search',
  },
]

const ROADMAP_ITEMS = [
  {
    phase: 'Milestone 1',
    title: 'Foundation',
    status: 'Live now',
    description:
      'Project setup, responsive landing page, Express API and a live backend health check.',
    active: true,
  },
  {
    phase: 'Milestone 2',
    title: 'Accounts & vaults',
    status: 'Next',
    description: 'Student registration, secure login and personal study spaces.',
    active: false,
  },
  {
    phase: 'Milestone 3',
    title: 'Notes & materials',
    status: 'Planned',
    description: 'Uploads, course collections, search, downloads and sharing controls.',
    active: false,
  },
  {
    phase: 'Milestone 4',
    title: 'Quality & release',
    status: 'Planned',
    description: 'Testing, accessibility, performance tuning and deployment readiness.',
    active: false,
  },
]

const ROADMAP_STATUS_STYLES = {
  'Live now': 'bg-brand-600 text-white',
  Next: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/15',
  Planned: 'bg-slate-100 text-slate-600',
}

export default function HomePage() {
  const health = useBackendHealth()

  return (
    <>
      <section className="relative isolate overflow-hidden" aria-labelledby="hero-heading">
        <div
          className="hero-grid pointer-events-none absolute inset-0 -z-20"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -top-32 left-1/2 -z-10 h-[34rem] w-[34rem] -translate-x-1/2 rounded-full bg-brand-100/70 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute right-[-10rem] top-24 -z-10 h-[28rem] w-[28rem] rounded-full bg-sky-100/70 blur-3xl"
          aria-hidden="true"
        />

        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-6 pb-16 pt-14 sm:pb-20 sm:pt-20 lg:grid-cols-[1.04fr_0.96fr] lg:gap-12 lg:px-8 lg:pb-28 lg:pt-24">
          <div className="max-w-2xl">
            <span className="eyebrow">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-600" />
              </span>
              Welcome to StudyVault
            </span>

            <h1
              id="hero-heading"
              className="mt-6 text-4xl font-bold leading-[1.08] tracking-[-0.035em] text-slate-950 sm:text-5xl lg:text-[3.65rem]"
            >
              Your study materials, finally in{' '}
              <span className="relative isolate inline-block whitespace-nowrap text-brand-600">
                one place.
                <svg
                  className="absolute -bottom-1 left-0 -z-10 h-2.5 w-full text-brand-200 sm:-bottom-2 sm:h-3"
                  viewBox="0 0 240 12"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 9C58 3.5 160 3 237 7"
                    stroke="currentColor"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
              StudyVault is a student notes and study material management system built to help
              you upload, organize, search, share and download academic resources from one
              calm, reliable workspace.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a
                href="#get-started"
                className={`inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-600/20 transition duration-200 hover:-translate-y-0.5 hover:bg-brand-700 hover:shadow-xl hover:shadow-brand-600/25 motion-reduce:transform-none ${FOCUS_RING}`}
              >
                Get Started
                <Icon name="arrowRight" className="h-4 w-4" />
              </a>
              <Link
                to="/notes"
                className={`inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-700 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-brand-200 hover:text-brand-700 motion-reduce:transform-none ${FOCUS_RING}`}
              >
                <Icon name="bookOpen" className="h-4 w-4" />
                Browse Notes
              </Link>
            </div>

            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2.5 text-sm font-medium text-slate-600">
              {HERO_HIGHLIGHTS.map((highlight) => (
                <li key={highlight} className="flex items-center gap-2">
                  <Icon name="check" className="h-4 w-4 text-brand-600" />
                  {highlight}
                </li>
              ))}
            </ul>
          </div>

          <WorkspacePreview health={health} />
        </div>
      </section>

      <section
        id="features"
        aria-labelledby="features-heading"
        className="scroll-mt-24 border-t border-slate-200/70 bg-white py-20 sm:py-28"
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="eyebrow">Planned features</span>
            <h2
              id="features-heading"
              className="mt-5 text-3xl font-bold tracking-[-0.03em] text-slate-950 sm:text-4xl lg:text-[2.75rem] lg:leading-[1.15]"
            >
              Everything you need to stay on top of your notes.
            </h2>
            <p className="mt-5 text-base leading-7 text-slate-600 sm:text-lg">
              StudyVault is being designed around the way students actually revise: gather
              everything in one place, find it quickly and share it without friction.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <article
                key={feature.title}
                className="group rounded-2xl border border-slate-200/80 bg-white p-6 transition duration-200 hover:-translate-y-1 hover:border-brand-200 hover:shadow-card motion-reduce:transform-none"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-inset ring-brand-100">
                  <Icon name={feature.icon} className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-lg font-semibold tracking-tight text-slate-950">
                  {feature.title}
                </h3>
                <p className="mt-2.5 text-sm leading-6 text-slate-600">{feature.description}</p>
              </article>
            ))}
          </div>

          <p className="mt-8 flex items-start gap-2.5 text-sm leading-6 text-slate-500">
            <Icon name="sparkles" className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
            These capabilities are planned for upcoming milestones. This release focuses on the
            project foundation.
          </p>
        </div>
      </section>

      <section
        id="how-it-works"
        aria-labelledby="how-it-works-heading"
        className="scroll-mt-24 border-t border-slate-200/70 bg-slate-50/80 py-20 sm:py-28"
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="eyebrow">The workflow</span>
            <h2
              id="how-it-works-heading"
              className="mt-5 text-3xl font-bold tracking-[-0.03em] text-slate-950 sm:text-4xl lg:text-[2.75rem] lg:leading-[1.15]"
            >
              From scattered files to a study system that works.
            </h2>
            <p className="mt-5 text-base leading-7 text-slate-600 sm:text-lg">
              Three simple steps will take you from a messy downloads folder to a vault you can
              actually study from.
            </p>
          </div>

          <ol className="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-3">
            {WORKFLOW_STEPS.map((step) => (
              <li
                key={step.number}
                className="flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-sm font-bold text-white shadow-md shadow-brand-600/20">
                    {step.number}
                  </span>
                  <Icon name={step.icon} className="h-5 w-5 text-slate-300" />
                </div>
                <h3 className="mt-5 text-lg font-semibold tracking-tight text-slate-950">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-6 text-slate-600">{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        id="roadmap"
        aria-labelledby="roadmap-heading"
        className="scroll-mt-24 border-t border-slate-200/70 bg-white py-20 sm:py-28"
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <span className="eyebrow">Roadmap</span>
              <h2
                id="roadmap-heading"
                className="mt-5 text-3xl font-bold tracking-[-0.03em] text-slate-950 sm:text-4xl lg:text-[2.75rem] lg:leading-[1.15]"
              >
                Built in clear, focused milestones.
              </h2>
            </div>
            <p className="max-w-md text-base leading-7 text-slate-600">
              Each milestone adds one complete layer of StudyVault, from today&apos;s foundation
              to a polished workspace for every semester.
            </p>
          </div>

          <ol className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {ROADMAP_ITEMS.map((item) => (
              <li
                key={item.phase}
                className={`flex h-full flex-col rounded-2xl border p-6 ${
                  item.active
                    ? 'border-brand-200 bg-brand-50/60 shadow-soft'
                    : 'border-slate-200/80 bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    className={`text-xs font-semibold uppercase tracking-[0.14em] ${
                      item.active ? 'text-brand-700' : 'text-slate-500'
                    }`}
                  >
                    {item.phase}
                  </span>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-[0.68rem] font-semibold ${
                      ROADMAP_STATUS_STYLES[item.status] || ROADMAP_STATUS_STYLES.Planned
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-semibold tracking-tight text-slate-950">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-6 text-slate-600">{item.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        id="get-started"
        aria-labelledby="get-started-heading"
        className="scroll-mt-24 border-t border-slate-200/70 bg-white py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="relative isolate overflow-hidden rounded-[2rem] bg-brand-600 px-6 py-12 shadow-soft sm:px-12 sm:py-16 lg:px-16">
            <div
              className="pointer-events-none absolute -right-20 -top-24 -z-10 h-80 w-80 rounded-full bg-white/10 blur-2xl"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-32 left-1/3 -z-10 h-80 w-80 rounded-full bg-sky-300/20 blur-3xl"
              aria-hidden="true"
            />

            <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-brand-50">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" aria-hidden="true" />
                  Foundation milestone is live
                </span>
                <h2
                  id="get-started-heading"
                  className="mt-5 text-3xl font-bold leading-tight tracking-[-0.03em] text-white sm:text-4xl"
                >
                  A calmer semester starts with an organized vault.
                </h2>
                <p className="mt-4 text-base leading-7 text-brand-100">
                  StudyVault&apos;s foundation is ready: a responsive React interface, a modular
                  Express API and a live health check between them. Accounts, uploads and sharing
                  are next on the roadmap.
                </p>
              </div>

              <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                <Link
                  to="/notes"
                  className={`inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-semibold text-brand-700 shadow-lg shadow-brand-950/10 transition duration-200 hover:-translate-y-0.5 hover:bg-brand-50 motion-reduce:transform-none ${FOCUS_RING} focus-visible:ring-white focus-visible:ring-offset-brand-600`}
                >
                  Explore notes preview
                  <Icon name="arrowRight" className="h-4 w-4" />
                </Link>
                <a
                  href="#roadmap"
                  className={`inline-flex items-center justify-center rounded-xl border border-white/25 bg-white/5 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10 ${FOCUS_RING} focus-visible:ring-white focus-visible:ring-offset-brand-600`}
                >
                  View roadmap
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
