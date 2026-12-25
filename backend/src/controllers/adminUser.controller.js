import { getDashboardStats } from '../services/adminDashboard.service.js'
import {
  deleteExistingUser,
  getUserDetails,
  listUsers,
  updateUserStatus,
} from '../services/adminUser.service.js'
import { sendSuccess } from '../utils/apiResponse.js'

export async function getDashboard(_req, res, next) {
  try {
    const data = await getDashboardStats()
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Admin dashboard statistics retrieved',
      data,
    })
  } catch (error) {
    return next(error)
  }
}

export function getAllUsers(req, res, next) {
  try {
    const data = listUsers(req.query)
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Users retrieved successfully',
      data,
    })
  } catch (error) {
    return next(error)
  }
}

export function getUserById(req, res, next) {
  try {
    const user = getUserDetails(req.params.id)
    return sendSuccess(res, {
      statusCode: 200,
      message: 'User retrieved successfully',
      data: { user },
    })
  } catch (error) {
    return next(error)
  }
}

export function patchUserStatus(req, res, next) {
  try {
    const user = updateUserStatus(req.params.id, req.body.status, req.user)
    return sendSuccess(res, {
      statusCode: 200,
      message: 'User status updated successfully',
      data: { user },
    })
  } catch (error) {
    return next(error)
  }
}

export async function removeUser(req, res, next) {
  try {
    const data = await deleteExistingUser(req.params.id, req.user)
    return sendSuccess(res, {
      statusCode: 200,
      message: 'User deleted successfully',
      data,
    })
  } catch (error) {
    return next(error)
  }
}
