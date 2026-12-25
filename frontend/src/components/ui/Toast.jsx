import Icon from '../Icon.jsx'

export default function Toast({ message, onClose }) {
  if (!message) {
    return null
  }

  return (
    <div
      role="status"
      className="fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-3 rounded-xl border border-brand-200 bg-white px-4 py-3 text-sm font-medium text-slate-800 shadow-card"
    >
      <Icon name="checkCircle" className="h-5 w-5 shrink-0 text-brand-600" />
      <span className="flex-1">{message}</span>
      <button
        type="button"
        onClick={onClose}
        className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        aria-label="Dismiss notification"
      >
        <Icon name="close" className="h-4 w-4" />
      </button>
    </div>
  )
}
