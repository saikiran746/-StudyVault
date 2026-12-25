import { Link, NavLink } from 'react-router-dom'
import Icon from '../Icon.jsx'
import Badge from '../ui/Badge.jsx'

export default function Sidebar({
  navItems = [],
  roleLabel = 'Workspace',
  isOpen = false,
  onClose,
}) {
  return (
    <>
      {isOpen ? (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200/80 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label={`${roleLabel} navigation`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200/80 px-5">
          <Link to="/" className="flex items-center gap-2.5" onClick={onClose}>
            <img src="/studyvault-mark.svg" alt="StudyVault" className="h-8 w-8" />
            <span className="text-base font-bold tracking-tight text-slate-950">
              StudyVault
            </span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
            aria-label="Close navigation menu"
          >
            <Icon name="close" className="h-5 w-5" />
          </button>
        </div>

        <div className="px-5 pt-5 pb-2">
          <Badge tone="brand">{roleLabel}</Badge>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-2">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'
                }`
              }
            >
              <Icon name={item.icon} className="h-5 w-5 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-200/80 p-4">
          <Link
            to="/"
            onClick={onClose}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-900"
          >
            <Icon name="arrowLeft" className="h-4 w-4" />
            <span>Back to Landing Page</span>
          </Link>
        </div>
      </aside>
    </>
  )
}
