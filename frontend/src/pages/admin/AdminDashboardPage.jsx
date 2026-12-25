import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge, Button, Card, PageHeader, StatCard } from '../../components/ui/index.js'
import { getAdminDashboard } from '../../services/admin.service.js'

const STATUS_TONE = {
  approved: 'success',
  pending: 'warning',
  rejected: 'danger',
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    getAdminDashboard()
      .then((res) => {
        if (!cancelled) setStats(res.data || null)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Failed to load admin overview.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const recentNotes = stats?.recentNotes || []

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin Console"
        title="Platform Overview"
        subtitle="Live statistics from SQLite and MongoDB Atlas."
        actions={
          <div className="flex gap-2">
            <Button to="/admin/users" variant="outline">
              Manage Users
            </Button>
            <Button to="/admin/notes" variant="primary">
              Review Notes
            </Button>
          </div>
        }
      />

      {error ? (
        <Card className="border-rose-200 bg-rose-50 text-sm text-rose-700">{error}</Card>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Registered Users"
          value={loading ? '…' : stats?.users?.total ?? 0}
          icon="users"
          badge="SQLite"
          badgeTone="brand"
          description={`${stats?.users?.active ?? 0} active`}
        />
        <StatCard
          label="Total Uploaded Notes"
          value={loading ? '…' : stats?.notes?.total ?? 0}
          icon="document"
          badge="MongoDB"
          badgeTone="neutral"
          description="All note records"
        />
        <StatCard
          label="Pending Approvals"
          value={loading ? '…' : stats?.notes?.pending ?? 0}
          icon="shield"
          badge="Queue"
          badgeTone="warning"
          description="Awaiting moderation"
        />
        <StatCard
          label="Total Downloads"
          value={loading ? '…' : stats?.notes?.totalDownloads ?? 0}
          icon="download"
          badge="Live"
          badgeTone="success"
          description="Across all notes"
        />
      </div>

      <Card>
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-950">Recent Uploaded Notes</h2>
            <p className="mt-0.5 text-sm text-slate-500">
              Latest submissions across the platform.
            </p>
          </div>
          <Link
            to="/admin/notes"
            className="text-sm font-semibold text-brand-600 hover:text-brand-700"
          >
            Manage all
          </Link>
        </div>

        {loading ? (
          <p className="mt-4 text-sm text-slate-500">Loading notes...</p>
        ) : recentNotes.length > 0 ? (
          <div className="mt-4 divide-y divide-slate-100">
            {recentNotes.map((note) => (
              <div
                key={note._id}
                className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">{note.title}</p>
                  <p className="text-xs text-slate-500">
                    User #{note.uploadedBy} · Subject #{note.subjectId} ·{' '}
                    {note.createdAt?.slice(0, 10)}
                  </p>
                </div>
                <Badge tone={STATUS_TONE[note.approvalStatus] || 'neutral'}>
                  {note.approvalStatus}
                </Badge>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-slate-500">No notes found.</p>
        )}
      </Card>
    </div>
  )
}
