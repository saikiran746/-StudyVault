import { loginUser, registerStudent } from '../services/auth.service.js'
import { sendSuccess } from '../utils/apiResponse.js'

export async function register(req, res, next) {
  try {
    const data = await registerStudent(req.body)
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Registration successful',
      data,
    })
  } catch (error) {
    return next(error)
  }
}

export async function login(req, res, next) {
  try {
    const data = await loginUser(req.body)
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Login successful',
      data,
    })
  } catch (error) {
    return next(error)
  }
}

export function getMe(req, res) {
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Current user retrieved',
    data: { user: req.user },
  })
}
