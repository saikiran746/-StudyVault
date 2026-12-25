import mongoose from 'mongoose'
import * as defaultNoteRepo from '../repositories/note.repository.js'
import { toPublicNote } from './note.service.js'

function createHttpError(status, message) {
  const error = new Error(message)
  error.status = status
  return error
}

export async function listAdminNotes(query = {}, { noteRepo = defaultNoteRepo } = {}) {
  const result = await noteRepo.searchNotes({}, query)
  return {
    items: result.items.map(toPublicNote),
    pagination: result.pagination,
  }
}

export async function listPendingAdminNotes(query = {}, { noteRepo = defaultNoteRepo } = {}) {
  const result = await noteRepo.searchNotes(
    { approvalStatus: 'pending', fileStatus: 'uploaded' },
    query,
  )
  return {
    items: result.items.map(toPublicNote),
    pagination: result.pagination,
  }
}

export async function moderateNoteStatus(
  id,
  { status, moderationNote } = {},
  adminUser,
  { noteRepo = defaultNoteRepo } = {},
) {
  if (!mongoose.isValidObjectId(id)) {
    throw createHttpError(400, 'Invalid note ID.')
  }

  if (!['approved', 'rejected'].includes(status)) {
    throw createHttpError(400, 'Status must be approved or rejected.')
  }

  const existing = await noteRepo.findNoteById(id)
  if (!existing) {
    throw createHttpError(404, 'Note not found.')
  }

  if (status === 'approved') {
    const hasFile =
      existing.fileStatus === 'uploaded' &&
      Boolean(existing.fileName && existing.fileType && existing.fileSize)

    if (!hasFile) {
      throw createHttpError(400, 'Cannot approve a note without an uploaded file.')
    }
  }

  const updated = await noteRepo.updateNote(id, {
    approvalStatus: status,
    reviewedBy: adminUser.id,
    reviewedAt: new Date(),
    moderationNote: typeof moderationNote === 'string' ? moderationNote.trim() || null : null,
  })

  return toPublicNote(updated)
}
