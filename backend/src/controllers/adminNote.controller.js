import {
  listAdminNotes,
  listPendingAdminNotes,
  moderateNoteStatus,
  publishAdminNote,
} from '../services/adminNote.service.js'
import { sendSuccess } from '../utils/apiResponse.js'

export async function getAllNotes(req, res, next) {
  try {
    const data = await listAdminNotes(req.query)
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Admin notes retrieved successfully',
      data,
    })
  } catch (error) {
    return next(error)
  }
}

export async function getPendingNotes(req, res, next) {
  try {
    const data = await listPendingAdminNotes(req.query)
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Pending notes retrieved successfully',
      data,
    })
  } catch (error) {
    return next(error)
  }
}

export async function updateNoteStatus(req, res, next) {
  try {
    const note = await moderateNoteStatus(req.params.id, req.body, req.user)
    return sendSuccess(res, {
      statusCode: 200,
      message: `Note ${req.body.status} successfully`,
      data: { note },
    })
  } catch (error) {
    return next(error)
  }
}

export async function createAdminNote(req, res, next) {
  try {
    const note = await publishAdminNote(req.body, req.file, req.user)
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Official study material published successfully',
      data: { note },
    })
  } catch (error) {
    return next(error)
  }
}
