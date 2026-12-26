import { useCallback, useEffect, useState } from 'react'
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  Input,
  PageHeader,
  Select,
  Toast,
} from '../../components/ui/index.js'
import { getAdminNotes, moderateNoteStatus } from '../../services/admin.service.js'
import { deleteNote } from '../../services/notes.service.js'

const APPROVAL_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
]

const STATUS_TONE = {
  approved: 'success',
  pending: 'warning',
  rejected: 'danger',
}

export default function AdminNotesPage() {
  const [notes, setNotes] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deletingNote, setDeletingNote] = useState(null)
  const [toastMessage, setToastMessage] = useState('')

  const loadNotes = useCallback(() => {
    setLoading(true)
    setError('')
    getAdminNotes({
      q: searchQuery.trim() || undefined,
      approvalStatus: statusFilter || undefined,
      limit: 50,
    })
      .then((res) => setNotes(res.data?.items || []))
      .catch((err) => setError(err.message || 'Failed to load admin notes.'))
      .finally(() => setLoading(false))
  }, [searchQuery, statusFilter])

  useEffect(() => {
    loadNotes()
  }, [loadNotes])

  const handleModerate = async (note, status) => {
    try {
      await moderateNoteStatus(note._id, { status })
      setToastMessage(`Note "${note.title}" ${status}.`)
      loadNotes()
    } catch (err) {
      setToastMessage(err.message || 'Moderation action failed.')
    }
  }

  const handleConfirmDelete = async () => {
    if (!deletingNote) return
    try {
      await deleteNote(deletingNote._id)
      setDeletingNote(null)
      setToastMessage('Note deleted successfully.')
      loadNotes()
    } catch (err) {
      setToastMessage(err.message || 'Failed to delete note.')
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin Console"
        title="Notes Management"
        subtitle="Review, approve, reject, or delete uploaded study materials."
      />

      <Card>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            name="adminNotesSearch"
            label="Search by title"
            placeholder="Search notes..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
          <Select
            name="adminNotesStatus"
            label="Approval status"
            placeholder="All statuses"
            options={APPROVAL_OPTIONS}
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          />
        </div>
      </Card>

      {error ? (
        <Card className="border-rose-200 bg-rose-50 text-sm text-rose-700">{error}</Card>
      ) : loading ? (
        <Card className="text-sm text-slate-500">Loading notes...</Card>
      ) : (
        <Card padding="none" className="overflow-hidden">
          {notes.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">Note Title</th>
                    <th className="px-5 py-3.5">Subject</th>
                    <th className="px-5 py-3.5">File</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {notes.map((note) => (
                    <tr key={note._id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900">{note.title}</p>
                        <p className="text-xs text-slate-500">
                          User #{note.uploadedBy} · {note.createdAt?.slice(0, 10)}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">Subject #{note.subjectId}</td>
                      <td className="px-5 py-3.5">
                        <Badge tone="neutral">{note.fileStatus}</Badge>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge tone={STATUS_TONE[note.approvalStatus] || 'neutral'}>
                            {note.approvalStatus}
                          </Badge>
                          <Badge tone={note.uploaderRole === 'admin' ? 'brand' : 'neutral'}>
                            {note.uploaderRole === 'admin' ? 'Official' : 'Student'}
                          </Badge>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {note.approvalStatus !== 'approved' ? (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleModerate(note, 'approved')}
                            >
                              Approve
                            </Button>
                          ) : null}
                          {note.approvalStatus !== 'rejected' ? (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleModerate(note, 'rejected')}
                            >
                              Reject
                            </Button>
                          ) : null}
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => setDeletingNote(note)}
                          >
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center">
              <p className="text-sm font-semibold text-slate-800">No notes match your filters</p>
            </div>
          )}
        </Card>
      )}

      <ConfirmDialog
        open={Boolean(deletingNote)}
        title="Delete Note?"
        message={`Are you sure you want to permanently delete "${deletingNote?.title || ''}"?`}
        onCancel={() => setDeletingNote(null)}
        onConfirm={handleConfirmDelete}
      />

      <Toast message={toastMessage} onClose={() => setToastMessage('')} />
    </div>
  )
}
