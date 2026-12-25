import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../../components/Icon.jsx'
import NoteCard from '../../components/student/NoteCard.jsx'
import { Badge, Button, Card, PageHeader, StatCard } from '../../components/ui/index.js'
import { useAuth } from '../../context/AuthContext.jsx'
import { getApprovedNotes, getMyNotes } from '../../services/notes.service.js'

const STATUS_TONE = {
  approved: 'success',
  pending: 'warning',
  rejected: 'danger',
}

export default function StudentDashboardPage() {
  const { user } = useAuth()
  const [approvedNotes, setApprovedNotes] = useState([])
  const [approvedTotal, setApprovedTotal] = useState(0)
  const [myNotes, setMyNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')

    Promise.all([getApprovedNotes({ limit: 3 }), getMyNotes({ limit: 50 })])
      .then(([approvedRes, myRes]) => {
        if (cancelled) return
        setApprovedNotes(approvedRes.data?.items || [])
        setApprovedTotal(approvedRes.data?.pagination?.total || 0)
        setMyNotes(myRes.data?.items || [])
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Failed to load dashboard data.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const totalDownloads = myNotes.reduce((sum, note) => sum + (note.downloadCount || 0), 0)
  const recentlyUploaded = myNotes.slice(0, 4)

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Student Portal"
        title={`Welcome back${user?.full_name ? `, ${user.full_name.split(' ')[0]}` : ''}`}
        subtitle="Your live StudyVault workspace connected to SQLite and MongoDB Atlas."
        actions={
          <>
            <Button to="/student/explore" variant="outline">
              <Icon name="search" className="h-4 w-4" />
              Explore Notes
            </Button>
            <Button to="/student/upload" variant="primary">
              <Icon name="plus" className="h-4 w-4" />
              Upload Notes
            </Button>
          </>
        }
      />

      {error ? (
        <Card className="border-rose-200 bg-rose-50 text-sm text-rose-700">{error}</Card>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Available Notes"
          value={loading ? '…' : approvedTotal}
          icon="bookOpen"
          badge="Approved"
          badgeTone="brand"
          description="Published study materials"
        />
        <StatCard
          label="My Uploaded Notes"
          value={loading ? '…' : myNotes.length}
          icon="folder"
          badge="Personal vault"
          badgeTone="success"
          description="Your submissions"
        />
        <StatCard
          label="Total Downloads"
          value={loading ? '…' : totalDownloads}
          icon="download"
          badge="Live"
          badgeTone="neutral"
          description="Across your notes"
        />
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-950">Recent Study Materials</h2>
          <Link
            to="/student/explore"
            className="text-sm font-semibold text-brand-600 hover:text-brand-700"
          >
            View all
          </Link>
        </div>

        {loading ? (
          <Card className="text-sm text-slate-500">Loading study materials...</Card>
        ) : approvedNotes.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {approvedNotes.map((note) => (
              <NoteCard key={note._id} note={note} />
            ))}
          </div>
        ) : (
          <Card className="border-dashed bg-slate-50/70 text-center" padding="lg">
            <p className="text-sm font-semibold text-slate-800">No approved notes yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Upload a note and wait for administrator approval to see it here.
            </p>
          </Card>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-950">Recently Uploaded Notes</h2>
              <p className="mt-0.5 text-sm text-slate-500">
                Your latest submissions and moderation status.
              </p>
            </div>
            <Button to="/student/my-notes" variant="ghost" size="sm">
              Manage all
            </Button>
          </div>

          {recentlyUploaded.length > 0 ? (
            <div className="mt-4 divide-y divide-slate-100">
              {recentlyUploaded.map((note) => (
                <div
                  key={note._id}
                  className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <Link
                      to={`/student/notes/${note._id}`}
                      className="truncate text-sm font-semibold text-slate-900 hover:text-brand-600"
                    >
                      {note.title}
                    </Link>
                    <p className="text-xs text-slate-500">
                      Subject #{note.subjectId} · {note.createdAt?.slice(0, 10)} ·{' '}
                      {note.downloadCount || 0} downloads
                    </p>
                  </div>
                  <Badge tone={STATUS_TONE[note.approvalStatus] || 'neutral'}>
                    {note.approvalStatus}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-500">You have not uploaded any notes yet.</p>
          )}
        </Card>

        <Card>
          <h2 className="text-base font-semibold text-slate-950">Quick Actions</h2>
          <div className="mt-4 flex flex-col gap-2.5">
            <Button to="/student/upload" variant="outline" className="justify-start">
              <Icon name="upload" className="h-4 w-4 text-brand-600" />
              Upload new study material
            </Button>
            <Button to="/student/explore" variant="outline" className="justify-start">
              <Icon name="search" className="h-4 w-4 text-brand-600" />
              Browse approved notes
            </Button>
            <Button to="/student/my-notes" variant="outline" className="justify-start">
              <Icon name="folder" className="h-4 w-4 text-brand-600" />
              Manage my uploaded notes
            </Button>
          </div>
        </Card>
      </div>
    </div>
  )
}
