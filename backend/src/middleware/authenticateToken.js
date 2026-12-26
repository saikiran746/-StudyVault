import jwt from 'jsonwebtoken'
import { getDatabase } from '../config/database.js'
import { env } from '../config/env.js'
import { findUserById } from '../repositories/user.repository.js'
import { sendError } from '../utils/apiResponse.js'

export function createAuthenticateToken({ getDb = getDatabase, secret = env.jwtSecret } = {}) {
  return async (req, res, next) => {
    const authHeader = req.headers?.authorization

    if (!authHeader || typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
      return sendError(res, {
        statusCode: 401,
        message: 'Authentication required',
      })
    }

    const token = authHeader.slice(7).trim()
    if (!token || !secret) {
      return sendError(res, {
        statusCode: 401,
        message: 'Invalid or expired token',
      })
    }

    try {
      const payload = jwt.verify(token, secret, { algorithms: ['HS256'] })

      if (!payload || !payload.sub) {
        return sendError(res, {
          statusCode: 401,
          message: 'Invalid or expired token',
        })
      }

      const user = await findUserById(payload.sub, getDb())

      if (!user || user.status !== 'active') {
        return sendError(res, {
          statusCode: 401,
          message: 'Invalid or expired token',
        })
      }

      req.user = user
      return next()
    } catch {
      return sendError(res, {
        statusCode: 401,
        message: 'Invalid or expired token',
      })
    }
  }
}

export const authenticateToken = createAuthenticateToken()
