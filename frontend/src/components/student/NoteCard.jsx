import { Link } from 'react-router-dom'
import Icon from '../Icon.jsx'
import { Badge, Button, Card } from '../ui/index.js'

const FILE_TONE = {
  PDF: 'brand',
  DOCX: 'success',
  PPT: 'warning',
  PPTX: 'warning',
}

export default function NoteCard({ note }) {
  const noteId = note._id || note.id
  const downloads = note.downloadCount ?? note.downloads ?? 0
  const dateLabel = note.createdAt ? note.createdAt.slice(0, 10) : note.uploadedAt || ''

  return (
    <Card hover className="flex flex-col justify-between gap-4">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Badge tone={FILE_TONE[note.fileType] || 'neutral'}>
              {note.fileType || 'FILE'}
            </Badge>
            {note.uploaderRole === 'admin' ? (
              <Badge tone="brand">Official Study Material</Badge>
            ) : null}
          </div>
          <span className="text-xs text-slate-500">Subject #{note.subjectId}</span>
        </div>

        <div>
          <Link
            to={`/student/notes/${noteId}`}
            className="text-base font-semibold text-slate-950 transition-colors hover:text-brand-600"
          >
            {note.title}
          </Link>
          <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">{note.description}</p>
        </div>

        {Array.isArray(note.tags) && note.tags.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {note.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
              >
                #{tag}
              </span>
            ))}
          </div>
        ) : null}
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-slate-700">
            {note.fileName || 'Document'}
          </p>
          <p className="text-[11px] text-slate-500">
            {downloads} downloads{dateLabel ? ` · ${dateLabel}` : ''}
          </p>
        </div>
        <Button to={`/student/notes/${noteId}`} variant="outline" size="sm">
          View
          <Icon name="chevronRight" className="h-3.5 w-3.5" />
        </Button>
      </div>
    </Card>
  )
}
