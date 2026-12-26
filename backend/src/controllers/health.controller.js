import { checkDatabaseConnection } from '../config/database.js'
import { getMongoConnectionStatus } from '../config/mongodb.js'
import { getHealthStatus } from '../services/health.service.js'
import { sendError } from '../utils/apiResponse.js'

export function getHealth(_req, res) {
  res.status(200).json(getHealthStatus())
}

export async function getDatabaseHealth(_req, res) {
  const connected = await checkDatabaseConnection()
  if (!connected) {
    return sendError(res, {
      statusCode: 503,
      message: 'Database connection unavailable',
    })
  }

  return res.status(200).json({
    success: true,
    message: 'SQLite database is connected',
    status: 'OK',
  })
}

export function getMongoHealth(_req, res) {
  const { connected } = getMongoConnectionStatus()
  if (!connected) {
    return sendError(res, {
      statusCode: 503,
      message: 'MongoDB database is unavailable',
    })
  }

  return res.status(200).json({
    success: true,
    message: 'MongoDB database is connected',
    status: 'OK',
  })
}
