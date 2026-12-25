import BackendStatus from './BackendStatus.jsx'
import Icon from './Icon.jsx'

const PREVIEW_FOLDERS = [
  {
    name: 'Data Structures',
    detail: 'Lecture notes & slides',
    tone: 'bg-brand-50 text-brand-600 ring-brand-100',
  },
  {
    name: 'Organic Chemistry',
    detail: 'Lab sheets & readings',
    tone: 'bg-violet-50 text-violet-600 ring-violet-100',
  },
  {
    name: 'Microeconomics',
    detail: 'Revision summaries',
    tone: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
  },
]

const PLANNED_ACTIONS = [
  { label: 'Upload', icon: 'upload' },
  { label: 'Search', icon: 'search' },
  { label: 'Share', icon: 'share' },
]

/**
 * Illustrative workspace preview shown beside the hero copy.
 * The backend status card is live data provided by the parent page.
 */
export default function WorkspacePreview({ health }) {
  return (
    <div className="relative mx-auto w-full max-w-[33rem]">
      <div
        className="absolute -inset-8 -z-10 rounded-[3rem] bg-gradient-to-tr from-brand-100/80 via-sky-50 to-white blur-2xl"
        aria-hidden="true"
      />

      <div className="relative rounded-[2rem] border border-brand-100/80 bg-white/85 p-2.5 shadow-soft backdrop-blur">
        <div className="rounded-[1.55rem] border border-slate-100 bg-gradient-to-b from-slate-50 to-white p-5 sm:p-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-brand-600">
                Workspace preview
              </p>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[0.68rem] font-medium text-slate-500 shadow-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-500" aria-hidden="true" />
                Planned view
              </span>
            </div>
            <p className="mt-1.5 text-lg font-semibold tracking-tight text-slate-950">
              Your semester vault
            </p>
          </div>

          <div className="mt-5 space-y-3">
            {PREVIEW_FOLDERS.map((folder) => (
              <div
                key={folder.name}
                className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white px-3.5 py-3 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ${folder.tone}`}
                >
                  <Icon name="folder" className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900">{folder.name}</p>
                  <p className="truncate text-xs text-slate-500">{folder.detail}</p>
                </div>
                <Icon
                  name="chevronRight"
                  className="hidden h-4 w-4 shrink-0 text-slate-300 sm:block"
                />
              </div>
            ))}
          </div>

          <p className="mb-2 mt-5 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-slate-400">
            Planned actions
          </p>
          <div className="grid grid-cols-3 gap-2.5">
            {PLANNED_ACTIONS.map((action) => (
              <div
                key={action.label}
                className="flex flex-col items-center gap-1.5 rounded-xl border border-dashed border-slate-200 bg-white/80 px-2 py-3 text-center"
              >
                <Icon name={action.icon} className="h-4 w-4 text-brand-500" />
                <span className="text-xs font-medium text-slate-600">{action.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="relative z-10 mx-auto -mt-5 w-[93%] sm:w-[88%]">
        <BackendStatus health={health} />
      </div>
    </div>
  )
}
