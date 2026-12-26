import { getDatabase } from '../config/database.js'
import Note from '../models/Note.js'
import {
  createSubject,
  deleteSubject,
  getSubjectByCode,
  getSubjectById,
  searchSubjects,
  updateSubject,
} from '../repositories/subject.repository.js'

function createHttpError(status, message) {
  const error = new Error(message)
  error.status = status
  return error
}

function parsePositiveId(rawId) {
  const id = Number(rawId)
  if (!Number.isInteger(id) || id <= 0) {
    throw createHttpError(400, 'Invalid subject ID.')
  }
  return id
}

export async function listSubjects(query = {}, { db = getDatabase() } = {}) {
  return searchSubjects(query, db)
}

export async function getSubjectDetails(rawId, { db = getDatabase() } = {}) {
  const id = parsePositiveId(rawId)
  const subject = await getSubjectById(id, db)
  if (!subject) {
    throw createHttpError(404, 'Subject not found.')
  }
  return subject
}

export async function createNewSubject(
  { name, code, semester, description },
  user,
  { db = getDatabase() } = {},
) {
  const normalizedCode = code.trim().toUpperCase()
  if (await getSubjectByCode(normalizedCode, db)) {
    throw createHttpError(409, 'A subject with this code already exists.')
  }

  return createSubject(
    {
      name: name.trim(),
      code: normalizedCode,
      semester: Number(semester),
      description: typeof description === 'string' ? description.trim() || null : null,
      created_by: user.id,
    },
    db,
  )
}

export async function updateExistingSubject(rawId, body, { db = getDatabase() } = {}) {
  const id = parsePositiveId(rawId)
  const existing = await getSubjectById(id, db)
  if (!existing) {
    throw createHttpError(404, 'Subject not found.')
  }

  const updates = {}
  if (typeof body.name === 'string') {
    updates.name = body.name.trim()
  }
  if (typeof body.code === 'string') {
    const normalizedCode = body.code.trim().toUpperCase()
    const duplicate = await getSubjectByCode(normalizedCode, db)
    if (duplicate && duplicate.id !== id) {
      throw createHttpError(409, 'A subject with this code already exists.')
    }
    updates.code = normalizedCode
  }
  if (body.semester !== undefined) {
    updates.semester = Number(body.semester)
  }
  if (typeof body.description === 'string') {
    updates.description = body.description.trim() || null
  }

  return updateSubject(id, updates, db)
}

export async function deleteExistingSubject(
  rawId,
  {
    db = getDatabase(),
    countNotesBySubject = (subjectId) => Note.countDocuments({ subjectId }),
  } = {},
) {
  const id = parsePositiveId(rawId)
  const existing = await getSubjectById(id, db)
  if (!existing) {
    throw createHttpError(404, 'Subject not found.')
  }

  const referencedNotes = await countNotesBySubject(id)
  if (referencedNotes > 0) {
    throw createHttpError(
      409,
      'Cannot delete subject because it is referenced by existing notes.',
    )
  }

  await deleteSubject(id, db)
  return { id }
}
