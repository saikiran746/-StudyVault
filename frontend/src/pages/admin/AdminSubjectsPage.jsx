import { useCallback, useEffect, useState } from 'react'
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
import {
  createSubject,
  deleteSubject,
  getSubjects,
  updateSubject,
} from '../../services/subjects.service.js'

const EMPTY_FORM = { name: '', code: '', semester: '1', description: '' }

export default function AdminSubjectsPage() {
  const [subjects, setSubjects] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formModal, setFormModal] = useState({ open: false, mode: 'add', subjectId: null })
  const [formData, setFormData] = useState(EMPTY_FORM)
  const [deletingSubject, setDeletingSubject] = useState(null)
  const [toastMessage, setToastMessage] = useState('')

  const loadSubjects = useCallback(async () => {
    try {
      const res = await getSubjects({ q: searchQuery.trim() || undefined, limit: 50 })
      setSubjects(res.data?.items || [])
      setError('')
    } catch (err) {
      setError(err.message || 'Failed to load subjects.')
    } finally {
      setLoading(false)
    }
  }, [searchQuery])

  useEffect(() => {
    loadSubjects()
  }, [loadSubjects])

  const openAddModal = () => {
    setFormData(EMPTY_FORM)
    setFormModal({ open: true, mode: 'add', subjectId: null })
  }

  const openEditModal = (subject) => {
    setFormData({
      name: subject.name,
      code: subject.code,
      semester: String(subject.semester),
      description: subject.description || '',
    })
    setFormModal({ open: true, mode: 'edit', subjectId: subject.id })
  }

  const handleSave = async (event) => {
    event.preventDefault()
    try {
      const payload = {
        name: formData.name.trim(),
        code: formData.code.trim(),
        semester: Number(formData.semester),
        description: formData.description.trim(),
      }
      if (formModal.mode === 'add') {
        await createSubject(payload)
        setToastMessage(`Subject "${payload.name}" created.`)
      } else {
        await updateSubject(formModal.subjectId, payload)
        setToastMessage(`Subject "${payload.name}" updated.`)
      }
      setFormModal({ open: false, mode: 'add', subjectId: null })
      loadSubjects()
    } catch (err) {
      setToastMessage(err.message || 'Failed to save subject.')
    }
  }

  const handleConfirmDelete = async () => {
    if (!deletingSubject) return
    try {
      await deleteSubject(deletingSubject.id)
      setDeletingSubject(null)
      setToastMessage('Subject deleted successfully.')
      loadSubjects()
    } catch (err) {
      setToastMessage(err.message || 'Failed to delete subject.')
      setDeletingSubject(null)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin Console"
        title="Subjects"
        subtitle="Manage academic subjects stored in SQLite."
        actions={
          <Button variant="primary" onClick={openAddModal}>
            <Icon name="plus" className="h-4 w-4" />
            Add Subject
          </Button>
        }
      />

      <Card>
        <div className="max-w-md">
          <Input
            name="subjectSearch"
            label="Search subjects"
            placeholder="Search by name or code..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
        </div>
      </Card>

      {error ? (
        <Card className="border-rose-200 bg-rose-50 text-sm text-rose-700">{error}</Card>
      ) : loading ? (
        <Card className="text-sm text-slate-500">Loading subjects...</Card>
      ) : subjects.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {subjects.map((subject) => (
            <Card key={subject.id} hover className="flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone="brand">{subject.code}</Badge>
                  <span className="text-xs text-slate-500">Semester {subject.semester}</span>
                </div>
                <h2 className="text-base font-semibold text-slate-950">{subject.name}</h2>
                <p className="text-sm text-slate-600">{subject.description || 'No description.'}</p>
              </div>
              <div className="flex justify-end gap-1.5 border-t border-slate-100 pt-3">
                <Button variant="outline" size="sm" onClick={() => openEditModal(subject)}>
                  Edit
                </Button>
                <Button variant="danger" size="sm" onClick={() => setDeletingSubject(subject)}>
                  Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="border-dashed bg-slate-50/70 text-center" padding="lg">
          <p className="text-sm font-semibold text-slate-800">No subjects found</p>
        </Card>
      )}

      {formModal.open ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <Card className="w-full max-w-lg shadow-card" padding="lg">
            <h2 className="text-lg font-bold text-slate-950">
              {formModal.mode === 'add' ? 'Add Subject' : 'Edit Subject'}
            </h2>
            <form className="mt-4 space-y-4" onSubmit={handleSave}>
              <Input
                name="subjectName"
                label="Subject name"
                value={formData.name}
                onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                required
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  name="subjectCode"
                  label="Subject code"
                  value={formData.code}
                  onChange={(e) => setFormData((p) => ({ ...p, code: e.target.value }))}
                  required
                />
                <Input
                  name="subjectSemester"
                  type="number"
                  label="Semester"
                  value={formData.semester}
                  onChange={(e) => setFormData((p) => ({ ...p, semester: e.target.value }))}
                  required
                />
              </div>
              <Textarea
                name="subjectDescription"
                label="Description"
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
              />
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  variant="outline"
                  onClick={() => setFormModal({ open: false, mode: 'add', subjectId: null })}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary">
                  Save
                </Button>
              </div>
            </form>
          </Card>
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(deletingSubject)}
        title="Delete Subject?"
        message={`Are you sure you want to delete "${deletingSubject?.name || ''}"?`}
        onCancel={() => setDeletingSubject(null)}
        onConfirm={handleConfirmDelete}
      />

      <Toast message={toastMessage} onClose={() => setToastMessage('')} />
    </div>
  )
}
