import Icon from './Icon.jsx'

const STATUS_STYLES = {
  checking: {
    label: 'Checking',
    badge: 'bg-amber-50 text-amber-700 ring-amber-600/15',
    dot: 'bg-amber-400',
    iconBox: 'bg-amber-50 text-amber-600 ring-amber-100',
    icon: 'arrowPath',
    iconClass: 'h-5 w-5 animate-spin',
    helper: 'Contacting GET /api/health',
  },
  connected: {
    label: 'Connected',
    badge: 'bg-emerald-50 text-emerald-700 ring-emerald-600/15',
    dot: 'bg-emerald-500',
    iconBox: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
    icon: 'checkCircle',
    iconClass: 'h-5 w-5',
    helper: 'GET /api/health responded successfully.',
  },
  disconnected: {
    label: 'Disconnected',
    badge: 'bg-rose-50 text-rose-700 ring-rose-600/15',
    dot: 'bg-rose-500',
    iconBox: 'bg-rose-50 text-rose-600 ring-rose-100',
    icon: 'exclamationCircle',
    iconClass: 'h-5 w-5',
    helper: 'Make sure the API is running, then try again.',
  },
}

export default function BackendStatus({ health }) {
  const styles = STATUS_STYLES[health.status] || STATUS_STYLES.checking

  return (
    <div
      className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card sm:p-5"
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      <div className="flex items-start gap-3.5">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ${styles.iconBox}`}
        >
          <Icon name={styles.icon} className={styles.iconClass} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500">
              Backend status
            </p>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${styles.badge}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${styles.dot}`} aria-hidden="true" />
              {styles.label}
            </span>
          </div>

          <p className="mt-2 text-sm font-semibold leading-5 text-slate-900">{health.message}</p>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs leading-5 text-slate-500">{styles.helper}</p>

            {health.status === 'disconnected' && (
              <button
                type="button"
                onClick={health.retry}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
              >
                <Icon name="arrowPath" className="h-3.5 w-3.5" />
                Retry
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
