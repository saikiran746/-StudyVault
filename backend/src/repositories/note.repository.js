import Note from '../models/Note.js'

const ALLOWED_SORT_FIELDS = new Set(['createdAt', 'title', 'downloadCount'])
const MAX_LIMIT = 50
const DEFAULT_LIMIT = 12

function normalizePagination(page, limit) {
  const parsedPage = Number.parseInt(page, 10)
  const parsedLimit = Number.parseInt(limit, 10)

  const safePage = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1
  const safeLimit =
    Number.isInteger(parsedLimit) && parsedLimit > 0
      ? Math.min(parsedLimit, MAX_LIMIT)
      : DEFAULT_LIMIT

  return {
    page: safePage,
    limit: safeLimit,
    skip: (safePage - 1) * safeLimit,
  }
}

function normalizeSort(sort, order) {
  const field = ALLOWED_SORT_FIELDS.has(sort) ? sort : 'createdAt'
  const direction = order === 'asc' ? 1 : -1
  return { [field]: direction }
}

export async function createNote(data) {
  const note = new Note(data)
  return note.save()
}

export async function findNoteById(id) {
  return Note.findById(id).lean()
}

export async function searchNotes(baseFilter = {}, query = {}) {
  const filter = { ...baseFilter }

  if (query.q && typeof query.q === 'string' && query.q.trim()) {
    const escaped = query.q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const regex = new RegExp(escaped, 'i')
    filter.$or = [{ title: regex }, { description: regex }, { tags: regex }]
  }

  if (query.subjectId !== undefined && query.subjectId !== '') {
    const subjectId = Number(query.subjectId)
    if (Number.isInteger(subjectId) && subjectId > 0) {
      filter.subjectId = subjectId
    }
  }

  if (query.fileType && ['PDF', 'DOCX', 'PPT', 'PPTX'].includes(query.fileType)) {
    filter.fileType = query.fileType
  }

  if (query.approvalStatus && ['pending', 'approved', 'rejected'].includes(query.approvalStatus)) {
    filter.approvalStatus = query.approvalStatus
  }

  if (
    query.fileStatus &&
    ['pending_upload', 'uploaded', 'failed'].includes(query.fileStatus)
  ) {
    filter.fileStatus = query.fileStatus
  }

  if (query.uploadedBy !== undefined && query.uploadedBy !== '') {
    const uploadedBy = Number(query.uploadedBy)
    if (Number.isInteger(uploadedBy) && uploadedBy > 0) {
      filter.uploadedBy = uploadedBy
    }
  }

  const { page, limit, skip } = normalizePagination(query.page, query.limit)
  const sortObj = normalizeSort(query.sort, query.order)

  const [items, total] = await Promise.all([
    Note.find(filter).sort(sortObj).skip(skip).limit(limit).lean(),
    Note.countDocuments(filter),
  ])

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  }
}

export async function getApprovedNotes(query = {}) {
  return searchNotes(
    { approvalStatus: 'approved', fileStatus: 'uploaded', isDeleting: { $ne: true } },
    query,
  )
}

export async function getNotesByUser(userId, query = {}) {
  return searchNotes({ uploadedBy: userId, isDeleting: { $ne: true } }, query)
}

export async function updateNote(id, updates) {
  return Note.findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true }).lean()
}

export async function deleteNote(id) {
  return Note.findByIdAndDelete(id).lean()
}

export async function incrementDownloadCount(id) {
  return Note.findByIdAndUpdate(id, { $inc: { downloadCount: 1 } }, { new: true }).lean()
}
