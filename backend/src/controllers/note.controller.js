import { streamNoteDownload } from '../services/download.service.js'
import {
  attachNoteFile,
  createStudentNote,
  deleteStudentNote,
  getNoteDetails,
  listApprovedNotes,
  listMyNotes,
  updateStudentNote,
} from '../services/note.service.js'
import { sendSuccess } from '../utils/apiResponse.js'

export async function create(req, res, next) {
  try {
    const note = await createStudentNote(req.body, req.user)
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Note created successfully',
      data: { note },
    })
  } catch (error) {
    return next(error)
  }
}

export async function listApproved(req, res, next) {
  try {
    const data = await listApprovedNotes(req.query)
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Notes retrieved successfully',
      data,
    })
  } catch (error) {
    return next(error)
  }
}

export async function listMine(req, res, next) {
  try {
    const data = await listMyNotes(req.user, req.query)
    return sendSuccess(res, {
      statusCode: 200,
      message: 'User notes retrieved successfully',
      data,
    })
  } catch (error) {
    return next(error)
  }
}

export async function getById(req, res, next) {
  try {
    const note = await getNoteDetails(req.params.id, req.user)
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Note retrieved successfully',
      data: { note },
    })
  } catch (error) {
    return next(error)
  }
}

export async function update(req, res, next) {
  try {
    const note = await updateStudentNote(req.params.id, req.body, req.user)
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Note updated successfully',
      data: { note },
    })
  } catch (error) {
    return next(error)
  }
}

export async function remove(req, res, next) {
  try {
    const data = await deleteStudentNote(req.params.id, req.user)
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Note deleted successfully',
      data,
    })
  } catch (error) {
    return next(error)
  }
}

export async function uploadFile(req, res, next) {
  try {
    const data = await attachNoteFile(req.params.id, req.file, req.user)
    return sendSuccess(res, {
      statusCode: 200,
      message: 'File uploaded successfully',
      data,
    })
  } catch (error) {
    return next(error)
  }
}

export async function download(req, res, next) {
  try {
    await streamNoteDownload(req.params.id, res)
    return undefined
  } catch (error) {
    if (res.headersSent) {
      res.destroy()
      return undefined
    }
    return next(error)
  }
}
