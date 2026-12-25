import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Icon from '../../components/Icon.jsx'
import { Badge, Button, Card, PageHeader } from '../../components/ui/index.js'
import { downloadNoteFile, getNoteById } from '../../services/notes.service.js'

export default function NoteDetailsPage() {
  const { id } = useParams()
  const [note, setNote] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [downloading, setDownloading] = useState(false)
  const [downloadError, setDownloadError] = useState('')

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')

    getNoteById(id)
      .then((res) => {
        if (!cancelled) setNote(res.data?.note || null)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Note not found.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [id])

  const handleDownload = async () => {
    if (!note) return
    setDownloading(true)
    setDownloadError('')
    try {
      await downloadNoteFile(note._id, note.fileName || 'studyvault-note')
    } catch (err) {
      setDownloadError(err.message || 'Unable to download this document.')
    } finally {
      setDownloading(false)
    }
  }

  if (loading) {
    return <Card className="text-sm text-slate-500">Loading note details...</Card>
  }

  if (error || !note) {
    return (
      <Card className="text-center" padding="lg">
        <h1 className="text-xl font-bold text-slate-950">Note unavailable</h1>
        <p className="mt-2 text-sm text-slate-600">{error || 'Note could not be found.'}</p>
        <div className="mt-5">
          <Button to="/student/explore" variant="primary">
            Back to Explore Notes
          </Button>
        </div>
      </Card>
    )
  }

  const canDownload = note.approvalStatus === 'approved' && note.fileStatus === 'uploaded'

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <Link to="/student/explore" className="hover:text-brand-600">
          Explore Notes
        </Link>
        <span>/</span>
        <span className="truncate font-medium text-slate-900">{note.title}</span>
      </div>

      <PageHeader
        eyebrow={`Subject #${note.subjectId}`}
        title={note.title}
        subtitle={note.description}
        actions={
          <Button
            variant="primary"
            onClick={handleDownload}
            disabled={!canDownload || downloading}
          >
            <Icon name="download" className="h-4 w-4" />
            {downloading ? 'Downloading...' : `Download (${note.fileType || 'File'})`}
          </Button>
        }
      />

      {downloadError ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
        >
          {downloadError}
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="space-y-5 lg:col-span-2">
          <h2 className="text-base font-semibold text-slate-950">Material Overview</h2>
          <p className="text-sm leading-relaxed text-slate-600">{note.description}</p>

          {Array.isArray(note.tags) && note.tags.length > 0 ? (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Tags</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {note.tags.map((tag) => (
                  <Badge key={tag} tone="neutral">
                    #{tag}
                  </Badge>
                ))}
              </div>
            </div>
          ) : null}
        </Card>

        <Card className="space-y-4">
          <h2 className="text-base font-semibold text-slate-950">File Details</h2>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
              <dt className="text-slate-500">Approval</dt>
              <dd className="font-medium text-slate-900">{note.approvalStatus}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
              <dt className="text-slate-500">File status</dt>
              <dd className="font-medium text-slate-900">{note.fileStatus}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
              <dt className="text-slate-500">File name</dt>
              <dd className="truncate font-medium text-slate-900">{note.fileName || '—'}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
              <dt className="text-slate-500">Downloads</dt>
              <dd className="font-medium text-slate-900">{note.downloadCount || 0}</dd>
            </div>
          </dl>
        </Card>
      </div>
    </div>
  )
}
