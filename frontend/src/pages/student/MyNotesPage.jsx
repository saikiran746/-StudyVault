import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../../components/Icon.jsx'
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  Input,
  PageHeader,
  Textarea,
  Toast,
} from '../../components/ui/index.js'
import { deleteNote, getMyNotes, updateNote } from '../../services/notes.service.js'

const STATUS_TONE = {
  approved: 'success',
  pending: 'warning',
  rejected: 'danger',
}

export default function MyNotesPage() {
  const [notes, setNotes] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editingNote, setEditingNote] = useState(null)
  const [deletingNote, setDeletingNote] = useState(null)
  const [toastMessage, setToastMessage] = useState('')

  const loadNotes = useCallback(() => {
    setLoading(true)
    setError('')
    getMyNotes({ q: searchQuery.trim() || undefined, limit: 50 })
      .then((res) => setNotes(res.data?.items || []))
      .catch((err) => setError(err.message || 'Failed to load your notes.'))
      .finally(() => setLoading(false))
  }, [searchQuery])

  useEffect(() => {
    loadNotes()
  }, [loadNotes])

  const handleSaveEdit = async (event) => {
    event.preventDefault()
    if (!editingNote || !editingNote.title.trim()) return

    try {
      await updateNote(editingNote._id, {
        title: editingNote.title.trim(),
        description: editingNote.description.trim(),
      })
      setEditingNote(null)
      setToastMessage('Note updated successfully.')
      loadNotes()
    } catch (err) {
      setToastMessage(err.message || 'Failed to update note.')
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
        eyebrow="Student Portal"
        title="My Notes"
        subtitle="Manage your uploaded study materials, track approval status, and update details."
        actions={
          <Button to="/student/upload" variant="primary">
            <Icon name="plus" className="h-4 w-4" />
            Upload Note
          </Button>
        }
      />

      <Card>
        <div className="max-w-md">
          <Input
            name="myNotesSearch"
            label="Search my notes"
            placeholder="Search by title..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
        </div>
      </Card>

      {error ? (
        <Card className="border-rose-200 bg-rose-50 text-sm text-rose-700">{error}</Card>
      ) : loading ? (
        <Card className="text-sm text-slate-500">Loading your notes...</Card>
      ) : notes.length > 0 ? (
        <div className="space-y-3">
          {notes.map((note) => (
            <Card
              key={note._id}
              className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={`/student/notes/${note._id}`}
                    className="truncate text-base font-semibold text-slate-950 hover:text-brand-600"
                  >
                    {note.title}
                  </Link>
                  <Badge tone={STATUS_TONE[note.approvalStatus] || 'neutral'}>
                    {note.approvalStatus}
                  </Badge>
                  <Badge tone={note.fileStatus === 'uploaded' ? 'brand' : 'neutral'}>
                    {note.fileStatus}
                  </Badge>
                </div>
                <p className="text-xs text-slate-500">
                  Subject #{note.subjectId} · Uploaded {note.createdAt?.slice(0, 10)} ·{' '}
                  {note.downloadCount || 0} downloads
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <Button to={`/student/notes/${note._id}`} variant="ghost" size="sm">
                  View
                </Button>
                <Button variant="outline" size="sm" onClick={() => setEditingNote({ ...note })}>
                  Edit
                </Button>
                <Button variant="danger" size="sm" onClick={() => setDeletingNote(note)}>
                  Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="border-dashed bg-slate-50/70 text-center" padding="lg">
          <p className="text-sm font-semibold text-slate-800">No notes found</p>
          <p className="mt-1 text-xs text-slate-500">
            Upload your first study material to see it here.
          </p>
        </Card>
      )}

      {editingNote ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-note-title"
        >
          <Card className="w-full max-w-lg shadow-card" padding="lg">
            <h2 id="edit-note-title" className="text-lg font-bold text-slate-950">
              Edit Note
            </h2>
            <form className="mt-4 space-y-4" onSubmit={handleSaveEdit}>
              <Input
                name="editTitle"
                label="Title"
                value={editingNote.title}
                onChange={(event) =>
                  setEditingNote((prev) => ({ ...prev, title: event.target.value }))
                }
                required
              />
              <Textarea
                name="editDescription"
                label="Description"
                rows={3}
                value={editingNote.description}
                onChange={(event) =>
                  setEditingNote((prev) => ({ ...prev, description: event.target.value }))
                }
              />
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setEditingNote(null)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary">
                  Save Changes
                </Button>
              </div>
            </form>
          </Card>
        </div>
      ) : null}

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
