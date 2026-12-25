import { getDatabase } from '../config/database.js'
import Note from '../models/Note.js'
import {
  countActiveAdmins,
  deleteUser,
  findUserById,
  searchUsers,
  updateUser,
} from '../repositories/user.repository.js'

function createHttpError(status, message) {
  const error = new Error(message)
  error.status = status
  return error
}

function parsePositiveId(rawId) {
  const id = Number(rawId)
  if (!Number.isInteger(id) || id <= 0) {
    throw createHttpError(400, 'Invalid user ID.')
  }
  return id
}

export function listUsers(query = {}, { db = getDatabase() } = {}) {
  return searchUsers(query, db)
}

export function getUserDetails(rawId, { db = getDatabase() } = {}) {
  const id = parsePositiveId(rawId)
  const user = findUserById(id, db)
  if (!user) {
    throw createHttpError(404, 'User not found.')
  }
  return user
}

export function updateUserStatus(rawId, status, currentAdmin, { db = getDatabase() } = {}) {
  const id = parsePositiveId(rawId)
  if (!['active', 'inactive'].includes(status)) {
    throw createHttpError(400, 'Status must be active or inactive.')
  }

  const target = findUserById(id, db)
  if (!target) {
    throw createHttpError(404, 'User not found.')
  }

  if (id === currentAdmin.id && status === 'inactive') {
    throw createHttpError(400, 'Administrators cannot deactivate their own account.')
  }

  if (target.role === 'admin' && target.status === 'active' && status === 'inactive') {
    if (countActiveAdmins(db) <= 1) {
      throw createHttpError(409, 'Cannot deactivate the last active administrator.')
    }
  }

  return updateUser(id, { status }, db)
}

export async function deleteExistingUser(
  rawId,
  currentAdmin,
  {
    db = getDatabase(),
    countNotesByUser = (userId) => Note.countDocuments({ uploadedBy: userId }),
  } = {},
) {
  const id = parsePositiveId(rawId)
  const target = findUserById(id, db)
  if (!target) {
    throw createHttpError(404, 'User not found.')
  }

  if (id === currentAdmin.id) {
    throw createHttpError(400, 'Administrators cannot delete their own account.')
  }

  if (target.role === 'admin' && target.status === 'active') {
    if (countActiveAdmins(db) <= 1) {
      throw createHttpError(409, 'Cannot delete the last active administrator.')
    }
  }

  const ownedNotes = await countNotesByUser(id)
  if (ownedNotes > 0) {
    throw createHttpError(
      409,
      'Cannot delete user who owns uploaded notes. Deactivate the account instead.',
    )
  }

  deleteUser(id, db)
  return { id }
}
