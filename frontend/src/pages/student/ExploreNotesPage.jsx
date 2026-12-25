import { useEffect, useState } from 'react'
import NoteCard from '../../components/student/NoteCard.jsx'
import { Button, Card, Input, PageHeader, Select } from '../../components/ui/index.js'
import { getApprovedNotes } from '../../services/notes.service.js'

const FILE_TYPE_OPTIONS = [
  { value: 'PDF', label: 'PDF' },
  { value: 'DOCX', label: 'DOCX' },
  { value: 'PPT', label: 'PPT' },
  { value: 'PPTX', label: 'PPTX' },
]

const SORT_OPTIONS = [
  { value: 'desc', label: 'Newest first' },
  { value: 'asc', label: 'Oldest first' },
]

export default function ExploreNotesPage() {
  const [notes, setNotes] = useState([])
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 })
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedFileType, setSelectedFileType] = useState('')
  const [sortOrder, setSortOrder] = useState('desc')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')

    getApprovedNotes({
      q: searchQuery.trim() || undefined,
      fileType: selectedFileType || undefined,
      sort: 'createdAt',
      order: sortOrder,
      page,
      limit: 12,
    })
      .then((res) => {
        if (cancelled) return
        setNotes(res.data?.items || [])
        setPagination(res.data?.pagination || { page: 1, totalPages: 1, total: 0 })
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Failed to load notes.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [searchQuery, selectedFileType, sortOrder, page])

  const clearFilters = () => {
    setSearchQuery('')
    setSelectedFileType('')
    setSortOrder('desc')
    setPage(1)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Student Portal"
        title="Explore Notes"
        subtitle="Search and filter approved study materials from StudyVault."
      />

      <Card>
        <div className="grid gap-4 sm:grid-cols-3">
          <Input
            name="search"
            label="Search notes"
            placeholder="Search title, description, or tags..."
            value={searchQuery}
            onChange={(event) => {
              setSearchQuery(event.target.value)
              setPage(1)
            }}
          />
          <Select
            name="fileType"
            label="File type"
            placeholder="All file types"
            options={FILE_TYPE_OPTIONS}
            value={selectedFileType}
            onChange={(event) => {
              setSelectedFileType(event.target.value)
              setPage(1)
            }}
          />
          <Select
            name="sort"
            label="Sort by"
            options={SORT_OPTIONS}
            value={sortOrder}
            onChange={(event) => {
              setSortOrder(event.target.value)
              setPage(1)
            }}
          />
        </div>
      </Card>

      {error ? (
        <Card className="border-rose-200 bg-rose-50 text-sm text-rose-700">{error}</Card>
      ) : loading ? (
        <Card className="text-sm text-slate-500">Loading approved notes...</Card>
      ) : notes.length > 0 ? (
        <>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {notes.map((note) => (
              <NoteCard key={note._id} note={note} />
            ))}
          </div>

          {pagination.totalPages > 1 ? (
            <div className="flex items-center justify-between pt-2">
              <p className="text-xs text-slate-500">
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} notes)
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          ) : null}
        </>
      ) : (
        <Card className="border-dashed bg-slate-50/70 text-center" padding="lg">
          <p className="text-base font-semibold text-slate-900">No matching notes found</p>
          <p className="mt-1 text-sm text-slate-500">
            Try adjusting your search query or clearing the active filters.
          </p>
          <div className="mt-4">
            <Button variant="outline" onClick={clearFilters}>
              Reset filters
            </Button>
          </div>
        </Card>
      )}
    </div>
  )
}
