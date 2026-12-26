import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../../components/Icon.jsx'
import {
  Button,
  Card,
  Input,
  PageHeader,
  Select,
  Textarea,
} from '../../components/ui/index.js'
import { createNote, uploadNoteFile } from '../../services/notes.service.js'
import { getSubjects } from '../../services/subjects.service.js'

const ALLOWED_EXTENSIONS = ['.pdf', '.docx', '.ppt', '.pptx']
const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export default function UploadNotesPage() {
  const navigate = useNavigate()
  const [subjects, setSubjects] = useState([])
  const [subjectsLoading, setSubjectsLoading] = useState(true)
  const [subjectsError, setSubjectsError] = useState('')
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    subjectId: '',
    tags: '',
  })
  const [selectedFile, setSelectedFile] = useState(null)
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState('')
  const [uploadProgress, setUploadProgress] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    let cancelled = false

    getSubjects({ limit: 50 })
      .then((res) => {
        if (!cancelled) {
          setSubjects(res.data?.items || [])
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setSubjectsError(err.message || 'Unable to load subjects.')
        }
      })
      .finally(() => {
        if (!cancelled) {
          setSubjectsLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  const subjectOptions = subjects.map((subject) => ({
    value: String(subject.id),
    label: `${subject.name} (${subject.code}) — Semester ${subject.semester}`,
  }))

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }))
    setApiError('')
    setSuccessMessage('')
  }

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] || null
    setApiError('')
    setSuccessMessage('')

    if (!file) {
      setSelectedFile(null)
      return
    }

    const lowerName = file.name.toLowerCase()
    if (!ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext))) {
      setSelectedFile(null)
      setErrors((prev) => ({
        ...prev,
        file: 'Only PDF, DOCX, PPT, and PPTX files are supported.',
      }))
      return
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setSelectedFile(null)
      setErrors((prev) => ({
        ...prev,
        file: 'File size must be 15 MB or smaller.',
      }))
      return
    }

    setSelectedFile(file)
    setErrors((prev) => ({ ...prev, file: '' }))
  }

  const validate = () => {
    const nextErrors = {}
    if (!formData.title.trim()) nextErrors.title = 'Note title is required.'
    if (!formData.description.trim() || formData.description.trim().length < 5) {
      nextErrors.description = 'Description must be at least 5 characters.'
    }
    if (!formData.subjectId) {
      nextErrors.subjectId = 'Please select a subject.'
    }
    if (!selectedFile) nextErrors.file = 'Please select a PDF, DOCX, or PPT/PPTX file.'
    return nextErrors
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setErrors({})
    setApiError('')
    setSubmitting(true)
    setUploadProgress(0)

    try {
      const tags = formData.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)

      const createdRes = await createNote({
        title: formData.title.trim(),
        description: formData.description.trim(),
        subjectId: Number(formData.subjectId),
        tags,
      })

      const noteId = createdRes.data?.note?._id
      if (!noteId) {
        throw new Error('Note created but ID was not returned.')
      }

      await uploadNoteFile(noteId, selectedFile, (progressEvent) => {
        if (progressEvent.total) {
          setUploadProgress(Math.round((progressEvent.loaded * 100) / progressEvent.total))
        }
      })

      setSuccessMessage('Note and file uploaded successfully! Pending administrator approval.')
      setTimeout(() => navigate('/student/my-notes'), 1000)
    } catch (error) {
      setApiError(error.message || 'Upload failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Student Portal"
        title="Upload Notes"
        subtitle="Create note metadata and upload your PDF, DOCX, PPT, or PPTX document."
      />

      <Card className="max-w-3xl">
        <form className="space-y-5" onSubmit={handleSubmit} noValidate>
          <Input
            id="upload-title"
            name="title"
            label="Note title"
            placeholder="e.g., Week 5 — Graph Algorithms Summary"
            value={formData.title}
            onChange={handleChange}
            error={errors.title}
            required
          />

          <Textarea
            id="upload-description"
            name="description"
            label="Description"
            placeholder="Summarize the key topics, chapters, or exam relevance..."
            value={formData.description}
            onChange={handleChange}
            error={errors.description}
            required
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Select
                id="upload-subjectId"
                name="subjectId"
                label="Subject"
                placeholder={subjectsLoading ? 'Loading subjects...' : 'Select a subject'}
                options={subjectOptions}
                value={formData.subjectId}
                onChange={handleChange}
                error={errors.subjectId || subjectsError}
                disabled={subjectsLoading || subjects.length === 0}
                required
              />
              {!subjectsLoading && !subjectsError && subjects.length === 0 ? (
                <p className="mt-1.5 text-xs text-amber-700">
                  No subjects are currently available. Please contact your administrator.
                </p>
              ) : null}
            </div>
            <Input
              id="upload-tags"
              name="tags"
              label="Tags (optional)"
              placeholder="e.g., algorithms, midterm"
              helperText="Separate multiple tags with commas."
              value={formData.tags}
              onChange={handleChange}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="upload-file" className="block text-sm font-medium text-slate-700">
              Study material file
            </label>
            <div
              className={`rounded-xl border border-dashed p-6 text-center transition-colors ${
                errors.file
                  ? 'border-rose-300 bg-rose-50/40'
                  : 'border-slate-300 bg-slate-50/70 hover:border-brand-400'
              }`}
            >
              <Icon name="upload" className="mx-auto h-7 w-7 text-brand-600" />
              <p className="mt-2 text-sm font-medium text-slate-800">
                Select a PDF, DOCX, PPT, or PPTX file (max 15 MB)
              </p>
              <input
                id="upload-file"
                type="file"
                accept=".pdf,.docx,.ppt,.pptx"
                onChange={handleFileChange}
                className="mt-3 block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-brand-700 hover:file:bg-brand-100"
              />
            </div>

            {selectedFile ? (
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs">
                <span className="truncate font-medium text-slate-800">{selectedFile.name}</span>
                <span className="ml-3 shrink-0 text-slate-500">
                  {formatFileSize(selectedFile.size)}
                </span>
              </div>
            ) : null}

            {errors.file ? <p className="text-xs font-medium text-rose-600">{errors.file}</p> : null}
          </div>

          {submitting && uploadProgress > 0 ? (
            <div className="space-y-1">
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full bg-brand-600 transition-all"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <p className="text-xs text-slate-500">Uploading... {uploadProgress}%</p>
            </div>
          ) : null}

          {apiError ? (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
            >
              {apiError}
            </div>
          ) : null}

          {successMessage ? (
            <div
              role="status"
              className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800"
            >
              {successMessage}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <Button to="/student/my-notes" variant="outline">
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={submitting || subjectsLoading || subjects.length === 0 || !formData.subjectId}
            >
              <Icon name="upload" className="h-4 w-4" />
              {submitting ? 'Uploading...' : 'Upload Note'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
