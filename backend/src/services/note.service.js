import path from 'node:path'
import mongoose from 'mongoose'
import { getDatabase } from '../config/database.js'
import { deleteUploadedFile, NOTES_UPLOAD_DIR } from '../config/storage.js'
import { ALLOWED_FILE_TYPES } from '../middleware/upload.js'
import * as defaultNoteRepo from '../repositories/note.repository.js'
import { getSubjectById } from '../repositories/subject.repository.js'

function createHttpError(status, message) {
  const error = new Error(message)
  error.status = status
  return error
}

export function toPublicNote(note) {
  if (!note) {
    return null
  }
  const plain = typeof note.toObject === 'function' ? note.toObject() : { ...note }
  delete plain.filePath
  return plain
}

function assertValidObjectId(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw createHttpError(400, 'Invalid note ID.')
  }
}

function assertSubjectExists(subjectId, db) {
  const parsed = Number(subjectId)
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw createHttpError(400, 'subjectId must be a positive integer.')
  }
  const subject = getSubjectById(parsed, db)
  if (!subject) {
    throw createHttpError(400, 'Referenced subject does not exist.')
  }
  return parsed
}

function normalizeTags(tags) {
  if (!Array.isArray(tags)) {
    return []
  }
  return tags
    .filter((tag) => typeof tag === 'string')
    .map((tag) => tag.trim())
    .filter(Boolean)
}

export async function createStudentNote(
  body,
  user,
  { noteRepo = defaultNoteRepo, db = getDatabase() } = {},
) {
  const subjectId = assertSubjectExists(body.subjectId, db)

  const created = await noteRepo.createNote({
    title: body.title.trim(),
    description: body.description.trim(),
    subjectId,
    uploadedBy: user.id,
    tags: normalizeTags(body.tags),
    approvalStatus: 'pending',
    fileStatus: 'pending_upload',
    downloadCount: 0,
  })

  return toPublicNote(created)
}

export async function listApprovedNotes(query, { noteRepo = defaultNoteRepo } = {}) {
  const result = await noteRepo.getApprovedNotes(query)
  return {
    items: result.items.map(toPublicNote),
    pagination: result.pagination,
  }
}

export async function listMyNotes(user, query, { noteRepo = defaultNoteRepo } = {}) {
  const result = await noteRepo.getNotesByUser(user.id, query)
  return {
    items: result.items.map(toPublicNote),
    pagination: result.pagination,
  }
}

export async function getNoteDetails(id, user, { noteRepo = defaultNoteRepo } = {}) {
  assertValidObjectId(id)
  const note = await noteRepo.findNoteById(id)

  if (!note) {
    throw createHttpError(404, 'Note not found.')
  }

  const isPubliclyVisible =
    note.approvalStatus === 'approved' && note.fileStatus === 'uploaded'
  const isOwner = note.uploadedBy === user.id
  const isAdmin = user.role === 'admin'

  if (!isPubliclyVisible && !isOwner && !isAdmin) {
    throw createHttpError(404, 'Note not found.')
  }

  return toPublicNote(note)
}

export async function updateStudentNote(
  id,
  body,
  user,
  { noteRepo = defaultNoteRepo, db = getDatabase() } = {},
) {
  assertValidObjectId(id)
  const existing = await noteRepo.findNoteById(id)

  if (!existing) {
    throw createHttpError(404, 'Note not found.')
  }

  if (existing.uploadedBy !== user.id && user.role !== 'admin') {
    throw createHttpError(403, 'You do not have permission to update this note.')
  }

  const updates = {}
  if (typeof body.title === 'string') {
    updates.title = body.title.trim()
  }
  if (typeof body.description === 'string') {
    updates.description = body.description.trim()
  }
  if (body.subjectId !== undefined) {
    updates.subjectId = assertSubjectExists(body.subjectId, db)
  }
  if (Array.isArray(body.tags)) {
    updates.tags = normalizeTags(body.tags)
  }

  const updated = await noteRepo.updateNote(id, updates)
  return toPublicNote(updated)
}

export async function attachNoteFile(
  id,
  file,
  user,
  { noteRepo = defaultNoteRepo, uploadDir = NOTES_UPLOAD_DIR } = {},
) {
  const cleanupTempFile = async () => {
    if (file?.path) {
      await deleteUploadedFile(file.path, uploadDir).catch(() => {})
    }
  }

  if (!file) {
    throw createHttpError(400, 'No file uploaded.')
  }

  if (!mongoose.isValidObjectId(id)) {
    await cleanupTempFile()
    throw createHttpError(400, 'Invalid note ID.')
  }

  const existing = await noteRepo.findNoteById(id)
  if (!existing) {
    await cleanupTempFile()
    throw createHttpError(404, 'Note not found.')
  }

  if (existing.uploadedBy !== user.id) {
    await cleanupTempFile()
    throw createHttpError(403, 'You do not have permission to upload a file to this note.')
  }

  if (existing.fileStatus === 'uploaded' && existing.storedFileName) {
    await cleanupTempFile()
    throw createHttpError(409, 'A file is already attached to this note.')
  }

  const ext = path.extname(file.originalname || '').toLowerCase()
  const rule = ALLOWED_FILE_TYPES[ext]
  if (!rule) {
    await cleanupTempFile()
    throw createHttpError(400, 'Unsupported file type.')
  }

  const updated = await noteRepo.updateNote(id, {
    fileName: file.originalname,
    storedFileName: file.filename,
    filePath: file.path,
    fileType: rule.fileType,
    mimeType: file.mimetype,
    fileSize: file.size,
    fileStatus: 'uploaded',
    approvalStatus: 'pending',
  })

  return {
    note: toPublicNote(updated),
    file: {
      fileName: updated.fileName,
      fileType: updated.fileType,
      fileSize: updated.fileSize,
      fileStatus: updated.fileStatus,
    },
  }
}

export async function deleteStudentNote(
  id,
  user,
  { noteRepo = defaultNoteRepo, uploadDir = NOTES_UPLOAD_DIR } = {},
) {
  assertValidObjectId(id)
  const existing = await noteRepo.findNoteById(id)

  if (!existing) {
    throw createHttpError(404, 'Note not found.')
  }

  if (existing.uploadedBy !== user.id && user.role !== 'admin') {
    throw createHttpError(403, 'You do not have permission to delete this note.')
  }

  const targetFile = existing.filePath || existing.storedFileName
  if (targetFile) {
    await deleteUploadedFile(targetFile, uploadDir)
  }

  await noteRepo.deleteNote(id)
  return { id }
}
