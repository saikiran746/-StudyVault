import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import Icon from '../Icon.jsx'

export default function Topbar({
  onMenuClick,
  roleLabel = 'Student',
  switchTo,
  switchLabel,
  userName = 'Workspace Preview',
  userInitials = 'SV',
}) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const displayName = user?.full_name || userName
  const displayInitials = user?.full_name
    ? user.full_name
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : userInitials

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Icon name="menu" className="h-5 w-5" />
        </button>

        <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-400 sm:flex sm:w-64 md:w-80">
          <Icon name="search" className="h-4 w-4 shrink-0 text-slate-400" />
          <span className="truncate text-xs">Search notes, subjects, or tags...</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {switchTo && switchLabel ? (
          <Link
            to={switchTo}
            className="hidden rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-950 sm:inline-flex"
          >
            {switchLabel}
          </Link>
        ) : null}

        <div className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-slate-50/80 py-1 pl-1.5 pr-3">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">
            {displayInitials}
          </span>
          <div className="hidden text-left sm:block">
            <p className="text-xs font-semibold leading-none text-slate-900">{displayName}</p>
            <p className="mt-0.5 text-[11px] leading-none text-slate-500">{roleLabel}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-rose-600"
        >
          Logout
        </button>
      </div>
    </header>
  )
}
