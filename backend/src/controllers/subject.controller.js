import {
  createNewSubject,
  deleteExistingSubject,
  getSubjectDetails,
  listSubjects,
  updateExistingSubject,
} from '../services/subject.service.js'
import { sendSuccess } from '../utils/apiResponse.js'

export function getAll(req, res, next) {
  try {
    const data = listSubjects(req.query)
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Subjects retrieved successfully',
      data,
    })
  } catch (error) {
    return next(error)
  }
}

export function getById(req, res, next) {
  try {
    const subject = getSubjectDetails(req.params.id)
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Subject retrieved successfully',
      data: { subject },
    })
  } catch (error) {
    return next(error)
  }
}

export function create(req, res, next) {
  try {
    const subject = createNewSubject(req.body, req.user)
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Subject created successfully',
      data: { subject },
    })
  } catch (error) {
    return next(error)
  }
}

export function update(req, res, next) {
  try {
    const subject = updateExistingSubject(req.params.id, req.body)
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Subject updated successfully',
      data: { subject },
    })
  } catch (error) {
    return next(error)
  }
}

export async function remove(req, res, next) {
  try {
    const data = await deleteExistingSubject(req.params.id)
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Subject deleted successfully',
      data,
    })
  } catch (error) {
    return next(error)
  }
}
