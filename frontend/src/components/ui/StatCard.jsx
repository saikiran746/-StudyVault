import Icon from '../Icon.jsx'
import Badge from './Badge.jsx'
import Card from './Card.jsx'

export default function StatCard({
  label,
  value,
  icon,
  badge,
  badgeTone = 'brand',
  description,
}) {
  return (
    <Card hover className="flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {label}
          </p>
          <p className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            {value}
          </p>
        </div>
        {icon ? (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
            <Icon name={icon} className="h-5 w-5" />
          </div>
        ) : null}
      </div>

      {(badge || description) && (
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
          {badge ? <Badge tone={badgeTone}>{badge}</Badge> : null}
          {description ? <span className="text-xs text-slate-500">{description}</span> : null}
        </div>
      )}
    </Card>
  )
}
