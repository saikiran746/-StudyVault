import path from 'node:path'
import mongoose from 'mongoose'
import { getDatabase } from '../config/database.js'
import { ALLOWED_FILE_TYPES } from '../middleware/upload.js'
import * as defaultNoteRepo from '../repositories/note.repository.js'
import { getSubjectById } from '../repositories/subject.repository.js'
import { toPublicNote } from './note.service.js'
import {
  buildStoragePath,
  deleteObjectFromSupabase,
  uploadBufferToSupabase,
} from './supabaseStorage.service.js'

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

export async function publishAdminNote(
  body,
  file,
  adminUser,
  {
    noteRepo = defaultNoteRepo,
    db = getDatabase(),
    uploadToStorage = uploadBufferToSupabase,
    deleteFromStorage = deleteObjectFromSupabase,
  } = {},
) {
  if (!body?.title?.trim() || body.title.trim().length < 2) {
    throw createHttpError(400, 'Note title is required (min 2 characters).')
  }
  if (!body?.description?.trim() || body.description.trim().length < 5) {
    throw createHttpError(400, 'Description is required (min 5 characters).')
  }

  const subjectId = Number(body.subjectId)
  if (!Number.isInteger(subjectId) || subjectId <= 0) {
    throw createHttpError(400, 'subjectId must be a positive integer.')
  }
  const subject = await getSubjectById(subjectId, db)
  if (!subject) {
    throw createHttpError(400, 'Referenced subject does not exist.')
  }

  if (!file || !file.buffer) {
    throw createHttpError(400, 'Please attach a PDF, DOCX, PPT, or PPTX file.')
  }

  const ext = path.extname(file.originalname || '').toLowerCase()
  const rule = ALLOWED_FILE_TYPES[ext]
  if (!rule) {
    throw createHttpError(400, 'Unsupported file type.')
  }

  const tags = Array.isArray(body.tags)
    ? body.tags.map((t) => String(t).trim()).filter(Boolean)
    : typeof body.tags === 'string'
      ? body.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
      : []

  const noteId = new mongoose.Types.ObjectId().toString()
  const storagePath = buildStoragePath(adminUser.id, noteId, file.originalname)
  const storedFileName = path.basename(storagePath)

  await uploadToStorage(storagePath, file.buffer, file.mimetype)

  try {
    const created = await noteRepo.createNote({
      _id: noteId,
      title: body.title.trim(),
      description: body.description.trim(),
      subjectId,
      uploadedBy: adminUser.id,
      uploaderRole: 'admin',
      fileName: file.originalname,
      storedFileName,
      filePath: storagePath,
      fileType: rule.fileType,
      mimeType: file.mimetype,
      fileSize: file.size,
      fileStatus: 'uploaded',
      approvalStatus: 'approved',
      reviewedBy: adminUser.id,
      reviewedAt: new Date(),
      moderationNote: 'Published by administrator',
      tags,
      downloadCount: 0,
    })

    return toPublicNote(created)
  } catch (error) {
    await deleteFromStorage(storagePath).catch(() => {})
    throw error
  }
}
